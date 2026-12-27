/* JJHQ Games — "What's new" promotional tags (James, 24 Dec 2026).
   Tags persist per device until that person actually plays the game —
   no date expiry. Tag wording follows the game, not the player
   (James, 24 Dec 2026 audit): a brand-new game (kind:"new") is
   ✨ NEW! for everyone (kind:"new" = 🚀 SUPER NEW!, released today);
   an old game with an update (kind:"updated")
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
/* Audio resume on EVERY gesture, everywhere (James, 25 Dec 2026;
   hardened 26 Dec after Critter etc stayed paused despite v337).
   Why v337 was not enough, in order of likelihood:
   1. iOS puts contexts in state "interrupted" (call/Siri/speech/
      mic/tab switch). Every game's ensureAudio() only resumes
      state==="suspended", never "interrupted" — so only this
      shared tracker can revive an interrupted SFX context, and
      only if it knows about it.
   2. It may not know: SFX contexts are private per game, created
      lazily via new (window.AudioContext||webkitAudioContext)().
      If assigning window.AudioContext does not stick (WebKit) or
      a context was created before this file ran (shared scripts
      sit at the END of every game page, after the game code, and
      updates.js is deferred), the constructor patch never sees
      it. Music survived because music.js track()s its context
      explicitly and its tick retries resume — SFX had neither.
      Fix: also wrap AudioContext.prototype node-creation/resume
      methods; the first time a pre-existing context is USED,
      `this` reveals it, we track it and resume it if a gesture
      just happened. That discovers contexts no constructor
      patch can reach.
   3. iOS silent switch: WebAudio alone is "ambient" and stays
      silent (context running, clicking changes nothing) until
      an <audio> element claims the playback session. On a
      gesture we play a 50ms silent clip (not on mic games,
      where it could fight getUserMedia) once per page and
      again whenever a context is found interrupted/suspended.
   Resume triggers: pointerdown/up, touchstart/end, mousedown/up,
   click, keydown, gesturestart (capture, so game handlers that
   stopPropagation/preventDefault cannot starve it), plus
   visibilitychange->visible, focus, pageshow, and per-context
   statechange with timed retries (resume() during an active
   interruption rejects or no-ops; the retry after it ends is
   what brings sound back without needing another tap).
   No game intentionally suspend()s its context (checked all
   pages), so auto-resume cannot un-mute anything: mute is gain.
   Identical installer at the top of music.js and updates.js;
   whichever runs first installs v2, the other no-ops (a cached
   v1 from either file is upgraded, sharing the contexts list).
   OfflineAudioContext is deliberately not patched. */
(function(){
  if(window.__jjhqAudioResume&&window.__jjhqAudioResume.v>=7)return;
  var Orig=(window.AudioContext&&window.AudioContext.__jjhqOriginal)||
    window.AudioContext||window.webkitAudioContext;
  var contexts=window.__jjhqAudioContexts||(window.__jjhqAudioContexts=[]);
  var seen=(typeof WeakSet!=="undefined")?new WeakSet():null;
  var lastGesture=0,lastUnlock=0,unlockEl=null,patched=false,pendingUnlock=false;
  var seg=location.pathname.split("/").filter(Boolean);
  var slug=seg[seg.length-1]==="index.html"?seg[seg.length-2]:seg[seg.length-1];
  var micGame=(slug==="humbird"||slug==="red-light"||slug==="talk-draw");
  function retry(ctx,delay){
    setTimeout(function(){if(!document.hidden)resumeOne(ctx)},delay)}
  function track(ctx){
    if(!ctx||typeof ctx.resume!=="function")return ctx;
    if(contexts.indexOf(ctx)>=0){if(seen)seen.add(ctx);return ctx}
    if(seen)seen.add(ctx);
    contexts.push(ctx);
    try{if(localStorage.getItem("jjhq_sound_off")==="1"&&ctx.state==="running")
      ctx.suspend()}catch(e){}
    try{ctx.addEventListener("statechange",function(){
      if(ctx.state==="interrupted"||ctx.state==="suspended"){
        /* Interruption may still be active: retry as it ends,
           and immediately if the player just tapped. */
        if(Date.now()-lastGesture<2000)resumeOne(ctx);
        retry(ctx,350);retry(ctx,1400);retry(ctx,3500);
      }})}catch(e){}
    return ctx}
  function resumeOne(ctx){
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return}catch(e){}
    try{if(ctx&&ctx.state!=="running"&&ctx.state!=="closed"){
      var p=ctx.resume();
      if(p&&p.catch)p.catch(function(){retry(ctx,600)})}}catch(e){}}
  function unlockSession(force){
    /* Mic games: only claim playback session when mic is not live
       (HumBird Tap mode / mic off) — claiming it mid-capture can
       kill iOS mic input, but excluding Tap left silent-switch
       muting with no recovery (James, 26 Dec). */
    if(document.hidden)return;
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return}catch(e){}
    if(micGame&&document.querySelector("#mic-btn.on,.mic-on,[data-mic=on]"))return;
    var now=Date.now();
    if(!force&&now-lastUnlock<4000)return;
    lastUnlock=now;
    try{
      if(!unlockEl){
        unlockEl=document.createElement("audio");
        unlockEl.setAttribute("playsinline","");
        unlockEl.preload="auto";
        unlockEl.src="data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAg600";
      }
      var p=unlockEl.play();
      if(p&&p.catch)p.catch(function(){lastUnlock=0;pendingUnlock=true});
    }catch(e){}}
  function resumeAll(fromGesture){
    var gap=Date.now()-lastGesture;
    if(fromGesture)lastGesture=Date.now();
    /* Stability (26 Dec): gestures fire up to 7x per tap; if
       every context is already running there is nothing to do. */
    if(gap<4000&&lastUnlock&&!pendingUnlock&&contexts.length&&contexts.every(function(c){return c.state==="running"}))
      return contexts.map(function(c){return c.state});
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return[]}catch(e){}
    var stuck=contexts.some(function(c){return c.state!=="running"&&c.state!=="closed"});
    /* Safari (James, 26 Dec): claim the playback session BEFORE
       resume, and reclaim it on a gesture after a gap even when
       every context claims "running" — iOS can report running
       while the session belongs to another app. */
    if(fromGesture&&(stuck||!lastUnlock||pendingUnlock||gap>=4000)){
      unlockSession(pendingUnlock||gap>=4000);pendingUnlock=false;}
    for(var i=contexts.length-1;i>=0;i--){
      if(contexts[i].state==="closed"){contexts.splice(i,1);continue}
      if(contexts[i].state!=="running")stuck=true;
      resumeOne(contexts[i])}
    /* First gesture on the page, or a context is stuck: claim
       the playback session so the silent switch cannot keep
       WebAudio muted while every state reads "running". */
    if(fromGesture&&stuck)contexts.forEach(function(c){retry(c,150)});
    return contexts.map(function(c){return c.state})}
  window.__jjhqAudioResume={v:7,contexts:contexts,track:track,unlock:function(f){unlockSession(!!f);pendingUnlock=false},
    resumeAll:resumeAll,resume:resumeAll,
    states:function(){return contexts.map(function(c){return c.state})},
    patched:function(){return patched}};
  if(Orig&&Orig.prototype){
    /* Discover contexts created before this file ran (or where
       the constructor assignment below does not stick): wrap
       the methods every sound path calls. Cheap: one WeakSet
       lookup per node creation. */
    if(!Orig.prototype.__jjhqWrapped){
      try{Object.defineProperty(Orig.prototype,"__jjhqWrapped",
        {value:true,configurable:true})}catch(e){}
      ["createGain","createOscillator","createBufferSource",
       "createDynamicsCompressor","createBiquadFilter",
       "createAnalyser","createConvolver","createDelay",
       "createWaveShaper","createStereoPanner",
       "createMediaStreamSource","createMediaElementSource",
       "decodeAudioData"].forEach(function(name){
        var orig=Orig.prototype[name];
        if(typeof orig!=="function")return;
        Orig.prototype[name]=function(){
          var fresh=!(seen&&seen.has(this));
          track(this);
          if(fresh&&this.state!=="running"&&
             (Date.now()-lastGesture<2500||
              (navigator.userActivation&&
               navigator.userActivation.hasBeenActive)))
            resumeOne(this);
          return orig.apply(this,arguments)}});
      var origResume=Orig.prototype.resume;
      if(typeof origResume==="function"){
        Orig.prototype.resume=function(){
          track(this);
          try{if(localStorage.getItem("jjhq_sound_off")==="1")
            return Promise.resolve()}catch(e){}
          var p;
          try{p=origResume.apply(this,arguments)}catch(e){throw e}
          /* A resume issued mid-interruption rejects/no-ops and
             the game never asks again (it only checks for
             "suspended"): retry once the interruption ends. */
          if(p&&p.catch){var self=this;
            p.catch(function(){retry(self,600);retry(self,2000)})}
          return p}}
    }
    var Tracked=function(opts){
      var ctx=opts?new Orig(opts):new Orig();
      track(ctx);
      /* Created in/just after a gesture (a game's SFX context
         lazily on first tap, after our capture handler already
         ran) or any time after the player has interacted:
         resume immediately so it doesn't sit suspended or
         interrupted until the next tap. */
      if(Date.now()-lastGesture<2500||
         (navigator.userActivation&&navigator.userActivation.hasBeenActive))
        resumeOne(ctx);
      return ctx};
    Tracked.prototype=Orig.prototype; /* instanceof both ways */
    Tracked.__jjhqTracked=true;Tracked.__jjhqOriginal=Orig;
    try{window.AudioContext=Tracked}catch(e){}
    try{if(window.webkitAudioContext)window.webkitAudioContext=Tracked}catch(e){}
    patched=(window.AudioContext===Tracked);
  }
  ["pointerdown","pointerup","touchstart","touchend","mousedown",
   "mouseup","click","keydown","gesturestart"].forEach(function(ev){
    document.addEventListener(ev,function(){resumeAll(true)},
      {capture:true,passive:true})});
  function returned(){if(document.hidden)return;
    /* App-switch return (James, 26 Dec 19:33): iOS may keep the
       context "running" while taking the audio session for the
       other app — state checks pass, silence remains. Mark a
       session reclaim for the first gesture, try now, retry. */
    pendingUnlock=true;resumeAll(false);unlockSession(true);
    contexts.forEach(function(c){retry(c,400);retry(c,1600)});
    setTimeout(function(){if(!document.hidden)resumeAll(false)},900);}
  document.addEventListener("visibilitychange",returned);
  window.addEventListener("focus",returned);
  window.addEventListener("pageshow",returned);
  window.addEventListener("orientationchange",returned);
  document.addEventListener("resume",returned);
  function left(){pendingUnlock=true}
  window.addEventListener("pagehide",left);
  window.addEventListener("blur",left);
  document.addEventListener("freeze",left);
  /* Watchdog (26 Dec): iOS can interrupt a context with no
     statechange reaching us (route change, mic session flip).
     After the player has interacted once, a stuck context is
     resumed within 2s with no tap needed. Mute is gain, so
     this can never un-mute a muted game. */
  setInterval(function(){
    if(document.hidden)return;
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return}catch(e){}
    if(!lastGesture&&!(navigator.userActivation&&navigator.userActivation.hasBeenActive))return;
    for(var i=0;i<contexts.length;i++)
      if(contexts[i].state!=="running"&&contexts[i].state!=="closed")
        resumeOne(contexts[i]);
  },2000);
  /* Global obvious mute (James, 26 Dec): same top control on
     homepage + every game; suspends all tracked contexts so SFX
     silence too, unmute resumes + unlocks. */
  function globalMuted(){try{return localStorage.getItem("jjhq_sound_off")==="1"}catch(e){return false}}
  function paintMuteBtn(){var b=document.getElementById("jjhq-global-mute");
    if(!b)return;var m=globalMuted();
    b.innerHTML=m?'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#334155" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M33 18l10 12M43 18L33 30" stroke="#fb7185" stroke-width="3.4" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#ff8a5c" stroke="#fff3e0" stroke-width="2" stroke-linejoin="round"/><path d="M33 17a10 10 0 0 1 0 14M37 12a17 17 0 0 1 0 24" fill="none" stroke="#ff6b81" stroke-width="3" stroke-linecap="round"/></svg>';b.title=m?"Sound off — tap for sound":"Sound on — tap to mute";
    b.setAttribute("aria-pressed",m?"true":"false");
    b.setAttribute("aria-label",m?"Sound off — tap to turn sound on":"Sound on — tap to mute");
    b.style.background=m?"rgba(190,40,40,.92)":"rgba(20,24,48,.72)";}
  function applyGlobalMute(){
    if(globalMuted()){contexts.forEach(function(c){
      try{if(c.state==="running")c.suspend()}catch(e){}});}
    else{resumeAll(true);unlockSession(true);/* Chrome (James, 26 Dec): mute/unmute did not fix audio that
   stopped after leaving/returning or changing screens. Unmute
   must explicitly revive the music context + scheduler (and
   recreate a closed context), retrying while resume settles. */
try{if(window.JJHQMusic&&JJHQMusic.revive)JJHQMusic.revive(true)}catch(e){}
setTimeout(function(){try{if(window.JJHQMusic&&JJHQMusic.revive)JJHQMusic.revive(true)}catch(e){}},350);
setTimeout(function(){try{if(window.JJHQMusic&&JJHQMusic.revive)JJHQMusic.revive(true)}catch(e){}},1300);}
    paintMuteBtn();}
  function injectMuteBtn(){
    if(document.getElementById("jjhq-global-mute")||!document.body)return;
    var b=document.createElement("button");
    b.id="jjhq-global-mute";b.type="button";
    /* Fixed chrome slot on every page (26 Dec audit): third from
       right, aligned with gear/home (48px phone, 60px iPad).
       !important sizes stop page button CSS stretching it
       (it measured 46-68px tall across pages). How-buttons on
       Critter/Minecraft/Red Light sit in the fourth slot. */
    if(!document.getElementById("jjhq-global-mute-style")){
      var st=document.createElement("style");st.id="jjhq-global-mute-style";
      st.textContent="#jjhq-global-mute{position:fixed!important;"+
       "top:calc(14px + env(safe-area-inset-top,0px))!important;"+
       "right:calc(122px + env(safe-area-inset-right,0px))!important;"+
       "z-index:99990;width:48px!important;height:48px!important;"+
       "min-width:48px!important;min-height:48px!important;"+
       "max-width:48px!important;max-height:48px!important;"+
       "padding:0!important;margin:0!important;box-sizing:border-box!important;"+
       "border:2px solid rgba(255,255,255,.65);border-radius:50%!important;"+
       "color:#fff;font:800 20px/1 system-ui,sans-serif;cursor:pointer;"+
       "display:grid!important;place-items:center!important;"+
       "box-shadow:0 6px 18px rgba(10,14,40,.35)!important;"+
       "-webkit-tap-highlight-color:transparent;}"+
       "body:has(#diveOverlay:not([hidden]):not(.gone)) #jjhq-global-mute{display:none!important}"+
       "@media(min-width:700px) and (min-height:600px){"+
       "#jjhq-global-mute{top:calc(18px + env(safe-area-inset-top,0px))!important;"+
       "right:calc(162px + env(safe-area-inset-right,0px))!important;"+
       "width:60px!important;height:60px!important;min-width:60px!important;"+
       "min-height:60px!important;max-width:60px!important;max-height:60px!important;"+
       "font-size:24px!important}}";
      document.head.appendChild(st);}
    b.style.cssText="border:2px solid rgba(255,255,255,.65);"+
      "color:#fff;cursor:pointer;";
    b.addEventListener("click",function(e){e.stopPropagation();
      try{localStorage.setItem("jjhq_sound_off",globalMuted()?"0":"1")}catch(err){}
      applyGlobalMute();});
    document.body.appendChild(b);paintMuteBtn();
    if(globalMuted())applyGlobalMute();}
  if(document.readyState==="loading")
    document.addEventListener("DOMContentLoaded",injectMuteBtn);
  else injectMuteBtn();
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
  "fingering-it":{id:"2026-12-26-released",kind:"new",keepUntil:"2026-12-29",
    title:"✨ New game — Thumb Runner is live!",
    text:"One finger in the neon maze — boss tunnels need two thumbs!"},
  "in-your-face":{id:"2026-12-26-released",kind:"new",keepUntil:"2026-12-29",
    title:"✨ New game — In Your Face is live!",
    text:"Your face is the controller — open wide, CHOMP, dodge the bombs!"},
  "brighton-seagull":{id:"2026-12-26-lb-reset",kind:"updated",keepUntil:"2026-12-29",
    title:"🏆 Brighton Seagull leaderboard reset!",
    text:"The new 5 levels score differently, so the old board is retired — fresh start for everyone. Go splat some tourists!"}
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
/* No text selection / long-press callout anywhere (James, 26 Dec
   19:59: "clicking screen selects text now"). Games + homepage.
   Inputs/textareas and explicit copy-me spans stay selectable. */
(function(){
  var st=document.createElement("style");st.id="jjhq-no-select";
  st.textContent="html,body,*{-webkit-user-select:none!important;user-select:none!important;"+
   "-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent}"+
   "input,textarea,select,[contenteditable='true'],.share-fallback span{"+
   "-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}";
  (document.head||document.documentElement).appendChild(st);
  document.addEventListener("selectstart",function(e){
    if(e.target&&e.target.closest&&e.target.closest("input,textarea,select,[contenteditable='true']"))return;
    e.preventDefault();},true);
})();
(function(){
  var st=document.createElement("style");st.id="jjhq-topcard-clear";
  /* What's-new sits just under the chrome cluster (84 phone /
     92 iPad; games with taller entry titles pin their own lower
     offset, e.g. Brighton 112). Turn/wave toasts keep 92/150.
     Gaps fix (26 Dec audit): cross-game cards must never cover
     gameplay. The turn toast is 404x152 at 430 and sat over the
     flight area / board / lane in every other game until X'd;
     what's-new persisted into a run when Play was tapped by
     voice/keyboard/programmatically (no pointerdown to dismiss
     it); wave replies covered the top of the arena. Generalising
     the Christmas precedent (external toasts wait out the round)
     collection-wide: while a gameplay screen is up, all three
     cards are hidden and untappable; they return, undismissed,
     the moment gameplay ends (menu/results/home). Nothing is
     auto-dismissed — the turn toast still stays until X'd, it
     just never sits on top of a live game. */
  st.textContent="#jjhq-whats-new{max-height:46vh;overflow-y:auto;"+
   "top:calc(env(safe-area-inset-top,0px) + 84px)!important}"+
   "#jjhq-turn-toast,#jjhqWaveToast{"+
   "top:calc(env(safe-area-inset-top,0px) + 92px)!important}"+
   "@media (min-width:700px){#jjhq-whats-new{"+
   "top:calc(env(safe-area-inset-top,0px) + 92px)!important}"+
   "#jjhq-turn-toast,#jjhqWaveToast{"+
   "top:calc(env(safe-area-inset-top,0px) + 150px)!important}}"+
   "body.jjhq-in-gameplay #jjhq-turn-toast,"+
   "body.jjhq-in-gameplay #jjhqWaveToast,"+
   "body.jjhq-in-gameplay #jjhq-whats-new{"+
   "visibility:hidden!important;pointer-events:none!important}";
  (document.head||document.documentElement).appendChild(st);
  /* Gameplay screens per game (same map the play-time tracker
     uses, plus Catchy Car's spot/colour screens). Splash,
     leaderboards and books never count, so cards show there. */
  var PLAY={
    "north-pole-battleships":"#s-battle.on,#s-place.on",
    "brighton-seagull":"#screen-game.active",
    "critter-rescue":"#screen-game.on",
    "elf-bowling":"#s-game.on",
    "christmas":"#hud",
    "connect-four":"#s-game.on",
    "rawr":".story-text,.rush-stats,#tray,.choice-row,.gauge-zone",
    "fingering-it":"#hud:not([hidden])",
    "in-your-face":"#hud:not([hidden])",
    "car-collector":"#scr-spot.on,#scr-colour.on,#scr-special.on"
  };
  function vis(el){if(!el||el.hidden)return false;
    var cs=getComputedStyle(el);
    if(cs.display==="none"||cs.visibility==="hidden")return false;
    var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
  window.__jjhqInGameplay=function(){
    var seg=location.pathname.split("/").filter(Boolean);
    if(seg[seg.length-1]==="index.html")seg.pop();
    var slug=seg[seg.length-1]||"";
    if(slug==="humbird"){
      var ids=["start-overlay","over-overlay","settings-overlay",
        "leaderboard-overlay","profile-overlay","cal-overlay","warm-overlay"];
      for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);
        if(el&&!el.hidden)return false;}
      return !!document.getElementById("start-overlay");}
    if(slug==="minecraft"){
      var hud=document.getElementById("hud"),
          res=document.getElementById("resultsOverlay"),
          menu=document.getElementById("menuOverlay");
      return !!hud&&!hud.hidden&&(!res||res.hidden)&&(!menu||menu.hidden);}
    var sel=PLAY[slug];if(!sel)return false;
    try{var els=document.querySelectorAll(sel);
      for(var j=0;j<els.length;j++)if(vis(els[j]))return true;}catch(e){}
    return false;};
  function sync(){
    if(document.body)document.body.classList.toggle(
      "jjhq-in-gameplay",window.__jjhqInGameplay());}
  sync();
  setInterval(sync,700);
  document.addEventListener("pointerdown",function(){
    setTimeout(sync,60);setTimeout(sync,350);},true);
})();

/* iPad sheet/HUD scaling (26 Dec 2026 HUD sweep, class 3): pause/
   settings sheets were phone-width centred (jjhq-pause-card capped
   360px, HumBird sheet 450px, Critter panel 440px, Battleships
   settings 540px) and HUD text phone-size on a full-bleed iPad
   arena. One shared pass here instead of editing every game:
   common sheet shapes scale for every title, per-slug rules cover
   each game's own HUD pills/strip. Tablet only — min-width 700px
   AND min-height 600px excludes phones in both orientations, so
   the approved phone layout is untouched. Widths use min(…,92vw)
   so landscape (1180x820) and small tablets never overflow. */
(function(){
  var seg=location.pathname.split("/").filter(Boolean);
  if(seg[seg.length-1]==="index.html")seg.pop();
  var slug=seg[seg.length-1]||"";
  var css=
   "@media (min-width:700px) and (min-height:600px){"+
   /* Shared pause card (Christmas/Elf/HumBird/Minecraft/Face) */
   ".jjhq-pause-card{width:min(560px,92vw)!important;max-width:min(560px,92vw)!important;"+
    "padding:40px 44px!important;border-radius:34px!important;box-sizing:border-box!important}"+
   ".jjhq-pause-card h2{font-size:44px!important;margin-bottom:10px!important}"+
   ".jjhq-pause-card p{font-size:20px!important;margin-bottom:24px!important}"+
   ".jjhq-pause-card .jjhq-pause-resume{min-height:74px!important;font-size:26px!important}"+
   ".jjhq-pause-card button:not(.jjhq-pause-resume){min-height:64px!important;font-size:22px!important}"+
   /* Overlay panels (Brighton/Critter pause, HumBird settings) */
   ".overlay .panel:not(.splash){width:min(640px,94vw)!important;"+
    "max-width:min(640px,94vw)!important;box-sizing:border-box!important}"+
   ".overlay .panel:not(.splash) button:not(.close-btn):not(.popX):not(.iconBtn)"+
    "{min-height:64px!important}"+
   /* Bottom/settings sheets (Christmas, HumBird) */
   ".sheet{max-width:min(760px,94vw)!important}"+
   ".sheet h2{font-size:34px!important}.sheet h3{font-size:16px!important}"+
   ".sheet button:not(.close-btn){min-height:60px!important;font-size:18px!important}"+
   /* Battleships settings + YOUR TURN pop */
   "#settingsPanel,.settingsPanel{width:min(640px,92vw)!important;max-width:min(640px,92vw)!important;box-sizing:border-box!important}"+
   ".settingsPanel .chip{min-height:72px!important;font-size:21px!important}"+
   "#gameSettingsPop{width:min(640px,92vw)!important;max-width:min(640px,92vw)!important;box-sizing:border-box!important}"+
   "#gameSettingsPop .gsBtn{min-height:68px!important;font-size:21px!important}"+
   "#gameSettingsPop .gsSub{font-size:17px!important}"+
   ".turnPop{width:min(560px,92vw)!important;max-width:min(560px,92vw)!important;box-sizing:border-box!important}"+
   "#turnPopText{font-size:56px!important}#turnPopSub{font-size:20px!important}"+
   ".turnPopGo{min-height:68px!important;font-size:24px!important}"+
   ".turnBadge{font-size:16px!important;padding:9px 14px!important}"+
   "}";
  var per={
   /* Thumb Runner: settings card + score pills */
   "fingering-it":
    ".card{width:min(600px,92vw)!important;max-width:min(600px,92vw)!important;padding:34px!important;box-sizing:border-box!important}"+
    ".card h2{font-size:42px!important}.card p{font-size:20px!important}"+
    ".card button{min-height:68px!important;font-size:22px!important}"+
    "#hud .pill{min-height:60px!important;font-size:22px!important;padding:10px 20px!important}"+
    "#hud2 .pill{min-height:54px!important;font-size:20px!important;padding:8px 18px!important}"+
    "#score{font-size:30px!important}#bestHud{font-size:19px!important}"+
    "#hint{font-size:20px!important;padding:12px 24px!important}",
   /* In Your Face: how-to/settings + finish card, HUD pills */
   "in-your-face":
    ".card{width:min(600px,92vw)!important;max-width:min(600px,92vw)!important;padding:34px!important;box-sizing:border-box!important}"+
    ".card h2{font-size:36px!important}.card p{font-size:20px!important}"+
    ".card button{min-height:68px!important;font-size:22px!important}"+
    "#hud .pill{min-height:60px!important;font-size:22px!important;padding:10px 20px!important}",
   /* Connect Four: settings rows + board HUD strip */
   "connect-four":
    "#s-settings .menuRow{min-height:92px!important;font-size:22px!important;padding:20px!important}"+
    ".menuRow small{font-size:16px!important}.menuRow .medal{flex-basis:64px!important;width:64px!important;height:64px!important}"+
    "#versus{width:min(100%,600px)!important;font-size:19px!important}"+
    "#status{font-size:26px!important;min-height:36px!important;padding:8px 18px!important}"+
    "#sub{font-size:17px!important}",
   /* Critter Rescue: pause panel buttons, HUD stats, settings rows */
   "critter-rescue":
    "#pauseOverlay .panel h2{font-size:42px!important}"+
    "#pauseOverlay .panel button{font-size:21px!important;padding:12px 22px!important}"+
    ".hud .stats{font-size:1.08rem!important;padding:12px 16px!important;gap:10px!important}"+
    ".gear-row{font-size:1.2rem!important;min-height:72px!important;padding:14px 18px!important}"+
    ".gear-row .toggle{min-height:56px!important;font-size:18px!important;padding:10px 22px!important}",
   /* HumBird: settings sheet head + HUD buttons */
   "humbird":
    "#settings-overlay .overlay-stack{width:min(640px,94vw)!important;max-width:min(640px,94vw)!important;margin-left:auto!important;margin-right:auto!important}"+
    "#settings-overlay .panel{flex:0 1 auto!important;margin-left:auto!important;margin-right:auto!important}"+
    ".panel-head h2{font-size:32px!important}"+
    ".hud-btn{min-width:64px!important;min-height:64px!important;font-size:20px!important;padding:12px 22px!important}",
   /* Christmas: HUD stat cards + lyrics strip */
   "christmas":
    "#hud .stat{padding:10px 6px!important;border-radius:18px!important}"+
    "#hud .stat b{font-size:38px!important}#hud .stat span{font-size:15px!important}"+
    "#lyrics{font-size:20px!important}",
   /* Minecraft: HUD labels/values, chips, hotbar, settings sheet */
   "minecraft":
    ".hud-label{font-size:16px!important}.hud-sub{font-size:16px!important}"+
    ".hud-value{font-size:44px!important}"+
    ".chips{font-size:17px!important}.chip{padding:8px 14px!important}"+
    "#hotbar .inner{width:min(84vw,760px)!important}"+
    ".sheet-panel{max-width:min(720px,94vw)!important;padding:26px!important;box-sizing:border-box!important}"+
    ".sheet-head h2{font-size:28px!important}"+
    ".sheet-panel button{min-height:58px!important;font-size:18px!important}",
   /* Elf Bowling: level pill, scorecard, settings card */
   "elf-bowling":
    "#levelPill{font-size:19px!important;padding:10px 20px!important}"+
    ".hud .chip{font-size:20px!important;padding:12px 16px!important}"+
    ".scorecard div{font-size:20px!important;padding:12px 2px!important}"+
    ".card{font-size:21px!important}.card button{min-height:68px!important;font-size:22px!important}",
   /* Brighton: pause panel type (panel width handled commonly) */
   "brighton-seagull":
    "#pause-overlay .panel p{font-size:20px!important}"+
    "#pause-overlay .panel button{font-size:22px!important}",
   /* RAWR: full-screen settings column + order pill */
   "rawr":
    ".settings-scroll{max-width:880px!important;margin:0 auto!important;width:100%!important;box-sizing:border-box!important;font-size:19px!important}"+
    ".settings-head h2{font-size:34px!important}"+
    ".set-label{font-size:15px!important}"+
    "#settings button{min-height:64px!important;font-size:20px!important}"+
    ".order-pill .who{font-size:15px!important}",
   /* Real Dream: page picker + lucid sheet */
   "real-dream":
    ".picker-card{max-width:min(880px,94vw)!important}"+
    ".picker-card h2{font-size:34px!important}.picker-item{font-size:17px!important}"+
    ".picker-settings button{min-height:60px!important;font-size:19px!important}"+
    ".lucid-card{max-width:min(760px,94vw)!important}"+
    ".lucid-card h2{font-size:34px!important}.lucid-card p,.lucid-steps li{font-size:20px!important}"+
    ".lucid-btn,.lucid-done{min-height:64px!important;font-size:22px!important}"
  };
  if(per[slug])
    css+="@media (min-width:700px) and (min-height:600px){"+per[slug]+"}";
  /* Portrait-only: Critter hint bar (landscape hint is already a
     large side card; shrinking it would regress that layout). */
  if(slug==="critter-rescue")
    css+="@media (min-width:700px) and (min-height:600px) and (orientation:portrait){"+
     ".hint{font-size:1.12rem!important;min-height:60px!important;padding:14px 20px!important}}";
  var st=document.createElement("style");st.id="jjhq-ipad-sheet-hud";
  st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
})();

/* Home/gear chrome normalisation (James, 26 Dec 2026: "home
   buttons inconsistent left/right end-to-end"). Audit at 393x852
   of every entry + reachable gameplay screen: most games already
   run the Battleships cluster (gear x275, home x331, y14, 48px,
   home right-offset 14) and are left completely untouched.
   Outliers found: adventure + rock-paper-scissors home top-LEFT
   with gear top-right; talk-draw home top-left (its grown-up
   gear is a bottom pill — left there, documented exception);
   leaderboards home top-left; pocket-pal + tesla-dash home LEFT
   OF gear (gear outermost); christmas onboarding home top-left
   because Skip owns top-right. Rather than edit 22 game files,
   this shared pass pins only outlier chrome to the standard
   cluster: home fixed top-right (right 14, top safe+14, size
   and artwork unchanged), gear immediately left of it (8px gap,
   vertically centred). It re-runs on screen changes, so
   gameplay/HUD copies normalise when their screen shows.
   Guard rails: only small (36-72px) icon chrome in the top
   130px is touched — big "Home" result chips, back buttons,
   book page-turners and bottom pills are never moved. If a
   visible control already owns the target corner (christmas
   onboarding Skip, a sheet close X), home slots immediately
   left of it instead of covering it, and re-pins to the corner
   once that control goes away. Homepage has no home button. */
(function(){
  if(window.__jjhqHomeNorm)return;window.__jjhqHomeNorm=1;
  var seg=location.pathname.split("/").filter(Boolean);
  if(seg[seg.length-1]==="index.html")seg.pop();
  var slug=seg[seg.length-1]||"";
  if(!slug||slug==="JJHQ-games")return;
  function isHome(el){
    if(el.querySelector&&el.querySelector(".jjhq-ginger-home"))return true;
    if(/(^|\s)(jjhq-home|jjhq-home-inline|home-pill|homepill|homeBtn|home-btn)(\s|$)/.test(el.className||""))return true;
    if(el.id==="home"&&/(^|\s)pill(\s|$)/.test(el.className||""))return true;
    return /^(home|back to jjhq)/i.test(el.getAttribute("aria-label")||"")}
  function isGear(el){
    if(/(^|\s)(gearBtn|gear-btn|entryGear|open-settings)(\s|$)/.test(el.className||""))return true;
    if(/^(gearBtn|gear-btn|entryGear|settingsBtn|open-settings|pagesToggle|gear-entry|gearBtnEntry|grownBtn|gear)$/.test(el.id||""))return true;
    return /^(settings|game settings|battle settings|open settings|settings and|how to play and settings|grown-up settings)/i.test(el.getAttribute("aria-label")||"")}
  function isHow(el){
    if(/^(howBtn|chromeHow)$/.test(el.id||""))return true;
    return /^how to play$/i.test(el.getAttribute("aria-label")||"")}
  function isPause(el){
    if(/^(pauseBtn|pause-btn|jjhq-pause)$/.test(el.id||""))return true;
    return /^pause$/i.test(el.getAttribute("aria-label")||"")}
  function rect(el){return el.getBoundingClientRect()}
  function chrome(el){
    var r=rect(el),cs=getComputedStyle(el);
    return !el.hidden&&r.width>=36&&r.width<=72&&r.height>=36&&r.height<=72&&
      r.top>-12&&r.top<190&&r.left>-12&&r.left<innerWidth&&
      cs.display!=="none"&&cs.visibility!=="hidden"&&cs.opacity!=="0"}
  function pin(el,right,topExtra){
    /* A transformed/filtered ancestor would make position:fixed
       relative to it, not the viewport: reparent to body then.
       Home is a plain link and gear handlers are on the button
       itself in every game, so the move is behaviour-neutral. */
    var p=el.parentElement,need=false;
    while(p&&p!==document.body){
      var cs=getComputedStyle(p);
      if(cs.transform!=="none"||cs.filter!=="none"||
         cs.perspective!=="none"||/layout|paint/.test(cs.contain||""))
        {need=true;break}
      p=p.parentElement}
    if(need&&el.parentElement!==document.body)document.body.appendChild(el);
    var s=el.style;
    s.setProperty("position","fixed","important");
    s.setProperty("top","calc(env(safe-area-inset-top,0px) + "+topExtra+"px)","important");
    s.setProperty("right",right+"px","important");
    s.setProperty("left","auto","important");
    s.setProperty("bottom","auto","important");
    s.setProperty("margin","0","important");
    s.setProperty("z-index","90","important");
    s.setProperty("flex","none","important");
    el.setAttribute("data-jjhq-norm","1")}
  function uniform(el,w){
    var s=el.style;
    s.setProperty("width",w+"px","important");
    s.setProperty("height",w+"px","important");
    s.setProperty("min-width",w+"px","important");
    s.setProperty("min-height",w+"px","important");
    s.setProperty("max-width",w+"px","important");
    s.setProperty("max-height",w+"px","important");
    s.setProperty("padding","0","important");
    s.setProperty("box-sizing","border-box","important");
    s.setProperty("border","2px solid rgba(255,255,255,.65)","important");
    s.setProperty("border-radius","50%","important");
    s.setProperty("background","rgba(20,24,48,.72)","important");
    s.setProperty("box-shadow","0 6px 18px rgba(10,14,40,.35)","important");
    s.setProperty("display","grid","important");
    s.setProperty("place-items","center","important");
    s.setProperty("color","#fff","important");}
  function blocker(home,gear,target){
    var els=document.querySelectorAll("a,button,[role=button]");
    for(var i=0;i<els.length;i++){
      var el=els[i];
      if(el===home||el===gear||el.getAttribute("data-jjhq-how")||el.getAttribute("data-jjhq-pause"))continue;
      if(el.contains(home)||home.contains(el))continue;
      if(el.closest&&el.closest("#jjhq-whats-new,#jjhq-turn-toast,#jjhqWaveToast"))continue;
      var r=rect(el),cs=getComputedStyle(el);
      if(r.width<24||r.height<24||cs.display==="none"||cs.visibility==="hidden")continue;
      if(r.left<target.right&&r.right>target.left&&
         r.top<target.bottom&&r.bottom>target.top)return el}
    return null}
  var running=false;
  function normalize(){
    if(running||!document.body)return;running=true;
    try{
      var els=document.querySelectorAll("a,button,[role=button]");
      var homes=[],gears=[],hows=[],pauses=[],i,el;
      for(i=0;i<els.length;i++){el=els[i];
        if(isHome(el)&&chrome(el))homes.push(el);
        else if(isGear(el)&&chrome(el))gears.push(el);
        else if(isHow(el)&&chrome(el))hows.push(el);
        else if(isPause(el)&&chrome(el))pauses.push(el)}
      homes.forEach(function(home){
        var hr=rect(home),vw=innerWidth;
        var gear=null,best=1e9;
        gears.forEach(function(g){
          var gr=rect(g);
          if(Math.abs(gr.top-hr.top)<28&&
             Math.abs(gr.left-hr.left)<best){best=Math.abs(gr.left-hr.left);gear=g}});
        var gr=gear?rect(gear):null;
        /* Uniform global buttons (James, 26 Dec): home/gear/mute
           one aligned cluster, same size, same dark-glass shading
           + shadow on every page — no settled-skip, always pin. */
        /* Target: standard corner, unless another control owns
           it (Skip/close), in which case slot left of that. */
        var ipad=vw>=700&&innerHeight>=600;
        var right=ipad?18:14,w=ipad?60:48,h=w,top=ipad?18:14;
        var target={left:vw-right-w,right:vw-right,top:top,bottom:top+h};
        var block=blocker(home,gear,target);
        if(block){
          var br=rect(block);
          right=Math.max(ipad?18:14,vw-(br.left-8));
          home.setAttribute("data-jjhq-shifted","1");
        }else home.removeAttribute("data-jjhq-shifted");
        var wasInFlow=/^(static|relative)$/.test(getComputedStyle(home).position);
        var parent=home.parentElement;
        pin(home,right,top);uniform(home,w);
        /* In-flow header chrome pinned fixed leaves the centred
           title running under the cluster (adventure/rock-paper
           titles clipped by the gear): reserve the cluster width
           on the header row so the title centres clear of it.
           Skipped when shifted for a Skip/close control, whose
           row must not move. */
        if(wasInFlow&&!block&&parent&&parent!==document.body){
          var reserve=(ipad?240:176); /* full mute+gear+home cluster */
          parent.style.setProperty("padding-right",reserve+"px","important");
          parent.style.setProperty("box-sizing","border-box","important");}
        if(gear){pin(gear,right+w+8,top);uniform(gear,w);}
        /* No settings gap (James, 26 Dec): mute sits immediately
           left of gear when this screen has one, immediately left
           of Home when it doesn't (Brighton/Leaderboards entries,
           most gameplay screens) — never an empty gear slot.
           Uniform 8px gaps either way. */
        var mute=document.getElementById("jjhq-global-mute");
        if(mute){
          mute.style.setProperty("right","calc("+
            (right+(gear?2:1)*(w+8))+
            "px + env(safe-area-inset-right,0px))","important");
          mute.style.setProperty("top","calc("+top+
            "px + env(safe-area-inset-top,0px))","important");}
        /* Consolidated how-to ? (James, 26 Dec): where a game has
           a top ? button it joins the same cluster — same size,
           dark-glass shading, 8px gap left of mute, glyph dead
           centre — instead of each game styling its own. */
        var how=null;
        hows.forEach(function(hb){
          var hbR=rect(hb);
          if(Math.abs(hbR.top-hr.top)<28)how=hb});
        if(how){
          if(!document.getElementById("jjhq-how-css")){
            var hs=document.createElement("style");hs.id="jjhq-how-css";
            hs.textContent="[data-jjhq-how]{font-size:0!important;line-height:1!important;position:relative!important}"+
             "[data-jjhq-how]::after{content:'?'!important;display:grid!important;"+
             "place-items:center!important;position:absolute!important;inset:0!important;"+
             "font-size:27px!important;font-weight:900!important;line-height:1!important;"+
             "color:#fff!important;font-family:'Baloo 2',ui-rounded,system-ui,sans-serif!important}";
            (document.head||document.documentElement).appendChild(hs)}
          how.setAttribute("data-jjhq-how","1");
          pin(how,right+(gear?3:2)*(w+8),top);uniform(how,w);}
        /* Pause joins the same cluster (James, 26 Dec: poor pause
           buttons) — 48/60 dark-glass, centred bars, 8px gap left
           of how/mute, same shading as home/gear/mute. Games
           without pause are untouched; text pause bars (Nerf)
           are wider than chrome() and stay in their control bar. */
        var pause=null;
        pauses.forEach(function(pb){
          var pbR=rect(pb);
          if(Math.abs(pbR.top-hr.top)<28)pause=pb});
        if(pause){
          if(!document.getElementById("jjhq-pause-css")){
            var ps=document.createElement("style");ps.id="jjhq-pause-css";
            ps.textContent="[data-jjhq-pause]{font-size:0!important;line-height:1!important;position:relative!important}"+
             "[data-jjhq-pause] svg{display:none!important}"+
             "[data-jjhq-pause]::after{content:''!important;display:block!important;"+
             "position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;"+
             "width:16px!important;height:20px!important;border-radius:2px!important;"+
             "background:linear-gradient(90deg,#fff 0 6px,transparent 6px 10px,#fff 10px 16px)!important}";
            (document.head||document.documentElement).appendChild(ps)}
          pause.setAttribute("data-jjhq-pause","1");
          pin(pause,right+((gear?3:2)+(how?1:0))*(w+8),top);uniform(pause,w);}
      });
    }catch(e){}
    running=false}
  window.__jjhqNormalizeChrome=normalize;
  normalize();
  window.addEventListener("load",normalize);
  document.addEventListener("pointerup",function(){
    setTimeout(normalize,350)},{capture:true,passive:true});
  document.addEventListener("click",function(){
    setTimeout(normalize,350)},{capture:true,passive:true});
  var queued=false;
  function queue(){if(queued)return;queued=true;
    setTimeout(function(){queued=false;normalize()},400)}
  try{new MutationObserver(queue).observe(document.documentElement,
    {childList:true,subtree:true,attributes:true,
     attributeFilter:["class","hidden"]})}catch(e){}
  setInterval(normalize,2500);
})();
/* Home menu (James, 26 Dec 2026): tapping Home in a game offers
   Game home (this game's start) vs JJHQ homepage (all games),
   consistently everywhere, instead of jumping straight out.
   Shared here so every game gets it without editing 22 files:
   capture-phase intercept of every home control (same shapes the
   chrome normaliser recognises, plus result-screen Home chips).
   Cancel / backdrop / Esc stays exactly where you are. If a run
   is in progress, either leaving choice asks once more before
   progress is lost. Leaderboards + homepage keep plain Home. */
(function(){
  if(window.__jjhqHomeMenu)return;window.__jjhqHomeMenu=1;
  var seg=location.pathname.split("/").filter(Boolean);
  if(seg[seg.length-1]==="index.html")seg.pop();
  var slug=seg[seg.length-1]||"";
  if(!slug||slug==="JJHQ-games"||slug==="leaderboards")return;
  var NAMES={"fingering-it":"Thumb Runner","in-your-face":"In Your Face!",
    "north-pole-battleships":"North Pole Battleships","connect-four":"Connect Four",
    "brighton-seagull":"Brighton Seagull","critter-rescue":"Critter Rescue",
    "humbird":"HumBird Arena","christmas":"Christmas Lights Out!",
    "minecraft":"Minecraft Block Bash","rawr":"The RAWR Burger",
    "real-dream":"The Real Dream","talk-draw":"Talk & Draw",
    "red-light":"Red Light Green Light","nerf":"Projector Nerf Targets",
    "adventure":"Harvey & Quentin's Adventure","elf-bowling":"Elf Bowling",
    "pocket-pal":"Pocket Pal","rock-paper-scissors":"Rock Paper Scissors",
    "tesla-dash":"JJHQ Drive","shush-silly-duck":"Shush, Silly Duck!",
    "car-collector":"Catchy Car","silpheed":"Starskull"};
  var gameName=NAMES[slug]||(document.title||"this game").replace(/\s*[—|].*$/,"").trim()||"this game";
  /* Relevant mini tile icon per game (James, 26 Dec: not a random
     controller) + the homepage POP balloon for JJHQ homepage. */
  function _svg(inner){return '<svg viewBox="0 0 100 100" aria-hidden="true">'+inner+'</svg>'}
  var TILE_ICON={
   "fingering-it":_svg('<path d="M28 88 C28 58 20 44 8 28" fill="none" stroke="#22d3ee" stroke-width="13" stroke-linecap="round"/><path d="M72 88 C72 58 80 44 92 28" fill="none" stroke="#f472b6" stroke-width="13" stroke-linecap="round"/><circle cx="28" cy="70" r="15" fill="none" stroke="#fff" stroke-width="5"/><circle cx="72" cy="70" r="15" fill="none" stroke="#fff" stroke-width="5"/>'),
   "in-your-face":_svg('<circle cx="50" cy="50" r="38" fill="#ffd93b" stroke="#fff" stroke-width="4"/><circle cx="36" cy="42" r="5" fill="#222"/><circle cx="64" cy="42" r="5" fill="#222"/><ellipse cx="50" cy="66" rx="14" ry="10" fill="#7c2d12"/>'),
   "north-pole-battleships":_svg('<path d="M8 68 L62 68 Q86 68 94 56 L84 82 Q50 92 18 82Z" fill="#315b7d" stroke="#fff" stroke-width="4"/><rect x="34" y="42" width="24" height="18" rx="4" fill="#d7e3ee"/><path d="M46 42 L46 14" stroke="#fff" stroke-width="5"/><path d="M46 14 L70 21 L46 29Z" fill="#e2574c"/>'),
   "connect-four":_svg('<circle cx="34" cy="38" r="28" fill="#1f9d63" stroke="#fff" stroke-width="5"/><circle cx="68" cy="64" r="28" fill="#e23b3b" stroke="#fff" stroke-width="5"/><circle cx="34" cy="38" r="11" fill="#ffd9b3"/><circle cx="68" cy="64" r="11" fill="#ffd9b3"/>'),
   "brighton-seagull":_svg('<ellipse cx="50" cy="58" rx="34" ry="20" fill="#fff"/><circle cx="76" cy="42" r="15" fill="#fff"/><path d="M88 42 L100 48 L88 53Z" fill="#f59e0b"/><circle cx="79" cy="40" r="3" fill="#222"/><path d="M24 52 Q44 28 66 48 Q44 58 24 52Z" fill="#cbd5e1"/>'),
   "critter-rescue":_svg('<circle cx="50" cy="56" r="30" fill="#fbbf24" stroke="#fff" stroke-width="4"/><circle cx="28" cy="32" r="12" fill="#f59e0b"/><circle cx="72" cy="32" r="12" fill="#f59e0b"/><circle cx="40" cy="54" r="4" fill="#222"/><circle cx="60" cy="54" r="4" fill="#222"/><ellipse cx="50" cy="66" rx="8" ry="6" fill="#92400e"/>'),
   "humbird":_svg('<ellipse cx="48" cy="56" rx="30" ry="22" fill="#38bdf8"/><circle cx="72" cy="42" r="16" fill="#7dd3fc"/><path d="M86 42 L100 48 L86 54Z" fill="#f97316"/><circle cx="75" cy="40" r="3.5" fill="#222"/><path d="M30 50 Q48 30 62 52 Q44 62 30 50Z" fill="#0369a1"/><circle cx="66" cy="26" r="7" fill="#f472b6"/>'),
   "christmas":_svg('<path d="M50 8 L78 52 L64 52 L86 84 L14 84 L36 52 L22 52Z" fill="#16a34a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="42" cy="58" r="6" fill="#fbbf24"/><circle cx="60" cy="70" r="6" fill="#ef4444"/><path d="M50 4 l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#fde047"/>'),
   "minecraft":_svg('<path d="M50 12 L86 32 L50 52 L14 32Z" fill="#65a30d" stroke="#fff" stroke-width="3"/><path d="M14 32 L50 52 L50 90 L14 70Z" fill="#92400e"/><path d="M86 32 L50 52 L50 90 L86 70Z" fill="#78350f"/><path d="M28 62 h10 M62 66 h10 M40 76 h9" stroke="#451a03" stroke-width="5"/>'),
   "rawr":_svg('<path d="M14 42 Q50 14 86 42 Q50 54 14 42Z" fill="#f59e0b"/><rect x="16" y="50" width="68" height="11" rx="5" fill="#65a30d"/><rect x="16" y="63" width="68" height="11" rx="5" fill="#92400e"/><path d="M14 78 Q50 94 86 78 Q50 86 14 78Z" fill="#fbbf24"/>'),
   "real-dream":_svg('<path d="M68 12 A38 38 0 1 0 88 64 A30 30 0 0 1 68 12Z" fill="#fde047" stroke="#fff" stroke-width="3"/><path d="M74 18 l2.5 6 6 .8-4.4 4.2 1 6-5.1-2.8-5.1 2.8 1-6-4.4-4.2 6-.8Z" fill="#fff"/>'),
   "talk-draw":_svg('<path d="M18 82 L26 58 L68 16 L84 32 L42 74Z" fill="#f472b6" stroke="#fff" stroke-width="3"/><path d="M18 82 L30 78 L26 66Z" fill="#222"/><circle cx="76" cy="76" r="13" fill="#38bdf8"/>'),
   "red-light":_svg('<rect x="34" y="8" width="32" height="84" rx="10" fill="#1f2937" stroke="#fff" stroke-width="3"/><circle cx="50" cy="28" r="11" fill="#ef4444"/><circle cx="50" cy="52" r="11" fill="#f59e0b"/><circle cx="50" cy="76" r="11" fill="#22c55e"/>'),
   "nerf":_svg('<circle cx="50" cy="50" r="38" fill="#fff"/><circle cx="50" cy="50" r="27" fill="#ef4444"/><circle cx="50" cy="50" r="16" fill="#fff"/><circle cx="50" cy="50" r="7" fill="#ef4444"/><path d="M50 50 L84 16" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>'),
   "adventure":_svg('<path d="M12 26 L36 16 L64 26 L88 16 L88 78 L64 88 L36 78 L12 88Z" fill="#fef3c7" stroke="#92400e" stroke-width="4"/><path d="M36 16 L36 78 M64 26 L64 88" stroke="#d97706" stroke-width="3"/><circle cx="50" cy="50" r="8" fill="none" stroke="#dc2626" stroke-width="4"/>'),
   "elf-bowling":_svg('<circle cx="38" cy="62" r="27" fill="#16a34a" stroke="#fff" stroke-width="4"/><circle cx="30" cy="54" r="5" fill="#14532d"/><circle cx="45" cy="66" r="5" fill="#14532d"/><path d="M68 88 L76 52 Q78 40 70 34 Q62 40 64 52 L72 88Z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><path d="M66 58 h9" stroke="#ef4444" stroke-width="5"/>'),
   "pocket-pal":_svg('<ellipse cx="50" cy="54" rx="30" ry="38" fill="#fef9c3" stroke="#fff" stroke-width="4"/><circle cx="40" cy="52" r="4" fill="#222"/><circle cx="60" cy="52" r="4" fill="#222"/><path d="M42 66 Q50 72 58 66" fill="none" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>'),
   "rock-paper-scissors":_svg('<circle cx="30" cy="62" r="22" fill="#94a3b8" stroke="#fff" stroke-width="4"/><rect x="52" y="24" width="34" height="46" rx="5" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><path d="M58 78 L84 52 M84 78 L58 52" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>'),
   "tesla-dash":_svg('<path d="M14 64 Q20 42 42 36 L58 36 Q80 42 86 64 L82 76 L18 76Z" fill="#dc2626" stroke="#fff" stroke-width="3"/><path d="M30 48 Q50 38 70 48 L74 58 L26 58Z" fill="#bae6fd"/><circle cx="30" cy="78" r="9" fill="#111827"/><circle cx="70" cy="78" r="9" fill="#111827"/>'),
   "shush-silly-duck":_svg('<ellipse cx="48" cy="62" rx="32" ry="22" fill="#fde047"/><circle cx="72" cy="40" r="17" fill="#fde047"/><path d="M86 40 L100 47 L86 54Z" fill="#f97316"/><circle cx="75" cy="38" r="3.5" fill="#222"/><path d="M28 56 Q46 38 60 58 Q42 68 28 56Z" fill="#facc15"/>'),
   "car-collector":_svg('<path d="M10 66 Q16 44 40 38 L62 38 Q84 44 90 66 L86 78 L14 78Z" fill="#2563eb" stroke="#fff" stroke-width="3"/><path d="M28 50 Q50 40 72 50 L76 60 L24 60Z" fill="#bae6fd"/><circle cx="29" cy="79" r="9" fill="#111827"/><circle cx="71" cy="79" r="9" fill="#111827"/>')};
  var BALLOON='<svg viewBox="0 0 100 100" aria-hidden="true">'+
    '<path d="M50 4C72 4 86 22 86 44C86 68 66 82 50 88C34 82 14 68 14 44C14 22 28 4 50 4Z" fill="#f43f7f"/>'+
    '<ellipse cx="34" cy="30" rx="9" ry="17" fill="#fff" opacity=".55" transform="rotate(-18 34 30)"/>'+
    '<path d="M34 44q4-5 8 0M58 44q4-5 8 0" fill="none" stroke="#5c0a30" stroke-width="3" stroke-linecap="round"/>'+
    '<circle cx="30" cy="56" r="5" fill="#ffabc7"/><circle cx="70" cy="56" r="5" fill="#ffabc7"/>'+
    '<text x="50" y="74" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" stroke="#8e0e4a" stroke-width="3" paint-order="stroke">POP!</text>'+
    '<path d="M44 88h12l-6 8z" fill="#8e0e4a"/></svg>';
  function visible(el){if(!el||el.hidden)return false;
    var cs=getComputedStyle(el);
    if(cs.display==="none"||cs.visibility==="hidden"||cs.opacity==="0")return false;
    var r=el.getBoundingClientRect();return r.width>0&&r.height>0}
  function anyVisible(sel){try{var els=document.querySelectorAll(sel);
    for(var i=0;i<els.length;i++)if(visible(els[i]))return true}catch(e){}
    return false}
  /* Would leaving lose a run? Gameplay screens only — entry,
     menus, results, books and saved-state toys never warn. */
  function progressAtRisk(){
    if(slug==="humbird"){
      var ids=["start-overlay","over-overlay","settings-overlay",
        "leaderboard-overlay","profile-overlay","cal-overlay","warm-overlay"];
      for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);
        if(el&&!el.hidden&&visible(el))return false}
      return !!document.getElementById("start-overlay")}
    if(slug==="minecraft"){
      var hud=document.getElementById("hud"),
          res=document.getElementById("resultsOverlay"),
          menu=document.getElementById("menuOverlay");
      return !!hud&&!hud.hidden&&visible(hud)&&
        (!res||res.hidden||!visible(res))&&(!menu||menu.hidden||!visible(menu))}
    if(slug==="nerf")return !visible(document.getElementById("entryPlay"));
    if(anyVisible("#screen-game.on,#screen-game.active,#screen-sort.active,"+
        "#s-game.on,#s-battle.on,#s-place.on,#scr-play.on"))return true;
    if(slug==="fingering-it"||slug==="in-your-face"||slug==="christmas"||
       slug==="red-light"||slug==="tesla-dash")
      return anyVisible("#hud:not([hidden])");
    if(slug==="rawr")return anyVisible(".rush-stats");
    return false}
  function isHomeControl(el){
    if(!el||el.nodeType!==1)return false;
    if(el.closest&&el.closest("#jjhq-home-menu"))return false;
    if(el.id==="homeKeepBtn"||el.id==="homeGoBtn")return false;
    var cls=el.className&&el.className.baseVal!==undefined?
      el.className.baseVal:(el.className||"");
    if(/(^|\s)(jjhq-home|jjhq-home-inline|home-pill|homepill|homeBtn|home-btn|home)(\s|$)/.test(cls))return true;
    if(el.id==="home"||el.id==="homePill"||el.id==="finHomeBtn"||
       el.id==="finish-home"||el.id==="overHome"||el.id==="overHomeBtn")return true;
    var aria=el.getAttribute&&el.getAttribute("aria-label")||"";
    if(/^(home|back to jjhq|jjhq games home)/i.test(aria))return true;
    if(el.querySelector&&el.querySelector(".jjhq-ginger-home"))return true;
    return false}
  var overlay=null,lastFocus=null,pendingDest=null;
  function ensureSheet(){
    if(overlay)return overlay;
    var st=document.createElement("style");st.id="jjhq-home-menu-css";
    st.textContent=
     "#jjhq-home-menu{position:fixed;inset:0;z-index:100000;display:flex;"+
      "align-items:flex-end;justify-content:center;padding:14px;"+
      "padding-bottom:calc(14px + env(safe-area-inset-bottom,0px));"+
      "background:rgba(16,8,38,.55);backdrop-filter:blur(5px);"+
      "-webkit-backdrop-filter:blur(5px);box-sizing:border-box;"+
      "font-family:'Baloo 2',system-ui,-apple-system,sans-serif}"+
     "#jjhq-home-menu[hidden]{display:none!important}"+
     "#jjhq-home-menu .jhm-card{position:relative;width:min(440px,100%);box-sizing:border-box;"+
      "background:linear-gradient(165deg,#2b1660,#160b45 60%,#0d2b4d);color:#fff;"+
      "border:2px solid rgba(174,243,255,.55);border-radius:28px;padding:20px 18px 16px;"+
      "box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.25);"+
      "animation:jhmUp .26s cubic-bezier(.2,.9,.3,1.2)}"+
     "@keyframes jhmUp{from{transform:translateY(46px) scale(.97);opacity:0}"+
      "to{transform:none;opacity:1}}"+
     "#jjhq-home-menu h2{margin:0 0 4px;font-size:27px;line-height:1.1;text-align:center}"+
     "#jjhq-home-menu .jhm-sub{margin:0 0 16px;text-align:center;font-weight:800;"+
      "color:#c9d8ff;font-size:15.5px}"+
     "#jjhq-home-menu button{display:flex;align-items:center;gap:14px;width:100%;"+
      "box-sizing:border-box;min-height:64px;margin-top:10px;padding:12px 16px;"+
      "border-radius:20px;cursor:pointer;text-align:left;color:#fff;font:inherit;"+
      "-webkit-tap-highlight-color:transparent}"+
     "#jjhq-home-menu button:active{transform:scale(.98)}"+
     "#jjhq-home-menu button:focus-visible{outline:3px solid #ffd93b;outline-offset:2px}"+
     "#jjhq-home-menu .jhm-ic svg{width:40px;height:40px;display:block}"+
     "#jjhq-home-menu .jhm-ic{font-size:30px;line-height:1;flex:none;width:44px;"+
      "height:44px;display:grid;place-items:center;border-radius:14px;"+
      "background:rgba(255,255,255,.18)}"+
     "#jjhq-home-menu .jhm-tx{min-width:0}"+
     "#jjhq-home-menu .jhm-t{display:block;font-size:19px;font-weight:900;line-height:1.15}"+
     "#jjhq-home-menu .jhm-d{display:block;font-size:14px;font-weight:700;"+
      "color:rgba(255,255,255,.82);line-height:1.25;margin-top:1px}"+
     "#jjhq-home-menu .jhm-game{border:2px solid rgba(103,232,249,.8);"+
      "background:linear-gradient(135deg,rgba(34,211,238,.42),rgba(124,58,237,.42))}"+
     "#jjhq-home-menu .jhm-jjhq{border:2px solid rgba(255,217,59,.75);"+
      "background:linear-gradient(135deg,rgba(245,185,66,.40),rgba(232,93,158,.38))}"+
     "#jjhq-home-menu .jhm-leave{border:2px solid rgba(255,140,140,.85);"+
      "background:linear-gradient(135deg,rgba(226,87,76,.5),rgba(190,40,40,.45))}"+
     "#jjhq-home-menu .jhm-stay{border:2px solid rgba(255,255,255,.4);"+
      "background:rgba(255,255,255,.12);justify-content:center;text-align:center;"+
      "min-height:56px}"+
     "#jjhq-home-menu .jhm-row{display:flex;gap:10px;margin-top:10px}"+
     "#jjhq-home-menu .jhm-row button{flex:1 1 0;width:auto;margin-top:0;flex-direction:column;align-items:center;text-align:center;gap:8px;min-height:118px;padding:14px 10px}"+
     "#jjhq-home-menu .jhm-x{position:absolute;top:10px;left:10px;width:44px;height:44px;min-height:44px;margin:0;padding:0;border-radius:50%;display:grid;place-items:center;font-size:19px;font-weight:900;border:2px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);z-index:2}"+
     "#jjhq-home-menu .jhm-stay .jhm-t{font-size:17px}"+
     "@media (min-width:700px){#jjhq-home-menu{align-items:center}"+
      "#jjhq-home-menu .jhm-card{padding:26px 24px 20px}"+
      "#jjhq-home-menu h2{font-size:31px}}"+
     "@media (prefers-reduced-motion:reduce){#jjhq-home-menu .jhm-card{animation:none}}";
    (document.head||document.documentElement).appendChild(st);
    overlay=document.createElement("div");
    overlay.id="jjhq-home-menu";overlay.hidden=true;
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","Home — where to?");
    overlay.innerHTML='<div class="jhm-card"></div>';
    overlay.addEventListener("pointerdown",function(e){
      if(e.target===overlay)close()});
    document.body.appendChild(overlay);
    return overlay}
  function btn(cls,icon,title,desc,fn){
    var b=document.createElement("button");b.type="button";b.className=cls;
    b.innerHTML=(icon?'<span class="jhm-ic" aria-hidden="true">'+icon+'</span>':"")+
      '<span class="jhm-tx"><span class="jhm-t"></span>'+
      (desc?'<span class="jhm-d"></span>':"")+"</span>";
    b.querySelector(".jhm-t").textContent=title;
    if(desc)b.querySelector(".jhm-d").textContent=desc;
    b.addEventListener("click",fn);return b}
  function render(html){var card=ensureSheet().querySelector(".jhm-card");
    card.innerHTML=html;return card}
  function addX(card){var x=document.createElement("button");
    x.type="button";x.className="jhm-x";x.textContent="✕";
    x.setAttribute("aria-label","Keep playing");
    x.addEventListener("click",close);card.appendChild(x)}
  function showMenu(){
    pendingDest=null;
    var card=render("<h2>Where to?</h2>"+
      '<p class="jhm-sub">You tapped Home</p>');
    addX(card);
    var row=document.createElement("div");row.className="jhm-row";
    row.appendChild(btn("jhm-game",TILE_ICON[slug]||BALLOON,gameName+" menu",
      "Back to the start of this game",function(){choose("game")}));
    row.appendChild(btn("jhm-jjhq",BALLOON,"JJHQ homepage",
      "All the games & books",function(){choose("jjhq")}));
    card.appendChild(row);
    open()}
  function open(){ensureSheet().hidden=false;
    var first=overlay.querySelector("button");
    if(first)try{first.focus({preventScroll:true})}catch(e){first.focus()}}
  function close(){if(overlay)overlay.hidden=true;pendingDest=null;
    if(window.__jjhqDismissSound)try{window.__jjhqDismissSound(false)}catch(e){}
    if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
  function choose(dest){go(dest)} /* no double confirmation (James 26 Dec 23:53) */
  function go(dest){
    if(overlay)overlay.hidden=true;
    if(dest==="game")location.href=location.pathname;
    else location.href="../"}
  document.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||
       e.shiftKey||e.altKey)return;
    var el=e.target&&e.target.closest?e.target.closest("a,button"):null;
    if(!el||!isHomeControl(el))return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    lastFocus=el;showMenu();
  },true);
  document.addEventListener("keydown",function(e){
    if(!overlay||overlay.hidden)return;
    if(e.key==="Escape"){e.preventDefault();close()}
    if(e.key==="Tab"){
      var btns=overlay.querySelectorAll("button");
      if(!btns.length)return;
      var first=btns[0],last=btns[btns.length-1];
      if(e.shiftKey&&document.activeElement===first){
        e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){
        e.preventDefault();first.focus()}}
  },true);
  window.__jjhqHomeMenuShow=showMenu; /* test hook */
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
/* Canonical names + test scrub + coarse presence meta
   (James, 26 Dec 2026). Pp was James's rename-test name and kept
   resurfacing as a separate player (Connect Four picker, ongoing
   games, presence): the rename map that Battleships/Connect
   Four/leaderboards each build privately now also lives here,
   shared, seeded with pp->James and merged with the dynamic map
   from player-profiles (previous_name + per-device name-set
   sequence, same algorithm/cutoff as the games). The merged map
   is written back to the jjhq_lb_renames cache those pages read,
   window.JJHQNames exposes canon()/isScrubbed()/coarseMeta() for
   game files to adopt, and a DOM pass rewrites any rendered
   "Pp" reference (picker chips, vs lines, presence pills) to
   James without editing game files. Player 60 (the anonymous
   label of a test device) and test names are scrubbed from
   display here and from future presence/visit/playtime posts;
   counts computed inside index.html/game files still need those
   files to call JJHQNames.isScrubbed() — flagged to parent.
   Coarse region/device (future rows only): presence, visit,
   name-set and playtime posts get meta.coarse_region (broad
   region from the timezone, e.g. "North America (West)",
   "UK & Ireland" — never the timezone string itself, no IP, no
   precise location) and meta.device_class (iPhone/iPad/Android
   phone/Android tablet/Mac/Windows PC/Linux/other — no model)
   injected by wrapping fetch to the leaderboard endpoint, so
   every page's heartbeat carries it without game-file edits.
   Score/move posts are never altered except canonicalising a
   Pp name field to James. */
(function(){
  if(window.JJHQNames)return;
  var EP_HOST="script.google.com";
  var SEED={pp:"James"};
  var SCRUB={test:1,testcaptain:1,testelf:1,testsanta:1,"muse test":1,
    grinch:1,"captain grinch":1,captaingrinch:1,
    "player 60":1,player60:1};
  function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function oneWord(n){return String(n||"").trim().split(/\s+/)[0].slice(0,15)}
  var map={};
  try{map=JSON.parse(ls("jjhq_lb_renames")||"{}")||{}}catch(e){map={}}
  Object.keys(SEED).forEach(function(k){map[k]=SEED[k]});
  function canon(name){
    var n=oneWord(name),seen={};
    while(n&&map[n.toLowerCase()]&&!seen[n.toLowerCase()]){
      seen[n.toLowerCase()]=1;n=map[n.toLowerCase()]}
    return n}
  var TEST_DEVICES={"89ce4be1-d84a-4072-b40d-5d75a8fbff02":1,
    "2c88d563-54e1-46a5-87ae-ef6e5f35661a":1}; /* Player 7/50 Muse test devices */
  function isScrubbed(name,row){
    var s=String(name||"").trim().toLowerCase().replace(/\s+/g," ");
    if(SCRUB[s]||SCRUB[s.replace(/\s/g,"")])return true;
    try{var m=row&&row.meta?JSON.parse(row.meta):null;
      if(m&&TEST_DEVICES[m.device_id])return true}catch(e){}
    return false}
  function playerLabel(dev){
    var h=2166136261,s=String(dev||"");
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
    return "Player "+((h>>>0)%100+1)}
  function coarseRegion(){
    var tz="";
    try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
    if(/^(America\/(Los_Angeles|Vancouver|Tijuana|Phoenix|Denver|Edmonton|Boise|Anchorage)|Pacific\/Honolulu)/.test(tz))
      return "North America (West)";
    if(/^(America\/(New_York|Toronto|Chicago|Winnipeg|Detroit|Montreal))/.test(tz))
      return "North America (East)";
    if(/^America\//.test(tz))return "Americas";
    if(/^Europe\/(London|Dublin)/.test(tz))return "UK & Ireland";
    if(/^Europe\//.test(tz))return "Europe";
    if(/^Asia\/(Shanghai|Hong_Kong|Taipei|Singapore|Tokyo|Seoul)/.test(tz))
      return "East Asia";
    if(/^Asia\//.test(tz))return "Asia";
    if(/^Australia\//.test(tz))return "Australia";
    if(/^Pacific\//.test(tz))return "Pacific";
    if(/^Africa\//.test(tz))return "Africa";
    if(/^Atlantic\//.test(tz))return "Atlantic";
    return "Unknown region"}
  function deviceClass(){
    var ua=navigator.userAgent||"";
    if(/iPhone|iPod/.test(ua))return "iPhone";
    if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))
      return "iPad";
    if(/Android/.test(ua))return /Mobile/.test(ua)?"Android phone":"Android tablet";
    if(/Macintosh|Mac OS/.test(ua))return "Mac";
    if(/Windows/.test(ua))return "Windows PC";
    if(/CrOS/.test(ua))return "Chromebook";
    if(/Linux/.test(ua))return "Linux";
    return "Other device"}
  function coarseMeta(){
    return {coarse_region:coarseRegion(),device_class:deviceClass()}}
  function coarseLabel(meta){
    if(!meta)return "";
    var r=meta.coarse_region||"",d=meta.device_class||"";
    return [d,r].filter(Boolean).join(" · ")}
  window.JJHQNames={canon:canon,isScrubbed:isScrubbed,
    renameMap:function(){return map},playerLabel:playerLabel,
    coarseMeta:coarseMeta,coarseLabel:coarseLabel,
    coarseRegion:coarseRegion,deviceClass:deviceClass};
  /* This device still calling itself Pp becomes James. */
  try{
    var mine=ls("jjhq_player_name");
    if(mine&&canon(mine)!==oneWord(mine))
      lsSet("jjhq_player_name",canon(mine));
  }catch(e){}
  /* Refresh the dynamic rename map (same source/algorithm as the
     games), seed always wins, cache merged for game pages. */
  try{
    if(Date.now()-(+ls("jjhq_lb_renames_at")||0)>10*60*1000)
    fetch("https://"+EP_HOST+"/macros/s/AKfycbwIwraL5SWYUls0aAGbZPjsFCDvQKFrQrSJ4E74FXU-_ck3P5h6KdPRjDB1FyPTzkjVZg/exec?game=progressive-drawing-game&board=player-profiles&limit=100&_="+Date.now())
      .then(function(r){return r.json()})
      .then(function(d){
        var byDev={},CUT=Date.parse("2026-12-24T20:55:00Z");
        ((d&&d.scores)||[]).slice().sort(function(a,b){
          return String(a.played_at||"").localeCompare(String(b.played_at||""))})
        .forEach(function(r){
          if(!r||!r.name||(Date.parse(r.played_at)||0)<=CUT)return;
          var name=oneWord(r.name);
          if(!name||name.toLowerCase()==="anonymous")return;
          var m=r.meta;if(typeof m==="string"){try{m=JSON.parse(m)}catch(e){m=null}}
          var prev=m&&oneWord(m.previous_name||"");
          if(prev&&prev.toLowerCase()!==name.toLowerCase()&&
             prev.toLowerCase()!=="anonymous")
            map[prev.toLowerCase()]=name;
          var dev=m&&m.device_id;
          if(dev){var last=byDev[dev];
            if(last&&last.toLowerCase()!==name.toLowerCase())
              map[last.toLowerCase()]=name;
            byDev[dev]=name}});
        Object.keys(SEED).forEach(function(k){map[k]=SEED[k]});
        lsSet("jjhq_lb_renames",JSON.stringify(map));
        lsSet("jjhq_lb_renames_at",String(Date.now()));
        scrubDOM();
      }).catch(function(){});
  }catch(e){}
  /* Future presence/visit/name-set/playtime posts: add coarse
     region/device, canonicalise Pp, and silently drop test /
     Player-60 presence so they stop entering counts. All other
     posts pass through untouched (except a Pp name field). */
  if(window.fetch&&!window.__jjhqFetchWrapped){
    window.__jjhqFetchWrapped=1;
    var origFetch=window.fetch;
    window.fetch=function(input,init){
      try{
        var url=typeof input==="string"?input:(input&&input.url)||"";
        if(url.indexOf(EP_HOST)>=0&&init&&init.method==="POST"&&
           typeof init.body==="string"){
          var body=JSON.parse(init.body);
          var board=String(body.board||"");
          var meta=body.meta;
          if(typeof meta==="string"){try{meta=JSON.parse(meta)}catch(e){meta=null}}
          var presence=/^(visit-|player-profiles$|playtime$)/.test(board)||
            (meta&&/^(presence|visit|name-set|playtime|playtime-delta)$/.test(meta.kind||""));
          if(body.name&&canon(body.name)!==oneWord(body.name))
            body.name=canon(body.name);
          if(presence){
            var anon=!body.name||String(body.name).toLowerCase()==="anonymous";
            var devLabel=meta&&meta.device_id?playerLabel(meta.device_id):"";
            if(isScrubbed(body.name)||(anon&&isScrubbed(devLabel))){
              return Promise.resolve(new Response(
                JSON.stringify({ok:true,scrubbed:true}),
                {status:200,headers:{"Content-Type":"application/json"}}))}
            if(meta&&typeof meta==="object"){
              var cm=coarseMeta();
              if(!meta.coarse_region)meta.coarse_region=cm.coarse_region;
              if(!meta.device_class)meta.device_class=cm.device_class;
              body.meta=meta;
            }
          }
          init=Object.assign({},init,{body:JSON.stringify(body)});
        }
      }catch(e){/* never break a post for metadata */}
      return origFetch.call(this,input,init)};
  }
  /* Display scrub: rendered Pp references become James; exact
     Player 60 / test chips, pills and rows are hidden. Inputs,
     scripts and editable areas are never touched. */
  var scrubQueued=false;
  function scrubDOM(){
    if(!document.body)return;
    try{
      var walker=document.createTreeWalker(document.body,
        NodeFilter.SHOW_TEXT,{acceptNode:function(node){
          var p=node.parentElement;
          if(!p)return NodeFilter.FILTER_REJECT;
          if(/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/.test(p.tagName))
            return NodeFilter.FILTER_REJECT;
          if(p.isContentEditable)return NodeFilter.FILTER_REJECT;
          return /\bPp\b/.test(node.nodeValue)?
            NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
      var nodes=[],n;
      while((n=walker.nextNode()))nodes.push(n);
      nodes.forEach(function(node){
        node.nodeValue=node.nodeValue.replace(/\bPp\b/g,"James")});
      document.querySelectorAll("[data-opp],[data-person]").forEach(function(el){
        ["data-opp","data-person"].forEach(function(attr){
          var v=el.getAttribute(attr);
          if(v&&canon(v)!==oneWord(v))el.setAttribute(attr,canon(v))})});
      document.querySelectorAll(
        "button,a,li,[class*='chip'],[class*='pill'],[class*='row'],[class*='fl-']")
      .forEach(function(el){
        if(el.hasAttribute("data-jjhq-scrubbed"))return;
        var t=(el.textContent||"").trim().replace(/\s+/g," ");
        if(t.length>90||el.children.length>4)return;
        var m=t.match(/^(?:👋\s*)?(Player ?60|TestCaptain|TestElf|TestSanta|Muse test|Test)\b/i);
        if(m&&isScrubbed(m[1])){
          el.setAttribute("data-jjhq-scrubbed","1");
          el.style.setProperty("display","none","important")}});
    }catch(e){}}
  window.JJHQNames.scrubDOM=scrubDOM;
  function queueScrub(){if(scrubQueued)return;scrubQueued=true;
    setTimeout(function(){scrubQueued=false;scrubDOM()},300)}
  scrubDOM();
  document.addEventListener("DOMContentLoaded",scrubDOM);
  window.addEventListener("load",scrubDOM);
  try{new MutationObserver(queueScrub).observe(document.documentElement,
    {childList:true,subtree:true})}catch(e){}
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
  function eq(a,b){if(!a||!b)return false;var C=window.JJHQNames?JJHQNames.canon:function(x){return String(x).trim().split(/\s+/)[0]};return C(a).toLowerCase()===C(b).toLowerCase()}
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
        return s==="test"||s==="testelf"||s==="testsanta"||s==="muse test"||s==="player 60"||s==="player60"||s==="testcaptain"}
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
    function isBsTest(n){return !!n&&/^(testcaptain|test|grinch|captain ?grinch|player ?60)$/i.test(String(n).trim())}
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
          s==="captaingrinch"||s==="testelf"||s==="testsanta"||s==="muse test"||s==="player 60"||s==="player60"}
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
  /* Old game = UPDATED, new game = NEW, just-released = SUPER NEW. */
  return u.kind==="super"?"super":(u.kind==="new"?"new":"updated");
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
      var badge=tile.querySelector(".badge-new,.badge-updated,.badge-super");
      var flavour=tile.querySelector(".badge-flavour");
      if(soon||!u||(getSeen(s)===u.id&&!keepNew(u))){
        if(badge)badge.style.display="none";
        if(flavour)flavour.hidden=false;
        tile._rank=soon?4:2;
        return;
      }
      var kind=effectiveKind(s,u);
      if(badge){
        badge.className="badge "+(kind==="super"?"badge-super":kind==="new"?"badge-new":"badge-updated");
        badge.textContent=kind==="super"?"🚀 SUPER NEW!":kind==="new"?"✨ NEW!":"🔄 UPDATED!";
        badge.style.display="";
      }
      if(flavour)flavour.hidden=true;
      var label=tile.getAttribute("aria-label");
      if(label)tile.setAttribute("aria-label",
        label.replace(/super new game|updated|new game/i,
          kind==="super"?"super new game":kind==="new"?"new game":"updated"));
      tile._rank=soon?3:(kind==="new"||kind==="super"?0:1);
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
    "#jjhq-whats-new{position:fixed;top:calc(env(safe-area-inset-top,0px) + 84px);left:50%;"+
    "transform:translateX(-50%);width:min(92vw,430px);z-index:99980;box-sizing:border-box;"+
    "background:linear-gradient(135deg,#0ca678,#0b8fb8 60%,#7a5fd0);color:#fff;"+
    "border:3px solid rgba(255,255,255,.85);border-radius:20px;padding:10px 52px 10px 14px;"+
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
    "@media (min-width:700px){#jjhq-whats-new{top:calc(env(safe-area-inset-top,0px) + 92px);width:min(80vw,640px)}}"+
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
  var timer=null,watch=null;
  function dismiss(){
    if(timer)clearTimeout(timer);
    if(watch)clearInterval(watch);
    document.removeEventListener("pointerdown",outside,true);
    document.removeEventListener("keydown",outside,true);
    if(card.parentNode)card.parentNode.removeChild(card);
  }
  /* First tap/key anywhere else dismisses (26 Dec HUD sweep):
     tapping Play or the gear must never carry the banner into
     gameplay or over the settings heading (Brighton reset
     banner persisted into the run). The tap itself is untouched
     (capture listener, no preventDefault), so Play still plays. */
  function outside(e){
    if(e.target&&card.contains(e.target))return;
    dismiss();
  }
  document.addEventListener("pointerdown",outside,true);
  document.addEventListener("keydown",outside,true);
  btn.addEventListener("click",function(e){e.stopPropagation();dismiss();});
  card.addEventListener("click",dismiss);
  function arm(){if(timer)clearTimeout(timer);
    timer=setTimeout(dismiss,10000);}
  arm();
  /* Gaps fix: hidden during gameplay (topcard rule) must not burn
     the 10s unseen — pause while playing, re-arm on return. */
  watch=setInterval(function(){
    if(window.__jjhqInGameplay&&window.__jjhqInGameplay()){
      if(timer){clearTimeout(timer);timer=null;}}
    else if(!timer&&card.parentNode)arm();},700);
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
    if(window.JJHQNames)n=JJHQNames.canon(n);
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
    "north-pole-battleships":{anchor:"#playBtn",parent:true,wins:true,boards:[[HOST,"bs-wins"]]},
    "fingering-it":{anchor:"#best",boards:[[HOST,"fingering-it-all"]]},
    "in-your-face":{anchor:"#best",boards:[[HOST,"in-your-face-all"]]}
  };
  var slug=(location.pathname.replace(/\/+$/,"").split("/").pop()||"");
  var cfg=CFG[slug];if(!cfg||window.__jjhqTopChip)return;window.__jjhqTopChip=1;
  function isTest(n){n=String(n||"").trim().toLowerCase();
    return n==="test"||n==="muse test"||n==="testcaptain"||n==="testelf"||n==="testsanta"||n==="player 60"||n==="player60";}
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
  var cacheKey="jjhq_topchip_"+slug+(slug==="humbird"?"_e3":slug==="brighton-seagull"?"_e1":slug==="fingering-it"?"_s25":"")+"_a1",cached=""; /* a1: anon epoch */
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
    var rmap={pp:"James"},byDev={},CUT=Date.parse("2026-12-24T20:55:00Z");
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
      /* Brighton reset epoch (James, 26 Dec) */
      if(slug==="brighton-seagull"&&(Date.parse(r&&r.played_at)||0)<Date.parse("2026-12-26T23:42:39Z"))return;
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
        n=playerLabel(dev);if(n==="Player 60")return;key="device:"+dev;
      }else{n=canon(r.name);key=n.toLowerCase();}
      var scv=+r.score;
      if(slug==="fingering-it")scv=Math.round(scv/25); /* Thumb /25 (James, 26 Dec) */
      if(!best[key]||scv>best[key].score)
        best[key]={name:n,score:scv};});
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
 gear:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><defs><linearGradient id="jjGear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#ffb703"/></linearGradient></defs><path d="M24 5l3.2 6.4 6.6-2.2 2.2 6.6 6.6 1.2-2.2 6.4 5.4 4.6-5.4 4.6 2.2 6.4-6.6 1.2-2.2 6.6-6.6-2.2L24 43l-3.2-6.4-6.6 2.2-2.2-6.6-6.6-1.2 2.2-6.4L2.2 24l5.4-4.6-2.2-6.4 6.6-1.2 2.2-6.6 6.6 2.2z" fill="url(#jjGear)" stroke="#fff3e0" stroke-width="1.8" stroke-linejoin="round"/><circle cx="24" cy="24" r="7" fill="#3a2f55" stroke="#ff6b81" stroke-width="2.6"/></svg>',
 info:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><circle cx="24" cy="24" r="18" fill="rgba(255,138,92,.18)" stroke="#ff8a5c" stroke-width="2.8"/><path d="M19 17a5.5 5.5 0 1 1 7 5c-1.6.7-2 1.6-2 4" fill="none" stroke="#fff8ec" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="34" r="2.8" fill="#ff6b81"/></svg>',
 trophy:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:24px;height:24px;display:inline-block;vertical-align:-5px"><path d="M14 6h20v8a10 10 0 0 1-20 0z" fill="rgba(251,191,36,.3)" stroke="#fbbf24" stroke-width="2.4"/><path d="M14 9H7a7 7 0 0 0 8 7M34 9h7a7 7 0 0 1-8 7" fill="none" stroke="#ff6b81" stroke-width="3"/><path d="M24 24v7M15 40h18M19 31h10l2 9H17z" fill="rgba(251,191,36,.3)" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/></svg>',
 speaker:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#ff8a5c" stroke="#fff3e0" stroke-width="2" stroke-linejoin="round"/><path d="M33 17a10 10 0 0 1 0 14M37 12a17 17 0 0 1 0 24" fill="none" stroke="#ff6b81" stroke-width="3" stroke-linecap="round"/></svg>',
 mute:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M8 19h8l12-11v32L16 29H8z" fill="#334155" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M33 18l10 12M43 18L33 30" stroke="#fb7185" stroke-width="3.4" stroke-linecap="round"/></svg>',
 bell:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:25px;height:25px;display:inline-block;vertical-align:-6px"><path d="M24 6a13 13 0 0 1 13 13c0 9 3 12 5 14H6c2-2 5-5 5-14A13 13 0 0 1 24 6Z" fill="rgba(255,183,3,.3)" stroke="#ffb703" stroke-width="2.8" stroke-linejoin="round"/><circle cx="24" cy="39" r="4" fill="#ff6b81"/><path d="M24 2v4" stroke="#ff8a5c" stroke-width="3.4" stroke-linecap="round"/></svg>',
 home:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:26px;height:26px;display:block"><path d="M7 24 24 8l17 16" fill="none" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 22v17h22V22" fill="rgba(255,138,92,.16)" stroke="#ffb703" stroke-width="3.2" stroke-linejoin="round"/><circle cx="24" cy="30" r="5" fill="none" stroke="#ff6b81" stroke-width="3"/><circle cx="24" cy="30" r="1.8" fill="#ffe9a8"/></svg>',
 spark:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:15px;height:15px;display:inline-block;vertical-align:-2px"><path d="M24 3l4.5 15.5L44 23l-15.5 4.5L24 43l-4.5-15.5L4 23l15.5-4.5Z" fill="#fff7d6" stroke="#f59e0b" stroke-width="2.4" stroke-linejoin="round"/></svg>',
 refresh:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:15px;height:15px;display:inline-block;vertical-align:-2px"><path d="M39 24a15 15 0 1 1-4.4-10.6" fill="none" stroke="#ff8a5c" stroke-width="4.4" stroke-linecap="round"/><path d="M40 5v11H29" fill="none" stroke="#ff6b81" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 rocket:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:15px;height:15px;display:inline-block;vertical-align:-2px"><path d="M24 3c7 6 10 14 9 24l-9 7-9-7C14 17 17 9 24 3Z" fill="rgba(255,107,129,.35)" stroke="#ff6b81" stroke-width="2.8" stroke-linejoin="round"/><circle cx="24" cy="19" r="5" fill="none" stroke="#ff8a5c" stroke-width="3"/><path d="M19 36c1 4 3 7 5 9 2-2 4-5 5-9" fill="#fbbf24"/></svg>',
 mic:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><rect x="19" y="5" width="10" height="22" rx="5" fill="rgba(255,138,92,.3)" stroke="#e84393" stroke-width="2.6"/><path d="M13 22a11 11 0 0 0 22 0M24 33v8M16 43h16" fill="none" stroke="#ffb703" stroke-width="3.2" stroke-linecap="round"/></svg>',
 scream:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><circle cx="24" cy="24" r="17" fill="rgba(251,191,36,.28)" stroke="#fbbf24" stroke-width="2.6"/><circle cx="17" cy="20" r="2.6" fill="#fff8ec"/><circle cx="31" cy="20" r="2.6" fill="#fff8ec"/><ellipse cx="24" cy="32" rx="5" ry="7" fill="#3a2f55" stroke="#ff6b81" stroke-width="2"/><path d="M6 12l5 5M42 12l-5 5" stroke="#fb7185" stroke-width="3" stroke-linecap="round"/></svg>',
 pick:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M8 14c10-8 22-8 32 0-6-1-10 1-13 5M27 19L12 40" fill="none" stroke="#ff8a5c" stroke-width="3.6" stroke-linecap="round"/></svg>',
 tree:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M24 4l10 14H29l9 12H10l9-12H14Z" fill="rgba(74,222,128,.3)" stroke="#4ade80" stroke-width="2.8" stroke-linejoin="round"/><path d="M24 30v12" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/></svg>',
 bowl:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><circle cx="17" cy="31" r="12" fill="rgba(255,183,3,.3)" stroke="#ffb703" stroke-width="3"/><circle cx="14" cy="27" r="2" fill="#fff8ec"/><circle cx="20" cy="27" r="2" fill="#fff8ec"/><path d="M34 8c3 6 3 12 0 18l-4 8h8l-4-8c-3-6-3-12 0-18Z" fill="rgba(255,107,129,.3)" stroke="#ff6b81" stroke-width="2.6" stroke-linejoin="round"/></svg>',
 hamster:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><circle cx="13" cy="13" r="7" fill="rgba(251,191,36,.3)" stroke="#fbbf24" stroke-width="2.6"/><circle cx="35" cy="13" r="7" fill="rgba(251,191,36,.3)" stroke="#fbbf24" stroke-width="2.6"/><circle cx="24" cy="27" r="15" fill="rgba(251,191,36,.22)" stroke="#fbbf24" stroke-width="2.8"/><circle cx="18" cy="25" r="2.2" fill="#fff8ec"/><circle cx="30" cy="25" r="2.2" fill="#fff8ec"/><path d="M21 32h6" stroke="#ff6b81" stroke-width="3" stroke-linecap="round"/></svg>',
 swords:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M10 6l24 24M38 6L14 30" stroke="#ff8a5c" stroke-width="3.6" stroke-linecap="round"/><path d="M30 34l8 8M18 34l-8 8" stroke="#ff6b81" stroke-width="4" stroke-linecap="round"/></svg>',
 moon:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M36 32A16 16 0 1 1 16 8a13 13 0 0 0 20 24Z" fill="rgba(255,183,3,.3)" stroke="#ffb703" stroke-width="2.8" stroke-linejoin="round"/></svg>',
 disc:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M8 15a17 17 0 0 1 32 0M40 33a17 17 0 0 1-32 0" fill="none" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="none" stroke="#f472b6" stroke-width="3"/></svg>',
 camera:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><rect x="6" y="14" width="36" height="26" rx="6" fill="rgba(255,138,92,.2)" stroke="#ff8a5c" stroke-width="3"/><circle cx="24" cy="27" r="8" fill="none" stroke="#ff6b81" stroke-width="3"/><path d="M17 14l4-6h6l4 6" fill="none" stroke="#ffb703" stroke-width="3" stroke-linejoin="round"/></svg>',
 car:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M8 32l5-13a6 6 0 0 1 6-4h10a6 6 0 0 1 6 4l5 13" fill="rgba(251,146,60,.25)" stroke="#fb923c" stroke-width="3" stroke-linejoin="round"/><path d="M6 32h36v7H6z" fill="rgba(251,146,60,.25)" stroke="#fb923c" stroke-width="3"/><circle cx="15" cy="39" r="4" fill="#3a2f55" stroke="#ff8a5c" stroke-width="2.6"/><circle cx="33" cy="39" r="4" fill="#3a2f55" stroke="#ff8a5c" stroke-width="2.6"/></svg>',
 egg:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M24 5c8 7 13 16 13 25a13 13 0 0 1-26 0c0-9 5-18 13-25Z" fill="rgba(255,107,129,.25)" stroke="#ff6b81" stroke-width="3" stroke-linejoin="round"/><path d="M15 27l6-4 6 4 6-4" fill="none" stroke="#ff8a5c" stroke-width="2.8" stroke-linecap="round"/></svg>',
 cone:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:16px;height:16px;display:inline-block;vertical-align:-3px"><path d="M24 6l11 30H13Z" fill="rgba(251,146,60,.3)" stroke="#fb923c" stroke-width="3" stroke-linejoin="round"/><path d="M18 24h12M8 42h32" stroke="#fff8ec" stroke-width="3.4" stroke-linecap="round"/></svg>',
 tap:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:22px;height:22px;display:inline-block;vertical-align:-4px"><path d="M24 4v13M14 9l4 8M34 9l-4 8" stroke="#fbbf24" stroke-width="3.4" stroke-linecap="round"/><path d="M17 43V24a4 4 0 0 1 8 0v-3a4 4 0 0 1 8 1v9a13 13 0 0 1-13 13h-1a12 12 0 0 1-10-6l-4-8a4 4 0 0 1 7-3l5 6z" fill="rgba(255,217,168,.35)" stroke="#f5b942" stroke-width="2.2" stroke-linejoin="round"/></svg>',
 seagull:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><ellipse cx="23" cy="29" rx="14" ry="9" fill="#fff" stroke="#7fb3d5" stroke-width="2.4"/><path d="M13 25q-8-9-3-14 7 3 10 9z" fill="#dfe9f2" stroke="#7fb3d5" stroke-width="2"/><circle cx="34" cy="20" r="7" fill="#fff" stroke="#7fb3d5" stroke-width="2.2"/><path d="M40 20l7 3-7 3z" fill="#ff8a3d"/><circle cx="35" cy="19" r="1.7" fill="#2b2140"/></svg>',
 fries:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M14 8v14M24 5v17M34 8v14" stroke="#ffd93d" stroke-width="6" stroke-linecap="round"/><path d="M10 20h28l-4 22H14z" fill="#e2574c" stroke="#a83226" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="31" r="5" fill="#fff"/></svg>',
 santa:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="24" cy="28" r="14" fill="#ffd9b3"/><path d="M10 30q14 16 28 0l-4 13H14z" fill="#fff"/><path d="M9 20q15-15 30 0l-3 6H12z" fill="#e23b3b"/><circle cx="19" cy="27" r="2" fill="#2b2140"/><circle cx="29" cy="27" r="2" fill="#2b2140"/></svg>',
 elf:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="24" cy="29" r="13" fill="#ffd9b3"/><path d="M11 24q13-16 26 0l-4 5H15z" fill="#1f9d63"/><path d="M11 27l-6-4 3 9M37 27l6-4-3 9" fill="#ffd9b3"/><circle cx="19" cy="29" r="2" fill="#2b2140"/><circle cx="29" cy="29" r="2" fill="#2b2140"/><path d="M19 36q5 4 10 0" stroke="#8a4b1d" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
 gift:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><rect x="9" y="18" width="30" height="24" rx="3" fill="#e2574c"/><path d="M24 18v24M9 29h30" stroke="#ffd93d" stroke-width="5"/><path d="M24 18c-8 0-9-9-3-10 5-1 6 6 3 10zm0 0c8 0 9-9 3-10-5-1-6 6-3 10z" fill="#ffd93d"/></svg>',
 crown:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M6 36L3 14l13 10L24 8l8 16 13-10-3 22z" fill="#ffd93d" stroke="#b8860b" stroke-width="2.4" stroke-linejoin="round"/><rect x="6" y="36" width="36" height="6" rx="3" fill="#f5b942"/></svg>',
 burger:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M8 20a16 12 0 0 1 32 0z" fill="#f2a65a"/><path d="M7 27q6-5 11 0t11 0 12 0" stroke="#35a852" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="8" y="31" width="32" height="6" rx="3" fill="#8a5a2b"/><path d="M9 40h30a15 7 0 0 1-30 0z" fill="#f2a65a"/></svg>',
 ship:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M6 32h36l-5 9H13z" fill="#315b7d"/><rect x="17" y="21" width="15" height="9" rx="2" fill="#d7e3ee"/><path d="M24 21V9l10 4-10 4" fill="#e2574c"/><path d="M4 44q5-4 10 0t10 0 10 0 10 0" stroke="#35a7e8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
 connect:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="17" cy="20" r="12" fill="#1f9d63" stroke="#fff" stroke-width="2.4"/><circle cx="32" cy="31" r="12" fill="#e23b3b" stroke="#fff" stroke-width="2.4"/><circle cx="13" cy="18" r="1.8" fill="#fff"/><circle cx="21" cy="18" r="1.8" fill="#fff"/><circle cx="28" cy="29" r="1.8" fill="#fff"/><circle cx="36" cy="29" r="1.8" fill="#fff"/></svg>',
 duck:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><ellipse cx="23" cy="31" rx="15" ry="10" fill="#ffd93d"/><circle cx="34" cy="19" r="8" fill="#ffd93d"/><path d="M41 19l6 3-6 3z" fill="#ff8a3d"/><circle cx="35" cy="18" r="1.8" fill="#2b2140"/><path d="M13 28q7-6 14 0" stroke="#f5b942" stroke-width="3" fill="none"/></svg>',
 traffic:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><rect x="16" y="5" width="16" height="38" rx="7" fill="#2b2140"/><circle cx="24" cy="14" r="5" fill="#e23b3b"/><circle cx="24" cy="24" r="5" fill="#ffd93d"/><circle cx="24" cy="34" r="5" fill="#35a852"/></svg>',
 palette:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M24 6a18 18 0 1 0 6 34c3 0 3-5 6-6 4-1 6-4 6-9C42 14 34 6 24 6z" fill="#fff3e0" stroke="#c98a4b" stroke-width="2.4"/><circle cx="16" cy="18" r="4" fill="#e2574c"/><circle cx="27" cy="14" r="4" fill="#35a7e8"/><circle cx="35" cy="23" r="4" fill="#35a852"/><circle cx="17" cy="30" r="4" fill="#ffd93d"/></svg>',
 face:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="24" cy="24" r="18" fill="#ffd93d" stroke="#f5b942" stroke-width="2.4"/><circle cx="17" cy="20" r="2.6" fill="#2b2140"/><circle cx="31" cy="20" r="2.6" fill="#2b2140"/><ellipse cx="24" cy="32" rx="7" ry="5" fill="#fff" stroke="#2b2140" stroke-width="2"/><path d="M8 12l5 4M40 12l-5 4" stroke="#ff6b81" stroke-width="3" stroke-linecap="round"/></svg>',
 paw:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><ellipse cx="24" cy="32" rx="11" ry="9" fill="#c98a4b"/><circle cx="11" cy="22" r="5" fill="#c98a4b"/><circle cx="19" cy="15" r="5" fill="#c98a4b"/><circle cx="29" cy="15" r="5" fill="#c98a4b"/><circle cx="37" cy="22" r="5" fill="#c98a4b"/></svg>',
 flower:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><g fill="#ff8fb8"><circle cx="24" cy="12" r="8"/><circle cx="35" cy="21" r="8"/><circle cx="31" cy="34" r="8"/><circle cx="17" cy="34" r="8"/><circle cx="13" cy="21" r="8"/></g><circle cx="24" cy="24" r="7" fill="#ffd93d"/></svg>',
 humbird:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><ellipse cx="22" cy="29" rx="14" ry="10" fill="#2e9e5b"/><path d="M15 25q-9-10-3-15 8 2 11 10z" fill="#35b36b"/><circle cx="33" cy="20" r="7" fill="#2e9e5b"/><path d="M39 20l8 2-8 3z" fill="#ffb703"/><circle cx="34" cy="19" r="1.8" fill="#2b2140"/><circle cx="36" cy="25" r="2.6" fill="#ffabc7"/></svg>',
 wave:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M17 43V20a4 4 0 0 1 8 0v-6a4 4 0 0 1 8 0v7a4 4 0 0 1 7 3l-3 10a14 14 0 0 1-14 10h-1a12 12 0 0 1-10-6l-4-8a4 4 0 0 1 7-3l2 4z" fill="#ffd9b3" stroke="#d99a5b" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 8q4 4 0 8M42 8q-4 4 0 8" stroke="#ff8a5c" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
 balloon:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><path d="M24 3c9 0 15 7 15 15 0 10-9 16-15 18C18 34 9 28 9 18 9 10 15 3 24 3z" fill="#ff6b9d"/><ellipse cx="18" cy="14" rx="4" ry="7" fill="#fff" opacity=".55" transform="rotate(-18 18 14)"/><path d="M21 36h6l-3 5z" fill="#e84393"/><path d="M24 41q-4 3 0 6" stroke="#fff" stroke-width="2.2" fill="none"/></svg>',
 target:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="24" cy="24" r="18" fill="#fff" stroke="#e8590c" stroke-width="3"/><circle cx="24" cy="24" r="11" fill="#ff8a3d"/><circle cx="24" cy="24" r="5" fill="#e23b3b"/></svg>',
 dragon:'<svg viewBox="0 0 48 48" aria-hidden="true" style="width:17px;height:17px;display:inline-block;vertical-align:-3px"><circle cx="24" cy="27" r="15" fill="#e2574c"/><path d="M14 15l-3-8 9 4M34 15l3-8-9 4" fill="#ffd93d"/><ellipse cx="24" cy="33" rx="8" ry="6" fill="#ffe9c9"/><circle cx="19" cy="24" r="2.4" fill="#2b2140"/><circle cx="29" cy="24" r="2.4" fill="#2b2140"/><path d="M20 34l2 3 2-3 2 3 2-3" stroke="#fff" stroke-width="2" fill="none"/></svg>'};
 var single={'⚙️':'gear','⚙':'gear','❓':'info','🏆':'trophy','🔊':'speaker','🔇':'mute','🔔':'bell','🏠':'home'};
 var lead={'🎤':'mic','😱':'scream','👆':'tap','🔔':'bell','🔊':'speaker','🔇':'mute','🏆':'trophy','✨':'spark','🔄':'refresh','🚀':'rocket','⚙️':'gear','⛏️':'pick','🎄':'tree','🎳':'bowl','🐹':'hamster','⚔️':'swords','🌙':'moon','🎯':'disc','📷':'camera','🚗':'car','🥚':'egg','🚧':'cone','👍':'disc','🎮':'balloon','🍟':'fries','🐦':'seagull','🎅':'santa','🧝':'elf','🎁':'gift','👑':'crown','🍔':'burger','🚢':'ship','⛵':'ship','🔴':'connect','🦆':'duck','🚦':'traffic','🎨':'palette','🤪':'face','😮':'face','🐾':'paw','🌸':'flower','🐤':'humbird','👋':'wave','🎈':'balloon','🐉':'dragon','⭐':'spark','🌟':'spark','🏅':'trophy','👀':'face','✊':'tap','🗺️':'palette','✏️':'palette','✏':'palette'};
 function swap(){
  document.querySelectorAll('button,a,h3,.badge,.tile-top-line,.tile-top2-line,.pres-mini,.ic,.tag,.wave-btn').forEach(function(el){
   var t=(el.textContent||'').trim();
   if(el.dataset.jjhqIcon&&!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(t))return;
   if(single[t]){el.dataset.jjhqIcon=single[t];el.innerHTML=S[single[t]];return;}
   if(el.classList.contains('jjhq-top-chip')&&t.indexOf('🏆')===0){
     el.dataset.jjhqIcon='chip';el.innerHTML=S.trophy+' '+t.slice(2);return;}
   var first=[...t][0]||'';
   if(t.slice(first.length).indexOf('\uFE0F')===0)first+='\uFE0F';
   if(lead[first]&&(el.children.length===0||el.tagName==='H3')){
     el.dataset.jjhqIcon=lead[first];
     if(el.tagName==='H3')el.innerHTML=el.innerHTML.replace(first,S[lead[first]]);
     else el.innerHTML=S[lead[first]]+' '+t.slice(first.length).trim();}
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
      "rawr":".story-text,.rush-stats,#tray",
      "fingering-it":"#hud:not([hidden])",
      "in-your-face":"#hud:not([hidden])"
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
      if(window.JJHQNames)name=JJHQNames.canon(name);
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
          meta:Object.assign({device_id:id,page:row.page,kind:"playtime-delta",
            scope:"gameplay",v:3,secs:row.secs,
            session:row.session||""},
            window.JJHQNames?JJHQNames.coarseMeta():{})})})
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
