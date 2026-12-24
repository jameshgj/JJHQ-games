/* JJHQ Games — "What's new" promotional tags (James, 24 Dec 2026).
   Tags persist per device until that person actually plays the game —
   no date expiry. Tag wording follows the game, not the player
   (James, 24 Dec 2026 audit): a brand-new game (kind:"new") is
   ✨ NEW! for everyone; an old game with an update (kind:"updated")
   is 🔄 UPDATED! for everyone, even first-time players — never NEW.
   A NEW badge also stays up for its first couple of days
   (keepUntil) even after that device plays, so a just-released game
   still reads NEW on the splash. Opening the game claims the update: promo
   card explains it once on that visit, tag then leaves their splash
   and tile order normalises. Viewing the splash or dismissing the
   card never claims it. Play history is kept on-device
   (jjhq_played_<slug>/jjhq_clicked_<slug> + legacy visit pings) so
   future updates know returning players. Tile order: NEW, then
   UPDATED released, then rest; unclaimed coming-soon lead only the
   coming-soon block. New update = bump id+text here + badge with
   data-update="<slug>" on the tile. */
(function(){
"use strict";
var UPDATES={
  "brighton-seagull":{id:"2026-12-24-new",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Brighton Seagull!",
    text:"Drag to fly, tap SPLAT on the tourists, and swoop to steal chips and ice creams!"},
  "critter-rescue":{id:"2026-12-24-traps-blockers",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Critter Rescue, now 30 levels!",
    text:"Levels 16-30 redone much harder: splashy pools, pits and brambles, and Blockers that really turn everyone around. Build stairs over pools, block before the drop! Stars for 16+ reset for the new levels."},
  "christmas":{id:"2026-12-24-harder-levels",kind:"updated",
    title:"🔄 Updated — levels now REALLY get harder!",
    text:"Every level: much smaller, faster lights and more naughty reds. Multi-tap golds from Level 2 (tap the number down!), and from Level 4 ✋ teal hold lights — hold one down while tapping the other golds!"},
  "connect-four":{id:"2026-12-24-released",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Elf vs Santa Connect Four is live!",
    text:"⚔️ Live competitive: pick a family player by their profile icon, drop your first piece, and the game lands in their games — they have to accept or deny. Then play live or take turns over days!"},
  "elf-bowling":{id:"2026-12-24-released",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Santa Elf Bowling is live!",
    text:"Santa bowls and the naughty waddling elves are the pins — they never line up straight, so curve into the gold ring for the strike! Smash the ice patches quick, then grab both bonus items to unlock the golden round!"},
  "north-pole-battleships":{id:"2026-12-24-battleships-audit",kind:"new",
    title:"✨ New game — North Pole Battleships!",
    text:"One boat, seamless Play in the sea. Tap a square to fire — captain calls Fire… B5!, pause, boom or splash, Hit or Miss. Enemy Boats tab shows every boat and struck parts; weapons are limited (Torpedo ×1, Salvo ×2, Radar ×3) and salvo shades only its red plus!"},
  /* unreleased games are NEW, never UPDATED (James, 24 Dec 2026) */
  "shush-silly-duck":{id:"2026-12-24-new-tantrum",kind:"new",
    title:"✨ New game — Shush, Silly Duck!",
    text:"Wishes in plain words now — but he spazzes out: mash Pet / stroke him (up to 50×!) with one finger while the other answers wishes. Santa wakes quicker too!"},
  "humbird":{id:"2026-12-24-5-garden-levels",kind:"updated",
    title:"🔄 Updated — 5 garden levels!",
    text:"Sunny Garden to Rainbow Falls: clear the pipe goal to unlock each garden, collect 🌸 nectar flowers and unlock bird skins — Ruby to Galaxy!"},
  "minecraft":{id:"2026-12-24-5-villain-levels",kind:"updated",
    title:"🔄 Updated — 5 villain levels!",
    text:"Plains to The End: smash the goal, then bash the crowned villain — Creeper Captain to Enderman King. Tap a level chip to choose!"}
};

/* Shared visual depth (James, 24 Dec 2026): Battleships-style layered
   highlights/shadows across the other games. No layout, size or
   positioning changes — depth only, so nothing can overlap or clip. */
(function(){
  var seg2=location.pathname.split("/").filter(Boolean);
  if(seg2[seg2.length-1]==="index.html")seg2.pop();
  var slug2=seg2[seg2.length-1]||"";
  if(!slug2||slug2==="JJHQ-games"||slug2==="leaderboards"||slug2==="north-pole-battleships")return; /* games only — never splash pills */
  var st=document.createElement("style");st.id="jjhq-depth";
  st.textContent=
   "h1,h2{text-shadow:0 3px 0 rgba(0,0,0,.28),0 8px 22px rgba(0,0,0,.28)}"+
   ".play,.chip,.btn{filter:drop-shadow(0 4px 5px rgba(0,0,0,.22));"+
   "box-shadow:inset 0 2px 0 rgba(255,255,255,.34),inset 0 -3px 0 rgba(0,0,0,.16),0 5px 0 rgba(0,0,0,.18),0 10px 20px rgba(0,0,0,.22)}"+
   ".play:active,.chip:active,.btn:active{transform:translateY(3px) scale(.992);"+
   "filter:drop-shadow(0 3px 4px rgba(0,0,0,.30))}"+
   ".card,.panel,.boardWrap,.hero{box-shadow:inset 0 2px 0 rgba(255,255,255,.30),"+
   "inset 0 -10px 24px rgba(0,0,0,.16),0 16px 34px rgba(0,0,0,.34)}"+
   ".hero svg{filter:drop-shadow(0 5px 5px rgba(0,0,0,.22))}"+
   "input,select,textarea{box-shadow:inset 0 3px 8px rgba(0,0,0,.22),0 2px 0 rgba(255,255,255,.28)}"+
   "@media (prefers-reduced-motion:reduce){.play:active,.chip:active{transform:none}}";
  document.head.appendChild(st);
})();
function seenKey(slug){return "jjhq_update_seen_"+slug;}
function getSeen(slug){try{return localStorage.getItem(seenKey(slug));}catch(e){return null;}}
function setSeen(slug,id){try{localStorage.setItem(seenKey(slug),id);}catch(e){}}
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function record(key,slug,updateId){
  var prev=null;try{prev=JSON.parse(lsGet(key+slug)||"null");}catch(e){}
  try{localStorage.setItem(key+slug,JSON.stringify({
    firstAt:(prev&&prev.firstAt)||new Date().toISOString(),
    lastAt:new Date().toISOString(),updateId:updateId||null}));}catch(e){}
}
function playedBefore(slug,u){
  var seen=getSeen(slug);
  if(seen&&seen!==u.id)return true;
  var keys=["jjhq_played_","jjhq_clicked_"];
  for(var i=0;i<keys.length;i++){
    var rec=null;try{rec=JSON.parse(lsGet(keys[i]+slug)||"null");}catch(e){}
    if(rec&&rec.updateId!==u.id)return true;
  }
  if(lsGet("jjhq_visit_"+slug))return true;
  return false;
}
function effectiveKind(slug,u){
  /* Old game = UPDATED, new game = NEW, for every player. */
  return u.kind==="new"?"new":"updated";
}
function keepNew(u){
  if(!u||u.kind!=="new"||!u.keepUntil)return false;
  var d=new Date(),p=function(n){return (n<10?"0":"")+n;};
  var today=d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());
  return today<=u.keepUntil;
}
var parts=location.pathname.replace(/\/+$/,"").split("/");
var slug=parts[parts.length-1]||"";
if(slug==="index.html"||slug==="JJHQ-games")slug="";


/* Splash: tag + order from this device's own history. */
if(!slug){
  document.querySelectorAll(".grid").forEach(function(grid){
    var tiles=Array.prototype.slice.call(grid.querySelectorAll(":scope > .tile"));
    tiles.forEach(function(tile,i){
      tile._base=i;
      var s=tile.getAttribute("data-update"),u=s?UPDATES[s]:null;
      var soon=tile.classList.contains("coming-soon");
      var badge=tile.querySelector(".badge-new,.badge-updated");
      var flavour=tile.querySelector(".badge-flavour");
      if(!u||(getSeen(s)===u.id&&!keepNew(u))){
        if(badge)badge.style.display="none";
        if(flavour)flavour.hidden=false;
        tile._rank=soon?4:2;
        return;
      }
      var kind=effectiveKind(s,u);
      if(badge){
        badge.className="badge "+(kind==="new"?"badge-new":"badge-updated");
        badge.textContent=kind==="new"?"✨ NEW!":"🔄 UPDATED!";
        badge.style.display="";
      }
      if(flavour)flavour.hidden=true;
      var label=tile.getAttribute("aria-label");
      if(label)tile.setAttribute("aria-label",
        label.replace(/updated|new game/i,kind==="new"?"new game":"updated"));
      tile._rank=soon?3:(kind==="new"?0:1);
      if(!soon)tile.addEventListener("click",function(){
        record("jjhq_clicked_",s,u.id);
      });
    });
    tiles.sort(function(a,b){return a._rank-b._rank||a._base-b._base;})
      .forEach(function(tile){grid.appendChild(tile);});
  });
  return;
}

if(slug==="leaderboards")return;
var u=UPDATES[slug];
var claimed=!!(u&&getSeen(slug)===u.id);
var kind=u?effectiveKind(slug,u):null;
record("jjhq_played_",slug,u?u.id:null);
if(!u||claimed)return;
setSeen(slug,u.id);
var title=u.title;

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
  card.setAttribute("aria-label",title+" "+u.text);
  var t=document.createElement("div");t.className="wn-title";t.textContent=title;
  var x=document.createElement("div");x.className="wn-text";x.textContent=u.text;
  var btn=document.createElement("button");
  btn.className="wn-x";btn.type="button";btn.textContent="✕";
  btn.setAttribute("aria-label","Got it, dismiss update note");
  card.appendChild(t);card.appendChild(x);card.appendChild(btn);
  document.body.appendChild(card);
  function dismiss(){
    if(card.parentNode)card.parentNode.removeChild(card);
  }
  btn.addEventListener("click",function(e){e.stopPropagation();dismiss();});
  card.addEventListener("click",dismiss);
  setTimeout(dismiss,16000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",show);
else show();
})();
