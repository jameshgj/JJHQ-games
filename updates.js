/* JJHQ Games — "What's new" promotional tags (James, 24 Dec 2026).
   Tags persist per device until that person actually plays the game —
   no date expiry. Tag wording follows the game, not the player
   (James, 24 Dec 2026 audit): a brand-new game (kind:"new") is
   ✨ NEW! for everyone; an old game with an update (kind:"updated")
   is 🔄 UPDATED! for everyone, even first-time players — never NEW.
   NEW and UPDATED badges also stay up for their first couple of days
   (keepUntil) even after that device plays, so a just-released or
   just-updated game still reads NEW/UPDATED on the splash. Opening the game claims the update: promo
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
/* Audio resume on EVERY gesture, everywhere (James, 25 Dec 2026):
   iOS suspends/interrupts AudioContexts (calls, Siri, tab switch,
   silent-switch flips) and a context created before the first tap
   starts suspended — music or SFX then stay silent until something
   happens to resume that exact context. Every game creates its SFX
   context lazily via new (window.AudioContext||webkitAudioContext)()
   into a private variable, so patch the constructor to track every
   instance (music, game SFX, dismiss pop) and resume them all on
   every pointerdown/touchstart/touchend/click/keydown anywhere.
   Identical installer at the top of music.js (it loads before this
   deferred file, and JJHQMusic.start() creates the music context
   immediately); the __jjhqAudioResume guard makes whichever runs
   second a no-op, so no double patch / double listeners. Resuming
   a muted game's context is silent — gain/mute gating is unchanged.
   OfflineAudioContext is deliberately not patched. */
(function(){
  if(window.__jjhqAudioResume)return;
  var Orig=window.AudioContext||window.webkitAudioContext;
  var contexts=window.__jjhqAudioContexts||(window.__jjhqAudioContexts=[]);
  var lastGesture=0;
  function track(ctx){if(ctx&&contexts.indexOf(ctx)<0)contexts.push(ctx);return ctx}
  function resumeOne(ctx){
    try{if(ctx&&ctx.state!=="running"&&ctx.state!=="closed"){
      var p=ctx.resume();if(p&&p.catch)p.catch(function(){})}}catch(e){}}
  function resumeAll(){
    lastGesture=Date.now();
    for(var i=contexts.length-1;i>=0;i--){
      if(contexts[i].state==="closed"){contexts.splice(i,1);continue}
      resumeOne(contexts[i])}}
  window.__jjhqAudioResume={contexts:contexts,track:track,resumeAll:resumeAll,
    states:function(){return contexts.map(function(c){return c.state})}};
  if(Orig&&!Orig.__jjhqTracked){
    var Tracked=function(opts){
      var ctx=opts?new Orig(opts):new Orig();
      track(ctx);
      /* Created in/just after a gesture (a game's SFX context lazily
         on first tap, after our capture handler already ran) or any
         time after the player has interacted: resume immediately so
         it doesn't sit suspended until the next tap. */
      if(Date.now()-lastGesture<1500||
         (navigator.userActivation&&navigator.userActivation.hasBeenActive))
        resumeOne(ctx);
      return ctx};
    Tracked.prototype=Orig.prototype; /* instanceof both ways */
    Tracked.__jjhqTracked=true;Tracked.__jjhqOriginal=Orig;
    try{window.AudioContext=Tracked}catch(e){}
    try{if(window.webkitAudioContext)window.webkitAudioContext=Tracked}catch(e){}
  }
  ["pointerdown","touchstart","touchend","click","keydown"].forEach(function(ev){
    document.addEventListener(ev,resumeAll,{capture:true,passive:true})});
})();
/* Horizontal scroll lock (James, 25 Dec 00:44 PT): page wiggled
   left/right while scrolling. Every page loads updates.js, so lock
   here once: no horizontal overflow/pan anywhere; splash + books
   keep pinch-zoom, games pan-y only (canvas/sliders keep their own
   touch-action:none). */
try{
  var slugX=(location.pathname.replace(/\/+$/,"").split("/").pop()||"");
  var pinch=(slugX===""||slugX==="JJHQ-games"||slugX==="real-dream"||
    slugX==="adventure"||slugX==="leaderboards");
  var stX=document.createElement("style");
  stX.textContent="html,body{overflow-x:hidden!important;"+
    "overscroll-behavior-x:none}body{touch-action:"+
    (pinch?"pan-y pinch-zoom":"pan-y")+"}";
  (document.head||document.documentElement).appendChild(stX);
}catch(e){}
var UPDATES={
  "brighton-seagull":{id:"2026-12-24-new",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Brighton Seagull!",
    text:"Swoop, steal chips, SPLAT the tourists!"},
  "critter-rescue":{id:"2026-12-24-spawn-spacing",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Critter Rescue, now 30 levels!",
    text:"30 levels of silly rescuing!"},
  "christmas":{id:"2026-12-24-harder-levels",kind:"updated",keepUntil:"2026-12-27",
    title:"🔄 Updated — levels now REALLY get harder!",
    text:"Smaller, faster lights every level!"},
  "connect-four":{id:"2026-12-24-released",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Elf vs Santa Connect Four is live!",
    text:"⚔️ Live competitive — four in a row!"},
  "elf-bowling":{id:"2026-12-24-released",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Santa Elf Bowling is live!",
    text:"Curve the present ball, strike the elves!"},
  "north-pole-battleships":{id:"2026-12-25-battleships-released",kind:"new",keepUntil:"2026-12-28",
    title:"✨ New game — North Pole Battleships!",
    text:"⚔️ Live competitive — sink their fleet!"},
  /* unreleased games are NEW, never UPDATED (James, 24 Dec 2026) */
  "shush-silly-duck":{id:"2026-12-24-new-tantrum",kind:"new",
    title:"✨ New game — Shush, Silly Duck!",
    text:"Wishes in plain words now — but he spazzes out: mash Pet / stroke him (up to 50×!) with one finger while the other answers wishes. Santa wakes quicker too!"},
  "humbird":{id:"2026-12-24-5-garden-levels",kind:"updated",keepUntil:"2026-12-27",
    title:"🔄 Updated — 5 garden levels!",
    text:"Clear each garden, unlock bird skins!"},
  "minecraft":{id:"2026-12-24-5-villain-levels",kind:"updated",keepUntil:"2026-12-27",
    title:"🔄 Updated — 5 villain levels!",
    text:"Smash the goal, bash the villain!"}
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
/* Top cards must never cover the header (James, 24 Dec 2026 15:38 PT:
   "home button on Connect 4 doesn't seem to work" — the what's-new
   promo card sat over the whole title row, so taps meant for the
   gingerbread home / back / gear hit the card). Every floating top
   card (what's-new, turn toast, wave toast) starts below the header
   row instead; X / reply dismissal unchanged. */
(function(){
  var st=document.createElement("style");st.id="jjhq-topcard-clear";
  st.textContent="#jjhq-whats-new{max-height:46vh;overflow-y:auto}"+
   "#jjhq-whats-new,#jjhq-turn-toast,#jjhqWaveToast{"+
   "top:calc(env(safe-area-inset-top,0px) + 92px)!important}"+
   "@media (min-width:700px){#jjhq-whats-new,#jjhq-turn-toast,#jjhqWaveToast{"+
   "top:calc(env(safe-area-inset-top,0px) + 150px)!important}}";
  (document.head||document.documentElement).appendChild(st);
})();

/* Notification dismiss noise (James, 25 Dec): a soft pop-swish every
   time a notification is removed — manual ✕, deny, hi-back, toast
   dismiss, or auto-removed after action was taken — so clearing a
   long list is audible. Pitch steps up a little with rapid-fire
   dismissals, so you can hear how many you've cleared. Respects the
   homepage sound toggle. */
(function(){
  if(window.__jjhqDismissSound)return;
  var ctx=null,ladder=0,lastAt=0;
  window.__jjhqDismissSounds=0;
  window.__jjhqDismissSound=function(auto){
    try{
      if(localStorage.getItem("jjhq_sound_off")==="1")return;
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      if(!ctx)ctx=new AC();
      if(ctx.state==="suspended")ctx.resume();
      var now=Date.now();
      ladder=(now-lastAt<2500)?Math.min(ladder+1,7):0;
      lastAt=now;
      window.__jjhqDismissSounds++;
      var t=ctx.currentTime+0.01,step=Math.pow(1.059,ladder);
      var master=ctx.createGain();
      master.gain.value=auto?0.10:0.16;
      master.connect(ctx.destination);
      /* pop: sine pitch-drop */
      var osc=ctx.createOscillator(),og=ctx.createGain();
      osc.type="sine";
      osc.frequency.setValueAtTime(620*step,t);
      osc.frequency.exponentialRampToValueAtTime(210*step,t+0.13);
      og.gain.setValueAtTime(0.9,t);
      og.gain.exponentialRampToValueAtTime(0.001,t+0.16);
      osc.connect(og);og.connect(master);
      osc.start(t);osc.stop(t+0.18);
      /* swish: filtered noise sweep, like a card flicked away */
      var len=Math.floor(ctx.sampleRate*0.14);
      var buf=ctx.createBuffer(1,len,ctx.sampleRate);
      var data=buf.getChannelData(0);
      for(var i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);
      var src=ctx.createBufferSource();src.buffer=buf;
      var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.1;
      bp.frequency.setValueAtTime(2400*step,t);
      bp.frequency.exponentialRampToValueAtTime(650*step,t+0.13);
      var ng=ctx.createGain();
      ng.gain.setValueAtTime(0.55,t);
      ng.gain.exponentialRampToValueAtTime(0.001,t+0.15);
      src.connect(bp);bp.connect(ng);ng.connect(master);
      src.start(t);
    }catch(e){}
  };
})();
/* Competitive turn nudge (James, 24 Dec 2026 15:27 PT): a big toast
   at the top of EVERY page when a live competitive turn (or a forced
   challenge) is waiting in Connect Four or North Pole Battleships.
   It stays until X'd out — no auto-dismiss — and tapping it goes
   straight into that game. Dismissing remembers that exact turn
   (game + move number), so it stays gone on every page until the
   NEXT turn in that game comes up; several waiting turns queue up
   one at a time behind the X. A sent reminder (Remind button in
   either game) re-pops this toast fresh even if that turn was
   dismissed, counting "Reminder #N for this turn"; X dismisses
   that reminder, "Mute this turn" silences reminders AND the
   turn toast for that exact turn only (next turn pops again) —
   for when you're mid-game. Reminder toasts show even on that
   game's own page. The plain turn toast for a game is suppressed
   while you are already on that game's page (its own UI says so);
   the other game's toast still shows there. Open challenges with no
   named opponent never toast — only turns/challenges that are
   actually yours. */
(function(){
  if(window.__jjhqTurnToast)return;window.__jjhqTurnToast=1;
  var EP="https://script.google.com/macros/s/AKfycbwIwraL5SWYUls0aAGbZPjsFCDvQKFrQrSJ4E74FXU-_ck3P5h6KdPRjDB1FyPTzkjVZg/exec";
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function myName(){return (lsGet("jjhq_player_name")||"").trim().split(/\s+/)[0].slice(0,15)}
  function eq(a,b){return !!a&&!!b&&String(a).toLowerCase()===String(b).toLowerCase()}
  function metaOf(row){var m=row&&row.meta;if(typeof m==="string"){try{m=JSON.parse(m)}catch(e){m=null}}return m||{}}
  function fetchBoard(board,days){
    return fetch(EP+"?game=progressive-drawing-game&board="+encodeURIComponent(board)+
      "&limit=500&since="+new Date(Date.now()-(days||21)*864e5).toISOString().slice(0,10)+
      "&_="+Date.now()).then(function(r){return r.json()})
      .then(function(d){return (d&&d.scores)||[]}).catch(function(){return null});
  }
  var seg=location.pathname.split("/").filter(Boolean);
  if(seg[seg.length-1]==="index.html")seg.pop();
  var pageSlug=seg[seg.length-1]||"";
  if(pageSlug==="JJHQ-games"||pageSlug==="404.html")pageSlug="";
  var base=pageSlug?"../":"";
  function dismissed(){
    try{return JSON.parse(lsGet("jjhq_turn_dismissed")||"[]")||[]}catch(e){return[]}
  }
  function dismissKey(key){
    var d=dismissed();if(d.indexOf(key)<0)d.push(key);
    lsSet("jjhq_turn_dismissed",JSON.stringify(d.slice(-120)));
  }
  function muted(){
    try{return JSON.parse(lsGet("jjhq_reminder_muted")||"[]")||[]}catch(e){return[]}
  }
  function muteKey(key){
    if(!key)return;
    var d=muted();if(d.indexOf(key)<0)d.push(key);
    lsSet("jjhq_reminder_muted",JSON.stringify(d.slice(-120)));
  }
  var ICONS={
    "connect-four":'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="34" cy="38" r="30" fill="#1f9d63" stroke="#fff" stroke-width="5"/><circle cx="34" cy="42" r="16" fill="#ffd9b3"/><path d="M18 34 Q34 12 52 30 L48 40 Q34 28 20 42Z" fill="#128a4c"/><circle cx="28" cy="44" r="2.6" fill="#222"/><circle cx="40" cy="44" r="2.6" fill="#222"/><path d="M28 52 Q34 57 40 52" stroke="#8a4b1d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="68" cy="64" r="30" fill="#e23b3b" stroke="#fff" stroke-width="5"/><circle cx="68" cy="62" r="16" fill="#ffd9b3"/><path d="M52 58 Q68 36 86 54 L82 64 Q68 52 54 66Z" fill="#c62828"/><path d="M54 74 Q68 92 82 74 Q76 66 68 70 Q60 66 54 74Z" fill="#fff7ea"/><circle cx="62" cy="64" r="2.6" fill="#222"/><circle cx="74" cy="64" r="2.6" fill="#222"/></svg>',
    "north-pole-battleships":'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 68 L62 68 Q86 68 94 56 L84 82 Q50 92 18 82Z" fill="#315b7d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M8 76 Q50 86 88 70 L84 82 Q50 92 18 82Z" fill="#c0392b"/><rect x="34" y="42" width="24" height="18" rx="4" fill="#d7e3ee" stroke="#fff" stroke-width="3"/><rect x="40" y="48" width="12" height="6" rx="3" fill="#123a52"/><path d="M46 42 L46 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M46 14 L70 21 L46 29Z" fill="#e2574c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="62" y="52" width="20" height="9" rx="4" transform="rotate(-18 62 56)" fill="#26313d"/><circle cx="28" cy="74" r="4" fill="#ffe9a8"/><circle cx="44" cy="77" r="4" fill="#ffe9a8"/><circle cx="60" cy="77" r="4" fill="#ffe9a8"/></svg>'
  };
  function ensureStyle(){
    if(document.getElementById("jjhq-turn-style"))return;
    var st=document.createElement("style");st.id="jjhq-turn-style";
    st.textContent=
     "#jjhq-turn-toast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;"+
     "transform:translateX(-50%);width:min(94vw,460px);box-sizing:border-box;z-index:100000;"+
     "display:flex;align-items:center;gap:12px;padding:13px 58px 13px 14px;border-radius:24px;"+
     /* Per-game colours (James, 25 Dec): the WHOLE toast saturated
        in its game's colours, matching the bell rows — Battleships
        bright navy→teal with red hull stripe, Connect Four elf
        green with Santa-red end section, neither like the warm
        purple-pink hello toast. Base = battleships. */
     "background:linear-gradient(118deg,#063a75 0%,#0873c4 52%,#00b3b8 100%);color:#fff;"+
     "border:3.5px solid #4fe3ff;border-left:11px solid #ff4d4d;"+
     "box-shadow:0 18px 44px rgba(0,140,200,.6),"+
     "0 0 0 0 rgba(255,209,102,.75);font-family:'Baloo 2',system-ui,sans-serif;"+
     "animation:jjhqTurnIn .45s cubic-bezier(.3,1.4,.4,1),jjhqTurnPulse 1.6s ease-in-out .5s 3}"+
     "#jjhq-turn-toast.tt-connect4{background:linear-gradient(118deg,#067a3a 0%,#0cb35c 60%,#e23b3b 60.5%,#c81e1e 100%);"+
     "border-color:#7dffb0;border-left-color:#e23b3b;box-shadow:0 18px 44px rgba(10,170,80,.6),0 0 0 0 rgba(255,209,102,.75)}"+
     "#jjhq-turn-toast .tt-icon{position:relative}"+
     "#jjhq-turn-toast .tt-bang{position:absolute;top:-10px;right:-10px;width:30px;height:30px;"+
     "border-radius:50%;background:linear-gradient(160deg,#ffe066,#ffb703);"+
     "border:3px solid #fff;color:#7a2c00;font-size:21px;font-weight:900;line-height:25px;"+
     "text-align:center;box-shadow:0 4px 10px rgba(20,10,0,.5);"+
     "animation:jjhqBang 1.5s ease-in-out infinite}"+
     "@keyframes jjhqBang{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(1.16) rotate(4deg)}}"+
     "@media (prefers-reduced-motion:reduce){#jjhq-turn-toast .tt-bang{animation:none}}"+
     "@keyframes jjhqTurnIn{from{transform:translate(-50%,-28px) scale(.94);opacity:0}"+
     "to{transform:translate(-50%,0) scale(1);opacity:1}}"+
     "@keyframes jjhqTurnPulse{0%,100%{box-shadow:0 18px 44px rgba(40,0,20,.55),0 0 0 0 rgba(255,209,102,.0)}"+
     "50%{box-shadow:0 18px 44px rgba(40,0,20,.55),0 0 0 9px rgba(255,209,102,.35)}}"+
     "#jjhq-turn-toast .tt-icon{flex:0 0 58px;width:58px;height:58px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.35))}"+
     "#jjhq-turn-toast .tt-icon svg{width:100%;height:100%;display:block}"+
     "#jjhq-turn-toast .tt-main{flex:1 1 auto;min-width:0}"+
     "#jjhq-turn-toast .tt-title{font-size:23px;font-weight:900;line-height:1.05;"+
     "text-shadow:0 2px 0 rgba(0,0,0,.25)}"+
     "#jjhq-turn-toast .tt-sub{font-size:15.5px;font-weight:800;line-height:1.25;margin-top:2px;overflow-wrap:break-word}"+
     "#jjhq-turn-toast .tt-note{font-size:13px;font-weight:700;line-height:1.25;opacity:.92;margin-top:1px}"+
     "#jjhq-turn-toast .tt-go{display:inline-flex;align-items:center;min-height:48px;margin-top:9px;"+
     "padding:10px 16px;border-radius:999px;border:2.5px solid #fff;background:linear-gradient(180deg,#ffe066,#ffb703);color:#5b2c00;text-decoration:none;"+
     "font-size:16px;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.25);white-space:nowrap}"+
     "#jjhq-turn-toast .tt-go:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.25)}"+
     "#jjhq-turn-toast .tt-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-left:-70px;width:calc(100% + 70px)}"+
     "#jjhq-turn-toast .tt-actions .tt-go,#jjhq-turn-toast .tt-actions .tt-mute{flex:1 1 auto;justify-content:center;text-align:center}"+
     "#jjhq-turn-toast .tt-mute{display:inline-flex;align-items:center;min-height:48px;margin-top:9px;"+
     "padding:10px 14px;border-radius:999px;border:2.5px solid #ff4d5e;"+
     "background:#fff;color:#b3122e;font:inherit;font-size:15px;font-weight:900;"+
     "box-shadow:0 4px 0 rgba(10,4,30,.4);"+
     "cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}"+
     "#jjhq-turn-toast .tt-mute:active{transform:scale(.96)}"+
     "#jjhq-turn-toast .tt-x{position:absolute;top:7px;right:7px;width:44px;height:44px;"+
     "border:2.5px solid rgba(10,4,30,.25);"+
     "border-radius:50%;background:#fff;color:#241743;font-size:19px;font-weight:900;"+
     "box-shadow:0 3px 0 rgba(10,4,30,.4);"+
     "cursor:pointer;-webkit-tap-highlight-color:transparent}"+
     "@media (max-width:380px){#jjhq-turn-toast{gap:9px;padding:11px 52px 11px 11px}"+
     "#jjhq-turn-toast .tt-icon{flex-basis:46px;width:46px;height:46px}"+
     "#jjhq-turn-toast .tt-title{font-size:20px}#jjhq-turn-toast .tt-sub{font-size:14px}"+
     "#jjhq-turn-toast .tt-go{padding:9px 11px;font-size:14.5px}"+
     "#jjhq-turn-toast .tt-actions{margin-left:-55px;width:calc(100% + 55px)}"+
     "#jjhq-turn-toast .tt-mute{padding:9px 10px;font-size:14px}}"+
     "@media (prefers-reduced-motion:reduce){#jjhq-turn-toast{animation:none}}";
    document.head.appendChild(st);
  }
  var current=null,queue=[];
  function render(){
    var old=document.getElementById("jjhq-turn-toast");
    if(old)old.parentNode.removeChild(old);
    if(!current)return;
    if(!document.body){document.addEventListener("DOMContentLoaded",render);return}
    ensureStyle();
    var a=current,card=document.createElement("div");
    card.id="jjhq-turn-toast";card.setAttribute("role","alert");
    if(a.game==="connect-four")card.className="tt-connect4";
    card.setAttribute("aria-label",a.title+" "+a.sub+" "+a.note);
    var icon=document.createElement("div");icon.className="tt-icon";
    /* Your-turn ! marker: turns/challenges/reminders only, never
       awaiting-sent or notices. */
    icon.innerHTML=(ICONS[a.game]||"")+
      (!a.awaiting&&!a.notice?'<span class="tt-bang" aria-hidden="true">!</span>':"");
    var main=document.createElement("div");main.className="tt-main";
    var t=document.createElement("div");t.className="tt-title";t.textContent=a.title;
    var s=document.createElement("div");s.className="tt-sub";s.textContent=a.sub;
    var n=document.createElement("div");n.className="tt-note";n.textContent=a.note;
    main.appendChild(t);main.appendChild(s);main.appendChild(n);
    var actions=document.createElement("div");actions.className="tt-actions";
    var go=document.createElement("a");go.className="tt-go";go.href=a.href;
    go.textContent=a.notice?"Open games ›":a.challenge?"Open game ›":"Play now ›";
    go.addEventListener("click",function(){dismissKey(a.key);window.__jjhqDismissSound&&window.__jjhqDismissSound()});
    actions.appendChild(go);
    if(a.notice){main.appendChild(actions);
      var x0=document.createElement("button");x0.className="tt-x";x0.type="button";
      x0.textContent="✕";x0.setAttribute("aria-label","Dismiss this notice");
      x0.addEventListener("click",function(e){
        e.stopPropagation();dismissKey(a.key);window.__jjhqDismissSound&&window.__jjhqDismissSound();current=null;
        var d=dismissed();queue=queue.filter(function(q){return d.indexOf(q.key)<0});
        current=queue.shift()||null;render();});
      card.appendChild(icon);card.appendChild(main);card.appendChild(x0);
      document.body.appendChild(card);return}
    var mute=document.createElement("button");mute.className="tt-mute";mute.type="button";
    mute.textContent="🔕 Mute turn";
    mute.setAttribute("aria-label","Mute reminders for this turn");
    mute.addEventListener("click",function(e){
      e.stopPropagation();muteKey(a.muteKey);dismissKey(a.key);window.__jjhqDismissSound&&window.__jjhqDismissSound();current=null;
      var d=dismissed(),mu=muted();
      queue=queue.filter(function(q){
        return d.indexOf(q.key)<0&&mu.indexOf(q.muteKey)<0});
      current=queue.shift()||null;render();
    });
    actions.appendChild(mute);
    main.appendChild(actions);
    var x=document.createElement("button");x.className="tt-x";x.type="button";
    x.textContent="✕";x.setAttribute("aria-label","Dismiss this turn reminder");
    x.addEventListener("click",function(e){
      e.stopPropagation();dismissKey(a.key);window.__jjhqDismissSound&&window.__jjhqDismissSound();current=null;
      var d=dismissed();queue=queue.filter(function(q){return d.indexOf(q.key)<0});
      current=queue.shift()||null;render();
    });
    card.appendChild(icon);card.appendChild(main);card.appendChild(x);
    document.body.appendChild(card);
  }
  function connectAlerts(me){
    return fetchBoard("connect4").then(function(rows){
      if(!rows)return null;
      var games={};
      rows.slice().sort(function(a,b){
        return String(a.played_at).localeCompare(String(b.played_at));
      }).forEach(function(row){
        var m=metaOf(row);if(!m.gid)return;
        if(m.t==="create"&&!games[m.gid])games[m.gid]={
          gid:m.gid,host:row.name,target:m.target||null,guest:null,
          moves:[],over:null,created:row.played_at,test:!!m.test};
        var g=games[m.gid];if(!g)return;if(m.test)g.test=true;
        if(!g.reminders)g.reminders=[];
        if(m.t==="join"&&!g.guest&&!eq(row.name,g.host)&&(!g.target||eq(g.target,row.name)))g.guest=row.name;
        if(m.t==="move")g.moves.push({by:row.name,col:m.col,n:m.n,at:row.played_at});
        if(m.t==="cancel"&&eq(row.name,g.host)&&!g.over){
          g.over="cancelled";g.deletedBy=row.name;g.deletedAt=row.played_at}
        if(m.t==="resign"&&!g.over)g.over="resign";
        if(m.t==="decline"&&!g.over){
          g.over="declined";g.deletedBy=row.name;g.deletedAt=row.played_at}
        if(m.t==="delete"&&!g.over&&(eq(row.name,g.host)||
            eq(row.name,g.guest)||eq(row.name,g.target))){
          g.over="deleted";g.deletedBy=row.name;g.deletedAt=row.played_at}
        if(m.t==="remind")g.reminders.push({by:row.name,to:m.to||null,at:row.played_at,n:m.n});
      });
      function isTest(n){var s=String(n||"").trim().toLowerCase();
        return s==="test"||s==="testelf"||s==="testsanta"||s==="muse test"}
      function hasWin(b){
        var dirs=[[0,1],[1,0],[1,1],[1,-1]];
        for(var r=0;r<6;r++)for(var c=0;c<7;c++){var v=b[r][c];if(!v)continue;
          for(var d=0;d<4;d++){var ok=true;
            for(var k=1;k<4;k++){var rr=r+dirs[d][0]*k,cc=c+dirs[d][1]*k;
              if(rr<0||rr>=6||cc<0||cc>=7||b[rr][cc]!==v){ok=false;break}}
            if(ok)return true}}
        return false;
      }
      var alerts=[],ongoing=[],hist=[];
      Object.keys(games).forEach(function(k){
        var g=games[k];
        if(g.test||isTest(g.host)||isTest(g.guest)||isTest(g.target))return;
        var seen={},mv=[];
        g.moves.sort(function(a,b){return a.n-b.n}).forEach(function(m){
          if(!seen[m.n]){seen[m.n]=1;mv.push(m)}});
        g.moves=mv;
        /* Turn history (James, 25 Dec): every opponent move that made
           it your turn is a notification-history entry, even if you
           played it via the toast and never opened the bell — so
           View all shows past turn requests, retroactively too. */
        if(g.guest&&(eq(g.host,me)||eq(g.guest,me))){
          var hopp=eq(g.host,me)?g.guest:g.host;
          g.moves.forEach(function(m,i){
            if(eq(m.by,hopp))hist.push({key:"c4:"+g.gid+":turn:"+(i+1),
              game:"connect-four",gid:g.gid,opp:hopp,challenge:false,
              when:Date.parse(m.at)||0,title:"Your turn!",
              sub:"Connect Four vs "+hopp,
              href:base+"connect-four/?game="+encodeURIComponent(g.gid),
              histOnly:true});});}
        if(!g.guest&&g.target&&eq(g.target,me))
          hist.push({key:"c4:"+g.gid+":challenge:"+g.moves.length,
            game:"connect-four",gid:g.gid,opp:g.host,challenge:true,
            when:Date.parse(g.created)||0,title:"Challenge waiting!",
            sub:g.host+" challenged you to Connect Four",
            href:base+"connect-four/?challenge="+encodeURIComponent(g.gid),
            histOnly:true});
        if(!g.guest&&!g.over&&Date.now()-Date.parse(g.created)>48*3600*1000)g.over="expired";
        if(g.over){
          var involved=eq(g.host,me)||eq(g.guest,me)||eq(g.target,me);
          var dat=Date.parse(g.deletedAt)||0;
          if(g.deletedBy&&!eq(g.deletedBy,me)&&involved&&
             !(g.over==="cancelled"&&!g.guest&&!eq(g.target,me))&&
             (!dat||Date.now()-dat<=7*24*3600*1000)){
            alerts.push({key:"c4:"+g.gid+":"+g.over+":"+g.deletedAt,
              muteKey:"c4-notice:"+g.gid+":"+g.deletedAt,notice:true,
              game:"connect-four",challenge:true,when:dat,
              title:g.over==="declined"?"Challenge declined":"Game deleted",
              sub:g.deletedBy+(g.over==="declined"
                ?" declined your Connect Four challenge"
                :" deleted your Connect Four game"),
              note:"It has been taken off your games.",
              href:base+"connect-four/"});
          }
          return;
        }
        var board=[],r,c;
        for(r=0;r<6;r++)board.push([0,0,0,0,0,0,0]);
        var turn=g.host,valid=true;
        for(var i=0;i<g.moves.length;i++){
          var m=g.moves[i],row=-1;
          for(r=5;r>=0;r--)if(!board[r][m.col]){row=r;break}
          if(!eq(m.by,turn)||row<0){valid=false;break}
          board[row][m.col]=eq(m.by,g.host)?1:2;
          turn=eq(turn,g.host)?(g.guest||g.target):g.host;
        }
        if(!valid||hasWin(board)||g.moves.length>=42)return;
        var when=Date.parse(g.moves.length?g.moves[g.moves.length-1].at:g.created)||Date.parse(g.created)||0;
        var isChallenge=!g.guest&&g.target&&eq(g.target,me)&&g.moves.length>0;
        if(!g.guest&&eq(g.host,me)){
          ongoing.push({game:"connect-four",gid:g.gid,opp:g.target||"Anyone",
            state:"awaiting",when:when,seq:g.moves.length,
            href:base+"connect-four/?game="+encodeURIComponent(g.gid)});
          if(!g.target)return;
          alerts.push({key:"c4:"+g.gid+":awaiting",muteKey:"c4:"+g.gid+":await",
            game:"connect-four",gid:g.gid,opp:g.target,challenge:true,awaiting:true,when:when,
            title:"Challenge sent",sub:"Connect Four vs "+g.target,
            note:"Waiting for them to accept.",href:base+"connect-four/?game="+encodeURIComponent(g.gid)});
          return;}
        var isTurn=g.guest&&(eq(g.host,me)||eq(g.guest,me))&&eq(turn,me);
        var opp=isChallenge?g.host:(eq(g.host,me)?g.guest:g.host);
        if(g.guest&&(eq(g.host,me)||eq(g.guest,me)))
          ongoing.push({game:"connect-four",gid:g.gid,opp:opp,
            state:isTurn?"your-turn":"their-turn",when:when,
            seq:g.moves.length,
            href:base+"connect-four/?game="+encodeURIComponent(g.gid)});
        else if(isChallenge)
          ongoing.push({game:"connect-four",gid:g.gid,opp:opp,
            state:"challenge",when:when,seq:g.moves.length,
            href:base+"connect-four/?challenge="+encodeURIComponent(g.gid)});
        if(!isChallenge&&!isTurn)return;
        var muteK="c4:"+g.gid+":"+g.moves.length;
        var rems=(g.reminders||[]).filter(function(r){
          return eq(r.by,opp)&&eq(r.to,me)&&(r.n==null||r.n===g.moves.length);
        }).sort(function(a,b){return String(a.at).localeCompare(String(b.at))});
        if(rems.length){
          var latest=rems[rems.length-1];
          alerts.push({key:"c4:"+g.gid+":remind:"+rems.length+":"+latest.at,
            muteKey:muteK,reminder:true,game:"connect-four",gid:g.gid,opp:opp,
            challenge:isChallenge,when:Date.parse(latest.at)||when,
            title:opp+" reminded you!",
            sub:isChallenge?("Connect Four challenge vs "+opp)
              :("Your turn in Connect Four vs "+opp),
            note:"Reminder #"+rems.length+" for this turn — they're waiting.",
            href:base+"connect-four/?"+(isChallenge?"challenge=":"game=")+
              encodeURIComponent(g.gid)});
        }else if(isChallenge){
          alerts.push({key:"c4:"+g.gid+":challenge:"+g.moves.length,
            muteKey:muteK,game:"connect-four",gid:g.gid,opp:opp,challenge:true,when:when,
            title:"Challenge waiting!",
            sub:g.host+" challenged you to Connect Four",
            note:"Accept or deny — they're waiting.",
            href:base+"connect-four/?challenge="+encodeURIComponent(g.gid)});
        }else{
          alerts.push({key:"c4:"+g.gid+":turn:"+g.moves.length,
            muteKey:muteK,game:"connect-four",gid:g.gid,opp:opp,challenge:false,when:when,
            title:"Your turn!",
            sub:"Connect Four vs "+opp,
            note:"They're waiting for your move.",
            href:base+"connect-four/?game="+encodeURIComponent(g.gid)});
        }
      });
      return {alerts:alerts,ongoing:ongoing,history:hist};
    });
  }
  function battleshipAlerts(me){
    /* Same test-name purge as the Battleships lobby (James, 25 Dec):
       a vs Test battle showed in homepage Ongoing but was purged
       inside the game — homepage filtered only "TestCaptain". */
    function isBsTest(n){return !!n&&/^(testcaptain|test|grinch|captain ?grinch)$/i.test(String(n).trim())}
    return fetchBoard("bs-lobby",60).then(function(rows){
      if(!rows)return null;
      var cand={},notices=[];
      function ensure(id){if(!cand[id])cand[id]={id:id,from:null,to:null,
        joinedBy:null,ended:false,created:0};return cand[id]}
      rows.slice().sort(function(a,b){
        return String(a.played_at).localeCompare(String(b.played_at));
      }).forEach(function(r){
        var m=metaOf(r);if(!m.id||m.test||isBsTest(m.from)||isBsTest(m.to))return;var g=ensure(m.id);
        if(m.t==="create"){g.from=m.from;g.to=m.to||null;
          g.created=Date.parse(r.played_at)||g.created}
        if(m.t==="join"){g.joinedBy=m.from;if(!g.from)g.from=m.to||null}
        if(m.t==="retract"||m.t==="decline"||m.t==="delete"){
          g.ended=true;
          var at=Date.parse(r.played_at)||0;
          if(eq(m.to,me)&&!eq(m.from,me)&&
             (!at||Date.now()-at<=7*24*3600*1000)){
            notices.push({key:"bs:"+m.id+":"+m.t+":"+r.played_at,
              muteKey:"bs-notice:"+m.id+":"+r.played_at,notice:true,
              game:"north-pole-battleships",challenge:true,when:at,
              title:m.t==="decline"?"Challenge declined":"Battle deleted",
              sub:m.from+(m.t==="decline"
                ?" declined your Battleships challenge"
                :" deleted your Battleships battle"),
              note:"It has been taken off your battles.",
              href:base+"north-pole-battleships/"});
          }
        }
        if(m.t==="remind"){if(!g.reminders)g.reminders=[];
          g.reminders.push({from:m.from,to:m.to||null,seq:m.seq||0,at:r.played_at})}
      });
      try{
        var local=JSON.parse(lsGet("jjhq_bs_games")||"{}")||{};
        var deletedBs=[];
        try{deletedBs=JSON.parse(lsGet("jjhq_bs_deleted")||"[]")||[]}catch(e){}
        Object.keys(local).forEach(function(id){
          var lg=local[id]||{};
          if(lg.ai||lg.test||isBsTest(lg.opp)||isBsTest(lg.turn)||isBsTest(lg.winner)||deletedBs.indexOf(id)>=0)return;
          var g=ensure(id);
          if(!g.created)g.created=lg.created||0;
          g.localOpp=lg.opp||null;g.localRole=lg.role||null;
          g.localTurn=lg.turn||null;g.localWinner=lg.winner||null;
          g.localSeq=lg.seq||0;g.localWaiting=!!lg.waiting;
          /* oppFleet is deliberately not persisted for human games,
             so joined-ness must not depend on it (the old fallback
             on lg.oppFleet could never fire) */
          g.localJoined=!!(lg.joined||lg.oppFleet||(lg.seq||0)>0
            ||(lg.myShots&&lg.myShots.length)
            ||(lg.oppShots&&lg.oppShots.length)||lg.winner);
          if(g.localJoined&&lg.opp&&lg.opp!=="Anyone"&&!g.joinedBy
             &&lg.role==="creator")g.joinedBy=lg.opp;
          if(lg.role==="creator"&&!g.from){g.from=me;
            if(!g.to&&lg.opp&&lg.opp!=="Anyone")g.to=lg.opp}
          if(lg.role==="joiner"&&!g.from&&lg.opp)g.from=lg.opp;
          if(lg.role==="joiner"&&!lg.fleet&&!g.localJoined&&!g.to)g.to=me;
        });
      }catch(e){}
      var list=Object.keys(cand).map(function(id){return cand[id]}).filter(function(g){
        if(g.ended)return false;
        var mine=eq(g.from,me)||eq(g.to,me)||eq(g.joinedBy,me)||!!g.localOpp;
        if(!mine)return false;
        if(!g.joinedBy&&g.created&&Date.now()-g.created>7*24*3600*1000)return false;
        return true;
      }).sort(function(a,b){return b.created-a.created}).slice(0,20);
      return Promise.all(list.map(function(g){
        return fetchBoard("bs-"+g.id,60).then(function(brows){
          if(!brows)return null;
          var create=null,join=null,latest=null,latestAt=0;
          brows.slice().sort(function(a,b){
            return String(a.played_at).localeCompare(String(b.played_at));
          }).forEach(function(r){
            var m=metaOf(r);
            if(m.test||isBsTest(m.from)||isBsTest(m.by)||isBsTest(m.to))return;
            if(m.t==="create")create=m;
            if(m.t==="join")join=m;
            if(m.t==="move"&&(!latest||(m.seq||0)>=(latest.seq||0))){latest=m;latestAt=Date.parse(r.played_at)||latestAt}
          });
          var creator=(create&&create.from)||g.from
            ||(g.localRole==="creator"?me:g.localOpp);
          var joined=!!(join||g.joinedBy||g.localJoined||latest);
          var joiner=(join&&join.from)||g.joinedBy
            ||(joined?(eq(creator,me)?(g.localOpp||g.to):me):null);
          var opp=eq(creator,me)?(joiner||g.to||g.localOpp):creator;
          if(!opp)opp=g.localOpp;
          if(isBsTest(opp)||isBsTest(creator)||isBsTest(joiner))return null;
          var hist=[];
          brows.forEach(function(r){var m=metaOf(r);
            if(m.test||isBsTest(m.from)||isBsTest(m.by)||isBsTest(m.to))return;
            if(m.t==="move"&&!eq(m.by,me)&&eq(m.turn,me))
              hist.push({key:"bs:"+g.id+":turn:"+(m.seq||0),
                game:"north-pole-battleships",gid:g.id,opp:opp,
                challenge:false,when:Date.parse(r.played_at)||0,
                title:"Your turn!",sub:"Battleships vs "+opp,
                href:base+"north-pole-battleships/?game="+
                  encodeURIComponent(g.id),histOnly:true});});
          if(!joined&&g.to&&eq(g.to,me))
            hist.push({key:"bs:"+g.id+":challenge",
              game:"north-pole-battleships",gid:g.id,opp:opp,
              challenge:true,when:g.created||0,title:"Challenge waiting!",
              sub:opp+" challenged you to Battleships",
              href:base+"north-pole-battleships/?game="+
                encodeURIComponent(g.id),histOnly:true});
          function wrap(alert,state){
            return {alert:alert,history:hist,
              ongoing:state?{game:"north-pole-battleships",gid:g.id,
                opp:(opp==="your opponent"?"Anyone":opp),state:state,when:latestAt||g.created||0,
                seq:latest?(latest.seq||0):0,
                href:base+"north-pole-battleships/?game="+
                  encodeURIComponent(g.id)}:null};}
          if(!opp||opp==="Anyone")opp="your opponent";
          var seq=latest?(latest.seq||0):0;
          var winner=(latest&&latest.winner)
            ||((g.localSeq||0)>=seq?g.localWinner:null);
          if(winner)return wrap(null,null);
          var isChallenge=!joined&&((g.to&&eq(g.to,me))
            ||g.localRole==="joiner");
          if(!joined&&eq(creator,me)){
            var awaitOpp=g.to||(opp!=="your opponent"?opp:null);
            if(!awaitOpp)return wrap(null,"awaiting");
            return wrap({key:"bs:"+g.id+":awaiting",muteKey:"bs:"+g.id+":await",
              game:"north-pole-battleships",gid:g.id,opp:awaitOpp,challenge:true,awaiting:true,
              when:g.created||0,title:"Challenge sent",
              sub:"Battleships vs "+awaitOpp,note:"Waiting for them to join.",
              href:base+"north-pole-battleships/?game="+encodeURIComponent(g.id)},"awaiting");}
          /* Turn: server latest move wins, except (a) my local seq is
             ahead (my move post still landing — homepage must not
             keep saying "your turn" after I fired), and (b) the
             recorded turn name is neither player (renamed captain)
             — then derive by elimination from who fired + result:
             hit shoots again, salvo always passes, radar stays. */
          var turn=null;
          if((g.localSeq||0)>seq&&g.localTurn)turn=g.localTurn;
          else if(latest&&latest.turn
            &&(eq(latest.turn,me)||eq(latest.turn,opp)))turn=latest.turn;
          else if(latest&&latest.by
            &&(eq(latest.by,me)||eq(latest.by,opp))){
            var last=latest.last||{};
            var stays=last.w==="radar"
              ||(last.w!=="salvo"&&last.r==="hit");
            turn=stays?latest.by:(eq(latest.by,me)?opp:me);
          }
          else if(!latest&&joiner)turn=joiner;
          else if(g.localTurn)turn=g.localTurn;
          var isTurn=joined&&eq(turn,me);
          if(!isChallenge&&!isTurn)
            return wrap(null,joined?"their-turn":"awaiting");
          var muteK="bs:"+g.id+":"+Math.max(seq,g.localSeq||0);
          var rems=(g.reminders||[]).filter(function(r){
            return eq(r.from,opp)&&eq(r.to,me)&&(r.seq||0)===seq;
          }).sort(function(a,b){return String(a.at).localeCompare(String(b.at))});
          if(rems.length){
            var lastRem=rems[rems.length-1];
            return wrap({key:"bs:"+g.id+":remind:"+rems.length+":"+lastRem.at,
              muteKey:muteK,reminder:true,game:"north-pole-battleships",gid:g.id,opp:opp,
              challenge:isChallenge,when:Date.parse(lastRem.at)||g.created||0,
              title:opp+" reminded you!",
              sub:isChallenge?("Battleships challenge vs "+opp)
                :("Your turn in Battleships vs "+opp),
              note:"Reminder #"+rems.length+" for this turn — they're waiting.",
              href:base+"north-pole-battleships/?game="+encodeURIComponent(g.id)},
              isChallenge?"challenge":"your-turn");
          }
          if(isChallenge){
            return wrap({key:"bs:"+g.id+":challenge",muteKey:muteK,
              game:"north-pole-battleships",gid:g.id,opp:opp,
              challenge:true,when:g.created||0,title:"Challenge waiting!",
              sub:opp+" challenged you to Battleships",
              note:"Hide your fleet to begin.",
              href:base+"north-pole-battleships/?game="+encodeURIComponent(g.id)},"challenge");
          }
          return wrap({key:"bs:"+g.id+":turn:"+seq,muteKey:muteK,
            game:"north-pole-battleships",gid:g.id,opp:opp,challenge:false,when:latestAt||g.created||0,
            title:"Your turn!",sub:"Battleships vs "+opp,
            note:"They're waiting for you to fire.",
            href:base+"north-pole-battleships/?game="+encodeURIComponent(g.id)},"your-turn");
        });
      })).then(function(found){
        var out={alerts:notices.slice(),ongoing:[],history:[]};
        found.forEach(function(f){if(!f)return;
          if(f.alert)out.alerts.push(f.alert);
          if(f.ongoing)out.ongoing.push(f.ongoing);
          out.history=out.history.concat(f.history||[]);});
        return out;
      });
    });
  }
  var polling=false;
  function poll(){
    if(polling||document.hidden)return;
    var me=myName();if(!me)return;
    polling=true;
    /* Publish each game's ongoing rows the moment its fetch lands,
       merged with the other game's cached rows — waiting for both
       (Battleships = lobby + a fetch per battle) made Ongoing games
       stagger in seconds late (James, 25 Dec). */
    var partial={};
    function publishPartial(game,res){
      if(!res)return;
      partial[game]=res.ongoing||[];
      var cached=[];
      try{cached=JSON.parse(lsGet("jjhq_ongoing_cache")||"[]")||[]}catch(e){}
      var merged=[];
      ["connect-four","north-pole-battleships"].forEach(function(g){
        merged=merged.concat(partial[g]||
          cached.filter(function(a){return a.game===g}));});
      window.__jjhqOngoing=merged;
      try{lsSet("jjhq_ongoing_cache",JSON.stringify(merged))}catch(e){}
      try{document.dispatchEvent(new CustomEvent("jjhq-alerts"))}catch(e){}
    }
    var c4p=connectAlerts(me).then(function(r){publishPartial("connect-four",r);return r});
    var bsp=battleshipAlerts(me).then(function(r){publishPartial("north-pole-battleships",r);return r});
    Promise.all([c4p,bsp]).then(function(res){
      if(res[0]===null&&res[1]===null)return;
      var alerts=[],ongoing=[],hist=[];
      res.forEach(function(r){if(!r)return;
        alerts=alerts.concat(r.alerts||[]);
        ongoing=ongoing.concat(r.ongoing||[]);
        hist=hist.concat(r.history||[]);});
      /* Drop stale test-game rows already cached on a phone. */
      function isTestOpp(a){var s=String((a&&a.opp)||"").trim().toLowerCase();
        return s==="test"||s==="testcaptain"||s==="grinch"||s==="captain grinch"||
          s==="captaingrinch"||s==="testelf"||s==="testsanta"||s==="muse test"}
      alerts=alerts.filter(function(a){return !isTestOpp(a)});
      ongoing=ongoing.filter(function(a){return !isTestOpp(a)});
      hist=hist.filter(function(a){return !isTestOpp(a)});
      window.__jjhqActionAlerts=alerts;
      window.__jjhqOngoing=ongoing;
      /* Which games' data is fresh this poll — auto-remove only
         reconciles those, so a failed fetch never clears a live
         notification (James, 25 Dec). */
      window.__jjhqAlertsFresh={"connect-four":res[0]!==null,
        "north-pole-battleships":res[1]!==null};
      try{localStorage.setItem("jjhq_bell_cache",JSON.stringify(alerts))}catch(e){}
      try{localStorage.setItem("jjhq_ongoing_cache",JSON.stringify(ongoing))}catch(e){}
      /* Turn/challenge history lands in the bell history from ANY
         page (James, 25 Dec), so View all keeps past requests even
         when they were played straight from the toast. */
      try{
        var old=JSON.parse(lsGet("jjhq_bell_history")||"[]")||[];
        var byK={};old.forEach(function(a){byK[a.key]=a});
        hist.concat(alerts).forEach(function(a){
          if(!a.key||Date.now()-(a.when||0)>14*864e5)return;
          if(!byK[a.key])byK[a.key]={key:a.key,game:a.game,title:a.title,
            sub:a.sub||a.note||"",href:a.href,when:a.when||0,
            challenge:!!a.challenge,awaiting:!!a.awaiting,
            notice:!!a.notice,gid:a.gid||"",opp:a.opp||"",
            histOnly:!!a.histOnly};});
        var merged=Object.keys(byK).map(function(k){return byK[k]})
          .filter(function(a){return !isTestOpp(a)&&Date.now()-(a.when||0)<=14*864e5})
          .sort(function(a,b){return (b.when||0)-(a.when||0)}).slice(0,40);
        lsSet("jjhq_bell_history",JSON.stringify(merged));
        /* Auto-remove (James, 25 Dec): once action has actually
           been taken on a game — you played your turn, accepted or
           denied the challenge, the opponent joined/declined/
           deleted, the game ended — that notification is gone by
           itself: dismissed + read here, so the popup and badge
           clear without a manual ✕, even from the instant-paint
           cache on the next load. It stays in View all history.
           Only games whose fetch succeeded this poll reconcile. */
        var fresh=window.__jjhqAlertsFresh||{};
        var currentKeys={};
        alerts.forEach(function(a){if(a.key)currentKeys[a.key]=1});
        var autoGone=[];
        merged.forEach(function(a){
          if(a.key&&fresh[a.game]&&!currentKeys[a.key])autoGone.push(a.key);});
        if(autoGone.length){
          var dis={},rd={};
          try{dis=JSON.parse(lsGet("jjhq_bell_dismissed")||"{}")||{}}catch(e){}
          try{rd=JSON.parse(lsGet("jjhq_bell_read")||"{}")||{}}catch(e){}
          var newly=0,nowMs=Date.now();
          autoGone.forEach(function(k){
            if(!dis[k]){dis[k]=nowMs;newly++;}
            if(!rd[k])rd[k]=nowMs;});
          function cap(o){var ks=Object.keys(o).sort(function(a,b){return o[b]-o[a]}).slice(0,500);
            var out={};ks.forEach(function(k){out[k]=o[k]});return out;}
          lsSet("jjhq_bell_dismissed",JSON.stringify(cap(dis)));
          lsSet("jjhq_bell_read",JSON.stringify(cap(rd)));
          var td=dismissed();
          autoGone.forEach(function(k){if(td.indexOf(k)<0)td.push(k);});
          lsSet("jjhq_turn_dismissed",JSON.stringify(td.slice(-120)));
          window.__jjhqAutoRemoved=(window.__jjhqAutoRemoved||0)+newly;
        }
      }catch(e){}
      try{document.dispatchEvent(new CustomEvent("jjhq-alerts"))}catch(e){}
      var d=dismissed(),mu=muted();
      alerts=alerts.filter(function(a){
        return d.indexOf(a.key)<0&&mu.indexOf(a.muteKey)<0&&
          (a.reminder||a.game!==pageSlug);
      }).sort(function(a,b){
        var pa=a.reminder?0:(a.challenge?1:2),pb=b.reminder?0:(b.challenge?1:2);
        return pa!==pb?(pa-pb):(a.when-b.when);
      });
      if(current&&!alerts.some(function(a){return a.key===current.key}))current=null;
      queue=alerts.filter(function(a){return !current||a.key!==current.key});
      if(!current)current=queue.shift()||null;
      render();
    }).catch(function(){}).then(function(){polling=false});
  }
  poll();
  setInterval(poll,20000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)poll()});
  window.addEventListener("pageshow",poll);
  window.addEventListener("focus",poll);
  window.addEventListener("storage",function(e){
    if(e.key==="jjhq_bs_games"||e.key==="jjhq_bs_deleted"
      ||e.key==="jjhq_player_name")poll()});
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
  if(!u||!u.keepUntil)return false;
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
      if(soon||!u||(getSeen(s)===u.id&&!keepNew(u))){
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
    "#jjhq-whats-new{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;"+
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
    "@media (min-width:700px){#jjhq-whats-new{top:calc(env(safe-area-inset-top,0px) + 138px);width:min(80vw,460px)}}"+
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

/* Clickable profiles + nudge (James, 24 Dec 2026 15:28 PT): wherever
   a person's profile image / name shows — splash, leaderboards,
   in-game boards, Connect Four / Battleships lobbies and versus
   chips, wave toast — tapping it opens their profile popup, where
   you can send them a silly nudge (wave / fart / burp / surprise,
   same wave board the toast replies use). The popup's Back button
   (chevron, top-left) returns straight to the game exactly as you
   left it — no navigation, game state untouched; ✕, backdrop tap
   and Escape do the same. Sending a nudge confirms, then closes
   back to the game by itself. Where the row itself does something
   else (Join a game, pick a challenge opponent), only the avatar
   opens the profile so the row action still works. */
(function(){
  if(window.__jjhqProfile)return;window.__jjhqProfile=1;
  var EP="https://script.google.com/macros/s/AKfycbwIwraL5SWYUls0aAGbZPjsFCDvQKFrQrSJ4E74FXU-_ck3P5h6KdPRjDB1FyPTzkjVZg/exec";
  function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
    return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function oneWord(n){return String(n||"").trim().split(/\s+/)[0].slice(0,15)}
  function myName(){return oneWord(ls("jjhq_player_name")||"")}
  var SKIP={test:1,testcaptain:1,testelf:1,testsanta:1,anonymous:1,anyone:1,super:1,
    player:1,you:1,opponent:1,someone:1,waiting:1,captain:1};
  function validName(n){
    n=oneWord(n);
    return /^[A-Za-z][A-Za-z'-]{1,14}$/.test(n)&&!SKIP[n.toLowerCase()]?n:"";
  }
  function charSVG(inner){
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+inner+"</svg>";
  }
  var CHARACTERS=[
    {name:"HumBird",svg:charSVG('<ellipse cx="22" cy="27" rx="15" ry="13" fill="#2fbf71"/><ellipse cx="20" cy="32" rx="8" ry="6" fill="#d8fff6"/><path d="M35 24l11-2-10 6z" fill="#ffb703"/><circle cx="29" cy="22" r="3" fill="#2b2140"/><circle cx="30" cy="21" r="1.1" fill="#fff"/><path d="M14 16q6-8 13-6-4 5-9 7z" fill="#e84393"/><ellipse cx="15" cy="27" rx="7" ry="4.5" fill="#e84393" transform="rotate(-24 15 27)"/>')},
    {name:"Brighton Seagull",svg:charSVG('<ellipse cx="23" cy="28" rx="16" ry="13" fill="#f4f7fa"/><path d="M9 24q14-10 28-2-14 3-28 2z" fill="#b9c6d4"/><circle cx="33" cy="19" r="8" fill="#fff"/><path d="M40 20l8 2-8 3z" fill="#ffb703"/><circle cx="35" cy="17" r="2" fill="#2b2140"/><path d="M26 13q7-9 15-6l3 5q-8-2-14 4z" fill="#e2574c"/><circle cx="45" cy="12" r="3.4" fill="#fff"/><path d="M25 14q9-4 17 0l-1 4q-8-3-15 0z" fill="#fff"/><rect x="38" y="30" width="8" height="10" rx="1.6" fill="#e2574c"/><path d="M40 30l-1-6M43 30V23M46 30l1-6" stroke="#ffd93d" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="36" r="3.4" fill="#ffb3d9"/>')},
    {name:"Critter",svg:charSVG('<circle cx="13" cy="14" r="6.5" fill="#b07a45"/><circle cx="35" cy="14" r="6.5" fill="#b07a45"/><circle cx="13" cy="14" r="3" fill="#ffb3d9"/><circle cx="35" cy="14" r="3" fill="#ffb3d9"/><circle cx="24" cy="27" r="15" fill="#d9a05b"/><ellipse cx="24" cy="33" rx="8" ry="6" fill="#fff3e0"/><circle cx="18" cy="25" r="2.6" fill="#2b2140"/><circle cx="30" cy="25" r="2.6" fill="#2b2140"/><ellipse cx="24" cy="31" rx="3" ry="2.2" fill="#e84393"/><rect x="21.5" y="34" width="5" height="5" rx="1" fill="#fff" stroke="#d9c8b0"/><path d="M13 13q8-10 19-7l4 6q-10-3-18 3z" fill="#e2574c"/><circle cx="37" cy="12" r="3.6" fill="#fff"/><path d="M12 14q12-5 24 0l-1 4.4q-11-4-22 0z" fill="#fff"/>')},
    {name:"Silly Duck",svg:charSVG('<circle cx="24" cy="26" r="16" fill="#ffd93d"/><path d="M13 16q11-11 24-4l-3 6q-9-5-18 0z" fill="#e2574c"/><circle cx="38" cy="13" r="4.4" fill="#fff"/><circle cx="18" cy="24" r="2.6" fill="#2b2140"/><circle cx="30" cy="24" r="2.6" fill="#2b2140"/><ellipse cx="24" cy="32" rx="8" ry="4.6" fill="#ff8a3d"/><path d="M17 32h14" stroke="#d96c1e" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="31" r="3.2" fill="#ffb3d9"/><circle cx="36" cy="31" r="3.2" fill="#ffb3d9"/>')},
    {name:"Santa's Elf",svg:charSVG('<path d="M8 24l-6-3 7-3M40 24l6-3-7-3" fill="#ffd9b3"/><circle cx="24" cy="27" r="14" fill="#ffd9b3"/><path d="M11 20q3-15 17-16l8 8q-13-3-20 8z" fill="#2e9e5b"/><circle cx="37" cy="12" r="4" fill="#ffe066"/><path d="M10 21q14-6 28 0l-2 5q-12-5-24 0z" fill="#e2574c"/><circle cx="19" cy="28" r="2.4" fill="#2b2140"/><circle cx="29" cy="28" r="2.4" fill="#2b2140"/><path d="M19 35q5 4 10 0" stroke="#b5651d" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="14" cy="34" r="3" fill="#ffb3a0"/><circle cx="34" cy="34" r="3" fill="#ffb3a0"/>')},
    {name:"Dewi the dragon",svg:charSVG('<path d="M12 14l-4-8 9 4M36 14l4-8-9 4" fill="#f5b942"/><circle cx="24" cy="26" r="16" fill="#e2574c"/><ellipse cx="24" cy="34" rx="9" ry="7" fill="#ffb3a0"/><circle cx="18" cy="23" r="2.6" fill="#2b2140"/><circle cx="30" cy="23" r="2.6" fill="#2b2140"/><circle cx="21" cy="32" r="1.6" fill="#8a2b20"/><circle cx="27" cy="32" r="1.6" fill="#8a2b20"/><path d="M19 38q5 3 10 0" stroke="#8a2b20" stroke-width="2" fill="none" stroke-linecap="round"/>')},
    {name:"Quentin panda",svg:charSVG('<circle cx="13" cy="13" r="7" fill="#2b2140"/><circle cx="35" cy="13" r="7" fill="#2b2140"/><circle cx="24" cy="26" r="16" fill="#fff"/><ellipse cx="17" cy="24" rx="4.4" ry="5.6" fill="#2b2140" transform="rotate(-16 17 24)"/><ellipse cx="31" cy="24" rx="4.4" ry="5.6" fill="#2b2140" transform="rotate(16 31 24)"/><circle cx="18" cy="23" r="1.7" fill="#fff"/><circle cx="30" cy="23" r="1.7" fill="#fff"/><ellipse cx="24" cy="31" rx="3.2" ry="2.4" fill="#2b2140"/><circle cx="13" cy="31" r="3.2" fill="#ffb3d9"/><circle cx="35" cy="31" r="3.2" fill="#ffb3d9"/>')},
    {name:"Harvey owl",svg:charSVG('<path d="M11 15l5-7 4 6M37 15l-5-7-4 6" fill="#2e9e5b"/><ellipse cx="24" cy="27" rx="16" ry="15" fill="#37b24d"/><circle cx="17" cy="24" r="6" fill="#fff"/><circle cx="31" cy="24" r="6" fill="#fff"/><circle cx="17" cy="24" r="2.8" fill="#2b2140"/><circle cx="31" cy="24" r="2.8" fill="#2b2140"/><path d="M21 30h6l-3 5z" fill="#ffb703"/><ellipse cx="24" cy="37" rx="7" ry="4" fill="#d3f9d8"/>')},
    {name:"Block Bash hero",svg:charSVG('<rect x="10" y="9" width="28" height="30" rx="4" fill="#e8b88a"/><path d="M10 13a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v6H10z" fill="#5a3a1e"/><rect x="16" y="23" width="5" height="4" fill="#fff"/><rect x="27" y="23" width="5" height="4" fill="#fff"/><rect x="18" y="23" width="3" height="4" fill="#3b5bdb"/><rect x="27" y="23" width="3" height="4" fill="#3b5bdb"/><rect x="21" y="31" width="6" height="3" fill="#b5651d"/>')},
    {name:"Pocket Pal",svg:charSVG('<ellipse cx="24" cy="26" rx="15" ry="17" fill="#ffb3d9"/><path d="M12 18q6-6 12 0t12 0" stroke="#e84393" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="18" cy="27" r="2.6" fill="#2b2140"/><circle cx="30" cy="27" r="2.6" fill="#2b2140"/><path d="M20 34q4 3 8 0" stroke="#c2185b" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="13" cy="33" r="3" fill="#ff8fab"/><circle cx="35" cy="33" r="3" fill="#ff8fab"/>')},
    {name:"JJHQ Drive car",svg:charSVG('<path d="M7 32l4-11q2-5 8-5h10q6 0 8 5l4 11z" fill="#f4f7fa"/><rect x="14" y="19" width="20" height="8" rx="3" fill="#35a7e8"/><rect x="6" y="31" width="36" height="8" rx="4" fill="#e2574c"/><circle cx="14" cy="40" r="4.6" fill="#2b2140"/><circle cx="34" cy="40" r="4.6" fill="#2b2140"/><circle cx="14" cy="40" r="1.8" fill="#fff"/><circle cx="34" cy="40" r="1.8" fill="#fff"/><circle cx="19" cy="23" r="1.8" fill="#2b2140"/><circle cx="29" cy="23" r="1.8" fill="#2b2140"/>')},
    {name:"Christmas Tree",svg:charSVG('<path d="M24 4l9 13H15zM24 13l12 16H12zM24 23l14 17H10z" fill="#2e9e5b"/><rect x="21" y="40" width="6" height="6" fill="#8a5a2b"/><path d="M24 2l1.8 3.6L30 6l-3 3 .8 4.2L24 11l-3.8 2.2L21 9 18 6l4.2-.4z" fill="#ffe066"/><circle cx="19" cy="24" r="2.6" fill="#e84393"/><circle cx="29" cy="29" r="2.6" fill="#35a7e8"/><circle cx="21" cy="34" r="2.6" fill="#ffb703"/><circle cx="31" cy="37" r="2.4" fill="#e2574c"/>')},
    {name:"Santa",svg:charSVG('<circle cx="24" cy="24" r="14" fill="#ffd9b3"/><path d="M10 20q2-14 16-15l9 9q-14-4-21 7z" fill="#e2574c"/><circle cx="36" cy="14" r="4.4" fill="#fff"/><path d="M9 21q15-6 30 0l-1 5q-14-5-28 0z" fill="#fff"/><path d="M12 30q12 16 24 0l-3 12q-9 5-18 0z" fill="#fff"/><circle cx="19" cy="27" r="2.3" fill="#2b2140"/><circle cx="29" cy="27" r="2.3" fill="#2b2140"/><circle cx="24" cy="32" r="3" fill="#ffb3a0"/>')},
    {name:"Creeper",svg:charSVG('<rect x="9" y="8" width="30" height="32" rx="4" fill="#37b24d"/><rect x="14" y="13" width="6" height="6" fill="#2b8a3e"/><rect x="30" y="30" width="6" height="6" fill="#2b8a3e"/><rect x="15" y="19" width="6" height="7" fill="#17301f"/><rect x="27" y="19" width="6" height="7" fill="#17301f"/><path d="M21 26h6v5h4v7h-5v-4h-4v4h-5v-7h4z" fill="#17301f"/>')},
    {name:"RAWR Burger",svg:charSVG('<path d="M8 22q16-15 32 0z" fill="#f5b942"/><circle cx="18" cy="15" r="1.6" fill="#fff3d6"/><circle cx="26" cy="12" r="1.6" fill="#fff3d6"/><circle cx="32" cy="16" r="1.6" fill="#fff3d6"/><rect x="8" y="23" width="32" height="5" rx="2.5" fill="#7ac74f"/><rect x="9" y="29" width="30" height="6" rx="3" fill="#8a5a2b"/><path d="M8 36h32q-16 8-32 0z" fill="#f5b942"/><circle cx="19" cy="26" r="1.8" fill="#2b2140"/><circle cx="29" cy="26" r="1.8" fill="#2b2140"/>')},
    {name:"Arthur tiger",svg:charSVG('<circle cx="13" cy="13" r="6.5" fill="#f08c00"/><circle cx="35" cy="13" r="6.5" fill="#f08c00"/><circle cx="24" cy="26" r="16" fill="#ffa94d"/><path d="M24 10v6M14 14l4 4M34 14l-4 4" stroke="#7a3b00" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="24" r="2.5" fill="#2b2140"/><circle cx="30" cy="24" r="2.5" fill="#2b2140"/><ellipse cx="24" cy="32" rx="7" ry="5" fill="#fff3e0"/><path d="M21 30h6l-3 3.4z" fill="#e2574c"/>')},
    {name:"George gorilla",svg:charSVG('<circle cx="10" cy="24" r="5.5" fill="#5f4b8b"/><circle cx="38" cy="24" r="5.5" fill="#5f4b8b"/><circle cx="24" cy="25" r="16" fill="#7a5fd0"/><ellipse cx="24" cy="29" rx="11" ry="9" fill="#d9c8ff"/><circle cx="18" cy="23" r="2.5" fill="#2b2140"/><circle cx="30" cy="23" r="2.5" fill="#2b2140"/><circle cx="21" cy="30" r="1.5" fill="#5f4b8b"/><circle cx="27" cy="30" r="1.5" fill="#5f4b8b"/><path d="M19 35q5 3 10 0" stroke="#5f4b8b" stroke-width="2" fill="none" stroke-linecap="round"/>')},
    {name:"Rhodri cheetah",svg:charSVG('<circle cx="13" cy="13" r="6.5" fill="#f5b942"/><circle cx="35" cy="13" r="6.5" fill="#f5b942"/><circle cx="24" cy="26" r="16" fill="#ffd93d"/><circle cx="14" cy="20" r="1.8" fill="#8a5a2b"/><circle cx="34" cy="19" r="1.8" fill="#8a5a2b"/><circle cx="24" cy="13" r="1.8" fill="#8a5a2b"/><circle cx="12" cy="31" r="1.8" fill="#8a5a2b"/><circle cx="36" cy="32" r="1.8" fill="#8a5a2b"/><circle cx="18" cy="24" r="2.5" fill="#2b2140"/><circle cx="30" cy="24" r="2.5" fill="#2b2140"/><ellipse cx="24" cy="32" rx="6.5" ry="4.6" fill="#fff8db"/><path d="M21 30h6l-3 3.2z" fill="#8a5a2b"/>')},
    {name:"Bao panda",svg:charSVG('<circle cx="13" cy="13" r="7" fill="#2b2140"/><circle cx="35" cy="13" r="7" fill="#2b2140"/><circle cx="24" cy="25" r="15" fill="#fff"/><circle cx="18" cy="23" r="2.5" fill="#2b2140"/><circle cx="30" cy="23" r="2.5" fill="#2b2140"/><ellipse cx="24" cy="29" rx="3" ry="2.2" fill="#2b2140"/><path d="M11 36q13 7 26 0l-2 7q-11 5-22 0z" fill="#35a7e8"/>')},
    {name:"Bolt robot",svg:charSVG('<path d="M24 6v7" stroke="#9aa7b8" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="5" r="3.4" fill="#ffe066"/><rect x="9" y="13" width="30" height="26" rx="7" fill="#b9c6d4"/><rect x="13" y="18" width="22" height="13" rx="5" fill="#17301f"/><circle cx="19" cy="24" r="2.8" fill="#37e08b"/><circle cx="29" cy="24" r="2.8" fill="#37e08b"/><path d="M19 35h10" stroke="#5f6b7a" stroke-width="2.6" stroke-linecap="round"/><circle cx="7" cy="26" r="3.4" fill="#e84393"/><circle cx="41" cy="26" r="3.4" fill="#e84393"/>')},
    {name:"Pippa compass",svg:charSVG('<circle cx="24" cy="25" r="17" fill="#f5b942"/><circle cx="24" cy="25" r="13" fill="#fff8db"/><path d="M24 14l4 11-4-3-4 3z" fill="#e2574c"/><path d="M24 36l-4-11 4 3 4-3z" fill="#35a7e8"/><circle cx="24" cy="25" r="2.6" fill="#2b2140"/><circle cx="17" cy="19" r="1.8" fill="#2b2140"/><circle cx="31" cy="19" r="1.8" fill="#2b2140"/>')},
    {name:"Granny Explorer",svg:charSVG('<circle cx="24" cy="27" r="14" fill="#ffd9b3"/><path d="M8 19q16-9 32 0l-3 5q-13-6-26 0z" fill="#b07a45"/><path d="M15 17q2-9 9-9t9 9z" fill="#d9a05b"/><circle cx="18" cy="28" r="5" fill="none" stroke="#5f4b8b" stroke-width="2.2"/><circle cx="30" cy="28" r="5" fill="none" stroke="#5f4b8b" stroke-width="2.2"/><circle cx="18" cy="28" r="1.8" fill="#2b2140"/><circle cx="30" cy="28" r="1.8" fill="#2b2140"/><path d="M19 37q5 3 10 0" stroke="#b5651d" stroke-width="2.2" fill="none" stroke-linecap="round"/>')},
    {name:"Bella Bunny",svg:charSVG('<ellipse cx="16" cy="12" rx="5" ry="11" fill="#e7e0f5"/><ellipse cx="32" cy="12" rx="5" ry="11" fill="#e7e0f5"/><ellipse cx="16" cy="13" rx="2.4" ry="7" fill="#ffb3d9"/><ellipse cx="32" cy="13" rx="2.4" ry="7" fill="#ffb3d9"/><circle cx="24" cy="30" r="14" fill="#fff"/><circle cx="19" cy="28" r="2.4" fill="#2b2140"/><circle cx="29" cy="28" r="2.4" fill="#2b2140"/><path d="M22 33h4l-2 2.6z" fill="#e84393"/><rect x="21.5" y="36" width="5" height="5" rx="1" fill="#fff" stroke="#d9c8e8"/>')},
    {name:"Ffion fox",svg:charSVG('<path d="M11 18L8 5l12 7M37 18l3-13-12 7" fill="#e8590c"/><circle cx="24" cy="27" r="15" fill="#fd7e35"/><path d="M12 31q12 13 24 0l-4 10q-8 4-16 0z" fill="#fff3e0"/><circle cx="18" cy="25" r="2.5" fill="#2b2140"/><circle cx="30" cy="25" r="2.5" fill="#2b2140"/><ellipse cx="24" cy="33" rx="3.2" ry="2.4" fill="#2b2140"/>')},
    {name:"Huw hedgehog",svg:charSVG('<path d="M24 7l4 7 8-4-2 9 9 1-6 7 7 6-10 2 3 9-9-5-4 8-4-8-9 5 3-9-10-2 7-6-6-7 9-1-2-9 8 4z" fill="#8a5a2b"/><circle cx="24" cy="27" r="12" fill="#ffd9b3"/><circle cx="19" cy="25" r="2.3" fill="#2b2140"/><circle cx="29" cy="25" r="2.3" fill="#2b2140"/><ellipse cx="24" cy="31" rx="3" ry="2.2" fill="#5a3a1e"/><circle cx="15" cy="31" r="2.8" fill="#ffb3a0"/><circle cx="33" cy="31" r="2.8" fill="#ffb3a0"/>')},
    {name:"Princess Megan",svg:charSVG('<path d="M14 14l4-9 6 7 6-7 4 9z" fill="#ffe066"/><circle cx="18" cy="5" r="2.4" fill="#e84393"/><circle cx="30" cy="5" r="2.4" fill="#35a7e8"/><circle cx="24" cy="28" r="14" fill="#ffd9b3"/><path d="M10 26q-2-14 14-15t14 15l-5-3q-9-6-18 0z" fill="#7a3b00"/><circle cx="19" cy="29" r="2.3" fill="#2b2140"/><circle cx="29" cy="29" r="2.3" fill="#2b2140"/><path d="M20 36q4 3 8 0" stroke="#c2185b" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="14" cy="35" r="3" fill="#ffb3d9"/><circle cx="34" cy="35" r="3" fill="#ffb3d9"/>')},
    {name:"Sian Sheep",svg:charSVG('<circle cx="15" cy="17" r="7" fill="#fff"/><circle cx="24" cy="13" r="8" fill="#fff"/><circle cx="33" cy="17" r="7" fill="#fff"/><circle cx="12" cy="26" r="6" fill="#fff"/><circle cx="36" cy="26" r="6" fill="#fff"/><ellipse cx="24" cy="29" rx="10" ry="11" fill="#5f4b8b"/><circle cx="20" cy="27" r="2.2" fill="#fff"/><circle cx="28" cy="27" r="2.2" fill="#fff"/><path d="M20 35q4 3 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>')},
    {name:"Reindeer",svg:charSVG('<path d="M15 15q-7-6-5-12M15 12l-6-2M33 15q7-6 5-12M33 12l6-2" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="11" cy="22" rx="5" ry="3.4" fill="#b07a45" transform="rotate(-30 11 22)"/><ellipse cx="37" cy="22" rx="5" ry="3.4" fill="#b07a45" transform="rotate(30 37 22)"/><circle cx="24" cy="28" r="14" fill="#c98a4b"/><ellipse cx="24" cy="35" rx="8" ry="6" fill="#ffe3c2"/><circle cx="18" cy="25" r="2.5" fill="#2b2140"/><circle cx="30" cy="25" r="2.5" fill="#2b2140"/><circle cx="24" cy="33" r="3.6" fill="#e2574c"/>')},
    {name:"Snowman",svg:charSVG('<circle cx="24" cy="17" r="10" fill="#fff"/><circle cx="24" cy="37" r="12" fill="#fff"/><rect x="15" y="4" width="18" height="4" rx="2" fill="#2b2140"/><rect x="18" y="-2" width="12" height="8" rx="2" fill="#2b2140"/><circle cx="20" cy="16" r="1.9" fill="#2b2140"/><circle cx="28" cy="16" r="1.9" fill="#2b2140"/><path d="M24 19l9 2-9 3z" fill="#ff8a3d"/><path d="M13 29q11 6 22 0l-2 5q-9 4-18 0z" fill="#e84393"/><circle cx="24" cy="38" r="1.9" fill="#2b2140"/><circle cx="24" cy="43" r="1.9" fill="#2b2140"/>')},
    {name:"Gingerbread pal",svg:charSVG('<circle cx="24" cy="17" r="11" fill="#b5651d"/><path d="M13 15q11-8 22 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="1 5"/><circle cx="20" cy="16" r="2" fill="#fff"/><circle cx="28" cy="16" r="2" fill="#fff"/><path d="M19 22q5 4 10 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 30h20l3 13H11z" fill="#b5651d"/><circle cx="24" cy="34" r="2.4" fill="#e84393"/><circle cx="24" cy="40" r="2.4" fill="#37b24d"/>')},
    {name:"Nerf star",svg:charSVG('<path d="M24 4l5.6 12.4L43 18l-10 9.2L35.6 41 24 34.4 12.4 41 15 27.2 5 18l13.4-1.6z" fill="#ffe066"/><circle cx="19" cy="23" r="2.4" fill="#2b2140"/><circle cx="29" cy="23" r="2.4" fill="#2b2140"/><path d="M19 29q5 4 10 0" stroke="#b5651d" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="14" cy="28" r="2.8" fill="#ffb3d9"/><circle cx="34" cy="28" r="2.8" fill="#ffb3d9"/>')},
    {name:"Red Light robot",svg:charSVG('<rect x="10" y="9" width="28" height="30" rx="8" fill="#3a3f4a"/><circle cx="24" cy="21" r="7" fill="#e2574c"/><circle cx="24" cy="21" r="3" fill="#ffd9d4"/><rect x="16" y="32" width="16" height="3.4" rx="1.7" fill="#9aa7b8"/><path d="M14 12l-4-6M34 12l4-6" stroke="#9aa7b8" stroke-width="3" stroke-linecap="round"/>')},
    {name:"Pip the pencil",svg:charSVG('<path d="M30 5l13 13-22 22-13 3 3-13z" fill="#ffd93d"/><path d="M30 5l13 13-6 6-13-13z" fill="#ffb3d9"/><path d="M8 43l3-13 10 10z" fill="#ffe3c2"/><path d="M8 43l1.4-6 4.6 4.6z" fill="#2b2140"/><circle cx="24" cy="24" r="2.4" fill="#2b2140"/><circle cx="31" cy="31" r="2.4" fill="#2b2140"/><path d="M20 32q4 3 8 1" stroke="#b5651d" stroke-width="2.2" fill="none" stroke-linecap="round"/>')},
    {name:"Rainbow car",svg:charSVG('<path d="M7 32l4-11q2-5 8-5h10q6 0 8 5l4 11z" fill="#7a5fd0"/><rect x="14" y="19" width="20" height="8" rx="3" fill="#d9c8ff"/><path d="M6 31h36v4H6z" fill="#e84393"/><path d="M6 35h36v4H6z" fill="#ffb703"/><circle cx="14" cy="41" r="4.4" fill="#2b2140"/><circle cx="34" cy="41" r="4.4" fill="#2b2140"/><circle cx="19" cy="23" r="1.8" fill="#2b2140"/><circle cx="29" cy="23" r="1.8" fill="#2b2140"/>')},
    {name:"Dream Moon",svg:charSVG('<path d="M34 6a18 18 0 1 0 8 26A20 20 0 0 1 34 6z" fill="#ffe066"/><circle cx="20" cy="22" r="2.4" fill="#2b2140"/><path d="M14 30q5 4 10 1" stroke="#b5651d" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="13" cy="28" r="3" fill="#ffb3d9"/><path d="M38 10l1.4 3.4L43 15l-3.6 1.4L38 20l-1.4-3.6L33 15l3.6-1.6z" fill="#fff"/>')},
    {name:"Dream cloud",svg:charSVG('<path d="M14 36a9 9 0 0 1-1-18 12 12 0 0 1 22-3 9 9 0 0 1 3 21z" fill="#eaf6ff"/><circle cx="19" cy="27" r="2.4" fill="#2b2140"/><circle cx="29" cy="27" r="2.4" fill="#2b2140"/><path d="M20 33q4 3 8 0" stroke="#35a7e8" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="13" cy="32" r="3" fill="#ffb3d9"/><circle cx="35" cy="32" r="3" fill="#ffb3d9"/><path d="M17 40v4h7M29 40v4h7" stroke="#e84393" stroke-width="3.4" fill="none" stroke-linecap="round"/>')}
  ];
  function characterByName(n){
    for(var i=0;i<CHARACTERS.length;i++)
      if(CHARACTERS[i].name===n)return CHARACTERS[i];
    return null;
  }
  var AVA_COLS=["#e84393","#35a7e8","#2e9e5b","#f5b942","#7a5fd0","#e2574c","#1fb6a6","#fd7e35"];
  function nameHash(name){
    var h=2166136261,s=String(name||"").toLowerCase();
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
    return h>>>0;
  }
  /* name-lower -> character, from the splash's shared claims cache;
     refreshed from the player-profiles board when a popup opens. */
  var iconMap={};
  function loadCachedClaims(){
    iconMap={};
    try{
      var claims=JSON.parse(ls("jjhq_icon_claims")||"{}")||{};
      Object.keys(claims).forEach(function(icon){
        var c=claims[icon],ch=characterByName(icon);
        if(c&&c.key&&ch)iconMap[c.key]=ch;
      });
    }catch(e){}
    var me=myName().toLowerCase(),mine=ls("jjhq_player_icon")||"";
    if(me&&mine&&characterByName(mine)&&!iconMap[me])
      iconMap[me]=characterByName(mine);
  }
  loadCachedClaims();
  var claimsFetchedAt=0;
  function refreshClaims(done){
    if(Date.now()-claimsFetchedAt<60000){if(done)done();return;}
    claimsFetchedAt=Date.now();
    fetch(EP+"?game=progressive-drawing-game&board=player-profiles&limit=100&_="+Date.now())
      .then(function(r){return r.json()})
      .then(function(d){
        var byPlayer={};
        ((d&&d.scores)||[]).forEach(function(r){
          var m=r&&r.meta;if(typeof m==="string"){try{m=JSON.parse(m)}catch(e){m=null}}
          if(!m||typeof m.icon!=="string")return;
          var name=validName(r.name);if(!name)return;
          var k=name.toLowerCase(),t=Date.parse(r.played_at||r.received_at||"")||0;
          if(!byPlayer[k])byPlayer[k]={name:name,rows:[]};
          byPlayer[k].rows.push({icon:m.icon,t:t});
        });
        var claims={};
        Object.keys(byPlayer).forEach(function(k){
          var rows=byPlayer[k].rows.sort(function(a,b){return a.t-b.t});
          var cur=rows[rows.length-1];
          if(!cur.icon||!characterByName(cur.icon))return;
          var since=cur.t;
          for(var i=rows.length-2;i>=0;i--){
            if(rows[i].icon!==cur.icon)break;since=rows[i].t;
          }
          if(!claims[cur.icon]||since<claims[cur.icon].since)
            claims[cur.icon]={key:k,name:byPlayer[k].name,since:since};
        });
        try{localStorage.setItem("jjhq_icon_claims",JSON.stringify(claims))}catch(e){}
        loadCachedClaims();enhance();
        if(done)done();
      }).catch(function(){if(done)done();});
  }
  function avatarHTML(name){
    var ch=iconMap[String(name||"").toLowerCase()];
    if(ch)return ch.svg;
    return '<span class="jjhq-prof-letter" style="background:'+
      AVA_COLS[nameHash(name)%AVA_COLS.length]+'">'+
      esc((String(name||"?").trim().charAt(0)||"?").toUpperCase())+"</span>";
  }

  var seg=location.pathname.split("/").filter(Boolean);
  if(seg[seg.length-1]==="index.html")seg.pop();
  var pageSlug=seg[seg.length-1]||"";
  if(pageSlug==="JJHQ-games"||pageSlug==="404.html")pageSlug="";
  var backLabel=pageSlug?"Back to game":"Back";

  var style=document.createElement("style");style.id="jjhq-profile-style";
  style.textContent=
   ".jjhq-prof-link{cursor:pointer;-webkit-tap-highlight-color:transparent}"+
   ".jjhq-prof-ava{position:relative;display:inline-block;vertical-align:middle;flex:0 0 auto;width:28px;height:28px;border-radius:50%;overflow:hidden;background:rgba(255,247,234,.95)}"+
   ".gameRow .who b{display:flex;align-items:center;min-width:0}"+
   ".jjhq-prof-ava svg{width:100%;height:100%;display:block}"+
   ".jjhq-prof-letter{position:absolute;inset:0;display:grid!important;place-items:center;justify-content:center;text-align:center;border-radius:50%;"+
   "color:#fff;font-weight:900;font-size:.72em;line-height:1}"+
   ".jjhq-prof-name{display:inline-flex;align-items:center;gap:7px;max-width:100%;min-width:0}"+
   ".jjhq-prof-name .jjhq-prof-txt{min-width:0;overflow:hidden;text-overflow:ellipsis}"+
   "#jjhqProfilePop{position:fixed;inset:0;z-index:100000;display:none;align-items:center;"+
   "justify-content:center;padding:16px;box-sizing:border-box;background:rgba(16,8,40,.55);"+
   "font-family:'Baloo 2',system-ui,-apple-system,sans-serif}"+
   "#jjhqProfilePop.show{display:flex}"+
   "#jjhqProfilePop .pp-card{width:min(92vw,400px);max-height:calc(100dvh - 32px);overflow-y:auto;"+
   "box-sizing:border-box;border-radius:26px;padding:14px 16px 18px;color:#fff;text-align:center;"+
   "background:linear-gradient(160deg,#3d2b8f,#7a3fd1 55%,#e84393);"+
   "border:3px solid rgba(255,255,255,.55);box-shadow:0 22px 54px rgba(20,5,60,.55);"+
   "animation:jjhqProfIn .32s cubic-bezier(.2,1.5,.4,1)}"+
   "@keyframes jjhqProfIn{from{transform:translateY(18px) scale(.95);opacity:0}"+
   "to{transform:none;opacity:1}}"+
   "#jjhqProfilePop .pp-top{display:flex;align-items:center;justify-content:space-between;gap:10px}"+
   "#jjhqProfilePop .pp-back{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;"+
   "min-height:44px;padding:8px 14px 8px 10px;border-radius:999px;background:rgba(255,255,255,.92);"+
   "color:#3a1c71;font:900 15px 'Baloo 2',system-ui,sans-serif;touch-action:manipulation;"+
   "box-shadow:0 3px 0 rgba(0,0,0,.25)}"+
   "#jjhqProfilePop .pp-back:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.25)}"+
   "#jjhqProfilePop .pp-x{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;cursor:pointer;"+
   "background:rgba(255,255,255,.22);color:#fff;font-size:17px;font-weight:900;touch-action:manipulation}"+
   "#jjhqProfilePop .pp-ava{position:relative;width:88px;height:88px;margin:10px auto 4px;border-radius:50%;overflow:hidden;"+
   "display:grid;place-items:center;background:rgba(255,247,234,.96);"+
   "border:4px solid rgba(255,255,255,.75);box-shadow:0 8px 22px rgba(0,0,0,.35)}"+
   "#jjhqProfilePop .pp-ava svg{width:100%;height:100%;display:block}"+
   "#jjhqProfilePop .pp-ava .jjhq-prof-letter{font-size:40px}"+
   "#jjhqProfilePop .pp-name{font-size:27px;font-weight:900;line-height:1.12;overflow-wrap:anywhere;"+
   "text-shadow:0 2px 0 rgba(0,0,0,.22)}"+
   "#jjhqProfilePop .pp-sub{font-size:14.5px;font-weight:700;opacity:.94;margin-top:3px;overflow-wrap:anywhere}"+
   "#jjhqProfilePop .pp-btns{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:15px}"+
   "#jjhqProfilePop .pp-btns button{border:0;border-radius:999px;min-height:50px;padding:10px 8px;"+
   "background:#fff;color:#3a1c71;font:900 16.5px 'Baloo 2',system-ui,sans-serif;cursor:pointer;"+
   "touch-action:manipulation;box-shadow:0 4px 0 rgba(0,0,0,.25)}"+
   "#jjhqProfilePop .pp-btns button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.25)}"+
   "#jjhqProfilePop .pp-btns button:disabled{opacity:.55}"+
   "#jjhqProfilePop .pp-btns .pp-main{background:#ffd93d;color:#3a2a00}"+
   "@media(prefers-reduced-motion:reduce){#jjhqProfilePop .pp-card{animation:none}}";
  document.head.appendChild(style);

  var pop=document.createElement("div");
  pop.id="jjhqProfilePop";pop.setAttribute("role","dialog");
  pop.setAttribute("aria-modal","true");
  pop.innerHTML=
   '<div class="pp-card">'+
    '<div class="pp-top">'+
     '<button type="button" class="pp-back" aria-label="'+backLabel+'">'+
      '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">'+
      '<path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.4" '+
      'stroke-linecap="round" stroke-linejoin="round"/></svg>'+backLabel+'</button>'+
     '<button type="button" class="pp-x" aria-label="Close profile">✕</button>'+
    '</div>'+
    '<div class="pp-ava"></div>'+
    '<div class="pp-name"></div>'+
    '<div class="pp-sub"></div>'+
    '<div class="pp-btns">'+
     '<button type="button" class="pp-main" data-nudge="wave">👋 Wave</button>'+
     '<button type="button" data-nudge="fart">💨 Fart</button>'+
     '<button type="button" data-nudge="burp">🤭 Burp</button>'+
     '<button type="button" data-nudge="surprise">🎲 Surprise!</button>'+
    '</div>'+
   '</div>';
  document.body.appendChild(pop);
  var ppAva=pop.querySelector(".pp-ava"),ppName=pop.querySelector(".pp-name"),
      ppSub=pop.querySelector(".pp-sub"),ppBtns=pop.querySelector(".pp-btns"),
      ppBack=pop.querySelector(".pp-back");
  var currentName="",invoker=null,closeTimer=null,lastSend=0;
  var ACT={wave:{icon:"👋",sent:"wave"},fart:{icon:"💨",sent:"fart"},
    burp:{icon:"🤭",sent:"burp"},hiccup:{icon:"😮",sent:"hiccup"},
    sneeze:{icon:"🤧",sent:"sneeze"},giggle:{icon:"🤣",sent:"giggle"},
    boing:{icon:"🐸",sent:"boing"},kiss:{icon:"😘",sent:"kiss"},
    raspberry:{icon:"👅",sent:"raspberry"}};
  var SURPRISE=Object.keys(ACT);

  function renderPop(){
    var me=myName(),isMe=currentName.toLowerCase()===me.toLowerCase()&&!!me;
    ppAva.innerHTML=avatarHTML(currentName);
    ppName.textContent=currentName;
    var ch=iconMap[currentName.toLowerCase()];
    ppSub.textContent=isMe?"That's you! 🎉":
      "Send "+currentName+" a silly nudge"+(ch?" · "+ch.name:"");
    ppBtns.style.display=isMe?"none":"";
    ppBtns.querySelectorAll("button").forEach(function(b){b.disabled=false});
    pop.setAttribute("aria-label",currentName+"'s profile");
  }
  function open(name,fromEl){
    name=validName(name);if(!name)return;
    currentName=name;invoker=fromEl||document.activeElement;
    clearTimeout(closeTimer);
    renderPop();
    pop.classList.add("show");
    ppBack.focus();
    refreshClaims(function(){if(pop.classList.contains("show"))renderPop()});
  }
  function close(){
    clearTimeout(closeTimer);
    pop.classList.remove("show");
    currentName="";
    if(invoker&&invoker.isConnected&&invoker.focus)invoker.focus();
    invoker=null;
  }
  ppBack.addEventListener("click",close);
  pop.querySelector(".pp-x").addEventListener("click",close);
  pop.addEventListener("click",function(e){if(e.target===pop)close()});
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&pop.classList.contains("show"))close();
  });
  ppBtns.addEventListener("click",function(e){
    var btn=e.target.closest?e.target.closest("[data-nudge]"):null;
    if(!btn||!currentName)return;
    var now=Date.now();if(now-lastSend<2500)return;lastSend=now;
    var act=btn.getAttribute("data-nudge");
    if(act==="surprise")act=SURPRISE[Math.floor(Math.random()*SURPRISE.length)];
    var me=myName()||"Someone",dev=ls("jjhq_device_id")||"";
    var row={game:"progressive-drawing-game",board:"wave",name:me,score:0,
      run_id:"wave-"+dev+"-"+now.toString(36)+"-"+Math.random().toString(36).slice(2,8),
      played_at:new Date(now).toISOString(),
      meta:{kind:"wave",action:act,from_device:dev,from_name:me,
            to_name:currentName,to_device:""}};
    try{fetch(EP,{method:"POST",headers:{"Content-Type":"text/plain"},
      keepalive:true,body:JSON.stringify(row)}).catch(function(){})}catch(err){}
    try{if(navigator.vibrate)navigator.vibrate(act==="fart"?[50,40,80]:45)}catch(err){}
    ppSub.textContent="You sent "+currentName+" a "+ACT[act].sent+"! "+ACT[act].icon;
    ppBtns.querySelectorAll("button").forEach(function(b){b.disabled=true});
    /* Nudge sent — back to the game by itself, no extra tap. */
    closeTimer=setTimeout(close,950);
  });

  /* ---- make profile images/names clickable everywhere ---- */
  function mark(el,name,avatarOnly){
    if(!el||el.dataset.jjhqProf)return;
    name=validName(name);if(!name)return;
    el.dataset.jjhqProf=name;
    el.classList.add("jjhq-prof-link");
    el.setAttribute("title","See "+name+"'s profile and send a nudge");
    if(!avatarOnly&&el.tagName!=="BUTTON"&&el.tagName!=="A"){
      el.setAttribute("role","button");el.setAttribute("tabindex","0");
      el.setAttribute("aria-label","See "+name+"'s profile and send a nudge");
    }
  }
  function nameFromText(t){
    t=String(t||"").replace(/\(you\)/gi," ").trim();
    var m=t.match(/^(?:vs\s+)?([A-Za-z][A-Za-z'-]{1,14})\b/);
    return m?validName(m[1]):"";
  }
  function enhanceNameEl(el){
    if(el.dataset.jjhqProf)return;
    /* name = first text node (meta lines sit in child spans) */
    var txt="";
    for(var i=0;i<el.childNodes.length;i++){
      if(el.childNodes[i].nodeType===3&&el.childNodes[i].textContent.trim()){
        txt=el.childNodes[i].textContent;break;
      }
    }
    var name=nameFromText(txt||el.textContent);
    if(!name)return;
    /* wrap existing contents so avatar + name sit together, any
       meta line keeps its place under/after the name */
    var wrap=document.createElement("span");
    wrap.className="jjhq-prof-name";
    var ava=document.createElement("span");
    ava.className="jjhq-prof-ava";ava.innerHTML=avatarHTML(name);
    var body=document.createElement("span");
    body.className="jjhq-prof-txt";
    while(el.firstChild)body.appendChild(el.firstChild);
    wrap.appendChild(ava);wrap.appendChild(body);
    el.appendChild(wrap);
    mark(el,name,false);
  }
  var NAME_SELS=".lbRow .who,.lb-row .nm,.boardrow .nm,.rows .nm,"+
    ".endboard-row .nm,.board-rows .nm,.board-rows .who";
  function enhance(){
    document.querySelectorAll(NAME_SELS).forEach(enhanceNameEl);
    /* Connect Four: avatar opens profile, chip/row still selects/joins */
    document.querySelectorAll(".personChip").forEach(function(chip){
      if((chip.getAttribute("data-person")||"").indexOf("__ai__")===0)return;
      var ava=chip.querySelector(".pava");
      if(ava)mark(ava,chip.getAttribute("data-person"),true);
    });
    document.querySelectorAll(".gameRow .profAva,.challengeCard .bigAva")
      .forEach(function(ava){
        var row=ava.closest(".gameRow,.challengeCard");
        var b=row?row.querySelector(".who b,.challengeCard b,b"):null;
        var name=nameFromText(b?b.textContent:(row?row.textContent:""));
        if(!name&&row){
          var m=String(row.textContent).match(/([A-Za-z][A-Za-z'-]{1,14})\s+challenged/);
          if(m)name=validName(m[1]);
        }
        mark(ava,name,true);
      });
    /* Connect Four versus chips: whole chip is the person */
    document.querySelectorAll(".vchip").forEach(function(chip){
      var b=chip.querySelector("b");
      mark(chip,nameFromText(b?b.textContent:""),false);
    });
    /* Battleships: opponent picker + battle rows get the profile
       avatar; avatar/name opens profile, row still opens battle */
    document.querySelectorAll(".opp[data-opp]").forEach(function(btn){
      /* Intelligence robots already carry their robot icon — no
         letter avatar, no profile (James, 25 Dec). */
      if(/Intelligence$/.test(btn.getAttribute("data-opp")||""))return;
      var name=validName(btn.getAttribute("data-opp"));
      if(!name||btn.dataset.jjhqProfAva)return;
      btn.dataset.jjhqProfAva="1";
      var ava=document.createElement("span");
      ava.className="jjhq-prof-ava";ava.innerHTML=avatarHTML(name);
      btn.insertBefore(ava,btn.firstChild);
      mark(ava,name,true);
    });
    document.querySelectorAll(".gameRow .who b").forEach(function(b){
      if(b.dataset.jjhqProfAva)return;
      if(/Intelligence/.test(b.textContent))return;
      var name=nameFromText(b.textContent);
      if(!name||!/^vs\s/i.test(b.textContent.trim()))return;
      b.dataset.jjhqProfAva="1";
      var ava=document.createElement("span");
      ava.className="jjhq-prof-ava";ava.innerHTML=avatarHTML(name);
      ava.style.marginRight="7px";
      b.insertBefore(ava,b.firstChild);
      /* Avatar ONLY opens the profile (James, 25 Dec): marking the
         whole "vs Name" line intercepted the battle-row tap, so he
         could not get back into his game. Name/row opens battle. */
      mark(ava,name,true);
    });
    /* Wave toast sender name */
    document.querySelectorAll("#jjhqWaveToast .wt-title,#waveToastText")
      .forEach(function(el){
        var name=nameFromText(el.textContent);
        if(!name)return;
        if(el.dataset.jjhqProf!==name){delete el.dataset.jjhqProf;mark(el,name,false);}
      });
  }
  document.addEventListener("click",function(e){
    var el=e.target.closest?e.target.closest("[data-jjhq-prof]"):null;
    if(!el)return;
    e.preventDefault();e.stopPropagation();
    open(el.dataset.jjhqProf,el);
  },true);
  document.addEventListener("keydown",function(e){
    if(e.key!=="Enter"&&e.key!==" ")return;
    var el=e.target&&e.target.dataset&&e.target.dataset.jjhqProf?e.target:null;
    if(!el||el.tagName==="BUTTON")return;
    e.preventDefault();open(el.dataset.jjhqProf,el);
  });
  var moTimer=null;
  new MutationObserver(function(){
    clearTimeout(moTimer);moTimer=setTimeout(enhance,120);
  }).observe(document.documentElement,{childList:true,subtree:true});
  enhance();
  window.JJHQProfile={open:open,close:close,avatarHTML:avatarHTML,enhance:enhance};
})();

/* Highest-scorer chip on every game entry (James, 24 Dec 22:35 PT):
   leaderboard plugged in everywhere, showcasing who is top. One small
   chip under the entry controls, tapping through to all leaderboards.
   Competitive games showcase most wins. */
(function(){
  var EP="https://script.google.com/macros/s/AKfycbwIwraL5SWYUls0aAGbZPjsFCDvQKFrQrSJ4E74FXU-_ck3P5h6KdPRjDB1FyPTzkjVZg/exec";
  var HOST="progressive-drawing-game";
  var CFG={
    "connect-four":{anchor:"#entryHero",wins:true,boards:[[HOST,"c4-wins"]]},
    "elf-bowling":{anchor:"#s-entry .chiprow",boards:[[HOST,"elf-bowling-5"]]},
    "brighton-seagull":{anchor:"#best-line",boards:[[HOST,"seagull-cheeky"],[HOST,"seagull-menace"]]},
    "critter-rescue":{anchor:"#screen-entry .entry-row",boards:[[HOST,"critter-all"]]},
    "humbird":{anchor:".play-secondary",boards:[["voice-flappy-bird-arena","easy"],["voice-flappy-bird-arena","normal"],["voice-flappy-bird-arena","tap-easy"]]},
    "christmas":{anchor:"#startBtns .row",boards:[["christmas-lights-out","30s-easy"],["christmas-lights-out","30s-normal"],["christmas-lights-out","30s-hard"]]},
    "minecraft":{anchor:"#boardBtn",parent:true,boards:[["minecraft-block-bash","all"]]},
    "rawr":{anchor:"#startBtn",parent:true,boards:[["the-rawr-burger","burger-rush"]]},
    "north-pole-battleships":{anchor:"#playBtn",parent:true,wins:true,boards:[[HOST,"bs-wins"]]}
  };
  var slug=(location.pathname.replace(/\/+$/,"").split("/").pop()||"");
  var cfg=CFG[slug];if(!cfg||window.__jjhqTopChip)return;window.__jjhqTopChip=1;
  function isTest(n){n=String(n||"").trim().toLowerCase();
    return n==="test"||n==="muse test"||n==="testcaptain"||n==="testelf"||n==="testsanta";}
  function place(chip,tries){
    var a=document.querySelector(cfg.anchor);
    if(!a){if(tries<20)setTimeout(function(){place(chip,tries+1);},400);return;}
    var host=cfg.parent?a.parentNode:a;
    if(host.parentNode)host.parentNode.insertBefore(chip,host.nextSibling);
  }
  var chip=document.createElement("a");
  chip.href="../leaderboards/";chip.className="jjhq-top-chip";
  chip.setAttribute("aria-label","Leaderboard — see who is winning");
  chip.style.cssText="display:block;width:fit-content;max-width:92%;margin:10px auto 4px;"+
    "padding:11px 16px;min-height:44px;box-sizing:border-box;border-radius:999px;text-align:center;text-decoration:none;"+
    "font:700 14px/1.3 system-ui,sans-serif;color:#3a2a00;"+
    "background:linear-gradient(180deg,#ffe066,#ffb703);"+
    "box-shadow:0 3px 0 rgba(43,33,64,.35);touch-action:manipulation";
  var cacheKey="jjhq_topchip_"+slug+(slug==="humbird"?"_e3":"")+"_a1",cached=""; /* a1: anon epoch */
  try{cached=localStorage.getItem(cacheKey)||"";}catch(e){}
  chip.textContent=cached||"🏆 Top scorer ›";
  place(chip,0);
  var boardsP=Promise.all(cfg.boards.map(function(b){
    return fetch(EP+"?game="+encodeURIComponent(b[0])+"&board="+
      encodeURIComponent(b[1])+"&limit=50&_="+Date.now())
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
      .then(function(d){return {ok:true,scores:(d&&d.scores)||[]};})
      .catch(function(){return {ok:false,scores:[]};});
  }));
  var profP=fetch(EP+"?game="+HOST+"&board=player-profiles&limit=100&_="+Date.now())
    .then(function(r){return r.json();})
    .then(function(d){return (d&&d.scores)||[];}).catch(function(){return[];});
  Promise.all([boardsP,profP]).then(function(res){
    var chunks=res[0].map(function(x){return x.scores;});
    var anyOk=res[0].some(function(x){return x.ok;});
    var rmap={},byDev={},CUT=Date.parse("2026-12-24T20:55:00Z");
    res[1].slice().sort(function(a,b){
      return String(a.played_at||"").localeCompare(String(b.played_at||""));})
    .forEach(function(r){
      if(!r||!r.name||(Date.parse(r.played_at)||0)<=CUT)return;
      var nm=String(r.name).trim().split(/\s+/)[0].slice(0,15);
      if(!nm||nm.toLowerCase()==="anonymous")return;
      var prev=r.meta&&String(r.meta.previous_name||"").trim().split(/\s+/)[0];
      if(prev&&prev.toLowerCase()!==nm.toLowerCase()&&
         prev.toLowerCase()!=="anonymous")rmap[prev.toLowerCase()]=nm;
      var dev=r.meta&&r.meta.device_id;
      if(dev){if(byDev[dev]&&byDev[dev].toLowerCase()!==nm.toLowerCase())
        rmap[byDev[dev].toLowerCase()]=nm;byDev[dev]=nm;}});
    function canon(name){
      var n=String(name||"").trim().split(/\s+/)[0].slice(0,15),seen={};
      while(n&&rmap[n.toLowerCase()]&&!seen[n.toLowerCase()]){
        seen[n.toLowerCase()]=1;n=rmap[n.toLowerCase()];}
      return n;}
    /* Nameless players get a stable number from their device
       (James, 25 Dec): "Player 42" — same device, same number,
       on every screen, so nameless players can be told apart. */
    function playerLabel(dev){
      var h=2166136261,s=String(dev||"");
      for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
      return "Player "+((h>>>0)%100+1);}
    var best={};
    [].concat.apply([],chunks).forEach(function(r){
      /* HumBird reset epoch (James, 25 Dec) */
      if(slug==="humbird"&&(Date.parse(r&&r.played_at)||0)<Date.parse("2026-12-25T18:40:00Z"))return;
      if(!r||!r.name||isTest(r.name)||!isFinite(+r.score))return;
      var raw=String(r.name).trim().toLowerCase();
      var n;
      var key;
      if(raw==="anonymous"||raw==="player"||/^player \d+$/.test(raw)){
        var dev=r.meta&&r.meta.device_id;
        if(!dev)return;
        /* Anonymous epoch (James, 25 Dec): pre-Player-number
           anonymous scores never champion a chip. */
        if((Date.parse(r.played_at)||0)<
           Date.parse("2026-12-25T22:31:00Z"))return;
        n=playerLabel(dev);key="device:"+dev;
      }else{n=canon(r.name);key=n.toLowerCase();}
      if(!best[key]||+r.score>best[key].score)
        best[key]={name:n,score:+r.score};});
    var topKey=Object.keys(best).sort(function(a,b){
      return best[b].score-best[a].score;})[0];
    var top=topKey?best[topKey].name:null;
    /* Empty state + your own score (James, 25 Dec 00:05 PT): chip
       always populates, even before anyone has won/scored. */
    var me="";try{me=String(localStorage.getItem("jjhq_player_name")||"").trim().split(/\s+/)[0];}catch(e){}
    var mine=null;
    if(me)Object.keys(best).forEach(function(k){
      if(best[k].name.toLowerCase()===me.toLowerCase())
        mine=best[k].score;});
    function fmt(v){return v.toLocaleString()+(cfg.wins?(v===1?" win":" wins"):"");}
    var you=me?(" · You: "+fmt(mine||0)):"";
    if(!top){
      /* A failed/slow fetch must never claim nobody has scored
         (James, 25 Dec: Christmas chip empty despite a full board).
         Keep the cached champion; only a successful empty fetch
         may show the be-the-first state. */
      if(anyOk&&!cached)chip.textContent="🏆 Top scorer — be the first!"+you+" ›";
      return;}
    chip.textContent="🏆 Top: "+top+" · "+fmt(best[topKey].score)+
      (me&&top.toLowerCase()===me.toLowerCase()?" — that's you!":you)+" ›";
    try{localStorage.setItem(cacheKey,chip.textContent);}catch(e){}
  }).catch(function(){});
})();

/* Custom SVG chrome icons (James, 25 Dec 2026): gear/info/trophy/
   speaker/mode emoji replaced with consistent drawn icons everywhere. */
(function(){
 var S={
 gear:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M24 6l3 6 6-2 2 6 6 1-2 6 5 4-5 4 2 6-6 1-2 6-6-2-3 6-3-6-6 2-2-6-6-1 2-6-5-4 5-4-2-6 6-1 2-6 6 2z" fill="#8fb6c9" stroke="#5b8296" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="24" r="7" fill="#eaf6fb" stroke="#5b8296" stroke-width="2.5"/></svg>',
 info:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><circle cx="24" cy="24" r="17" fill="#ffd166" stroke="#d99a16" stroke-width="2.5"/><path d="M19 17a5.5 5.5 0 1 1 7 5c-1.6.7-2 1.6-2 4" fill="none" stroke="#7a4a00" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="34" r="2.6" fill="#7a4a00"/></svg>',
 trophy:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:24px;height:24px;display:inline-block;vertical-align:-5px"><path d="M14 6h20v8a10 10 0 0 1-20 0z" fill="#ffcf4d" stroke="#d99a16" stroke-width="2"/><path d="M14 9H7a7 7 0 0 0 8 7M34 9h7a7 7 0 0 1-8 7" fill="none" stroke="#d99a16" stroke-width="3"/><path d="M24 24v7M15 40h18M19 31h10l2 9H17z" fill="#ffcf4d" stroke="#d99a16" stroke-width="2" stroke-linejoin="round"/></svg>',
 speaker:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#7fc8e8" stroke="#3d7ea6" stroke-width="2" stroke-linejoin="round"/><path d="M33 17a10 10 0 0 1 0 14M37 12a17 17 0 0 1 0 24" fill="none" stroke="#3d7ea6" stroke-width="3" stroke-linecap="round"/></svg>',
 mute:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#b9c6cc" stroke="#71838c" stroke-width="2" stroke-linejoin="round"/><path d="M33 18l10 12M43 18L33 30" stroke="#e2574c" stroke-width="3.4" stroke-linecap="round"/></svg>',
 mic:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><rect x="19" y="5" width="10" height="22" rx="5" fill="#5b7a8c"/><path d="M13 22a11 11 0 0 0 22 0M24 33v8M16 43h16" fill="none" stroke="#5b7a8c" stroke-width="3.2" stroke-linecap="round"/></svg>',
 scream:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><circle cx="24" cy="24" r="17" fill="#ffd166"/><circle cx="17" cy="20" r="2.6" fill="#5b3a00"/><circle cx="31" cy="20" r="2.6" fill="#5b3a00"/><ellipse cx="24" cy="32" rx="5" ry="7" fill="#5b3a00"/><path d="M6 12l5 5M42 12l-5 5" stroke="#e2574c" stroke-width="3" stroke-linecap="round"/></svg>',
 tap:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><path d="M24 5v14M15 10l4 8M33 10l-4 8" stroke="#ffb703" stroke-width="3.4" stroke-linecap="round"/><path d="M17 42V24a4 4 0 0 1 8 0v-3a4 4 0 0 1 8 1v9a13 13 0 0 1-13 13h-1a12 12 0 0 1-10-6l-4-8a4 4 0 0 1 7-3l5 6z" fill="#ffd9a8" stroke="#d99a5b" stroke-width="2" stroke-linejoin="round"/></svg>'};
 var single={'⚙️':'gear','⚙':'gear','❓':'info','🏆':'trophy','🔊':'speaker','🔇':'mute','🔔':'speaker'};
 var lead={'🎤':'mic','😱':'scream','👆':'tap'};
 function swap(){
  document.querySelectorAll('button,a').forEach(function(el){
   if(el.dataset.jjhqIcon)return;
   var t=(el.textContent||'').trim();
   if(single[t]){el.dataset.jjhqIcon=single[t];el.innerHTML=S[single[t]];return;}
   if(el.classList.contains('jjhq-top-chip')&&t.indexOf('🏆')===0){
     el.dataset.jjhqIcon='chip';el.innerHTML=S.trophy+' '+t.slice(2);return;}
   var first=t.slice(0,2);
   if(lead[first]&&el.children.length===0){el.dataset.jjhqIcon=lead[first];
     el.innerHTML=S[lead[first]]+' '+t.slice(2);}
  });
 }
 function start(){swap();new MutationObserver(function(m){
   var need=false;m.forEach(function(x){if(x.type==='childList')need=true;});
   if(need)swap();}).observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Play-time tracker (James, 25 Dec): GAMEPLAY ONLY — splash, home,
   entry/menu screens never count.
   v3 recount (25 Dec, James hero showed 3m/48h): root causes were
   (1) delta rows all scored ~60, and the endpoint returns only the
       top 100 rows by score — once 100 minute-rows existed, every
       newer minute was invisible to the splash;
   (2) 15s tick quantisation (a 59s game counted 45s, <15s counted 0);
   (3) a 4-minute no-tap gate stopped counting voice/steering/
       thinking gameplay (HumBird hum, Battleships/C4 thinking);
   (4) pending seconds lived only in memory — a killed tab, a failed
       fetch, or no name/device yet silently dropped them;
   (5) Battleships fleet placement and RAWR story pages weren't
       recognised as gameplay, while Minecraft results were.
   v3: real elapsed seconds on a 5s tick, persisted outbox in
   localStorage (survives kill/crash, retries with the same run_id —
   the endpoint dedupes by run_id), flush every 5 gameplay minutes
   and on hide/pagehide/leaving gameplay, score = recency bucket
   (like presence rows) so the newest rows always win the 100-row
   cap, real seconds in meta.secs. 5-minute rows mean the cap covers
   ~8 family-hours, far beyond a 48h window's real play. */
(function(){
  try{
    if(location.hostname!=="jameshgj.github.io")return;
    if(window.__jjhqPlayTime)return;window.__jjhqPlayTime=1;
    var EP="https://script.google.com/macros/s/AKfycbwIwraL5SWYUls0aAGbZPjsFCDvQKFrQrSJ4E74FXU-_ck3P5h6KdPRjDB1FyPTzkjVZg/exec";
    var seg=location.pathname.split("/").filter(function(p){return p&&p!=="index.html"});
    var page=seg.length?seg[seg.length-1]:"splash";
    if(page==="JJHQ-games")page="splash";
    /* Gameplay screens per game. Menus/entry/results excluded. */
    var PLAY={
      "north-pole-battleships":"#s-battle.on,#s-place.on",
      "brighton-seagull":"#screen-game.active",
      "critter-rescue":"#screen-game.on",
      "elf-bowling":"#s-game.on",
      "christmas":"#hud",
      "connect-four":"#s-game.on",
      "rawr":".story-text,.rush-stats,#tray"
    };
    function visible(el){if(!el||el.hidden)return false;
      var cs=getComputedStyle(el);if(cs.display==="none"||cs.visibility==="hidden")return false;
      var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
    function inGameplay(){
      if(page==="humbird"){
        var ids=["start-overlay","over-overlay","settings-overlay",
          "leaderboard-overlay","profile-overlay","cal-overlay","warm-overlay"];
        for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);
          if(el&&!el.hidden)return false;}
        return !!document.getElementById("start-overlay");}
      if(page==="minecraft"){
        var hud=document.getElementById("hud"),
            res=document.getElementById("resultsOverlay"),
            menu=document.getElementById("menuOverlay");
        return !!hud&&!hud.hidden&&(!res||res.hidden)&&(!menu||menu.hidden);}
      var sel=PLAY[page];if(!sel)return false; /* splash/books/leaderboards: never */
      try{var els=document.querySelectorAll(sel);
        for(var j=0;j<els.length;j++)if(visible(els[j]))return true;}catch(e){}
      return false;}
    /* Activity: taps, keys, steering moves, scroll, voice-game
       activity pings. Gate is 10 minutes (was 4): thinking about a
       Battleships shot or humming a whole HumBird level is gameplay;
       a phone left on a battle screen still stops within 10. */
    var lastInteract=Date.now();
    ["pointerdown","pointermove","touchstart","touchmove","keydown",
     "wheel","scroll","jjhq-activity"].forEach(function(ev){
      window.addEventListener(ev,function(){lastInteract=Date.now()},
        {passive:true,capture:true});});
    /* Persisted outbox: {secs,page,run_id,at} rows waiting to post,
       plus the live pending counter, so nothing is lost to a kill,
       a failed fetch, or playing before a name/device exists. */
    var OUT="jjhq_play_outbox_v3",PEND="jjhq_play_pending_v3";
    function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
    function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
    function outbox(){try{return JSON.parse(lsGet(OUT)||"[]")||[]}catch(e){return[]}}
    function saveOutbox(o){lsSet(OUT,JSON.stringify(o.slice(-40)))}
    var pending=0;
    try{var p0=JSON.parse(lsGet(PEND)||"null");
      if(p0&&p0.page===page&&p0.secs>0)pending=Math.min(p0.secs,3600);}catch(e){}
    function savePending(){lsSet(PEND,JSON.stringify(
      {secs:Math.round(pending),page:page,at:Date.now()}));}
    function deviceId(){
      var id=lsGet("jjhq_device_id");
      if(!id){id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():
        "dev-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
        lsSet("jjhq_device_id",id);}
      return id;}
    var playSession=null;
    function queue(secs){
      if(secs<3)return;
      var o=outbox();
      o.push({secs:Math.round(secs),page:page,at:Date.now(),
        session:playSession||("play-"+deviceId()+"-"+Date.now().toString(36)),
        run_id:("playd-"+deviceId()+"-"+Date.now().toString(36)+
          "-"+Math.random().toString(36).slice(2,8)).slice(0,64)});
      saveOutbox(o);flush();}
    var flushing=false;
    function flush(){
      if(flushing)return;
      var name=(lsGet("jjhq_player_name")||"").trim().split(/\s+/)[0].slice(0,15);
      /* Nameless gameplay still logs (James, 25 Dec): posted as
         anonymous with the device id, shown everywhere as that
         device's stable "Player N" — minutes/plays count per
         device instead of waiting forever for a name. */
      if(!name)name="anonymous";
      var o=outbox();if(!o.length)return;
      flushing=true;
      var row=o[0],id=deviceId();
      /* Score = 10-minute recency bucket (same scheme as presence):
         the endpoint returns the top 100 rows by score, so newest
         playtime rows must outscore old ones. Seconds ride in meta. */
      var bucket=Math.floor((row.at-Date.UTC(2026,0,1))/600000);
      try{fetch(EP,{method:"POST",headers:{"Content-Type":"text/plain"},
        keepalive:true,
        body:JSON.stringify({game:"progressive-drawing-game",board:"playtime",
          name:name,score:bucket,run_id:row.run_id,
          played_at:new Date(row.at).toISOString(),
          meta:{device_id:id,page:row.page,kind:"playtime-delta",
            scope:"gameplay",v:3,secs:row.secs,
            session:row.session||""}})})
        .then(function(r){return r.json()})
        .then(function(d){
          flushing=false;
          if(d&&(d.ok||d.duplicate)){
            var cur=outbox().filter(function(x){return x.run_id!==row.run_id});
            saveOutbox(cur);flush();}
        }).catch(function(){flushing=false;});}
      catch(e){flushing=false;}
    }
    function postPending(minSecs){
      if(pending<minSecs)return;
      var secs=pending;pending=0;savePending();
      try{lsSet("jjhq_play_secs_game",
        String((+lsGet("jjhq_play_secs_game")||0)+Math.round(secs)))}catch(e){}
      queue(secs);}
    var lastTick=Date.now(),wasPlaying=false;
    setInterval(function(){
      var now=Date.now(),elapsed=(now-lastTick)/1000;lastTick=now;
      var playing=!document.hidden&&
        now-lastInteract<10*60*1000&&inGameplay();
      if(playing){
        /* One unique play = one continuous gameplay stint; its id
           rides every delta row so stats can count plays per game
           per player (James, 25 Dec). */
        if(!wasPlaying)playSession="play-"+deviceId()+"-"+
          now.toString(36)+"-"+Math.random().toString(36).slice(2,8);
        /* Real elapsed, capped so a slept/throttled tab can't
           credit a huge lump for one tick. */
        pending+=Math.min(elapsed,20);
        savePending();
        if(pending>=300)postPending(300);
      }else if(wasPlaying){
        /* Left gameplay (menu/results/home): bank what was played. */
        postPending(10);playSession=null;
      }
      wasPlaying=playing;
    },5000);
    document.addEventListener("visibilitychange",function(){
      if(document.hidden)postPending(3);else flush();});
    window.addEventListener("pagehide",function(){postPending(3);});
    flush(); /* retry anything a previous session left behind */
  }catch(e){}
})();
