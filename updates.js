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
  "critter-rescue":{id:"2026-12-24-spawn-spacing",kind:"new",keepUntil:"2026-12-27",
    title:"✨ New game — Critter Rescue, now 30 levels!",
    text:"Critters now come out with more space between them, so each one is easier to see and tap. Levels 16-30 have splashy pools, pits and brambles — build stairs over pools and block before the drop!"},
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
/* Competitive turn nudge (James, 24 Dec 2026 15:27 PT): a big toast
   at the top of EVERY page when a live competitive turn (or a forced
   challenge) is waiting in Connect Four or North Pole Battleships.
   It stays until X'd out — no auto-dismiss — and tapping it goes
   straight into that game. Dismissing remembers that exact turn
   (game + move number), so it stays gone on every page until the
   NEXT turn in that game comes up; several waiting turns queue up
   one at a time behind the X. The toast for a game is suppressed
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
  function fetchBoard(board){
    return fetch(EP+"?game=progressive-drawing-game&board="+encodeURIComponent(board)+
      "&limit=100&_="+Date.now()).then(function(r){return r.json()})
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
  var ICONS={
    "connect-four":'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="34" cy="38" r="30" fill="#1f9d63" stroke="#fff" stroke-width="5"/><circle cx="34" cy="42" r="16" fill="#ffd9b3"/><path d="M18 34 Q34 12 52 30 L48 40 Q34 28 20 42Z" fill="#128a4c"/><circle cx="28" cy="44" r="2.6" fill="#222"/><circle cx="40" cy="44" r="2.6" fill="#222"/><path d="M28 52 Q34 57 40 52" stroke="#8a4b1d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="68" cy="64" r="30" fill="#e23b3b" stroke="#fff" stroke-width="5"/><circle cx="68" cy="62" r="16" fill="#ffd9b3"/><path d="M52 58 Q68 36 86 54 L82 64 Q68 52 54 66Z" fill="#c62828"/><path d="M54 74 Q68 92 82 74 Q76 66 68 70 Q60 66 54 74Z" fill="#fff7ea"/><circle cx="62" cy="64" r="2.6" fill="#222"/><circle cx="74" cy="64" r="2.6" fill="#222"/></svg>',
    "north-pole-battleships":'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 68 L62 68 Q86 68 94 56 L84 82 Q50 92 18 82Z" fill="#315b7d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M8 76 Q50 86 88 70 L84 82 Q50 92 18 82Z" fill="#c0392b"/><rect x="34" y="42" width="24" height="18" rx="4" fill="#d7e3ee" stroke="#fff" stroke-width="3"/><rect x="40" y="48" width="12" height="6" rx="3" fill="#123a52"/><path d="M46 42 L46 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M46 14 L70 21 L46 29Z" fill="#e2574c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="62" y="52" width="20" height="9" rx="4" transform="rotate(-18 62 56)" fill="#26313d"/><circle cx="28" cy="74" r="4" fill="#ffe9a8"/><circle cx="44" cy="77" r="4" fill="#ffe9a8"/><circle cx="60" cy="77" r="4" fill="#ffe9a8"/></svg>'
  };
  function ensureStyle(){
    if(document.getElementById("jjhq-turn-style"))return;
    var st=document.createElement("style");st.id="jjhq-turn-style";
    st.textContent=
     "#jjhq-turn-toast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;"+
     "transform:translateX(-50%);width:min(94vw,460px);box-sizing:border-box;z-index:100000;"+
     "display:flex;align-items:center;gap:12px;padding:13px 58px 13px 14px;border-radius:24px;"+
     "background:linear-gradient(135deg,#7a1f3d,#c62828 52%,#e67e22);color:#fff;"+
     "border:3px solid rgba(255,255,255,.8);box-shadow:0 18px 44px rgba(40,0,20,.55),"+
     "0 0 0 0 rgba(255,209,102,.75);font-family:'Baloo 2',system-ui,sans-serif;"+
     "animation:jjhqTurnIn .45s cubic-bezier(.3,1.4,.4,1),jjhqTurnPulse 1.6s ease-in-out .5s 3}"+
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
     "padding:10px 16px;border-radius:999px;background:#ffd166;color:#5b2c00;text-decoration:none;"+
     "font-size:16px;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.25);white-space:nowrap}"+
     "#jjhq-turn-toast .tt-go:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.25)}"+
     "#jjhq-turn-toast .tt-x{position:absolute;top:7px;right:7px;width:44px;height:44px;border:0;"+
     "border-radius:50%;background:rgba(255,255,255,.24);color:#fff;font-size:19px;font-weight:900;"+
     "cursor:pointer;-webkit-tap-highlight-color:transparent}"+
     "@media (max-width:380px){#jjhq-turn-toast{gap:9px;padding:11px 52px 11px 11px}"+
     "#jjhq-turn-toast .tt-icon{flex-basis:46px;width:46px;height:46px}"+
     "#jjhq-turn-toast .tt-title{font-size:20px}#jjhq-turn-toast .tt-sub{font-size:14px}"+
     "#jjhq-turn-toast .tt-go{padding:9px 11px;font-size:14.5px}}"+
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
    card.setAttribute("aria-label",a.title+" "+a.sub+" "+a.note);
    var icon=document.createElement("div");icon.className="tt-icon";icon.innerHTML=ICONS[a.game]||"";
    var main=document.createElement("div");main.className="tt-main";
    var t=document.createElement("div");t.className="tt-title";t.textContent=a.title;
    var s=document.createElement("div");s.className="tt-sub";s.textContent=a.sub;
    var n=document.createElement("div");n.className="tt-note";n.textContent=a.note;
    main.appendChild(t);main.appendChild(s);main.appendChild(n);
    var go=document.createElement("a");go.className="tt-go";go.href=a.href;
    go.textContent=a.challenge?"Open game ›":"Play now ›";
    go.addEventListener("click",function(){dismissKey(a.key)});
    main.appendChild(go);
    var x=document.createElement("button");x.className="tt-x";x.type="button";
    x.textContent="✕";x.setAttribute("aria-label","Dismiss this turn reminder");
    x.addEventListener("click",function(e){
      e.stopPropagation();dismissKey(a.key);current=null;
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
        if(m.t==="join"&&!g.guest&&!eq(row.name,g.host)&&(!g.target||eq(g.target,row.name)))g.guest=row.name;
        if(m.t==="move")g.moves.push({by:row.name,col:m.col,n:m.n});
        if(m.t==="cancel"&&eq(row.name,g.host))g.over="cancelled";
        if(m.t==="resign")g.over="resign";
        if(m.t==="decline")g.over="declined";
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
      var alerts=[];
      Object.keys(games).forEach(function(k){
        var g=games[k];
        if(g.test||isTest(g.host)||isTest(g.guest)||isTest(g.target))return;
        var seen={},mv=[];
        g.moves.sort(function(a,b){return a.n-b.n}).forEach(function(m){
          if(!seen[m.n]){seen[m.n]=1;mv.push(m)}});
        g.moves=mv;
        if(!g.guest&&!g.over&&Date.now()-Date.parse(g.created)>48*3600*1000)g.over="expired";
        if(g.over)return;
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
        var when=Date.parse(g.created)||0;
        if(!g.guest&&g.target&&eq(g.target,me)&&g.moves.length>0){
          alerts.push({key:"c4:"+g.gid+":challenge:"+g.moves.length,
            game:"connect-four",challenge:true,when:when,
            title:"Challenge waiting!",
            sub:g.host+" challenged you to Connect Four",
            note:"Accept or deny — they're waiting.",
            href:base+"connect-four/"});
        }else if(g.guest&&(eq(g.host,me)||eq(g.guest,me))&&eq(turn,me)){
          var opp=eq(g.host,me)?g.guest:g.host;
          alerts.push({key:"c4:"+g.gid+":turn:"+g.moves.length,
            game:"connect-four",challenge:false,when:when,
            title:"Your turn!",
            sub:"Connect Four vs "+opp,
            note:"They're waiting for your move.",
            href:base+"connect-four/"});
        }
      });
      return alerts;
    });
  }
  function battleshipAlerts(me){
    return fetchBoard("bs-lobby").then(function(rows){
      if(!rows)return null;
      var cand={};
      function ensure(id){if(!cand[id])cand[id]={id:id,from:null,to:null,
        joinedBy:null,ended:false,created:0};return cand[id]}
      rows.slice().sort(function(a,b){
        return String(a.played_at).localeCompare(String(b.played_at));
      }).forEach(function(r){
        var m=metaOf(r);if(!m.id)return;var g=ensure(m.id);
        if(m.t==="create"){g.from=m.from;g.to=m.to||null;
          g.created=Date.parse(r.played_at)||g.created}
        if(m.t==="join"){g.joinedBy=m.from;if(!g.from)g.from=m.to||null}
        if(m.t==="retract"||m.t==="decline")g.ended=true;
      });
      try{
        var local=JSON.parse(lsGet("jjhq_bs_games")||"{}")||{};
        Object.keys(local).forEach(function(id){
          var lg=local[id]||{},g=ensure(id);
          if(!g.created)g.created=lg.created||0;
          if(lg.opp&&lg.opp!=="Anyone"&&!g.from&&!g.to)g.to=me;
          g.localOpp=lg.opp||null;
        });
      }catch(e){}
      var list=Object.keys(cand).map(function(id){return cand[id]}).filter(function(g){
        if(g.ended)return false;
        var mine=eq(g.from,me)||eq(g.to,me)||eq(g.joinedBy,me);
        if(!mine)return false;
        if(!g.joinedBy&&g.created&&Date.now()-g.created>7*24*3600*1000)return false;
        return true;
      }).sort(function(a,b){return b.created-a.created}).slice(0,10);
      return Promise.all(list.map(function(g){
        return fetchBoard("bs-"+g.id).then(function(brows){
          if(!brows)return null;
          var create=null,join=null,latest=null;
          brows.slice().sort(function(a,b){
            return String(a.played_at).localeCompare(String(b.played_at));
          }).forEach(function(r){
            var m=metaOf(r);
            if(m.t==="create")create=m;
            if(m.t==="join")join=m;
            if(m.t==="move"&&(!latest||(m.seq||0)>=(latest.seq||0)))latest=m;
          });
          var creator=(create&&create.from)||g.from;
          var joiner=(join&&join.from)||g.joinedBy;
          var opp=eq(creator,me)?(joiner||g.to||g.localOpp):creator;
          if(!opp||opp==="Anyone")opp="your opponent";
          if(latest&&latest.winner)return null;
          if(!join&&g.to&&eq(g.to,me)){
            return {key:"bs:"+g.id+":challenge",game:"north-pole-battleships",
              challenge:true,when:g.created||0,title:"Challenge waiting!",
              sub:opp+" challenged you to Battleships",
              note:"Hide your fleet to begin.",
              href:base+"north-pole-battleships/"};
          }
          if(join&&((latest&&eq(latest.turn,me))||(!latest&&eq(joiner,me)))){
            return {key:"bs:"+g.id+":turn:"+(latest?(latest.seq||0):0),
              game:"north-pole-battleships",challenge:false,when:g.created||0,
              title:"Your turn!",sub:"Battleships vs "+opp,
              note:"They're waiting for you to fire.",
              href:base+"north-pole-battleships/"};
          }
          return null;
        });
      })).then(function(found){
        return found.filter(function(a){return !!a});
      });
    });
  }
  var polling=false;
  function poll(){
    if(polling||document.hidden)return;
    var me=myName();if(!me)return;
    polling=true;
    Promise.all([connectAlerts(me),battleshipAlerts(me)]).then(function(res){
      if(res[0]===null&&res[1]===null)return;
      var alerts=(res[0]||[]).concat(res[1]||[]);
      var d=dismissed();
      alerts=alerts.filter(function(a){
        return d.indexOf(a.key)<0&&a.game!==pageSlug;
      }).sort(function(a,b){
        return (a.challenge===b.challenge)?(a.when-b.when):(a.challenge?-1:1);
      });
      if(current&&!alerts.some(function(a){return a.key===current.key}))current=null;
      queue=alerts.filter(function(a){return !current||a.key!==current.key});
      if(!current)current=queue.shift()||null;
      render();
    }).catch(function(){}).then(function(){polling=false});
  }
  setTimeout(poll,700);
  setInterval(poll,20000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)poll()});
  window.addEventListener("pageshow",poll);
  window.addEventListener("focus",poll);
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
