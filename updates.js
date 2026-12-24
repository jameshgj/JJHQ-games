/* JJHQ Games — "What's new" promotional tags (James, 24 Dec 2026).
   Like the ✨ NEW! tile tags, recently updated games get a 🔄 UPDATED!
   tag on their splash tile. When the game is opened/reloaded, a little
   promotional card at the top quickly explains what changed. It shows
   once per update per device: dismissing it (or letting it time out)
   remembers the update id, and the splash UPDATED tag then hides on
   that device too. A new update = bump the id + text here and put the
   .badge-updated badge on the tile (replacing its flavour badge).
   Tile order + expiry (James, 24 Dec 2026): ✨ NEW tiles first, then
   🔄 UPDATED released games, then the rest (updated coming-soon tiles
   lead only the coming-soon block, never jump released games). Every
   entry carries `until` (a couple of days after release/update):
   after that date the NEW/UPDATED badge and promo card stop showing
   and the tile drops back to its normal place — no manual cleanup. */
(function(){
"use strict";
var UPDATES={
  "brighton-seagull":{id:"2026-12-24-new",kind:"new",until:"2026-12-27",
    title:"✨ New game — Brighton Seagull!",
    text:"Drag to fly, tap SPLAT on the tourists, and swoop to steal chips and ice creams!"},
  "critter-rescue":{id:"2026-12-24-30-levels",kind:"new",until:"2026-12-27",
    title:"✨ New game — Critter Rescue, now 30 levels!",
    text:"Levels 11–20 rebuilt much harder, plus 10 new ones. Scarce jobs, tight quotas, clocks ticking — good luck!"},
  "christmas":{id:"2026-12-24-6-levels",kind:"updated",until:"2026-12-27",
    title:"🔄 Updated — now 6 levels!",
    text:"Beyond the tree: giant present, snowman, wreath, gingerbread house and the North Star. Smaller, faster lights each level — tap the level button to choose!"},
  "elf-bowling":{id:"2026-12-24-new-bend",kind:"new",until:"2026-12-27",
    title:"✨ New game — Santa Elf Bowling!",
    text:"Bowl straight, then tap the big round BEND buttons on the lane to curve it into the elves!"},
  /* unreleased games are NEW, never UPDATED (James, 24 Dec 2026) */
  "shush-silly-duck":{id:"2026-12-24-new-tantrum",kind:"new",until:"2026-12-27",
    title:"✨ New game — Shush, Silly Duck!",
    text:"Wishes in plain words now — but he spazzes out: mash Pet / stroke him (up to 50×!) with one finger while the other answers wishes. Santa wakes quicker too!"},
  "minecraft":{id:"2026-12-24-5-villain-levels",kind:"updated",until:"2026-12-27",
    title:"🔄 Updated — 5 villain levels!",
    text:"Plains to The End: smash the goal, then bash the crowned villain — Creeper Captain to Enderman King. Tap a level chip to choose!"}
};
function seenKey(slug){return "jjhq_update_seen_"+slug;}
function getSeen(slug){try{return localStorage.getItem(seenKey(slug));}catch(e){return null;}}
function setSeen(slug,id){try{localStorage.setItem(seenKey(slug),id);}catch(e){}}
var parts=location.pathname.replace(/\/+$/,"").split("/");
var slug=parts[parts.length-1]||"";
if(slug==="index.html"||slug==="JJHQ-games")slug="";

function today(){var d=new Date(),m=("0"+(d.getMonth()+1)).slice(-2),day=("0"+d.getDate()).slice(-2);
  return d.getFullYear()+"-"+m+"-"+day;}
function fresh(u){return !!u&&(!u.until||today()<=u.until);}

/* Splash: NEW first, then UPDATED, then the rest; badges expire. */
if(!slug){
  document.querySelectorAll(".grid").forEach(function(grid){
    var tiles=Array.prototype.slice.call(grid.querySelectorAll(":scope > .tile"));
    tiles.forEach(function(tile,i){
      tile._base=i;
      var s=tile.getAttribute("data-update"),u=s?UPDATES[s]:null;
      var seen=!!(u&&getSeen(s)===u.id),isFresh=fresh(u);
      var soon=tile.classList.contains("coming-soon");
      /* rank: 0 new, 1 updated released, 2 released, 3 updated
         coming-soon, 4 coming-soon. Seen updates stop promoting. */
      tile._rank=(isFresh&&u.kind==="new"&&!soon)?0
        :(isFresh&&!seen&&!soon)?1
        :!soon?2
        :(isFresh&&!seen)?3:4;
      var nb=tile.querySelector(".badge-new");
      if(nb&&u&&!isFresh){nb.style.display="none";
        var nf=tile.querySelector(".badge-flavour"); if(nf)nf.hidden=false;}
      var ub=tile.querySelector(".badge-updated");
      if(ub&&(!isFresh||seen)){
        ub.style.display="none";
        var fl=tile.querySelector(".badge-flavour");
        if(fl)fl.hidden=false;
      }
    });
    tiles.sort(function(a,b){return a._rank-b._rank||a._base-b._base;})
      .forEach(function(tile){grid.appendChild(tile);});
  });
  return;
}

var u=UPDATES[slug];
if(!fresh(u)||getSeen(slug)===u.id)return;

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
