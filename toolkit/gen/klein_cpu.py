#!/usr/bin/env python3
"""FLUX.2 [klein] 4B on the processor alone: text-to-picture and picture editing with reference pictures.

Why it fits in 6 GB of memory with no graphics card:
  * every big weight matrix is stored as 8-bit integers with one scale per row (41 dB, measured) and is
    widened to bfloat16 only while its layer runs;
  * the arithmetic is bfloat16, which the AMX units of a recent Xeon run about 5x faster than float32;
  * the language model, the picture coder and the transformer each run in their own child process;
  * attention is computed a slice of rows at a time.

  python3 klein_cpu.py jobs.json

jobs.json is a list of
  {"out": "a.png", "prompt": "...", "seed": 1, "size": [768, 768], "steps": 4,
   "refs": ["mine.png", ...], "ref_size": [768, 768],      # optional: pictures the model should edit / follow
   "init": "start.png", "strength": 0.6}                    # optional: start from a picture instead of noise
MODELS (env) holds klein4b/ as downloaded from Hugging Face (Apache-2.0, not gated); see fetch_models.py.
"""
import gc, hashlib, json, os, subprocess, sys, time

M = os.environ.get("MODELS", "/home/claude/work/models")
K = M + "/klein4b"
QT = M + "/klein4b_q8/transformer_q8.pt"
QE = M + "/klein4b_q8/text_encoder_27_q8.pt"
TE_LAYERS = 27                                               # the pipeline reads hidden states 9, 18 and 27 only
STAGE = len(sys.argv) > 1 and sys.argv[1].startswith("--")

if STAGE:                                                    # the parent only hands out work, so it stays small
    import numpy as np, torch
    from PIL import Image
    BF = torch.bfloat16
    torch.set_num_threads(os.cpu_count() or 2)
    torch.set_grad_enabled(False)
    F = torch.nn.functional

    class QLinear(torch.nn.Module):
        """Linear layer kept as int8 rows + a scale per row; widened to the input's type only while it runs."""
        def __init__(self, q, s, b=None):
            super().__init__(); self.q = q; self.s = s; self.b = b
        def forward(self, x):
            y = F.linear(x, self.q.to(x.dtype)) * self.s.to(x.dtype)
            return y if self.b is None else y + self.b.to(x.dtype)

    _sdpa = F.scaled_dot_product_attention

    def sdpa_rows(query, key, value, attn_mask=None, dropout_p=0.0, is_causal=False, scale=None, enable_gqa=False):
        """Same result as the stock routine, but never holds more than ~200 M attention weights at once."""
        q, k, v = query, key, value
        L, S, H = q.shape[-2], k.shape[-2], q.shape[-3] if q.dim() > 3 else 1
        if is_causal or enable_gqa or attn_mask is not None or L * S * H < 6e7:
            return _sdpa(q, k, v, attn_mask=attn_mask, dropout_p=0.0, is_causal=is_causal, scale=scale, enable_gqa=enable_gqa)
        sc = scale if scale is not None else q.shape[-1] ** -0.5
        kt = (k * sc).transpose(-1, -2).contiguous()
        out = torch.empty(q.shape[:-1] + (v.shape[-1],), dtype=q.dtype)
        rows = max(32, int(2.0e8 / (S * H)))
        for i in range(0, L, rows):
            a = torch.matmul(q[..., i:i + rows, :], kt)
            out[..., i:i + rows, :] = torch.matmul(torch.softmax(a, dim=-1), v)
        return out

    F.scaled_dot_product_attention = sdpa_rows


def rss():
    for l in open("/proc/self/status"):
        if l.startswith("VmRSS"): return int(l.split()[1]) // 1024
    return 0


def log(*a):
    print(*a, "| rss", rss(), "MB", flush=True)


def emb_path(p):
    d = M + "/emb_cache"; os.makedirs(d, exist_ok=True)
    return d + "/k_" + hashlib.sha1(p.encode()).hexdigest()[:20] + ".pt"


def to_t(path, size):
    im = Image.open(path).convert("RGB").resize(tuple(size), Image.LANCZOS)
    return torch.from_numpy(np.asarray(im).astype(np.float32) / 255).permute(2, 0, 1)[None]


# ---------------------------------------------------------------- one-off: squeeze the weights
def squeeze(paths, out, keep=lambda k: True, rename=lambda k: k):
    from safetensors import safe_open
    q8, sd, n8, n16 = {}, {}, 0, 0
    for p in paths:
        f = safe_open(p, "pt")
        for k in f.keys():
            if not keep(k): continue
            sh = f.get_slice(k).get_shape()
            if len(sh) == 2 and sh[0] * sh[1] >= 400000 and k.endswith(".weight") and "embed_tokens" not in k:
                w = f.get_tensor(k).float()
                sc = w.abs().amax(dim=1).clamp_min(1e-8) / 127.0
                q8[rename(k)[:-7]] = ((w / sc[:, None]).round().clamp(-127, 127).to(torch.int8), sc.to(BF), None)
                n8 += w.numel(); del w
            else:
                t = f.get_tensor(k); sd[rename(k)] = t.to(BF) if t.is_floating_point() else t; n16 += t.numel()
    os.makedirs(os.path.dirname(out), exist_ok=True)
    torch.save({"q8": q8, "sd": sd}, out)
    log("squeezed", os.path.basename(out), n8 // 1000000, "M weights at 8 bits,", n16 // 1000000, "M at 16")


def st_convert(_=None):
    if not os.path.exists(QT):
        squeeze([K + "/transformer/diffusion_pytorch_model.safetensors"], QT)
    if not os.path.exists(QE):
        def keep(k):
            if k.startswith("model.layers."): return int(k.split(".")[2]) < TE_LAYERS
            return k.startswith("model.embed_tokens")
        squeeze([K + "/text_encoder/model-00001-of-00002.safetensors", K + "/text_encoder/model-00002-of-00002.safetensors"], QE,
                keep, lambda k: k[len("model."):])


def fill(model, blob, allow_missing=()):
    for name, (q, sc, b) in blob["q8"].items():
        par = model; parts = name.split(".")
        for p in parts[:-1]: par = getattr(par, p)
        setattr(par, parts[-1], QLinear(q, sc, b))
    r = model.load_state_dict(blob["sd"], strict=False, assign=True)
    miss = [k for k in r.missing_keys if not any(k.startswith(a) for a in allow_missing)]
    assert not miss and not r.unexpected_keys, (miss[:5], r.unexpected_keys[:5])
    return model.eval()


# ---------------------------------------------------------------- stages
def st_encode(jobs):
    """Prompt -> the language model's hidden states 9, 18, 27 (what the picture model was trained on)."""
    from accelerate import init_empty_weights
    from transformers import AutoConfig, AutoModel, AutoTokenizer
    prompts = sorted({j["prompt"] for j in jobs if not os.path.exists(emb_path(j["prompt"]))})
    if not prompts: return
    cfg = AutoConfig.from_pretrained(K + "/text_encoder"); cfg.num_hidden_layers = TE_LAYERS
    if getattr(cfg, "layer_types", None): cfg.layer_types = cfg.layer_types[:TE_LAYERS]
    with init_empty_weights():
        te = AutoModel.from_config(cfg)
    te = fill(te, torch.load(QE, weights_only=False), allow_missing=("norm.",))
    te.norm = torch.nn.Identity()                            # the final norm only touches the last layer's output, which is not used
    tok = AutoTokenizer.from_pretrained(K + "/tokenizer")
    log("language model")
    for p in prompts:
        t0 = time.time()
        text = tok.apply_chat_template([{"role": "user", "content": p}], tokenize=False, add_generation_prompt=True, enable_thinking=False)
        inp = tok(text, return_tensors="pt", padding="max_length", truncation=True, max_length=512)
        hs = te(input_ids=inp["input_ids"], attention_mask=inp["attention_mask"], output_hidden_states=True, use_cache=False).hidden_states
        out = torch.stack([hs[k] for k in (9, 18, 27)], dim=1)                      # B, 3, L, D
        b, c, l, d = out.shape
        torch.save(out.permute(0, 2, 1, 3).reshape(b, l, c * d).to(BF).clone(), emb_path(p))
        log(" prompt", int(inp["attention_mask"].sum()), "tokens", round(time.time() - t0), "s")


def load_vae():
    from diffusers import AutoencoderKLFlux2
    vae = AutoencoderKLFlux2.from_pretrained(K + "/vae", torch_dtype=torch.float32).eval()
    mean = vae.bn.running_mean.view(1, -1, 1, 1).float()
    std = torch.sqrt(vae.bn.running_var.view(1, -1, 1, 1).float() + vae.config.batch_norm_eps)
    return vae, mean, std


def st_prep(jobs):
    """Reference and starting pictures -> latents."""
    from diffusers.pipelines.flux2.pipeline_flux2_klein import Flux2KleinPipeline as P
    vae, mean, std = load_vae()
    def enc(path, size):
        z = vae.encode(to_t(path, size) * 2 - 1).latent_dist.mode()
        return (P._patchify_latents(z) - mean) / std                                # 1, 128, h/16, w/16
    for j in jobs:
        size = j.get("size", [768, 768]); d = {}
        if j.get("refs"): d["refs"] = [enc(r, j.get("ref_size", size)) for r in j["refs"]]
        if j.get("init"): d["init"] = enc(j["init"], size)
        if d: torch.save(d, j["out"] + ".prep.pt")
    log("pictures encoded")


def st_sample(jobs):
    from accelerate import init_empty_weights
    from diffusers import Flux2Transformer2DModel, FlowMatchEulerDiscreteScheduler
    from diffusers.pipelines.flux2.pipeline_flux2_klein import Flux2KleinPipeline as P, compute_empirical_mu
    with init_empty_weights():
        tr = Flux2Transformer2DModel.from_config(Flux2Transformer2DModel.load_config(K + "/transformer"))
    tr = fill(tr, torch.load(QT, weights_only=False))
    sched = FlowMatchEulerDiscreteScheduler.from_pretrained(K + "/scheduler")
    log("picture model")
    for j in jobs:
        t0 = time.time()
        w, h = j.get("size", [768, 768]); steps = int(j.get("steps", 4))
        g = torch.Generator().manual_seed(int(j.get("seed", 1)))
        pe = torch.load(emb_path(j["prompt"])).to(BF); tid = P._prepare_text_ids(pe)
        x4 = torch.randn((1, 128, h // 16, w // 16), generator=g)
        ids = P._prepare_latent_ids(x4); x = P._pack_latents(x4); L = x.shape[1]
        prep = torch.load(j["out"] + ".prep.pt") if os.path.exists(j["out"] + ".prep.pt") else {}
        ref = rid = None
        if prep.get("refs"):
            rid = P._prepare_image_ids(prep["refs"])
            ref = torch.cat([P._pack_latents(r).squeeze(0) for r in prep["refs"]], 0)[None].to(BF)
        sched.set_timesteps(sigmas=np.linspace(1.0, 1 / steps, steps), mu=compute_empirical_mu(image_seq_len=L, num_steps=steps))
        ts = sched.timesteps; sg = sched.sigmas; i0 = 0
        if prep.get("init") is not None:
            i0 = max(0, min(steps - 1, steps - int(round(steps * float(j.get("strength", 0.6))))))
            x = (1 - sg[i0]) * P._pack_latents(prep["init"]) + sg[i0] * x
        for i in range(i0, len(ts)):
            ts1 = time.time()
            hin = x.to(BF); iid = ids
            if ref is not None: hin = torch.cat([hin, ref], 1); iid = torch.cat([ids, rid], 1)
            v = tr(hidden_states=hin, timestep=(ts[i] / 1000).expand(1).to(BF), guidance=None, encoder_hidden_states=pe,
                   txt_ids=tid, img_ids=iid, return_dict=False)[0][:, :L].float()
            x = x + (sg[i + 1] - sg[i]) * v                                         # Euler step of the flow
            log("  step", i, "sigma %.3f" % float(sg[i]), "tokens", hin.shape[1] + pe.shape[1], round(time.time() - ts1), "s")
        torch.save({"x": x, "ids": ids, "hw": (h // 16, w // 16)}, j["out"] + ".lat.pt")
        if os.path.exists(j["out"] + ".prep.pt"): os.remove(j["out"] + ".prep.pt")
        log("sampled", os.path.basename(j["out"]), round(time.time() - t0), "s")


def st_decode(jobs):
    from diffusers.pipelines.flux2.pipeline_flux2_klein import Flux2KleinPipeline as P
    vae, mean, std = load_vae()
    for j in jobs:
        f = j["out"] + ".lat.pt"
        if not os.path.exists(f): continue
        t0 = time.time(); d = torch.load(f)
        z = P._unpack_latents_with_ids(d["x"], d["ids"], d["hw"][0], d["hw"][1]) * std + mean
        img = vae.decode(P._unpatchify_latents(z), return_dict=False)[0][0].clamp(-1, 1)
        Image.fromarray(((img.permute(1, 2, 0).numpy() + 1) * 127.5 + 0.5).astype(np.uint8)).save(j["out"]); os.remove(f)
        log("decoded", os.path.basename(j["out"]), round(time.time() - t0), "s")


if __name__ == "__main__":
    STAGES = {"--convert": st_convert, "--encode": st_encode, "--prep": st_prep, "--sample": st_sample, "--decode": st_decode}
    if sys.argv[1] in STAGES:
        STAGES[sys.argv[1]](json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None)
    else:
        jobs = json.load(open(sys.argv[1])); t0 = time.time()
        for st in ("--convert", "--encode", "--prep", "--sample", "--decode"):
            if st == "--convert" and os.path.exists(QT) and os.path.exists(QE): continue
            if st == "--prep" and not any(j.get("refs") or j.get("init") for j in jobs): continue
            if st == "--encode" and all(os.path.exists(emb_path(j["prompt"])) for j in jobs): continue
            subprocess.run([sys.executable, os.path.abspath(__file__), st, sys.argv[1]], check=True)
            print("stage", st, round(time.time() - t0), "s", flush=True)
