/* JJHQ Games — "What's new" promotional tags (James, 24 Dec 2026).
   Like the ✨ NEW! tile tags, recently updated games get a 🔄 UPDATED!
   tag on their splash tile. When the game is opened/reloaded, a little
   promotional card at the top quickly explains what changed. It shows
   once per update per device: dismissing it (or letting it time out)
   remembers the update id, and the splash UPDATED tag then hides on
   that device too. A new update = bump the id + text here and put the
   .badge-updated badge on the tile (replacing its flavour badge). */
(function(){
"use strict";
var UPDATES={
  "brighton-seagull":{id:"2026-12-24-new",kind:"new",
    title:"✨ New game — Brighton Seagull!",
    text:"Drag to fly, tap SPLAT on the tourists, and swoop to steal chips and ice creams!"},
  "critter-rescue":{id:"2026-12-24-30-levels",kind:"updated",
    title:"🔄 Updated — now 30 levels!",
    text:"Levels 11–20 rebuilt much harder, plus 10 new ones. Scarce jobs, tight quotas, clocks ticking — good luck!"},
  "christmas":{id:"2026-12-24-turbo",kind:"updated",
    title:"🔄 Updated — Turbo streaks!",
    text:"Clean hits in a row light up extra gold baubles, so fast fingers finally score more. Watch for ⚡ TURBO!"},
  "elf-bowling":{id:"2026-12-24-bend-bonus",kind:"updated",
    title:"🔄 Updated — bend it like Santa!",
    text:"Fair lane, no random sideways balls: aim over the elves, tap to bend mid-roll, 5 bonus rounds, near-miss points."},
  "shush-silly-duck":{id:"2026-12-24-tantrum-mash",kind:"updated",
    title:"🔄 Updated — TANTRUM mash!",
    text:"Wishes in plain words now — but he spazzes out: mash Pet / stroke him (up to 50×!) with one finger while the other answers wishes. Santa wakes quicker too!"}
  /* Christmas levels + Minecraft levels workers: add your entry here
     (new id + promo text) and swap the tile's flavour badge for
     .badge-updated + data-update="<slug>" on the tile when you land. */
};
function seenKey(slug){return "jjhq_update_seen_"+slug;}
function getSeen(slug){try{return localStorage.getItem(seenKey(slug));}catch(e){return null;}}
function setSeen(slug,id){try{localStorage.setItem(seenKey(slug),id);}catch(e){}}
var parts=location.pathname.replace(/\/+$/,"").split("/");
var slug=parts[parts.length-1]||"";
if(slug==="index.html"||slug==="JJHQ-games")slug="";

/* Splash: hide UPDATED tags for updates this device has already seen. */
if(!slug){
  document.querySelectorAll("[data-update]").forEach(function(tile){
    var s=tile.getAttribute("data-update"),u=UPDATES[s];
    if(u&&getSeen(s)===u.id){
      var b=tile.querySelector(".badge-updated");
      if(b)b.style.display="none";
    }
  });
  return;
}

var u=UPDATES[slug];
if(!u||getSeen(slug)===u.id)return;

function show(){
  if(document.getElementById("jjhq-whats-new"))return;
  var style=document.createElement("style");
  style.textContent=
    "#jjhq-whats-new{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;"+
    "transform:translateX(-50%);width:min(92vw,430px);z-index:99980;box-sizing:border-box;"+
    "background:linear-gradient(135deg,#0ca678,#0b8fb8 60%,#7a5fd0);color:#fff;"+
    "border:3px solid rgba(255,255,255,.85);border-radius:20px;padding:12px 52px 12px 16px;"+
    "box-shadow:0 10px 28px rgba(0,0,0,.4);font-family:'Baloo 2',system-ui,sans-serif;"+
    "animation:jjhqNewIn .45s cubic-bezier(.3,1.4,.4,1)}"+
    "@keyframes jjhqNewIn{from{transform:translate(-50%,-24px) scale(.94);opacity:0}"+
    "to{transform:translate(-50%,0) scale(1);opacity:1}}"+
    "#jjhq-whats-new .wn-title{font-size:19px;font-weight:800;line-height:1.15;"+
    "text-shadow:0 2px 0 rgba(0,0,0,.22)}"+
    "#jjhq-whats-new .wn-text{font-size:14.5px;font-weight:700;line-height:1.35;margin-top:3px}"+
    "#jjhq-whats-new .wn-x{position:absolute;top:6px;right:6px;width:44px;height:44px;"+
    "border:0;border-radius:50%;background:rgba(255,255,255,.22);color:#fff;font-size:19px;"+
    "font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
    "@media (prefers-reduced-motion:reduce){#jjhq-whats-new{animation:none}}";
  document.head.appendChild(style);
  var card=document.createElement("div");
  card.id="jjhq-whats-new";
  card.setAttribute("role","status");
  card.setAttribute("aria-label",u.title+" "+u.text);
  var t=document.createElement("div");t.className="wn-title";t.textContent=u.title;
  var x=document.createElement("div");x.className="wn-text";x.textContent=u.text;
  var btn=document.createElement("button");
  btn.className="wn-x";btn.type="button";btn.textContent="✕";
  btn.setAttribute("aria-label","Got it, dismiss update note");
  card.appendChild(t);card.appendChild(x);card.appendChild(btn);
  document.body.appendChild(card);
  var done=false;
  function dismiss(){
    if(done)return;done=true;
    setSeen(slug,u.id);
    if(card.parentNode)card.parentNode.removeChild(card);
  }
  btn.addEventListener("click",function(e){e.stopPropagation();dismiss();});
  card.addEventListener("click",dismiss);
  setTimeout(dismiss,16000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",show);
else show();
})();
