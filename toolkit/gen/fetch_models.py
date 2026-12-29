#!/usr/bin/env python3
"""Download the open image model the generator uses. Hugging Face, no account needed.

  python3 fetch_models.py            # FLUX.2 [klein] 4B (Apache-2.0, not gated), 15 GB -> $MODELS/klein4b

MODELS defaults to /home/claude/work/models. The download took 35 seconds from the cloud workspace.
Hugging Face sometimes answers 429 to a busy shared address; this waits and retries.
The first run of klein_cpu.py then squeezes the weights to 8 bits (7.4 GB more, about a minute).
"""
import os, time
from huggingface_hub import snapshot_download

M = os.environ.get("MODELS", "/home/claude/work/models")
for k in range(8):
    try:
        snapshot_download("black-forest-labs/FLUX.2-klein-4B", local_dir=M + "/klein4b", max_workers=4,
                          allow_patterns=["model_index.json", "scheduler/*", "tokenizer/*", "text_encoder/*", "transformer/*", "vae/*"])
        print("done"); break
    except Exception as e:
        print("retry", repr(e)[:160], flush=True); time.sleep(30)
