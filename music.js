/* JJHQ thematic menu music (James, 25 Dec 2026).
   One shared engine, a composed loop per game: layered synthesised
   instruments (reed, flute, pluck, marimba, music box, piano, organ,
   strings) through generated reverb + gentle compression. Starts on
   first gesture, ducks in gameplay, stops on the game's own mute and
   on tab hide. Background level by design (measured peak ~0.1). */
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
  if(window.__jjhqAudioResume&&window.__jjhqAudioResume.v>=5)return;
  var Orig=(window.AudioContext&&window.AudioContext.__jjhqOriginal)||
    window.AudioContext||window.webkitAudioContext;
  var contexts=window.__jjhqAudioContexts||(window.__jjhqAudioContexts=[]);
  var seen=(typeof WeakSet!=="undefined")?new WeakSet():null;
  var lastGesture=0,lastUnlock=0,unlockEl=null,patched=false;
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
      if(p&&p.catch)p.catch(function(){});
    }catch(e){}}
  function resumeAll(fromGesture){
    if(fromGesture)lastGesture=Date.now();
    /* Stability (26 Dec): gestures fire up to 7x per tap; if
       every context is already running there is nothing to do. */
    if(lastUnlock&&contexts.length&&contexts.every(function(c){return c.state==="running"}))
      return contexts.map(function(c){return c.state});
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return[]}catch(e){}
    var stuck=false;
    for(var i=contexts.length-1;i>=0;i--){
      if(contexts[i].state==="closed"){contexts.splice(i,1);continue}
      if(contexts[i].state!=="running")stuck=true;
      resumeOne(contexts[i])}
    /* First gesture on the page, or a context is stuck: claim
       the playback session so the silent switch cannot keep
       WebAudio muted while every state reads "running". */
    if(fromGesture&&(stuck||!lastUnlock))unlockSession(false);
    return contexts.map(function(c){return c.state})}
  window.__jjhqAudioResume={v:5,contexts:contexts,track:track,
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
  document.addEventListener("visibilitychange",function(){
    if(!document.hidden){resumeAll(false);
      contexts.forEach(function(c){retry(c,400);retry(c,1600)})}});
  window.addEventListener("focus",function(){resumeAll(false)});
  window.addEventListener("pageshow",function(){resumeAll(false);
    contexts.forEach(function(c){retry(c,400)})});
  /* Watchdog (26 Dec): iOS can interrupt a context with no
     statechange reaching us (route change, mic session flip).
     After the player has interacted once, a stuck context is
     resumed within 2s with no tap needed. Mute is gain, so
     this can never un-mute a muted game. */
  setInterval(function(){
    if(document.hidden)return;
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return}catch(e){}
    if(!(navigator.userActivation&&navigator.userActivation.hasBeenActive))return;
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

var M=function(m){return 440*Math.pow(2,(m-69)/12)};
/* chords: [bassMidi, [chordMidi...]]  melody bars: [beat,midi,beats] */
var T={
battleships:{bpm:94,bpb:4,lead:"reed",accomp:"pluck",pad:"strings",perc:"sleigh",bed:"sea",wet:.32,decay:2.6,duck:.18,
 chords:[[48,[60,64,67]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[38,[50,53,57]],[43,[55,59,62]]],
 mel:[[[0,64,1],[1,67,1],[2,72,1.5],[3.5,71,.5]],[[0,69,1.5],[1.5,67,.5],[2,64,1],[3,62,1]],[[0,65,1],[1,69,1],[2,72,1],[3,69,1]],[[0,71,1.5],[1.5,74,.5],[2,72,1],[3,67,1]],[[0,64,1],[1,67,1],[2,72,2]],[[0,69,1],[1,72,1],[2,71,1],[3,69,1]],[[0,65,1.5],[1.5,64,.5],[2,62,1],[3,65,1]],[[0,67,1],[1,71,1],[2,74,1],[3,71,1]]]},
brighton:{bpm:132,bpb:3,lead:"reed",accomp:"pluck",pad:"strings",perc:"shaker",bed:"sea",wet:.28,decay:2.2,duck:.22,
 chords:[[43,[55,59,62]],[48,[60,64,67]],[43,[55,59,62]],[50,[57,62,66]],[43,[55,59,62]],[52,[59,64,67]],[48,[60,64,67]],[50,[57,62,66]]],
 mel:[[[0,71,1],[1,74,1],[2,79,1]],[[0,76,1.5],[1.5,74,.5],[2,72,1]],[[0,71,1],[1,74,1],[2,71,1]],[[0,69,2],[2,66,1]],[[0,71,1],[1,74,1],[2,79,1]],[[0,81,1.5],[1.5,79,.5],[2,76,1]],[[0,74,1],[1,72,1],[2,71,1]],[[0,74,3]]]},
critter:{bpm:104,bpb:4,lead:"flute",accomp:"marimba",pad:"strings",perc:"wood",bed:"wind",wet:.3,decay:2.4,duck:.2,
 chords:[[48,[60,64,67]],[43,[55,59,62]],[45,[57,60,64]],[41,[53,57,60]],[48,[60,64,67]],[43,[55,59,62]],[41,[53,57,60]],[43,[55,59,62]]],
 mel:[[[0,72,1],[1,76,1],[2,79,1],[3,76,1]],[[0,74,1.5],[1.5,71,.5],[2,67,2]],[[0,69,1],[1,72,1],[2,76,1.5],[3.5,74,.5]],[[0,72,2],[2,69,1],[3,65,1]],[[0,72,1],[1,76,1],[2,79,1],[3,84,1]],[[0,83,1.5],[1.5,79,.5],[2,74,2]],[[0,76,1],[1,72,1],[2,69,1],[3,72,1]],[[0,71,2],[2,67,2]]]},
elf:{bpm:112,bpb:4,swing:.16,lead:"organ",accomp:"piano",pad:"strings",perc:"brush",bed:null,wet:.24,decay:1.8,duck:.22,walk:true,
 chords:[[41,[53,57,60]],[46,[58,62,65]],[41,[53,57,60]],[48,[55,60,64]],[41,[53,57,60]],[46,[58,62,65]],[43,[55,59,62]],[48,[55,60,64]]],
 mel:[[[0,65,1],[1,69,1],[2,72,1],[3,69,1]],[[0,70,1],[1,74,1],[2,72,1],[3,70,1]],[[0,69,1.5],[1.5,65,.5],[2,60,2]],[[0,64,1],[1,67,1],[2,72,2]],[[0,65,1],[1,69,1],[2,72,1],[3,77,1]],[[0,76,1],[1,74,1],[2,70,1],[3,74,1]],[[0,71,1],[1,74,1],[2,79,1],[3,74,1]],[[0,72,2],[2,67,2]]]},
minecraft:{bpm:72,bpb:4,lead:"box",accomp:"box",pad:"strings",perc:null,bed:"cave",wet:.45,decay:3.6,duck:.25,sparse:true,
 chords:[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[43,[55,59,62]],[45,[57,60,64]],[41,[53,57,60]],[38,[50,53,57]],[40,[52,56,59]]],
 mel:[[[0,69,2],[2,76,2]],[[0,72,2],[3,69,1]],[[0,67,2],[2,72,2]],[[0,71,3]],[[0,69,2],[2,64,2]],[[0,65,2],[2,69,2]],[[0,62,2],[2,65,2]],[[0,64,4]]]},
christmas:{bpm:100,bpb:4,lead:"bell",accomp:"pluck",pad:"strings",perc:"sleigh",bed:null,wet:.36,decay:3,duck:.2,
 chords:[[50,[62,66,69]],[43,[55,59,62]],[47,[59,62,66]],[45,[57,61,64]],[50,[62,66,69]],[43,[55,59,62]],[45,[57,61,64]],[50,[62,66,69]]],
 mel:[[[0,74,1],[1,78,1],[2,81,1],[3,78,1]],[[0,79,1.5],[1.5,74,.5],[2,71,2]],[[0,74,1],[1,78,1],[2,74,1],[3,71,1]],[[0,73,2],[2,69,2]],[[0,74,1],[1,78,1],[2,81,1],[3,86,1]],[[0,83,1.5],[1.5,79,.5],[2,74,2]],[[0,76,1],[1,73,1],[2,69,1],[3,73,1]],[[0,74,4]]]},
/* HumBird: one composed loop per level (James, 25 Dec 2026).
   1 Sunny Garden — C major flute over plucked ukulele, shaker.
   2 Flower Meadow — G major 3/4 waltz, marimba + music box, woodblock.
   3 Sunset Canyon — D dorian reed with swung walking piano, brushes.
   4 Moonlit Pond — A minor sparse music box, strings, pond bed, no perc.
   5 Rainbow Falls — E major bell + marimba sparkle, sleigh bells, fast.
   duck:0 keeps gameplay silent for the microphone; the game passes a
   duck override via setTheme for Tap mode (quiet, not silent). */
humbird1:{bpm:104,bpb:4,lead:"flute",accomp:"pluck",pad:"strings",perc:"shaker",bed:"wind",wet:.3,decay:2.4,duck:0,
 chords:[[48,[60,64,67]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]]],
 mel:[[[0,76,1],[1,79,1],[2,84,1],[3,79,1]],[[0,81,1.5],[1.5,76,.5],[2,72,2]],[[0,74,1],[1,77,1],[2,81,1],[3,77,1]],[[0,79,2],[2,74,2]],[[0,76,1],[1,79,1],[2,84,1],[3,88,1]],[[0,86,1.5],[1.5,84,.5],[2,81,2]],[[0,79,1],[1,77,1],[2,74,1],[3,77,1]],[[0,76,4]]]},
humbird2:{bpm:138,bpb:3,lead:"marimba",accomp:"box",pad:"strings",perc:"wood",bed:"wind",wet:.34,decay:2.8,duck:0,
 chords:[[43,[55,59,62]],[48,[60,64,67]],[43,[55,59,62]],[50,[57,62,66]],[52,[59,64,67]],[48,[60,64,67]],[45,[57,60,64]],[50,[57,62,66]]],
 mel:[[[0,74,1],[1,79,1],[2,83,1]],[[0,84,1.5],[1.5,79,.5],[2,76,1]],[[0,74,1],[1,79,1],[2,74,1]],[[0,72,2],[2,69,1]],[[0,76,1],[1,79,1],[2,84,1]],[[0,86,1.5],[1.5,84,.5],[2,79,1]],[[0,81,1],[1,76,1],[2,72,1]],[[0,74,3]]]},
humbird3:{bpm:96,bpb:4,swing:.15,lead:"reed",accomp:"piano",pad:null,perc:"brush",bed:"wind",wet:.26,decay:2,duck:0,walk:true,
 chords:[[38,[50,53,57]],[43,[55,59,62]],[41,[53,57,60]],[45,[57,60,64]],[38,[50,53,57]],[46,[58,62,65]],[43,[55,59,62]],[45,[57,61,64]]],
 mel:[[[0,74,1.5],[1.5,72,.5],[2,69,1],[3,65,1]],[[0,67,1],[1,71,1],[2,74,2]],[[0,72,1],[1,69,1],[2,65,1.5],[3.5,67,.5]],[[0,69,3],[3,64,1]],[[0,74,1],[1,77,1],[2,81,1.5],[3.5,79,.5]],[[0,77,1],[1,74,1],[2,70,1],[3,74,1]],[[0,71,1.5],[1.5,74,.5],[2,79,1],[3,74,1]],[[0,73,2],[2,69,2]]]},
humbird4:{bpm:66,bpb:4,lead:"box",accomp:"box",pad:"strings",perc:null,bed:"sea",wet:.5,decay:3.8,duck:0,sparse:true,
 chords:[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[40,[52,56,59]],[45,[57,60,64]],[43,[55,59,62]],[41,[53,57,60]],[40,[52,56,59]]],
 mel:[[[0,76,2],[2,72,2]],[[0,69,2],[3,65,1]],[[0,67,2],[2,72,2]],[[0,71,3]],[[0,76,2],[2,81,2]],[[0,79,2],[2,74,2]],[[0,72,2],[2,69,2]],[[0,68,4]]]},
humbird5:{bpm:132,bpb:4,lead:"bell",accomp:"marimba",pad:"strings",perc:"sleigh",bed:"sea",wet:.38,decay:3,duck:0,
 chords:[[40,[52,56,59]],[45,[57,61,64]],[47,[59,63,66]],[44,[56,59,63]],[40,[52,56,59]],[42,[54,58,61]],[45,[57,61,64]],[47,[59,63,66]]],
 mel:[[[0,76,.5],[.5,80,.5],[1,83,1],[2,88,1],[3,83,1]],[[0,85,1],[1,81,1],[2,76,2]],[[0,78,.5],[.5,83,.5],[1,87,1],[2,83,1],[3,78,1]],[[0,80,2],[2,75,2]],[[0,76,.5],[.5,80,.5],[1,83,1],[2,88,1],[3,92,1]],[[0,90,1.5],[1.5,87,.5],[2,83,2]],[[0,85,1],[1,81,1],[2,78,1],[3,81,1]],[[0,83,4]]]},
rawr:{bpm:116,bpb:4,swing:.12,lead:"marimba",accomp:"piano",pad:null,perc:"wood",bed:null,wet:.2,decay:1.4,duck:0,walk:true,
 chords:[[48,[60,64,67]],[45,[57,60,64]],[50,[57,62,65]],[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]]],
 mel:[[[0,72,1],[1,76,1],[2,79,1],[3,76,1]],[[0,81,1],[1,79,1],[2,76,1],[3,72,1]],[[0,74,1],[1,77,1],[2,81,1],[3,77,1]],[[0,79,2],[2,74,2]],[[0,72,1],[1,76,1],[2,79,1],[3,84,1]],[[0,83,1],[1,81,1],[2,79,1],[3,76,1]],[[0,77,1],[1,74,1],[2,72,1],[3,74,1]],[[0,76,4]]]},
connectfour:{bpm:126,bpb:3,lead:"piano",accomp:"piano",pad:"strings",perc:null,bed:null,wet:.3,decay:2.6,duck:.25,
 chords:[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[43,[55,59,62]],[45,[57,60,64]],[38,[50,53,57]],[40,[52,56,59]],[45,[57,60,64]]],
 mel:[[[0,69,1],[1,72,1],[2,76,1]],[[0,77,1.5],[1.5,76,.5],[2,72,1]],[[0,74,1],[1,72,1],[2,67,1]],[[0,71,3]],[[0,69,1],[1,72,1],[2,76,1]],[[0,81,1.5],[1.5,77,.5],[2,74,1]],[[0,76,1],[1,71,1],[2,68,1]],[[0,69,3]]]}
};
T.home={bpm:104,bpb:4,lead:"pluck",accomp:"marimba",pad:"strings",perc:"shaker",bed:null,wet:.3,decay:2.4,duck:.9,
 chords:[[48,[60,64,67]],[43,[55,59,62]],[45,[57,60,64]],[41,[53,57,60]],[48,[60,64,67]],[43,[55,59,62]],[41,[53,57,60]],[43,[55,59,62]]],
 mel:[[[0,72,1],[1,76,1],[2,79,1],[3,76,1]],[[0,74,1],[1,71,1],[2,67,2]],[[0,69,1],[1,72,1],[2,76,1],[3,72,1]],[[0,74,2],[2,69,2]],[[0,72,1],[1,76,1],[2,79,1],[3,84,1]],[[0,83,1],[1,79,1],[2,74,2]],[[0,76,1],[1,72,1],[2,69,1],[3,72,1]],[[0,71,2],[2,67,2]]]};
/* Leaderboards — celebration parade (James, 25 Dec 2026): bright
   D-major fanfare loop, bell lead over marimba + piano, sleigh-bell
   sparkle, triumphant rising phrases resolving home. */
T.leaderboards={bpm:132,bpb:4,lead:"bell",accomp:"marimba",pad:"strings",perc:"sleigh",bed:null,wet:.36,decay:3,duck:.9,
 chords:[[50,[62,66,69]],[43,[55,59,62]],[47,[59,62,66]],[45,[57,61,64]],[50,[62,66,69]],[43,[55,59,62]],[45,[57,61,64]],[50,[62,66,69]]],
 mel:[[[0,74,.5],[.5,78,.5],[1,81,1],[2,86,1.5],[3.5,81,.5]],[[0,79,1],[1,74,1],[2,71,1],[3,74,1]],[[0,78,.5],[.5,81,.5],[1,83,1],[2,78,2]],[[0,81,1],[1,76,1],[2,73,1],[3,76,1]],[[0,74,.5],[.5,78,.5],[1,81,1],[2,86,1],[3,88,1]],[[0,86,1.5],[1.5,83,.5],[2,79,1],[3,74,1]],[[0,76,1],[1,81,1],[2,85,1],[3,81,1]],[[0,86,3],[3,74,1]]]};
/* Nerf Targets — target-range bounce: bright marimba lead over plucked
   chords, woodblock ticks, swung walking feel. Ducks on wall/phone. */
T.nerf={bpm:124,bpb:4,swing:.1,lead:"marimba",accomp:"pluck",pad:"strings",perc:"wood",bed:null,wet:.22,decay:1.6,duck:.2,walk:true,
 chords:[[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[50,[57,62,66]],[43,[55,59,62]],[48,[60,64,67]],[41,[53,57,60]],[50,[57,62,66]]],
 mel:[[[0,74,1],[1,79,1],[2,83,1],[3,79,1]],[[0,76,1],[1,72,1],[2,76,1],[3,79,1]],[[0,81,1.5],[1.5,79,.5],[2,76,1],[3,72,1]],[[0,74,2],[2,78,1],[3,74,1]],[[0,74,1],[1,79,1],[2,86,1],[3,83,1]],[[0,79,1],[1,76,1],[2,72,1],[3,76,1]],[[0,77,1],[1,72,1],[2,69,1],[3,72,1]],[[0,74,4]]]};
/* Red Light Green Light — creeping music-box tiptoe in A minor:
   sparse box lead over plucked steps, woodblock ticks like a robot
   counting, cave bed. Ducks hard in play so beeps/voice stay clear. */
T.redlight={bpm:92,bpb:4,lead:"box",accomp:"pluck",pad:"strings",perc:"wood",bed:"cave",wet:.42,decay:3.2,duck:.12,sparse:true,
 chords:[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[40,[52,56,59]],[45,[57,60,64]],[38,[50,53,57]],[43,[55,59,62]],[40,[52,56,59]]],
 mel:[[[0,69,1],[1,72,1],[2,76,1.5],[3.5,75,.5]],[[0,72,2],[2,69,1],[3,65,1]],[[0,67,1],[1,72,1],[2,76,2]],[[0,75,1],[1,71,1],[2,68,2]],[[0,69,1],[1,72,1],[2,76,1],[3,81,1]],[[0,79,1.5],[1.5,74,.5],[2,69,2]],[[0,71,1],[1,74,1],[2,79,1],[3,74,1]],[[0,76,1],[1,71,1],[2,68,2]]]};
/* Car Collector — road-trip bounce: plucked ukulele lead over marimba,
   shaker like tyres on tarmac, sunny G major. Ducks in game so the
   shutter click stays clear. */
T.carcollector={bpm:118,bpb:4,lead:"pluck",accomp:"marimba",pad:"strings",perc:"shaker",bed:null,wet:.24,decay:1.8,duck:.25,
 chords:[[43,[55,59,62]],[48,[60,64,67]],[43,[55,59,62]],[50,[57,62,66]],[52,[59,64,67]],[48,[60,64,67]],[43,[55,59,62]],[50,[57,62,66]]],
 mel:[[[0,74,1],[1,79,1],[2,83,1],[3,79,1]],[[0,84,1],[1,79,1],[2,76,1],[3,72,1]],[[0,74,1],[1,79,1],[2,83,1.5],[3.5,81,.5]],[[0,79,2],[2,74,2]],[[0,76,1],[1,79,1],[2,84,1],[3,79,1]],[[0,81,1],[1,76,1],[2,72,1],[3,76,1]],[[0,74,1],[1,71,1],[2,67,1],[3,71,1]],[[0,74,4]]]};
T.humbird=T.humbird1;
/* Thumb Runner — TRON SYNTH (James, 26 Dec 2026, final word:
   warm meditative pads "doesn't sound like Tron at all";
   earlier laser lead was annoying/cat-like. Tron Legacy-inspired
   ORIGINAL music: deep warm analog synth pads (detuned saws
   through a slow lowpass), pulsing synth bass, gentle synth
   arpeggios, cinematic minor-key i-VI-III-VII progressions,
   soft electronic drums / heartbeat pulse, spacious reverb.
   No pitch-sweep laser, no copyrighted melody. Tiers build
   relaxing -> driving; bosses epic with 16th bass pulse,
   four-on-floor soft kick, snare + hats. tron:1/2/3 intensity
   drives the custom scheduler branch in scheduleBar. */
T.fingering1={bpm:100,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.42,decay:3.8,duck:.24,tron:1,
 chords:[[38,[50,53,57,60]],[46,[58,62,65,69]],[41,[53,57,60,65]],[36,[48,52,55,60]],[38,[50,53,57,60]],[46,[58,62,65,69]],[43,[55,58,62,65]],[45,[57,61,64,67]]],
 mel:[[[0,69,1.5],[1.5,72,.5],[2,74,2]],[[0,70,2],[2,65,2]],[[0,69,1],[1,65,1],[2,72,2]],[[0,67,3],[3,64,1]],[[0,69,1.5],[1.5,74,.5],[2,77,2]],[[0,74,2],[2,70,2]],[[0,72,1],[1,70,1],[2,67,2]],[[0,69,4]]]};
T.fingering2={bpm:104,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.44,decay:4,duck:.24,tron:1,
 chords:[[41,[53,56,60,63]],[49,[61,65,68,72]],[44,[56,60,63,68]],[39,[51,55,58,63]],[41,[53,56,60,63]],[49,[61,65,68,72]],[46,[58,61,65,68]],[48,[60,64,67,70]]],
 mel:[[[0,72,1.5],[1.5,75,.5],[2,77,2]],[[0,73,2],[2,68,2]],[[0,72,1],[1,68,1],[2,75,2]],[[0,70,3],[3,67,1]],[[0,72,1.5],[1.5,77,.5],[2,80,2]],[[0,77,2],[2,73,2]],[[0,75,1],[1,73,1],[2,70,2]],[[0,72,4]]]};
T.fingering3={bpm:96,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:"cave",wet:.5,decay:4.6,duck:.24,tron:1,
 chords:[[36,[48,51,55,58]],[44,[56,60,63,67]],[39,[51,55,58,63]],[34,[46,50,53,58]],[36,[48,51,55,58]],[44,[56,60,63,67]],[41,[53,56,60,63]],[43,[55,59,62,65]]],
 mel:[[[0,67,2],[2,70,2]],[[0,68,2],[2,63,2]],[[0,67,1],[1,63,1],[2,70,2]],[[0,65,3],[3,62,1]],[[0,67,2],[2,75,2]],[[0,72,2],[2,68,2]],[[0,70,1],[1,68,1],[2,65,2]],[[0,67,4]]]};
T.fingering4={bpm:108,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.4,decay:3.6,duck:.24,tron:2,
 chords:[[40,[52,55,59,62]],[48,[60,64,67,71]],[43,[55,59,62,67]],[38,[50,54,57,62]],[40,[52,55,59,62]],[48,[60,64,67,71]],[45,[57,60,64,67]],[47,[59,63,66,69]]],
 mel:[[[0,71,1],[1,74,1],[2,76,2]],[[0,72,2],[2,67,2]],[[0,71,1],[1,67,1],[2,74,2]],[[0,69,3],[3,66,1]],[[0,71,1],[1,76,1],[2,79,2]],[[0,76,2],[2,72,2]],[[0,74,1],[1,72,1],[2,69,2]],[[0,71,4]]]};
T.fingering5={bpm:112,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.38,decay:3.4,duck:.24,tron:2,
 chords:[[42,[54,57,61,64]],[50,[62,66,69,73]],[45,[57,61,64,69]],[40,[52,56,59,64]],[42,[54,57,61,64]],[50,[62,66,69,73]],[47,[59,62,66,69]],[49,[61,65,68,71]]],
 mel:[[[0,73,1],[1,76,1],[2,78,2]],[[0,74,2],[2,69,2]],[[0,73,1],[1,69,1],[2,76,2]],[[0,71,3],[3,68,1]],[[0,73,1],[1,78,1],[2,81,2]],[[0,78,2],[2,74,2]],[[0,76,1],[1,74,1],[2,71,2]],[[0,73,4]]]};
T.fingering6={bpm:116,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.36,decay:3.2,duck:.22,tron:2,
 chords:[[38,[50,53,57,60]],[46,[58,62,65,69]],[41,[53,57,60,65]],[36,[48,52,55,60]],[38,[50,53,57,60]],[51,[63,67,70,74]],[45,[57,61,64,67]],[43,[55,58,62,65]]],
 mel:[[[0,69,1],[1,72,1],[2,74,1],[3,77,1]],[[0,74,2],[2,70,2]],[[0,72,1],[1,69,1],[2,77,2]],[[0,76,3],[3,72,1]],[[0,74,1],[1,77,1],[2,81,2]],[[0,79,2],[2,75,2]],[[0,77,1],[1,74,1],[2,70,2]],[[0,69,4]]]};
/* Thumb Runner BOSS phases: epic Tron — 16th pulsing bass,
   four-on-floor soft kick, electronic snare/hats, brighter
   arpeggio, heroic synth lead. Still warm: lowpass-capped,
   no pitch sweeps, no screech. */
T.fingeringboss1={bpm:122,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.34,decay:3,duck:.2,tron:3,
 chords:[[38,[50,53,57,60]],[46,[58,62,65,69]],[41,[53,57,60,65]],[36,[48,52,55,60]],[38,[50,53,57,60]],[46,[58,62,65,69]],[43,[55,58,62,65]],[45,[57,61,64,67]]],
 mel:[[[0,74,1],[1,77,1],[2,81,2]],[[0,79,1.5],[1.5,74,.5],[2,70,2]],[[0,72,1],[1,77,1],[2,81,2]],[[0,79,3],[3,76,1]],[[0,74,1],[1,81,1],[2,86,2]],[[0,84,2],[2,79,2]],[[0,81,1],[1,77,1],[2,74,2]],[[0,74,4]]]};
T.fingeringboss2={bpm:128,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.32,decay:2.8,duck:.2,tron:3,
 chords:[[40,[52,55,59,62]],[48,[60,64,67,71]],[43,[55,59,62,67]],[38,[50,54,57,62]],[40,[52,55,59,62]],[48,[60,64,67,71]],[45,[57,60,64,67]],[47,[59,63,66,69]]],
 mel:[[[0,76,1],[1,79,1],[2,83,2]],[[0,81,1.5],[1.5,76,.5],[2,72,2]],[[0,74,1],[1,79,1],[2,83,2]],[[0,81,3],[3,78,1]],[[0,76,1],[1,83,1],[2,88,2]],[[0,86,2],[2,81,2]],[[0,83,1],[1,79,1],[2,76,2]],[[0,76,4]]]};
T.fingeringboss3={bpm:134,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:.3,decay:2.6,duck:.2,tron:3,
 chords:[[36,[48,51,55,58]],[44,[56,60,63,67]],[39,[51,55,58,63]],[34,[46,50,53,58]],[36,[48,51,55,58]],[44,[56,60,63,67]],[41,[53,56,60,63]],[43,[55,59,62,65]]],
 mel:[[[0,72,1],[1,75,1],[2,79,2]],[[0,77,1.5],[1.5,72,.5],[2,68,2]],[[0,70,1],[1,75,1],[2,79,2]],[[0,77,3],[3,74,1]],[[0,72,1],[1,79,1],[2,84,2]],[[0,82,2],[2,77,2]],[[0,79,1],[1,75,1],[2,72,2]],[[0,72,4]]]};
/* In Your Face — a DIFFERENT genre per level (James, 25 Dec):
   1 Orchard folk flute, 2 Donut Disco organ funk, 3 Pizza
   tarantella 3/4 reed, 4 Candy Carnival waltz bells,
   5 Spooky sparse music-box. Ducks under chomp SFX. */
T.face1={bpm:112,bpb:4,lead:"flute",accomp:"pluck",pad:"strings",perc:"shaker",bed:"wind",wet:.3,decay:2.4,duck:.3,
 chords:[[48,[60,64,67]],[43,[55,59,62]],[45,[57,60,64]],[41,[53,57,60]],[48,[60,64,67]],[43,[55,59,62]],[41,[53,57,60]],[43,[55,59,62]]],
 mel:[[[0,72,1],[1,76,1],[2,79,1],[3,76,1]],[[0,74,1],[1,71,1],[2,67,2]],[[0,69,1],[1,72,1],[2,76,1],[3,72,1]],[[0,74,2],[2,69,2]],[[0,72,1],[1,76,1],[2,79,1],[3,84,1]],[[0,83,1],[1,79,1],[2,74,2]],[[0,76,1],[1,72,1],[2,69,1],[3,72,1]],[[0,71,2],[2,67,2]]]};
T.face2={bpm:122,bpb:4,swing:.14,lead:"organ",accomp:"piano",pad:null,perc:"brush",bed:null,wet:.18,decay:1.2,duck:.3,walk:true,kick:true,
 chords:[[45,[57,60,64]],[50,[57,62,65]],[43,[55,59,62]],[48,[55,60,64]],[45,[57,60,64]],[53,[57,60,65]],[50,[57,62,65]],[52,[56,59,64]]],
 mel:[[[0,69,.5],[.5,72,.5],[1.5,76,.5],[2,74,1],[3,69,1]],[[0,74,.5],[1,77,.5],[1.5,74,.5],[2.5,72,.5],[3,69,1]],[[0,71,1],[1,67,.5],[1.5,64,.5],[2,67,1],[3,71,1]],[[0,72,.5],[.5,76,.5],[1,79,1.5],[2.5,76,.5],[3,72,1]],[[0,69,.5],[.5,72,.5],[1.5,81,.5],[2,79,1],[3,76,1]],[[0,77,1],[1,74,.5],[1.5,72,.5],[2,74,2]],[[0,74,.5],[.5,77,.5],[1,74,1],[2,72,.5],[2.5,69,.5],[3,65,1]],[[0,64,2],[2,59,2]]]};
T.face3={bpm:152,bpb:3,lead:"reed",accomp:"marimba",pad:null,perc:"wood",bed:null,wet:.24,decay:1.6,duck:.3,
 chords:[[45,[57,60,64]],[40,[52,56,59]],[45,[57,60,64]],[50,[57,62,65]],[45,[57,60,64]],[41,[53,57,60]],[40,[52,56,59]],[45,[57,60,64]]],
 mel:[[[0,69,.5],[.5,72,.5],[1,76,1],[2,72,1]],[[0,71,1],[1,68,1],[2,64,1]],[[0,69,.5],[.5,72,.5],[1,76,1],[2,81,1]],[[0,79,1],[1,74,1],[2,69,1]],[[0,72,.5],[.5,76,.5],[1,81,1],[2,76,1]],[[0,77,1],[1,72,1],[2,69,1]],[[0,71,.5],[.5,68,.5],[1,64,1],[2,68,1]],[[0,69,3]]]};
T.face4={bpm:132,bpb:3,lead:"bell",accomp:"box",pad:"strings",perc:"sleigh",bed:null,wet:.38,decay:3,duck:.3,
 chords:[[50,[62,66,69]],[47,[59,62,66]],[43,[55,59,62]],[45,[57,61,64]],[50,[62,66,69]],[52,[59,64,67]],[45,[57,61,64]],[50,[62,66,69]]],
 mel:[[[0,74,1],[1,78,1],[2,81,1]],[[0,79,1.5],[1.5,74,.5],[2,71,1]],[[0,74,1],[1,79,1],[2,83,1]],[[0,81,2],[2,76,1]],[[0,74,1],[1,78,1],[2,86,1]],[[0,83,1],[1,79,1],[2,76,1]],[[0,76,1],[1,73,1],[2,69,1]],[[0,74,3]]]};
T.face5={bpm:84,bpb:4,lead:"box",accomp:"pluck",pad:"strings",perc:null,bed:"cave",wet:.5,decay:4,duck:.3,sparse:true,
 chords:[[45,[57,60,63]],[44,[56,59,62]],[45,[57,60,63]],[38,[50,53,57]],[45,[57,60,63]],[41,[53,56,60]],[40,[52,56,59]],[45,[57,60,63]]],
 mel:[[[0,69,2],[2,63,2]],[[0,62,3]],[[0,69,1],[1,72,1],[2,75,2]],[[0,74,2],[2,69,2]],[[0,69,2],[2,81,2]],[[0,79,2],[2,72,2]],[[0,71,1],[2,68,2]],[[0,63,4]]]};

/* Unreleased depth pass (26 Dec, James: learn Fingering/Face care,
   apply proactively before review). Six titles had NO shared music
   at all — each now gets a differentiated genre, not a recolour:
   Talk&Draw bouncy 3/4 reed doodle (silent in play: microphone),
   Adventure bedtime music-box waltz, Pocket Pal chiptune-ish pluck
   bounce, RPS taiko-ish woodblock duel, Drive synthwave arp+kick,
   Duck tiptoe pizzicato-pluck lullaby that must not wake anyone. */
T.talkdraw={bpm:144,bpb:3,lead:"reed",accomp:"marimba",pad:null,perc:"wood",bed:null,wet:.2,decay:1.4,duck:0,
 chords:[[48,[60,64,67]],[43,[55,59,62]],[45,[57,60,64]],[41,[53,57,60]],[48,[60,64,67]],[50,[57,62,65]],[43,[55,59,62]],[48,[60,64,67]]],
 mel:[[[0,72,.5],[.5,76,.5],[1,79,1],[2,76,1]],[[0,74,1],[1,71,1],[2,67,1]],[[0,69,.5],[.5,72,.5],[1,76,1],[2,81,1]],[[0,79,1],[1,77,1],[2,72,1]],[[0,72,.5],[.5,76,.5],[1,79,1],[2,84,1]],[[0,83,1],[1,81,1],[2,77,1]],[[0,79,1],[1,74,1],[2,71,1]],[[0,72,3]]]};
T.adventure={bpm:84,bpb:3,lead:"box",accomp:"pluck",pad:"strings",perc:null,bed:"wind",wet:.44,decay:3.4,duck:.3,sparse:true,
 chords:[[45,[57,60,64]],[41,[53,57,60]],[48,[55,60,64]],[43,[55,59,62]],[45,[57,60,64]],[38,[50,53,57]],[40,[52,56,59]],[45,[57,60,64]]],
 mel:[[[0,69,1],[1,72,1],[2,76,1]],[[0,77,2],[2,72,1]],[[0,74,1],[1,71,1],[2,67,1]],[[0,71,3]],[[0,69,1],[1,72,1],[2,81,1]],[[0,79,2],[2,74,1]],[[0,76,1],[1,71,1],[2,68,1]],[[0,69,3]]]};
T.pocketpal={bpm:132,bpb:4,lead:"pluck",accomp:"box",pad:null,perc:"wood",bed:null,wet:.14,decay:.9,duck:.3,arp:true,
 chords:[[48,[60,64,67]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[50,[57,62,65]],[43,[55,59,62]]],
 mel:[[[0,72,.5],[.5,76,.5],[1,79,.5],[1.5,76,.5],[2,72,1],[3,67,1]],[[0,69,.5],[.5,72,.5],[1,76,1],[2,81,1],[3,76,1]],[[0,77,.5],[.5,72,.5],[1,69,1],[2,65,2]],[[0,67,.5],[.5,71,.5],[1,74,1],[2,79,2]],[[0,72,.5],[.5,76,.5],[1,79,.5],[1.5,84,.5],[2,79,1],[3,76,1]],[[0,81,1],[1,76,1],[2,72,2]],[[0,74,.5],[.5,77,.5],[1,81,1],[2,77,2]],[[0,71,2],[2,67,2]]]};
T.rps={bpm:108,bpb:4,swing:.08,lead:"marimba",accomp:"pluck",pad:null,perc:"wood",bed:null,wet:.16,decay:1.1,duck:.25,walk:true,
 chords:[[45,[57,60,64]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]],[45,[57,60,64]],[50,[57,62,65]],[40,[52,56,59]],[45,[57,60,64]]],
 mel:[[[0,69,.5],[.5,69,.5],[1,72,1],[2,76,1],[3,72,1]],[[0,69,1],[1,64,1],[2,69,2]],[[0,72,.5],[.5,77,.5],[1,76,1],[2,72,2]],[[0,74,1],[1,71,1],[2,67,2]],[[0,69,.5],[.5,72,.5],[1,76,.5],[1.5,81,.5],[2,76,1],[3,72,1]],[[0,74,1],[1,77,1],[2,81,2]],[[0,79,1],[1,76,1],[2,71,1],[3,68,1]],[[0,69,4]]]};
T.drive={bpm:140,bpb:4,lead:"pluck",accomp:"pluck",pad:null,perc:"shaker",bed:null,wet:.2,decay:1.3,duck:.25,arp:true,kick:true,
 chords:[[38,[50,53,57]],[46,[58,62,65]],[41,[53,57,60]],[43,[55,58,62]],[38,[50,53,57]],[46,[58,62,65]],[45,[57,61,64]],[43,[55,58,62]]],
 mel:[[[0,62,.5],[.5,65,.5],[1,69,.5],[1.5,65,.5],[2,62,1],[3,57,1]],[[0,58,.5],[.5,62,.5],[1,65,1],[2,70,1],[3,65,1]],[[0,60,.5],[.5,65,.5],[1,69,1],[2,72,2]],[[0,70,.5],[.5,67,.5],[1,62,1],[2,58,2]],[[0,62,.5],[.5,65,.5],[1,69,.5],[1.5,74,.5],[2,69,1],[3,65,1]],[[0,70,1],[1,74,1],[2,77,2]],[[0,76,.5],[.5,73,.5],[1,69,1],[2,64,2]],[[0,62,4]]]};
T.duck={bpm:76,bpb:3,lead:"flute",accomp:"pluck",pad:"strings",perc:null,bed:"wind",wet:.4,decay:3,duck:.18,sparse:true,
 chords:[[41,[53,57,60]],[48,[55,60,64]],[46,[58,62,65]],[43,[55,59,62]],[41,[53,57,60]],[45,[57,60,64]],[43,[55,59,62]],[41,[53,57,60]]],
 mel:[[[0,65,1],[1,69,1],[2,72,1]],[[0,74,2],[2,72,1]],[[0,70,1],[1,74,1],[2,77,1]],[[0,74,3]],[[0,65,1],[1,69,1],[2,77,1]],[[0,76,2],[2,72,1]],[[0,74,1],[1,71,1],[2,67,1]],[[0,65,3]]]};
var DUCK={battleships:"#s-battle.on",brighton:"#screen-game.on,#screen-game.active",critter:"#screen-game.on,#screen-game.active",
 elf:"#s-game.on",nerf:"#wallScreen.on,#phoneScreen.on",minecraft:"#hud",christmas:"#hud",humbird:"#game,#cal-overlay",rawr:"body",connectfour:"#s-game.on,#s-game.active",redlight:"#controls:not([hidden])",carcollector:"#screen-game.active",
 fingering1:"#hud:not([hidden])",fingering2:"#hud:not([hidden])",fingering3:"#hud:not([hidden])",fingering4:"#hud:not([hidden])",fingering5:"#hud:not([hidden])",fingering6:"#hud:not([hidden])",fingeringboss1:"#hud:not([hidden])",fingeringboss2:"#hud:not([hidden])",fingeringboss3:"#hud:not([hidden])",face1:"#hud:not([hidden])",face2:"#hud:not([hidden])",face3:"#hud:not([hidden])",face4:"#hud:not([hidden])",face5:"#hud:not([hidden])",talkdraw:"#dock",adventure:"#backBtn:not([hidden])",pocketpal:"#device",rps:"#arena",drive:"#screen-game.on",duck:"#screen-game.on,#screen-game.active"};
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function baseName(name){return /^humbird[1-5]$/.test(name)?"humbird":(/^fingering([1-6]|boss[1-3])$/.test(name)?"fingering":(/^face[1-5]$/.test(name)?"face":name))}
function mutedFor(name){
 name=baseName(name);
 try{
  /* Global mute (James, 26 Dec): explicit global choice overrides
     every per-game persisted mute, so one obvious top control can
     always reactivate sound (HumBird's buried persisted mute). */
  var g=ls("jjhq_sound_off");
  if(g==="1")return true;
  if(g==="0")return false;
  if(name==="battleships")return ls("jjhq_bs_muted")==="true";
  if(name==="brighton")return ls("brighton_seagull_muted")==="1";
  if(name==="critter")return ls("critter_muted")==="1";
  if(name==="elf")return ls("elf_muted")==="1";
  if(name==="minecraft")return ls("mbb-muted")==="true";
  if(name==="christmas"){var s=JSON.parse(ls("clo-settings")||"{}");return s.sound===false}
  if(name==="humbird"){var h=JSON.parse(ls("voiceFlappyBird.v2")||"{}");return !!(h.muted||(h.store&&h.store.muted))}
  if(name==="rawr"){var r=JSON.parse(ls("rawrBurgerSaveV1")||"{}");return !!r.muted}
  if(name==="connectfour")return ls("c4_sound")==="0";
  if(name==="nerf"){var n=JSON.parse(ls("nerf-settings-v1")||"{}");return n.sound===false}
  if(name==="redlight"){var rl=JSON.parse(ls("rlgl-settings")||"{}");return !!rl.muted}
  if(name==="carcollector")return ls("cc_sound")==="0";
  if(name==="fingering")return (ls("fm_sound")||ls("pe_sound"))==="0";
  if(name==="face")return ls("iyf_sound")==="0";
  if(name==="talkdraw"||name==="pocketpal")return ls("jjhq_sound_off")==="1";
  if(name==="adventure")return ls("jjhq_adventure_muted")==="1"||ls("jjhq_sound_off")==="1";
  if(name==="rps")return ls("rps_muted")==="1"||ls("jjhq_sound_off")==="1";
  if(name==="drive")return ls("jjhq_drive_muted")==="1"||ls("jjhq_sound_off")==="1";
  if(name==="duck")return ls("shush_muted")==="1"||ls("jjhq_sound_off")==="1";
  if(name==="leaderboards"||name==="home")return ls("jjhq_sound_off")==="1";
 }catch(e){}
 return false}
function noiseBuf(ac){if(ac._jjNoise)return ac._jjNoise;
 var b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0),l=0;
 for(var i=0;i<d.length;i++){var w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=(w*.5+l*2.2)*.55}
 ac._jjNoise=b;return b}
function makeIR(ac,decay){var len=Math.floor(ac.sampleRate*decay),b=ac.createBuffer(2,len,ac.sampleRate);
 for(var c=0;c<2;c++){var d=b.getChannelData(c);
  for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 return b}
function env(ac,dest,t,a,peak,dur,rel){
 var g=ac.createGain();g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a);
 g.gain.setValueAtTime(Math.max(peak,.0002),Math.max(t+a,t+dur-rel));
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 g.connect(dest);return g}
function osc(ac,type,f,t,dur){var o=ac.createOscillator();o.type=type;
 o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+dur+.1);return o}
function vibrato(ac,o,t,depth,rate){var l=ac.createOscillator(),g=ac.createGain();
 l.frequency.value=rate||5.2;g.gain.setValueAtTime(0,t);
 g.gain.linearRampToValueAtTime(depth,t+.45);l.connect(g);g.connect(o.detune);
 l.start(t);l.stop(t+4)}
function note(ac,dest,kind,midi,t,dur,vel){
 var f=M(midi),v=vel||1;
 if(kind==="reed"){var lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2100;lp.Q.value=.4;lp.connect(dest);
  [0,4,-3].forEach(function(det,i){var o=osc(ac,i?"sawtooth":"triangle",f,t,dur);o.detune.value=det;
   if(!i)vibrato(ac,o,t,7);o.connect(env(ac,lp,t,.07,.030*v/(i?2.4:1),dur,.12))})}
 else if(kind==="flute"){var o1=osc(ac,"sine",f,t,dur);vibrato(ac,o1,t,9,5.6);
  o1.connect(env(ac,dest,t,.06,.042*v,dur,.14));
  var o2=osc(ac,"sine",f*2,t,dur);o2.connect(env(ac,dest,t,.08,.008*v,dur,.14));
  var src=ac.createBufferSource();src.buffer=noiseBuf(ac);src.loop=true;
  var bp=ac.createBiquadFilter();bp.type="bandpass";bp.frequency.value=f*2;bp.Q.value=6;
  src.connect(bp);bp.connect(env(ac,dest,t,.05,.006*v,Math.min(dur,.5),.1));src.start(t);src.stop(t+dur)}
 else if(kind==="pluck"){var o3=osc(ac,"triangle",f,t,dur);
  var g3=ac.createGain();g3.gain.setValueAtTime(.05*v,t);
  g3.gain.exponentialRampToValueAtTime(.0001,t+Math.min(dur,1.1));
  o3.connect(g3);g3.connect(dest);
  var o4=osc(ac,"sine",f*2,t,.3);o4.connect(env(ac,dest,t,.004,.012*v,.3,.2))}
 else if(kind==="marimba"){[[1,.055],[3.9,.014],[9.8,.004]].forEach(function(p){
   var o=osc(ac,"sine",f*p[0],t,1);var g=ac.createGain();
   g.gain.setValueAtTime(p[1]*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.85);
   o.connect(g);g.connect(dest)})}
 else if(kind==="box"||kind==="bell"){var long=kind==="box"?2.6:1.6;
  [[1,.04],[2.76,.016],[5.4,.006],[8.9,.0025]].forEach(function(p){
   var o=osc(ac,"sine",f*p[0],t,long);var g=ac.createGain();
   g.gain.setValueAtTime(p[1]*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+long/(1+p[0]*.35));
   o.connect(g);g.connect(dest)})}
 else if(kind==="piano"){[[1,"triangle",.042],[2,"sine",.016],[3,"sine",.006],[4.2,"sine",.0025]].forEach(function(p){
   var o=osc(ac,p[1],f*p[0],t,1.8);var g=ac.createGain();
   g.gain.setValueAtTime(p[2]*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);
   o.connect(g);g.connect(dest)})}
 else if(kind==="organ"){[[1,.030],[2,.014],[3,.007],[4,.004]].forEach(function(p){
   var o=osc(ac,"sine",f*p[0],t,dur);o.connect(env(ac,dest,t,.05,p[1]*v,dur,.12))})}
 else if(kind==="strings"){var lp2=ac.createBiquadFilter();lp2.type="lowpass";
  lp2.frequency.value=1500;lp2.connect(dest);
  [-6,0,6].forEach(function(det){var o=osc(ac,"sawtooth",f,t,dur);o.detune.value=det;
   o.connect(env(ac,lp2,t,.5,.0075*v,dur,.5))})}
 else if(kind==="warmsynth"){/* Warm meditative synth (James, 26 Dec:
    Thumb Runner music was annoying/cat-like; game is relaxing).
    Detuned triangles + sine sub through a gentle lowpass, slow
    attack, NO pitch sweep, NO saw/square. */
  var wlp=ac.createBiquadFilter();wlp.type="lowpass";wlp.Q.value=.35;
  wlp.frequency.setValueAtTime(Math.min(2400,900+f*1.6),t);
  wlp.frequency.exponentialRampToValueAtTime(Math.max(650,520+f*.9),t+Math.min(dur,1.4));
  wlp.connect(dest);
  [-5,0,5].forEach(function(det,i){
   var wo=osc(ac,"triangle",f,t,dur);wo.detune.value=det;
   if(i===1)vibrato(ac,wo,t,3.5,4.2);
   wo.connect(env(ac,wlp,t,.16,.020*v/(i===1?1:1.7),dur,.35))});
  var wsub=osc(ac,"sine",f/2,t,dur);
  wsub.connect(env(ac,dest,t,.18,.012*v,dur,.35));
  var wsh=osc(ac,"sine",f*2,t,dur);
  wsh.connect(env(ac,wlp,t,.25,.004*v,dur,.4))}
 else if(kind==="warmpad"){/* warm chord pad: slow-breathing triangles */
  var plp=ac.createBiquadFilter();plp.type="lowpass";plp.frequency.value=1050;plp.Q.value=.3;
  plp.connect(dest);
  [-7,0,7].forEach(function(det){
   var po=osc(ac,"triangle",f,t,dur);po.detune.value=det;
   po.connect(env(ac,plp,t,Math.min(1.15,dur*.35),.010*v,dur,Math.min(1.1,dur*.35)))});
  var psub=osc(ac,"sine",f,t,dur);
  psub.connect(env(ac,dest,t,Math.min(1,dur*.3),.007*v,dur,Math.min(1,dur*.3)))}
 else if(kind==="tronlead"){/* Tron synth lead: detuned saws +
    triangle sub through a resonant lowpass that opens then
    settles. NO pitch sweep (that was the cat-like laser). */
  var tlp=ac.createBiquadFilter();tlp.type="lowpass";tlp.Q.value=2.2;
  tlp.frequency.setValueAtTime(Math.min(3200,1100+f*2.2),t);
  tlp.frequency.exponentialRampToValueAtTime(Math.max(900,750+f*1.3),t+Math.min(dur,.9));
  tlp.connect(dest);
  [-6,6].forEach(function(det,di){
   var to=osc(ac,"sawtooth",f,t,dur);to.detune.value=det;
   if(!di)vibrato(ac,to,t,4,4.6);
   to.connect(env(ac,tlp,t,.035,.016*v,dur,.14))});
  var tsub=osc(ac,"triangle",f/2,t,dur);
  tsub.connect(env(ac,dest,t,.04,.010*v,dur,.14));
  var tsh=osc(ac,"sine",f*2,t,dur);
  tsh.connect(env(ac,tlp,t,.06,.004*v,dur,.16))}
 else if(kind==="tronarp"){/* gentle synth arpeggio pluck:
    square+triangle, short lowpass envelope, soft attack */
  var alp=ac.createBiquadFilter();alp.type="lowpass";alp.Q.value=1.4;
  alp.frequency.setValueAtTime(Math.min(3400,900+f*2),t);
  alp.frequency.exponentialRampToValueAtTime(Math.max(700,f*.9),t+.22);
  alp.connect(dest);
  var ao=osc(ac,"square",f,t,dur);
  ao.connect(env(ac,alp,t,.006,.011*v,Math.min(dur,.42),.18));
  var ao2=osc(ac,"triangle",f*2,t,dur);
  ao2.connect(env(ac,alp,t,.006,.005*v,Math.min(dur,.3),.14))}
 else if(kind==="tronpad"){/* deep warm analog pad: detuned
    saws through a slow-opening lowpass + sine root warmth */
  var dlp=ac.createBiquadFilter();dlp.type="lowpass";dlp.Q.value=.6;
  dlp.frequency.setValueAtTime(620,t);
  dlp.frequency.linearRampToValueAtTime(1350,t+dur*.55);
  dlp.frequency.linearRampToValueAtTime(760,t+dur);
  dlp.connect(dest);
  [-6,6].forEach(function(det){
   var po2=osc(ac,"sawtooth",f,t,dur);po2.detune.value=det;
   po2.connect(env(ac,dlp,t,Math.min(1.2,dur*.4),.0095*v,dur,Math.min(1.1,dur*.4)))});
  var dsub=osc(ac,"sine",f,t,dur);
  dsub.connect(env(ac,dest,t,Math.min(1,dur*.35),.006*v,dur,Math.min(1,dur*.35)))}
 else if(kind==="laser"){/* neon zap lead: saw sweep + square sub */
  var lp3=ac.createBiquadFilter();lp3.type="lowpass";lp3.Q.value=7;
  lp3.frequency.setValueAtTime(Math.min(5200,f*7),t);
  lp3.frequency.exponentialRampToValueAtTime(Math.max(500,f*2.2),t+Math.min(dur,.32));
  lp3.connect(dest);
  var o6=osc(ac,"sawtooth",f,t,dur);
  o6.frequency.setValueAtTime(f*1.5,t);
  o6.frequency.exponentialRampToValueAtTime(f,t+Math.min(dur,.14));
  o6.connect(env(ac,lp3,t,.008,.026*v,dur,.06));
  var o7=osc(ac,"square",f/2,t,dur);
  o7.connect(env(ac,dest,t,.01,.010*v,dur,.08))}
 else{var o5=osc(ac,"triangle",f,t,dur);o5.connect(env(ac,dest,t,.04,.035*v,dur,.12))}}
function bass(ac,dest,midi,t,dur,vel){
 var f=M(midi);
 var o=osc(ac,"sine",f,t,dur);o.connect(env(ac,dest,t,.02,.052*(vel||1),dur,.1));
 var o2=osc(ac,"triangle",f*2,t,dur);o2.connect(env(ac,dest,t,.02,.012*(vel||1),dur,.1))}
function tronBass(ac,dest,midi,t,dur,vel){
 var f=M(midi),v=vel||1;
 var lp=ac.createBiquadFilter();lp.type="lowpass";lp.Q.value=3;
 lp.frequency.setValueAtTime(950,t);
 lp.frequency.exponentialRampToValueAtTime(320,t+Math.min(dur,.24));
 lp.connect(dest);
 var o=osc(ac,"sawtooth",f,t,dur);
 o.connect(env(ac,lp,t,.008,.030*v,dur,.05));
 var s=osc(ac,"sine",f,t,dur);
 s.connect(env(ac,dest,t,.008,.034*v,dur,.05))}
function perc(ac,dest,kind,t,vel){
 var v=vel||1;
 if(kind==="sleigh"){note(ac,dest,"bell",96+((Math.random()*3)|0)*2,t,.4,.16*v);return}
 if(kind==="tronhat"){var hs=ac.createBufferSource();hs.buffer=noiseBuf(ac);hs.loop=true;
  var hf=ac.createBiquadFilter();hf.type="highpass";hf.frequency.value=7800;
  var hg=ac.createGain();hg.gain.setValueAtTime(.007*v,t);
  hg.gain.exponentialRampToValueAtTime(.0001,t+.05);
  hs.connect(hf);hf.connect(hg);hg.connect(dest);hs.start(t);hs.stop(t+.08);return}
 if(kind==="tronsnare"){var ss=ac.createBufferSource();ss.buffer=noiseBuf(ac);ss.loop=true;
  var sf=ac.createBiquadFilter();sf.type="bandpass";sf.frequency.value=1900;sf.Q.value=.8;
  var sg=ac.createGain();sg.gain.setValueAtTime(.016*v,t);
  sg.gain.exponentialRampToValueAtTime(.0001,t+.16);
  ss.connect(sf);sf.connect(sg);sg.connect(dest);ss.start(t);ss.stop(t+.2);
  var so=osc(ac,"triangle",196,t,.12);
  so.connect(env(ac,dest,t,.004,.010*v,.12,.08));return}
 if(kind==="kick"){var ko=osc(ac,"sine",150,t,.16);ko.frequency.exponentialRampToValueAtTime(48,t+.14);
  ko.connect(env(ac,dest,t,.003,.09*v,.16,.1));return}
 var src=ac.createBufferSource();src.buffer=noiseBuf(ac);src.loop=true;
 var f=ac.createBiquadFilter(),g=ac.createGain();
 if(kind==="shaker"){f.type="highpass";f.frequency.value=6500;
  g.gain.setValueAtTime(.014*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09)}
 else if(kind==="brush"){f.type="bandpass";f.frequency.value=4200;f.Q.value=.7;
  g.gain.setValueAtTime(.010*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22)}
 else if(kind==="wood"){f.type="bandpass";f.frequency.value=1700;f.Q.value=9;
  g.gain.setValueAtTime(.030*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07)}
 else return;
 src.connect(f);f.connect(g);g.connect(dest);src.start(t);src.stop(t+.3)}
function bed(ac,dest,kind,t,dur){
 if(!kind)return;
 var src=ac.createBufferSource();src.buffer=noiseBuf(ac);src.loop=true;
 var f=ac.createBiquadFilter();f.type="lowpass";f.Q.value=.5;
 var base=kind==="sea"?380:kind==="cave"?220:520;
 f.frequency.setValueAtTime(base,t);
 f.frequency.linearRampToValueAtTime(base*1.9,t+dur*.55);
 f.frequency.linearRampToValueAtTime(base,t+dur);
 var g=ac.createGain();g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(kind==="cave"?.006:.010,t+dur*.5);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.connect(f);f.connect(g);g.connect(dest);src.start(t);src.stop(t+dur+.05);
 if(kind==="cave"&&Math.random()<.7){ /* distant drip */
  var dt=t+dur*(.25+Math.random()*.5);
  note(ac,dest,"bell",88+((Math.random()*3)|0)*3,dt,.8,.25)}}
function scheduleBar(ac,dest,th,bar,t){
 var beat=60/th.bpm,barDur=beat*th.bpb,ch=th.chords[bar%th.chords.length];
 var sw=function(bt){return t+bt*beat+((bt%1===.5&&th.swing)?th.swing*beat:0)};
 if(th.tron){/* Tron engine: pulsing synth bass + arpeggio +
    analog pad + heroic lead + soft electronic drums.
    tron:1 heartbeat, 2 driving, 3 boss epic. */
  var inten=th.tron;
  if(th.pad)ch[1].forEach(function(mm){note(ac,dest,th.pad,mm,t,barDur,.95)});
  /* pulsing bass: 8ths tiers, 16ths bosses, root/octave/fifth */
  var steps=inten>=3?16:8;
  for(var si=0;si<steps;si++){
   var iv=(si%8===6)?7:((si%4===2)?12:0);
   var acc=(si%(steps/4)===0)?1:((si%2===0)?.78:.55);
   tronBass(ac,dest,ch[0]+iv,sw(si*4/steps),beat*(4/steps)*.92,acc*(inten>=3?.95:.85))}
  /* gentle arpeggio: chord tones up/down, octave sparkle */
  var pat=[0,1,2,3,2,1,2,3];
  for(var ai2=0;ai2<8;ai2++){
   var am=ch[1][pat[ai2]%ch[1].length]+12+(ai2===7?12:0);
   note(ac,dest,"tronarp",am,sw(ai2*.5),beat*.48,(inten>=3?.95:.8)*(ai2%2?.82:1))}
  if(inten>=2)for(var ai3=0;ai3<8;ai3+=2)
   note(ac,dest,"tronarp",ch[1][(pat[ai3]+2)%ch[1].length]+24,sw(ai3*.5+.25),beat*.3,.34);
  /* soft electronic drums */
  if(inten===1){perc(ac,dest,"kick",sw(0),.62);perc(ac,dest,"kick",sw(2),.55);
   perc(ac,dest,"tronhat",sw(1.5),.8);perc(ac,dest,"tronhat",sw(3.5),.8)}
  else{for(var ki2=0;ki2<4;ki2++)perc(ac,dest,"kick",sw(ki2),inten>=3?.85:.68);
   perc(ac,dest,"tronsnare",sw(1),inten>=3?1:.7);
   perc(ac,dest,"tronsnare",sw(3),inten>=3?1:.7);
   for(var hi=0;hi<8;hi++)perc(ac,dest,"tronhat",sw(hi*.5),hi%2?.9:.5)}
  th.mel[bar%th.mel.length].forEach(function(n){
   note(ac,dest,th.lead,n[1],sw(n[0]),n[2]*beat*.96,1)});
  if(bar%2===0)bed(ac,dest,th.bed,t,barDur*2);
  return barDur}
 bass(ac,dest,ch[0],t,beat*1.8,1);
 if(th.walk){[0,4,7,9].forEach(function(iv,i){
   if(i) bass(ac,dest,ch[0]+iv,sw(i),beat*.95,.72)})}
 else if(th.bpb===4)bass(ac,dest,ch[0]+7,sw(2),beat*1.6,.8);
 else bass(ac,dest,ch[0]+7,sw(1),beat,.55),bass(ac,dest,ch[0]+12,sw(2),beat,.45);
 if(th.pad)ch[1].forEach(function(m){note(ac,dest,th.pad,m,t,barDur,.9)});
 if(th.accomp&&!th.sparse){
  var pat=th.bpb===3?[0,1,2]:[.5,1.5,2.5,3.5];
  pat.forEach(function(bt,i){
   var m=ch[1][i%ch[1].length]+12;
   note(ac,dest,th.accomp,m,sw(bt),beat*.9,.5)})}
 else if(th.sparse){note(ac,dest,th.accomp,ch[1][1]+12,sw(2),beat*2,.6)}
 th.mel[bar%th.mel.length].forEach(function(n){
  note(ac,dest,th.lead,n[1],sw(n[0]),n[2]*beat*.96,1);
  if(th.lead==="reed"||th.lead==="flute")
   note(ac,dest,"bell",n[1]+12,sw(n[0]),.5,.12)});
 if(th.arp){for(var ai=0;ai<th.bpb*2;ai++){
   note(ac,dest,th.accomp,ch[1][ai%ch[1].length]+12+(ai%4===3?12:0),sw(ai*.5),beat*.45,.3)}}
 if(th.kick){for(var ki=0;ki<th.bpb;ki++)perc(ac,dest,"kick",sw(ki),ki? .8:1)}
 if(th.perc){var beats=th.bpb===3?[.5,1.5,2.5]:[.5,1.5,2.5,3.5];
  beats.forEach(function(bt,i){perc(ac,dest,th.perc,sw(bt),i%2?.7:1)})}
 if(bar%2===0)bed(ac,dest,th.bed,t,barDur*2);
 return barDur}
var IRcache={};
function chain(ac,th){
 var master=ac.createGain();master.gain.value=0;
 var comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=20;
 comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.24;
 var lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=8200;lp.Q.value=.2;
 master.connect(lp);lp.connect(comp);comp.connect(ac.destination);
 var dry=ac.createGain();dry.gain.value=.92;dry.connect(master);
 var decay=Math.min(th.decay||2.4,2.2);var conv=ac.createConvolver();var irk=Math.round(decay*2);conv.buffer=IRcache[irk]||(IRcache[irk]=makeIR(ac,decay));
 var wet=ac.createGain();wet.gain.value=Math.min(th.wet||.3,.35);
 conv.connect(wet);wet.connect(master);
 var bus=ac.createGain();bus.connect(dry);bus.connect(conv);
 return{master:master,bus:bus}}
var cur=null;
function visible(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=="none"&&s.visibility!=="hidden"&&el.getClientRects().length>0}
var MENU={critter:"#screen-entry",minecraft:"#menuOverlay",humbird:"#start-overlay,#warm-menu,#over-menu",rawr:"#startBtn",redlight:"#startOverlay:not([hidden]),#endOverlay:not([hidden])",talkdraw:"#setupOverlay:not([hidden]),#grownOverlay:not([hidden]),#howtoOverlay:not([hidden])",pocketpal:"#entry",rps:"#scr-entry.on",drive:"#screen-entry.on",duck:"#screen-entry.on,#screen-q.on"};
function ducked(name){
 name=baseName(name);
 if(MENU[name]){try{var ms=document.querySelectorAll(MENU[name]);
  for(var j=0;j<ms.length;j++)if(visible(ms[j]))return false}catch(e){}}
 var sel=DUCK[name];
 if(sel){try{var els=document.querySelectorAll(sel);
  for(var i=0;i<els.length;i++)if(visible(els[i]))return true}catch(e){}}
 if(cur&&cur.clickDuck)return true;
 return false}
function start(name){
 var th=T[name];if(!th)return;
 if(cur){setTheme(name);return}
 var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 var ac;try{ac=new AC()}catch(e){return}
 /* Belt-and-braces: tracked by the constructor patch above, but
    register explicitly too so every-gesture resume reaches the
    music context even if the patch was somehow bypassed. */
 try{if(window.__jjhqAudioResume)window.__jjhqAudioResume.track(ac)}catch(e){}
 var ch=chain(ac,th);
 cur={name:name,th:th,ac:ac,master:ch.master,bus:ch.bus,bar:0,next:0,timer:null,clickDuck:false,started:false,duckOverride:null,lastTick:0,reviving:false};
 /* Level consistency (James 25 Dec: music "stopped" in battle,
    levels inconsistent entry/home/gameplay). Measured offline RMS
    home -29.8dB vs battleships -29.0dB at master .9 — themes match;
    the old gain drop 1.7 menu -> .55 battle was -9.8dB, so battle
    music vanished under SFX. Menu 1.3, gameplay floor 62% of menu
    (-4.1dB): present, still under voice/SFX. duck:0 stays silent. */
 var MENU_LEVEL=1.3;
 var TRIM={"battleships": 0.966, "brighton": 1.096, "critter": 0.891, "elf": 0.933, "minecraft": 1.012, "christmas": 1.072, "humbird1": 0.891, "humbird2": 1.059, "humbird3": 1.0, "humbird4": 1.0, "humbird5": 1.072, "rawr": 1.047, "connectfour": 1.047, "home": 1.096, "leaderboards": 1.035, "nerf": 1.035, "redlight": 1.047, "carcollector": 1.096, "fingering1": 0.822, "fingering2": 0.803, "fingering3": 0.794, "fingering4": 0.750, "fingering5": 0.787, "fingering6": 0.787, "fingeringboss1": 0.816, "fingeringboss2": 0.759, "fingeringboss3": 0.750, "face1": 0.881, "face2": 0.891, "face3": 1.109, "face4": 1.035, "face5": 1.084, "talkdraw": 1.096, "adventure": 1.012, "pocketpal": 1.059, "rps": 1.035, "drive": 0.989, "duck": 0.813}; /* measured 26 Dec, target -29.4dB RMS */
 function level(){if(!cur||mutedFor(cur.name)||document.hidden)return 0;
  var tr=TRIM[baseName(cur.name)]||TRIM[cur.name]||1;
  if(!ducked(cur.name))return MENU_LEVEL*tr;
  if(cur.duckOverride!==null&&cur.duckOverride!==undefined)
   return MENU_LEVEL*tr*Math.max(0,Math.min(1,cur.duckOverride));
  return cur.th.duck===0?0:MENU_LEVEL*tr*Math.max(.62,Math.min(.85,cur.th.duck*2.2))}
 function revive(fromGesture){
  /* Chrome lifecycle (James, 26 Dec): audio stopped after
     leaving/returning or changing screens, and mute/unmute
     did not fix it. Causes handled: context suspended by
     autoplay policy on the new screen (resume needs the
     first gesture), context closed/discarded, scheduler
     interval throttled dead in a hidden tab, next-bar time
     stranded in the future. Revive keeps theme + bar count
     (no restart from zero), recreates only a closed context,
     and always respects the global mute. */
  if(!cur)return false;
  if(ls("jjhq_sound_off")==="1")return false;
  if(fromGesture||cur.started)cur.started=true;
  if(cur.ac&&cur.ac.state==="closed"){
   var AC2=window.AudioContext||window.webkitAudioContext;
   if(!AC2)return false;
   try{cur.ac=new AC2()}catch(e){return false}
   try{if(window.__jjhqAudioResume)window.__jjhqAudioResume.track(cur.ac)}catch(e){}
   var ch2=chain(cur.ac,cur.th);
   cur.master=ch2.master;cur.bus=ch2.bus;cur.next=0;
   try{cur.ac.addEventListener("statechange",function(){
     tick();setTimeout(tick,400);setTimeout(tick,1600)})}catch(e){}}
  var ac=cur.ac;
  if(ac.state!=="running"&&!document.hidden){
   try{var rp=ac.resume();if(rp&&rp.catch)rp.catch(function(){})}catch(e){}
   [180,650,1600].forEach(function(d){setTimeout(function(){
     if(cur&&cur.ac===ac&&ac.state!=="running"&&!document.hidden&&
        ls("jjhq_sound_off")!=="1"){
      try{var p2=ac.resume();if(p2&&p2.catch)p2.catch(function(){})}catch(e){}}
     tick()},d)})}
  /* scheduler: restart a dead/throttled interval, unstrand next */
  if(!cur.timer||Date.now()-(cur.lastTick||0)>1500){
   if(cur.timer)clearInterval(cur.timer);
   cur.timer=setInterval(tick,250);}
  if(cur.next>ac.currentTime+6||cur.next<ac.currentTime-.5)
   cur.next=ac.currentTime+.08;
  tick();
  return true}
 function tick(){
  if(!cur)return;
  cur.lastTick=Date.now();
  var ac=cur.ac;
  /* iOS interruption recovery: a phone call / Siri / voice clip can
     leave the context suspended/interrupted; resume on the tick so
     music returns by itself instead of staying stopped. */
  /* Resume even while muted: level() keeps gain at 0, and the
     context is then already running the moment they unmute.
     Also resume before started once the player has interacted
     at all (26 Dec: an interrupted context with started=false
     was never retried by the tick, only by the next tap). */
  if(ac.state!=="running"&&!document.hidden&&ls("jjhq_sound_off")!=="1"&&
     (cur.started||(navigator.userActivation&&
      navigator.userActivation.hasBeenActive))){
   try{var rp=ac.resume();if(rp&&rp.catch)rp.catch(function(){})}catch(e){}}
  var lv=level();
  if(cur._lv===undefined||Math.abs(lv-cur._lv)>.001){
   cur._lv=lv;cur.master.gain.setTargetAtTime(lv,ac.currentTime,.12)}
  if(lv>0&&cur.started){
   /* CRASH/STUTTER ROOT CAUSE (26 Dec): a bar is ~2.4s but the
      old stranded check reset next whenever it was >2s ahead —
      i.e. after EVERY scheduled bar — so every 420ms tick
      scheduled another full overlapping bar (~250 audio
      nodes/sec, music like buffering, main-thread/GPU pressure
      killing the iOS tab). Lookahead 1.4s, stranded only >6s,
      max 2 bars per tick, never catch-up burst. */
   if(cur.next<ac.currentTime-.25||cur.next>ac.currentTime+6)cur.next=ac.currentTime+.06;
   var guard=0;
   while(cur.next<ac.currentTime+1.4&&guard++<2){
    cur.next+=scheduleBar(ac,cur.bus,cur.th,cur.bar,cur.next);cur.bar++}}
 }
 function gesture(){
  if(!cur)return;
  var ac=cur.ac;
  if(ls("jjhq_sound_off")!=="1"&&(ac.state!=="running"||!cur.started||Date.now()-(cur.lastTick||0)>1500))revive(true);
  if(!cur.unlocked){cur.unlocked=true;
   try{var b=ac.createBuffer(1,1,22050),src=ac.createBufferSource();
    src.buffer=b;src.connect(ac.destination);src.start(0)}catch(e){}}
  /* Started even if currently muted (level() gates the gain):
     otherwise unmuting left music unstarted until one more tap,
     because this capture handler ran before the unmute toggle. */
  var wasStarted=cur.started;cur.started=true;
  if(!wasStarted||ac.state!=="running")tick()}
 ["pointerdown","pointerup","touchstart","touchend","click"].forEach(function(ev){
  document.addEventListener(ev,gesture,{capture:true,passive:true})});
 document.addEventListener("keydown",gesture,{capture:true});
 /* No click-duck (James, 25 Dec: music not noticed): tapping Play
    used to duck/silence the loop before it was ever heard. Gameplay
    ducking is by the DUCK screen selectors only. */
 document.addEventListener("visibilitychange",function(){
   if(!document.hidden)revive(false)});
 window.addEventListener("pageshow",function(){revive(false)});
 window.addEventListener("focus",function(){revive(false)});
 window.addEventListener("online",function(){revive(false)});
 try{ac.addEventListener("statechange",function(){
  tick();setTimeout(tick,400);setTimeout(tick,1600)})}catch(e){}
 cur.tick=tick;cur.levelFn=level;cur.revive=revive;
 cur.timer=setInterval(tick,250);
 window.__jjhqMusic={get name(){return cur?cur.name:name},isOn:function(){return !!(cur&&cur.started&&level()>0)},
  level:level,state:function(){return cur.ac.state},context:function(){return cur.ac},revive:revive,
  gain:function(){return cur.master.gain.value},
  started:function(){return !!cur.started},bar:function(){return cur.bar},
  resume:function(){gesture();
   if(window.__jjhqAudioResume)window.__jjhqAudioResume.resumeAll(true)}};
}

/* Switch the playing loop to another theme (e.g. a new HumBird level)
   with a short crossfade: the old chain fades out while the new theme
   starts on a fresh chain at bar 0. opts.duck (0..1) overrides the
   gameplay duck level as a fraction of menu volume — 0 = silent in
   gameplay (microphone modes), ~0.16 = quiet under Tap play. Menu
   screens always play at full menu level. Safe before start(): it
   starts the engine with that theme. Returns true if accepted. */
function setTheme(name,opts){
 var th=T[name];if(!th)return false;
 if(!cur){start(name);if(!cur)return false}
 if(opts&&"duck" in opts)cur.duckOverride=opts.duck;
 if(cur.name===name){if(cur.tick)cur.tick();return true}
 var ac=cur.ac;
 /* Reuse the one chain/convolver (26 Dec stability): a fresh
    chain + convolver + gain dip on every tier/boss switch was
    audible churn. New theme queues after the already-scheduled
    bar, so the switch is seamless with no dip. */
 cur.name=name;cur.th=th;cur.bar=0;cur._lv=undefined;
 if(cur.next<ac.currentTime+.06)cur.next=ac.currentTime+.06;
 if(cur.tick)cur.tick();
 return true}
window.JJHQMusic={start:start,setTheme:setTheme,switchTheme:setTheme,themes:T,
 revive:function(fromGesture){return cur&&cur.revive?cur.revive(fromGesture):false},
 resume:function(){if(window.__jjhqMusic)window.__jjhqMusic.resume();
  else if(window.__jjhqAudioResume)window.__jjhqAudioResume.resumeAll(true)},
 current:function(){return cur?cur.name:null},
 renderOffline:function(name,bars){
  var th=T[name],beat=60/th.bpm,dur=beat*th.bpb*(bars||8)+2;
  var ac=new OfflineAudioContext(2,Math.ceil(44100*dur),44100);
  var ch=chain(ac,th);ch.master.gain.value=.9;
  var t=.1;for(var b=0;b<(bars||8);b++)t+=scheduleBar(ac,ch.bus,th,b,t);
  return ac.startRendering().then(function(buf){
   var peak=0,rms=0,n=0;
   for(var c=0;c<2;c++){var d=buf.getChannelData(c);
    for(var i=0;i<d.length;i++){var a=Math.abs(d[i]);if(a>peak)peak=a;rms+=d[i]*d[i];n++}}
   return{name:name,peak:+peak.toFixed(3),rmsDb:+(10*Math.log10(rms/n)).toFixed(1),dur:+dur.toFixed(1)}})}};
})();
