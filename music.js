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
  if(window.__jjhqAudioResume&&window.__jjhqAudioResume.v>=8)return;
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
      if(p&&p.then)p.then(function(){pendingUnlock=false},
        function(){lastUnlock=0;pendingUnlock=true});
      else pendingUnlock=false;
    }catch(e){}}
  function resumeAll(fromGesture){
    var gap=Date.now()-lastGesture;
    if(fromGesture)lastGesture=Date.now();
    /* Stability (26 Dec): gestures fire up to 7x per tap; if
       every context is already running there is nothing to do. */
    if(gap<1200&&lastUnlock&&!pendingUnlock&&contexts.length&&contexts.every(function(c){return c.state==="running"}))
      return contexts.map(function(c){return c.state});
    try{if(localStorage.getItem("jjhq_sound_off")==="1")return[]}catch(e){}
    var stuck=contexts.some(function(c){return c.state!=="running"&&c.state!=="closed"});
    /* Safari (James, 26 Dec): claim the playback session BEFORE
       resume, and reclaim it on a gesture after a gap even when
       every context claims "running" — iOS can report running
       while the session belongs to another app. */
    if(fromGesture&&(stuck||!lastUnlock||pendingUnlock||gap>=1200)){
      unlockSession(pendingUnlock||gap>=1200);}
    for(var i=contexts.length-1;i>=0;i--){
      if(contexts[i].state==="closed"){contexts.splice(i,1);continue}
      if(contexts[i].state!=="running")stuck=true;
      resumeOne(contexts[i])}
    /* First gesture on the page, or a context is stuck: claim
       the playback session so the silent switch cannot keep
       WebAudio muted while every state reads "running". */
    if(fromGesture&&stuck)contexts.forEach(function(c){retry(c,150)});
    return contexts.map(function(c){return c.state})}
  window.__jjhqAudioResume={v:8,contexts:contexts,track:track,unlock:function(f){unlockSession(!!f);pendingUnlock=false},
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

var M=function(m){return 440*Math.pow(2,(m-69)/12)};
/* chords: [bassMidi, [chordMidi...]]  melody bars: [beat,midi,beats] */
var T={
battleships:{bpm:72,bpb:4,lead:"brass",accomp:"sonar",pad:"strings",perc:"drum",bed:"sea",wet:0.4,decay:3.4,duck:0.18,
 chords:[[38, [50, 53, 57]], [34, [46, 50, 53]], [43, [55, 58, 62]], [45, [57, 61, 64]], [38, [50, 53, 57]], [41, [53, 57, 60]], [43, [55, 58, 62]], [45, [57, 61, 64]]],
 mel:[[[0, 62, 3]], [[0, 58, 2], [2, 53, 2]], [[0, 62, 2], [2, 65, 2]], [[0, 64, 3.5]], [[0, 69, 2], [2, 65, 2]], [[0, 65, 2], [2, 60, 2]], [[0, 62, 2], [2, 58, 2]], [[0, 61, 4]]]},
brighton:{bpm:168,bpb:4,lead:"brass",accomp:"pluck",pad:null,perc:"shaker",bed:"sea",wet:0.18,decay:1.4,duck:0.22,arp:true,
 chords:[[40, [52, 56, 59]], [45, [57, 61, 64]], [47, [59, 63, 66]], [40, [52, 56, 59]], [44, [56, 59, 63]], [45, [57, 61, 64]], [47, [59, 63, 66]], [40, [52, 56, 59]]],
 mel:[[[0, 76, 0.5], [0.5, 76, 0.5], [1, 80, 1], [2, 83, 1.5]], [[0, 81, 0.5], [1, 76, 1], [2.5, 73, 0.5], [3, 76, 1]], [[0, 78, 0.5], [0.5, 78, 0.5], [1, 83, 2]], [[0, 80, 1], [2, 76, 2]], [[0, 76, 0.5], [0.5, 80, 0.5], [1, 83, 1], [2, 88, 1.5]], [[0, 85, 1], [1.5, 81, 0.5], [2, 76, 2]], [[0, 78, 1], [1, 83, 1], [2, 87, 2]], [[0, 88, 3]]]},
critter:{bpm:168,bpb:3,lead:"marimba",accomp:"pluck",pad:null,perc:"wood",bed:"wind",wet:0.26,decay:2,duck:0.2,
 chords:[[41, [53, 57, 60]], [46, [58, 62, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]], [41, [53, 57, 60]], [45, [57, 60, 64]], [46, [58, 62, 65]], [48, [55, 60, 64]]],
 mel:[[[0, 77, 0.5], [0.5, 81, 0.5], [1, 84, 1], [2, 81, 1]], [[0, 82, 1], [1, 77, 1], [2, 74, 1]], [[0, 79, 0.5], [0.5, 76, 0.5], [1, 72, 2]], [[0, 74, 1], [1, 79, 1], [2, 74, 1]], [[0, 77, 0.5], [0.5, 81, 0.5], [1, 84, 1], [2, 89, 1]], [[0, 88, 1], [1, 84, 1], [2, 81, 1]], [[0, 82, 1], [1, 79, 1], [2, 74, 1]], [[0, 77, 3]]]},
elf:{bpm:148,bpb:4,lead:"brass",accomp:"piano",pad:null,perc:"brush",bed:null,wet:0.2,decay:1.6,duck:0.22,swing:.18,walk:true,
 chords:[[48, [60, 64, 67]], [45, [57, 60, 64]], [50, [57, 62, 65]], [43, [55, 59, 62]], [48, [60, 64, 67]], [53, [57, 60, 65]], [50, [57, 62, 65]], [43, [55, 59, 62]]],
 mel:[[[0, 72, 0.5], [0.5, 76, 0.5], [1.5, 79, 0.5], [2, 76, 1], [3, 72, 1]], [[0, 81, 0.5], [1, 79, 0.5], [1.5, 76, 0.5], [2.5, 72, 0.5], [3, 69, 1]], [[0, 74, 0.5], [0.5, 77, 0.5], [1.5, 81, 0.5], [2, 77, 2]], [[0, 79, 1], [1, 74, 1], [2, 71, 2]], [[0, 72, 0.5], [0.5, 76, 0.5], [1.5, 84, 0.5], [2, 79, 1], [3, 76, 1]], [[0, 81, 1], [1, 77, 0.5], [1.5, 74, 0.5], [2, 77, 2]], [[0, 74, 0.5], [0.5, 79, 0.5], [1, 83, 1], [2, 79, 2]], [[0, 84, 3]]]},
minecraft:{bpm:84,bpb:4,lead:"chip",accomp:"chip",pad:null,perc:null,bed:"cave",wet:0.4,decay:3.2,duck:0.25,sparse:true,
 chords:[[45, [57, 60, 64]], [41, [53, 57, 60]], [48, [55, 60, 64]], [43, [55, 59, 62]], [45, [57, 60, 64]], [41, [53, 57, 60]], [38, [50, 53, 57]], [40, [52, 56, 59]]],
 mel:[[[0, 69, 1], [2, 76, 1]], [[1, 72, 1]], [[0, 67, 1], [3, 72, 1]], [[2, 71, 1]], [[0, 76, 1], [2, 69, 1]], [[1, 65, 1]], [[0, 62, 1], [2, 65, 1]], [[0, 64, 2]]]},
christmas:{bpm:132,bpb:3,lead:"bell",accomp:"pluck",pad:"strings",perc:"sleigh",bed:null,wet:0.36,decay:3,duck:0.2,
 chords:[[43, [55, 59, 62]], [48, [60, 64, 67]], [43, [55, 59, 62]], [50, [57, 62, 66]], [43, [55, 59, 62]], [52, [59, 64, 67]], [48, [60, 64, 67]], [50, [57, 62, 66]]],
 mel:[[[0, 74, 1], [1, 71, 1], [2, 67, 1]], [[0, 72, 2], [2, 76, 1]], [[0, 74, 1], [1, 79, 1], [2, 74, 1]], [[0, 72, 3]], [[0, 74, 1], [1, 79, 1], [2, 83, 1]], [[0, 81, 2], [2, 76, 1]], [[0, 79, 1], [1, 76, 1], [2, 72, 1]], [[0, 74, 3]]]},
/* HumBird: one composed loop per level (James, 25 Dec 2026).
   1 Sunny Garden — C major flute over plucked ukulele, shaker.
   2 Flower Meadow — G major 3/4 waltz, marimba + music box, woodblock.
   3 Sunset Canyon — D dorian reed with swung walking piano, brushes.
   4 Moonlit Pond — A minor sparse music box, strings, pond bed, no perc.
   5 Rainbow Falls — E major bell + marimba sparkle, sleigh bells, fast.
   duck:0 keeps gameplay silent for the microphone; the game passes a
   duck override via setTheme for Tap mode (quiet, not silent). */
humbird1:{bpm:120,bpb:4,lead:"piano",accomp:"piano",pad:null,perc:"shaker",bed:null,piano:1,wet:0.26,decay:2,duck:0,
 chords:[[48, [60, 64, 67]], [55, [67, 71, 74]], [57, [69, 72, 76]], [53, [65, 69, 72]], [48, [60, 64, 67]], [55, [67, 71, 74]], [53, [65, 69, 72]], [55, [67, 71, 74]]],
 mel:[[[0, 76, 0.5], [0.5, 79, 0.5], [1.5, 84, 0.5], [2, 79, 1], [3, 76, 1]], [[0, 81, 1], [1, 79, 1], [2, 76, 2]], [[0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 76, 2]], [[0, 77, 2], [2, 74, 2]], [[0, 76, 0.5], [0.5, 79, 0.5], [1, 84, 1], [2, 88, 1.5]], [[0, 86, 1], [1, 83, 1], [2, 79, 2]], [[0, 81, 1], [1, 76, 1], [2, 72, 1], [3, 76, 1]], [[0, 79, 3]]]},
humbird2:{bpm:152,bpb:3,lead:"piano",accomp:"piano",pad:null,perc:"wood",bed:null,piano:1,wet:0.3,decay:2.4,duck:0,
 chords:[[43, [55, 59, 62]], [50, [62, 66, 69]], [52, [64, 67, 71]], [48, [60, 64, 67]], [43, [55, 59, 62]], [50, [62, 66, 69]], [48, [60, 64, 67]], [50, [62, 66, 69]]],
 mel:[[[0, 71, 1], [1, 74, 1], [2, 71, 1]], [[0, 69, 2], [2, 66, 1]], [[0, 67, 1], [1, 71, 1], [2, 74, 1]], [[0, 72, 3]], [[0, 71, 1], [1, 74, 1], [2, 79, 1]], [[0, 78, 2], [2, 74, 1]], [[0, 76, 1], [1, 71, 1], [2, 67, 1]], [[0, 71, 3]]]},
humbird3:{bpm:126,bpb:4,lead:"piano",accomp:"piano",pad:null,perc:"brush",bed:null,piano:1,wet:0.24,decay:1.8,duck:0,swing:.12,walk:true,
 chords:[[50, [62, 66, 69]], [57, [69, 73, 76]], [59, [71, 74, 78]], [55, [67, 71, 74]], [50, [62, 66, 69]], [57, [69, 73, 76]], [55, [67, 71, 74]], [57, [69, 73, 76]]],
 mel:[[[0, 78, 0.5], [0.5, 81, 0.5], [1.5, 86, 0.5], [2, 81, 1], [3, 78, 1]], [[0, 83, 1], [1, 81, 1], [2, 78, 2]], [[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 78, 2]], [[0, 79, 2], [2, 76, 2]], [[0, 78, 0.5], [0.5, 81, 0.5], [1, 86, 1], [2, 90, 1.5]], [[0, 88, 1], [1, 85, 1], [2, 81, 2]], [[0, 83, 1], [1, 78, 1], [2, 74, 1], [3, 78, 1]], [[0, 81, 3]]]},
humbird4:{bpm:104,bpb:4,lead:"piano",accomp:"piano",pad:"strings",perc:null,bed:null,piano:1,wet:0.42,decay:3.2,duck:0,sparse:true,
 chords:[[45, [57, 61, 64]], [52, [64, 68, 71]], [54, [66, 69, 73]], [50, [62, 66, 69]], [45, [57, 61, 64]], [52, [64, 68, 71]], [50, [62, 66, 69]], [52, [64, 68, 71]]],
 mel:[[[0, 73, 0.5], [0.5, 76, 0.5], [1.5, 81, 0.5], [2, 76, 1], [3, 73, 1]], [[0, 78, 1], [1, 76, 1], [2, 73, 2]], [[0, 69, 0.5], [0.5, 73, 0.5], [1, 76, 1], [2, 73, 2]], [[0, 74, 2], [2, 71, 2]], [[0, 73, 0.5], [0.5, 76, 0.5], [1, 81, 1], [2, 85, 1.5]], [[0, 83, 1], [1, 80, 1], [2, 76, 2]], [[0, 78, 1], [1, 73, 1], [2, 69, 1], [3, 73, 1]], [[0, 76, 3]]]},
humbird5:{bpm:140,bpb:4,lead:"piano",accomp:"piano",pad:null,perc:"sleigh",bed:null,piano:1,wet:0.32,decay:2.6,duck:0,
 chords:[[52, [64, 68, 71]], [59, [71, 75, 78]], [61, [73, 76, 80]], [57, [69, 73, 76]], [52, [64, 68, 71]], [59, [71, 75, 78]], [57, [69, 73, 76]], [59, [71, 75, 78]]],
 mel:[[[0, 80, 0.5], [0.5, 83, 0.5], [1.5, 88, 0.5], [2, 83, 1], [3, 80, 1]], [[0, 85, 1], [1, 83, 1], [2, 80, 2]], [[0, 76, 0.5], [0.5, 80, 0.5], [1, 83, 1], [2, 80, 2]], [[0, 81, 2], [2, 78, 2]], [[0, 80, 0.5], [0.5, 83, 0.5], [1, 88, 1], [2, 92, 1.5]], [[0, 90, 1], [1, 87, 1], [2, 83, 2]], [[0, 85, 1], [1, 80, 1], [2, 76, 1], [3, 80, 1]], [[0, 83, 3]]]},
rawr:{bpm:176,bpb:3,lead:"brass",accomp:"pluck",pad:null,perc:"wood",bed:null,wet:0.22,decay:1.6,duck:0,walk:true,
 chords:[[50, [62, 66, 69]], [43, [55, 59, 62]], [45, [57, 61, 64]], [50, [62, 66, 69]], [47, [59, 62, 66]], [43, [55, 59, 62]], [45, [57, 61, 64]], [50, [62, 66, 69]]],
 mel:[[[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 78, 1]], [[0, 79, 1], [1, 74, 1], [2, 71, 1]], [[0, 73, 0.5], [0.5, 76, 0.5], [1, 81, 2]], [[0, 78, 1], [1, 74, 1], [2, 69, 1]], [[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 86, 1]], [[0, 83, 1], [1, 79, 1], [2, 74, 1]], [[0, 76, 1], [1, 73, 1], [2, 69, 1]], [[0, 74, 3]]]},
connectfour:{bpm:136,bpb:4,lead:"piano",accomp:"organ",pad:null,perc:"sleigh",bed:null,wet:0.26,decay:2.2,duck:0.25,swing:.16,walk:true,
 chords:[[46, [58, 62, 65]], [41, [53, 57, 60]], [43, [55, 58, 62]], [48, [55, 60, 64]], [46, [58, 62, 65]], [51, [63, 67, 70]], [48, [55, 60, 64]], [46, [58, 62, 65]]],
 mel:[[[0, 70, 0.5], [0.5, 74, 0.5], [1.5, 77, 0.5], [2, 74, 1], [3, 70, 1]], [[0, 77, 0.5], [1, 74, 0.5], [1.5, 70, 0.5], [2.5, 65, 0.5], [3, 69, 1]], [[0, 70, 1], [1, 74, 1], [2, 79, 2]], [[0, 76, 1], [1, 72, 1], [2, 67, 2]], [[0, 70, 0.5], [0.5, 74, 0.5], [1.5, 82, 0.5], [2, 77, 1], [3, 74, 1]], [[0, 79, 1], [1, 75, 0.5], [1.5, 72, 0.5], [2, 75, 2]], [[0, 74, 1], [1, 72, 1], [2, 69, 1], [3, 72, 1]], [[0, 70, 3]]]},
};
T.home={bpm:118,bpb:4,lead:"pluck",accomp:"marimba",pad:null,perc:"shaker",bed:null,wet:0.24,decay:1.8,duck:0.9,
 chords:[[43, [55, 59, 62]], [52, [59, 64, 67]], [48, [60, 64, 67]], [50, [57, 62, 66]], [43, [55, 59, 62]], [52, [59, 64, 67]], [45, [57, 60, 64]], [50, [57, 62, 66]]],
 mel:[[[0, 74, 0.5], [0.5, 79, 0.5], [1.5, 83, 0.5], [2, 79, 1], [3, 74, 1]], [[0, 76, 1], [1, 71, 1], [2, 67, 2]], [[0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 76, 2]], [[0, 74, 2], [2, 69, 2]], [[0, 74, 0.5], [0.5, 79, 0.5], [1, 83, 1], [2, 86, 1.5]], [[0, 83, 1], [1, 79, 1], [2, 76, 2]], [[0, 81, 1], [1, 76, 1], [2, 72, 2]], [[0, 74, 3]]]};
/* Leaderboards — celebration parade (James, 25 Dec 2026): bright
   D-major fanfare loop, bell lead over marimba + piano, sleigh-bell
   sparkle, triumphant rising phrases resolving home. */
T.leaderboards={bpm:144,bpb:4,lead:"brass",accomp:"piano",pad:null,perc:"sleigh",bed:null,wet:0.3,decay:2.4,duck:0.9,
 chords:[[50, [62, 66, 69]], [43, [55, 59, 62]], [47, [59, 62, 66]], [45, [57, 61, 64]], [50, [62, 66, 69]], [43, [55, 59, 62]], [45, [57, 61, 64]], [50, [62, 66, 69]]],
 mel:[[[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 86, 1.5]], [[0, 83, 1], [1, 79, 1], [2, 74, 2]], [[0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 1], [2, 78, 2]], [[0, 81, 1], [1, 76, 1], [2, 73, 2]], [[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 86, 1], [3, 88, 1]], [[0, 86, 1.5], [1.5, 83, 0.5], [2, 79, 2]], [[0, 81, 1], [1, 85, 1], [2, 81, 2]], [[0, 86, 3]]]};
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
/* Thumb Runner — TRON, DARKER (James, 26 Dec 19:05: v377/379
   music "still too whimsical, not Tron enough"). Tron Legacy-
   inspired ORIGINAL: Andalusian minor i-i-VI-V / i-iv-VI-V
   (harmonic-minor dominant tension, no major III lift), driving
   16th pulsing synth-bass ostinato at every tier, analog saw
   arpeggios, cinematic strings-like synth pads, heroic lead
   SPARINGLY (silent first two bars, low motif only), four-on-
   floor electronic drums building tiers -> bosses. No bouncy
   pentatonic, no pitch-sweep laser, no copyrighted melody.
   Node budget held: 3-note pads + sparse lead pay for 16th bass. */
T.fingering1={bpm:112,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.30,decay:3.0,duck:0.24,tron:1,
chords:[[38,[50,53,57]],[38,[53,57,62]],[46,[58,62,65]],[45,[57,61,64]],[38,[50,53,57]],[43,[55,58,62]],[46,[58,62,65]],[45,[57,61,64]]],
mel:[[],[],[[0,69,2],[2,65,1.5]],[[0,73,3]],[[0,69,1.5],[1.5,65,0.5],[2,62,2]],[[0,67,2],[2,65,2]],[[0,69,2],[2,72,2]],[[0,73,3.5]]]};
T.fingering2={bpm:116,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.30,decay:3.0,duck:0.24,tron:1,
chords:[[39,[51,54,58]],[39,[54,58,63]],[47,[59,63,66]],[46,[58,62,65]],[39,[51,54,58]],[44,[56,59,63]],[47,[59,63,66]],[46,[58,62,65]]],
mel:[[],[],[[0,70,2],[2,66,1.5]],[[0,74,3]],[[0,70,1.5],[1.5,66,0.5],[2,63,2]],[[0,68,2],[2,66,2]],[[0,70,2],[2,73,2]],[[0,74,3.5]]]};
T.fingering3={bpm:108,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:"cave",wet:0.44,decay:4,duck:0.24,tron:1,
chords:[[36,[48,51,55]],[36,[51,55,60]],[44,[56,60,63]],[43,[55,59,62]],[36,[48,51,55]],[41,[53,56,60]],[44,[56,60,63]],[43,[55,59,62]]],
mel:[[],[],[[0,67,2],[2,63,1.5]],[[0,71,3]],[[0,67,1.5],[1.5,63,0.5],[2,60,2]],[[0,65,2],[2,63,2]],[[0,67,2],[2,70,2]],[[0,71,3.5]]]};
T.fingering4={bpm:120,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.34,decay:3.2,duck:0.24,tron:2,
chords:[[40,[52,55,59]],[40,[55,59,64]],[48,[60,64,67]],[47,[59,63,66]],[40,[52,55,59]],[45,[57,60,64]],[48,[60,64,67]],[47,[59,63,66]]],
mel:[[],[],[[0,71,2],[2,67,1.5]],[[0,75,3]],[[0,71,1.5],[1.5,67,0.5],[2,64,2]],[[0,69,2],[2,67,2]],[[0,71,2],[2,74,2]],[[0,75,3.5]]]};
T.fingering5={bpm:124,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.32,decay:3,duck:0.24,tron:2,
chords:[[42,[54,57,61]],[42,[57,61,66]],[50,[62,66,69]],[49,[61,65,68]],[42,[54,57,61]],[47,[59,62,66]],[50,[62,66,69]],[49,[61,65,68]]],
mel:[[],[],[[0,73,2],[2,69,1.5]],[[0,77,3]],[[0,73,1.5],[1.5,69,0.5],[2,66,2]],[[0,71,2],[2,69,2]],[[0,73,2],[2,76,2]],[[0,77,3.5]]]};
T.fingering6={bpm:128,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.3,decay:2.8,duck:0.22,tron:2,
chords:[[38,[50,53,57]],[38,[53,57,62]],[46,[58,62,65]],[45,[57,61,64]],[38,[50,53,57]],[43,[55,58,62]],[46,[58,62,65]],[45,[57,61,64]]],
mel:[[],[],[[0,69,2],[2,65,1.5]],[[0,73,3]],[[0,69,1.5],[1.5,65,0.5],[2,62,2]],[[0,67,2],[2,65,2]],[[0,69,2],[2,72,2]],[[0,73,3.5]]]};
T.fingeringboss1={bpm:132,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.3,decay:2.8,duck:0.2,tron:3,
chords:[[38,[50,53,57]],[38,[53,57,62]],[46,[58,62,65]],[45,[57,61,64]],[38,[50,53,57]],[43,[55,58,62]],[46,[58,62,65]],[45,[57,61,64]]],
mel:[[[0,74,1],[1,81,2]],[[0,77,2],[2,74,2]],[[0,81,2],[2,77,1.5]],[[0,85,3]],[[0,81,1.5],[1.5,77,0.5],[2,74,2]],[[0,79,2],[2,77,2]],[[0,81,2],[2,84,2]],[[0,85,3.5]]]};
T.fingeringboss2={bpm:138,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.28,decay:2.6,duck:0.2,tron:3,
chords:[[40,[52,55,59]],[40,[55,59,64]],[48,[60,64,67]],[47,[59,63,66]],[40,[52,55,59]],[45,[57,60,64]],[48,[60,64,67]],[47,[59,63,66]]],
mel:[[[0,76,1],[1,83,2]],[[0,79,2],[2,76,2]],[[0,83,2],[2,79,1.5]],[[0,87,3]],[[0,83,1.5],[1.5,79,0.5],[2,76,2]],[[0,81,2],[2,79,2]],[[0,83,2],[2,86,2]],[[0,87,3.5]]]};
T.fingeringboss3={bpm:144,bpb:4,lead:"tronlead",accomp:"tronarp",pad:"tronpad",perc:null,bed:null,wet:0.26,decay:2.4,duck:0.2,tron:3,
chords:[[36,[48,51,55]],[36,[51,55,60]],[44,[56,60,63]],[43,[55,59,62]],[36,[48,51,55]],[41,[53,56,60]],[44,[56,60,63]],[43,[55,59,62]]],
mel:[[[0,72,1],[1,79,2]],[[0,75,2],[2,72,2]],[[0,79,2],[2,75,1.5]],[[0,83,3]],[[0,79,1.5],[1.5,75,0.5],[2,72,2]],[[0,77,2],[2,75,2]],[[0,79,2],[2,82,2]],[[0,83,3.5]]]};
/* In Your Face — a DIFFERENT genre per level (James, 25 Dec):
   1 Orchard folk flute, 2 Donut Disco organ funk, 3 Pizza
   tarantella 3/4 reed, 4 Candy Carnival waltz bells,
   5 Spooky sparse music-box. Ducks under chomp SFX. */
T.face1={bpm:124,bpb:4,lead:"marimba",accomp:"pluck",pad:null,perc:"shaker",bed:"wind",wet:0.22,decay:1.6,duck:0.3,swing:.1,kick:true,
 chords:[[48, [60, 64, 67]], [45, [57, 60, 64]], [50, [57, 62, 65]], [43, [55, 59, 62]], [48, [60, 64, 67]], [45, [57, 60, 64]], [41, [53, 57, 60]], [43, [55, 59, 62]]],
 mel:[[[0, 72, 0.5], [0.5, 72, 0.5], [1.5, 76, 0.5], [2, 79, 1], [3.5, 76, 0.5]], [[0, 81, 0.5], [1, 79, 0.5], [1.5, 76, 0.5], [2.5, 72, 0.5], [3, 69, 1]], [[0, 74, 0.5], [0.5, 77, 0.5], [1.5, 81, 0.5], [2, 77, 2]], [[0, 79, 1], [1, 74, 1], [2, 71, 2]], [[0, 72, 0.5], [0.5, 76, 0.5], [1.5, 84, 0.5], [2, 79, 1], [3, 76, 1]], [[0, 81, 1], [1, 79, 0.5], [1.5, 76, 0.5], [2, 72, 2]], [[0, 77, 0.5], [0.5, 74, 0.5], [1, 72, 1], [2, 74, 2]], [[0, 76, 3]]]};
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

/* In Your Face THEMES — one genre per chomper (James, 26 Dec):
   Monkey jungle marimba, Vacuum household clatter + hum,
   Whale underwater flute/sonar, Flytrap sneaky minor reed,
   Black Hole deep synth drift, Astronaut bell/harp space.
   Same scheduler/chain/duck as every theme; trims measured
   offline like the rest (menu RMS -26dB target). */
T.facemonkey={bpm:132,bpb:4,lead:"marimba",accomp:"pluck",pad:null,perc:"wood",bed:"wind",wet:.24,decay:1.8,duck:.3,swing:.08,
 chords:[[43,[55,59,62]],[52,[59,64,67]],[48,[60,64,67]],[50,[57,62,66]],[43,[55,59,62]],[52,[59,64,67]],[45,[57,60,64]],[50,[57,62,66]]],
 mel:[[[0,74,.5],[.5,74,.5],[1,79,.5],[1.5,83,.5],[2,79,1],[3,74,1]],[[0,76,.5],[.5,79,.5],[1,76,1],[2,71,1],[3,67,1]],[[0,72,.5],[.5,76,.5],[1,79,1],[2,84,1],[3,79,1]],[[0,81,1],[1,78,1],[2,74,2]],[[0,74,.5],[.5,79,.5],[1,83,.5],[1.5,86,.5],[2,83,1],[3,79,1]],[[0,76,1],[1,72,1],[2,69,2]],[[0,71,.5],[.5,74,.5],[1,78,1],[2,74,1],[3,71,1]],[[0,67,3]]]};
T.facevacuum={bpm:116,bpb:4,lead:"reed",accomp:"piano",pad:null,perc:"wood",bed:null,wet:.16,decay:1.1,duck:.3,swing:.06,
 chords:[[48,[60,64,67]],[53,[57,60,65]],[48,[60,64,67]],[43,[55,59,62]],[45,[57,60,64]],[50,[57,62,65]],[48,[60,64,67]],[43,[55,59,62]]],
 mel:[[[0,72,.5],[.5,72,.5],[1,76,.5],[1.5,72,.5],[2,79,1],[3,76,1]],[[0,77,.5],[.5,76,.5],[1,74,1],[2,72,1],[3,69,1]],[[0,72,.5],[.5,76,.5],[1,79,.5],[1.5,84,.5],[2,79,1],[3,76,1]],[[0,74,1],[1,71,1],[2,67,2]],[[0,69,.5],[.5,72,.5],[1,76,1],[2,81,1],[3,76,1]],[[0,74,.5],[.5,77,.5],[1,74,1],[2,72,2]],[[0,76,.5],[.5,74,.5],[1,72,1],[2,71,1],[3,67,1]],[[0,72,3]]]};
T.facewhale={bpm:72,bpb:4,lead:"flute",accomp:"harp",pad:"strings",perc:null,bed:"sea",wet:.42,decay:3.4,duck:.3,sparse:true,
 chords:[[39,[51,55,58]],[44,[56,60,63]],[41,[53,57,60]],[46,[58,62,65]],[39,[51,55,58]],[44,[56,60,63]],[36,[48,51,55]],[46,[58,62,65]]],
 mel:[[[0,75,2],[2,70,2]],[[0,72,3]],[[0,77,2],[2,75,2]],[[0,74,2],[2,70,2]],[[0,75,2],[2,82,2]],[[0,79,2],[2,75,2]],[[0,72,2],[2,70,2]],[[0,67,4]]]};
T.faceflytrap={bpm:104,bpb:4,lead:"reed",accomp:"marimba",pad:null,perc:"wood",bed:"wind",wet:.28,decay:2,duck:.3,swing:.05,
 chords:[[45,[57,60,64]],[45,[57,60,64]],[41,[53,57,60]],[40,[52,56,59]],[45,[57,60,64]],[50,[57,62,65]],[40,[52,56,59]],[45,[57,60,64]]],
 mel:[[[0,69,.5],[.5,69,.5],[1,72,1],[2,68,1],[3,69,1]],[[0,76,1],[1,72,1],[2,69,2]],[[0,77,.5],[.5,76,.5],[1,72,1],[2,69,1],[3,65,1]],[[0,68,2],[2,64,2]],[[0,69,.5],[.5,72,.5],[1,76,.5],[1.5,81,.5],[2,76,1],[3,72,1]],[[0,74,1],[1,71,1],[2,68,2]],[[0,72,.5],[.5,71,.5],[1,68,1],[2,64,1],[3,68,1]],[[0,69,3]]]};
T.faceblackhole={bpm:80,bpb:4,lead:"warmsynth",accomp:"box",pad:"warmpad",perc:null,bed:"cave",wet:.46,decay:3.8,duck:.3,sparse:true,
 chords:[[38,[50,53,57]],[46,[58,62,65]],[41,[53,57,60]],[36,[48,51,55]],[38,[50,53,57]],[43,[55,58,62]],[45,[57,61,64]],[38,[50,53,57]]],
 mel:[[[0,74,3]],[[0,70,2],[2,65,2]],[[0,72,3]],[[0,67,2],[2,63,2]],[[0,74,2],[2,81,2]],[[0,77,3]],[[0,73,2],[2,69,2]],[[0,62,4]]]};
T.faceastronaut={bpm:96,bpb:4,lead:"bell",accomp:"harp",pad:"strings",perc:"sleigh",bed:null,wet:.38,decay:3,duck:.3,
 chords:[[41,[53,57,60]],[48,[55,60,64]],[50,[57,62,65]],[46,[58,62,65]],[41,[53,57,60]],[45,[57,60,64]],[43,[55,59,62]],[48,[55,60,64]]],
 mel:[[[0,77,1],[1,81,1],[2,84,2]],[[0,79,1],[1,76,1],[2,72,2]],[[0,74,1],[1,77,1],[2,81,2]],[[0,82,2],[2,77,2]],[[0,77,1],[1,81,1],[2,89,2]],[[0,84,1],[1,81,1],[2,77,2]],[[0,79,1],[1,74,1],[2,71,1],[3,74,1]],[[0,72,3]]]};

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
 fingering1:"#hud:not([hidden])",fingering2:"#hud:not([hidden])",fingering3:"#hud:not([hidden])",fingering4:"#hud:not([hidden])",fingering5:"#hud:not([hidden])",fingering6:"#hud:not([hidden])",fingeringboss1:"#hud:not([hidden])",fingeringboss2:"#hud:not([hidden])",fingeringboss3:"#hud:not([hidden])",face1:"#hud:not([hidden])",face2:"#hud:not([hidden])",face3:"#hud:not([hidden])",face4:"#hud:not([hidden])",face5:"#hud:not([hidden])",facemonkey:"#hud:not([hidden])",facevacuum:"#hud:not([hidden])",facewhale:"#hud:not([hidden])",faceflytrap:"#hud:not([hidden])",faceblackhole:"#hud:not([hidden])",faceastronaut:"#hud:not([hidden])",face:"#hud:not([hidden])",talkdraw:"#dock",adventure:"#backBtn:not([hidden])",pocketpal:"#device",rps:"#arena",drive:"#screen-game.on",duck:"#screen-game.on,#screen-game.active"};
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function baseName(name){return /^humbird[1-5]$/.test(name)?"humbird":(/^fingering([1-6]|boss[1-3])$/.test(name)?"fingering":(/^face([1-5]|monkey|vacuum|whale|flytrap|blackhole|astronaut)$/.test(name)?"face":name))}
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
 else if(kind==="piano"){/* Rich piano (James, 26 Dec: "no piano
    at all" — was thin triangle+sines buried under marimba/box):
    hammer thump + inharmonic string harmonics through a velocity
    lowpass, two-stage decay (bright attack, long singing tail),
    detuned unison on the fundamental. Unmistakably a piano. */
  var plp=ac.createBiquadFilter();plp.type="lowpass";plp.Q.value=.4;
  plp.frequency.setValueAtTime(Math.min(6500,1400+f*3.2)*(.7+.45*v),t);
  plp.frequency.exponentialRampToValueAtTime(Math.max(700,600+f*1.1),t+.55);
  plp.connect(dest);
  var tail=Math.max(1.1,Math.min(3.2,900/Math.max(f,80)));
  (v<.5?[[1,.078,1],[2,.042,.72],[3.01,.023,.5],[4.02,.013,.36]]:[[1,.078,1],[2,.042,.72],[3.01,.023,.5],[4.02,.013,.36],[5.04,.0075,.26],[6.27,.004,.18]]).forEach(function(p){
   var o=osc(ac,"triangle",f*p[0],t,tail);
   var g=ac.createGain();
   g.gain.setValueAtTime(p[1]*v,t);
   g.gain.exponentialRampToValueAtTime(p[1]*v*.38,t+.16);
   g.gain.exponentialRampToValueAtTime(.0001,t+tail*p[2]);
   o.connect(g);g.connect(plp)});
  var uni=osc(ac,"sine",f,t,tail);uni.detune.value=3;
  var ug=ac.createGain();ug.gain.setValueAtTime(.028*v,t);
  ug.gain.exponentialRampToValueAtTime(.0001,t+tail*.9);
  uni.connect(ug);ug.connect(plp);
  var ham=ac.createBufferSource();ham.buffer=noiseBuf(ac);ham.loop=true;
  var hbp=ac.createBiquadFilter();hbp.type="bandpass";hbp.frequency.value=Math.min(4200,900+f*2);hbp.Q.value=1.1;
  var hg=ac.createGain();hg.gain.setValueAtTime(.026*v,t);
  hg.gain.exponentialRampToValueAtTime(.0001,t+.045);
  ham.connect(hbp);hbp.connect(hg);hg.connect(dest);
  ham.start(t);ham.stop(t+.07)}
 else if(kind==="guitar"){/* surf twang: bright saw+square through
    a snapping lowpass, short springy decay */
  var glp=ac.createBiquadFilter();glp.type="lowpass";glp.Q.value=2.2;
  glp.frequency.setValueAtTime(Math.min(5200,1600+f*4),t);
  glp.frequency.exponentialRampToValueAtTime(Math.max(800,700+f),t+.28);
  glp.connect(dest);
  ["sawtooth","square"].forEach(function(w,i){var go=osc(ac,w,f,t,dur);
   go.connect(env(ac,glp,t,.004,(i?.008:.020)*v,Math.min(dur,.8),.18))});
  var gp=ac.createBufferSource();gp.buffer=noiseBuf(ac);gp.loop=true;
  var gbp=ac.createBiquadFilter();gbp.type="bandpass";gbp.frequency.value=2600;gbp.Q.value=1;
  gp.connect(gbp);gbp.connect(env(ac,dest,t,.002,.010*v,.05,.04));
  gp.start(t);gp.stop(t+.08)}
 else if(kind==="harp"){[[1,.045],[2,.016],[3,.006]].forEach(function(pp){
   var ho=osc(ac,"triangle",f*pp[0],t,1.6);var hg2=ac.createGain();
   hg2.gain.setValueAtTime(pp[1]*v,t);
   hg2.gain.exponentialRampToValueAtTime(.0001,t+1.5/(1+pp[0]*.4));
   ho.connect(hg2);hg2.connect(dest)})}
 else if(kind==="choir"){var clp=ac.createBiquadFilter();clp.type="bandpass";
  clp.frequency.value=Math.min(1100,420+f*.8);clp.Q.value=.8;clp.connect(dest);
  [-4,0,4].forEach(function(det){var co=osc(ac,"sawtooth",f,t,dur);co.detune.value=det;
   vibrato(ac,co,t,5,4.6);co.connect(env(ac,clp,t,.28,.016*v,dur,.3))});
  var csub=osc(ac,"sine",f,t,dur);csub.connect(env(ac,dest,t,.25,.010*v,dur,.3))}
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
  var tlp=ac.createBiquadFilter();tlp.type="lowpass";tlp.Q.value=1.6;
  tlp.frequency.setValueAtTime(Math.min(2400,800+f*1.5),t);
  tlp.frequency.exponentialRampToValueAtTime(Math.max(650,550+f*.9),t+Math.min(dur,.9));
  tlp.connect(dest);
  [-5,5].forEach(function(det){
   var to=osc(ac,"sawtooth",f,t,dur);to.detune.value=det;
   to.connect(env(ac,tlp,t,.05,.019*v,dur,.16))});
  var tsub=osc(ac,"triangle",f/2,t,dur);
  tsub.connect(env(ac,dest,t,.04,.010*v,dur,.14));
  var tsh=osc(ac,"sine",f*2,t,dur);
  tsh.connect(env(ac,tlp,t,.06,.004*v,dur,.16))}
 else if(kind==="tronarp"){/* gentle synth arpeggio pluck:
    square+triangle, short lowpass envelope, soft attack */
  var alp=ac.createBiquadFilter();alp.type="lowpass";alp.Q.value=2.6;
  alp.frequency.setValueAtTime(Math.min(3000,700+f*2.4),t);
  alp.frequency.exponentialRampToValueAtTime(Math.max(420,f*.7),t+.16);
  alp.connect(dest);
  var ao=osc(ac,"sawtooth",f,t,dur);
  ao.connect(env(ac,alp,t,.006,.011*v,Math.min(dur,.42),.18));
  }
 else if(kind==="tronpad"){/* deep warm analog pad: detuned
    saws through a slow-opening lowpass + sine root warmth */
  var dlp=ac.createBiquadFilter();dlp.type="lowpass";dlp.Q.value=.5;
  dlp.frequency.setValueAtTime(480,t);
  dlp.frequency.linearRampToValueAtTime(980,t+dur*.55);
  dlp.frequency.linearRampToValueAtTime(560,t+dur);
  dlp.connect(dest);
  [-6,6].forEach(function(det){
   var po2=osc(ac,"sawtooth",f,t,dur);po2.detune.value=det;
   po2.connect(env(ac,dlp,t,Math.min(1.2,dur*.4),.0095*v,dur,Math.min(1.1,dur*.4)))});
  }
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
 else if(kind==="brass"){/* cheeky/big-band brass: detuned saws,
    lowpass swell, no vibrato */
  var blp=ac.createBiquadFilter();blp.type="lowpass";blp.Q.value=1.1;
  blp.frequency.setValueAtTime(Math.min(2200,600+f*1.8),t);
  blp.frequency.exponentialRampToValueAtTime(Math.max(700,500+f*1.1),t+Math.min(dur,.5));
  blp.connect(dest);
  [-4,4].forEach(function(det){var bo=osc(ac,"sawtooth",f,t,dur);bo.detune.value=det;
   bo.connect(env(ac,blp,t,.055,.021*v,dur,.1))});
  var bsub=osc(ac,"triangle",f/2,t,dur);
  bsub.connect(env(ac,dest,t,.05,.008*v,dur,.1))}
 else if(kind==="chip"){/* blocky chiptune square, short + octave */
  var co=osc(ac,"square",f,t,dur);
  co.connect(env(ac,dest,t,.004,.016*v,Math.min(dur,.5),.3));
  var co2=osc(ac,"sine",f*2,t,dur);
  co2.connect(env(ac,dest,t,.004,.005*v,Math.min(dur,.35),.25))}
 else if(kind==="sonar"){/* naval sonar ping: pure sine, long ring */
  var so2=osc(ac,"sine",f,t,2.4);
  var sg2=ac.createGain();sg2.gain.setValueAtTime(.032*v,t);
  sg2.gain.exponentialRampToValueAtTime(.0001,t+2.2);
  so2.connect(sg2);sg2.connect(dest);
  var so3=osc(ac,"sine",f*3,t,.8);
  so3.connect(env(ac,dest,t,.004,.004*v,.8,.6))}
 else{var o5=osc(ac,"triangle",f,t,dur);o5.connect(env(ac,dest,t,.04,.035*v,dur,.12))}}
function bass(ac,dest,midi,t,dur,vel){
 var f=M(midi);
 var o=osc(ac,"sine",f,t,dur);o.connect(env(ac,dest,t,.02,.052*(vel||1),dur,.1));
 var o2=osc(ac,"triangle",f*2,t,dur);o2.connect(env(ac,dest,t,.02,.012*(vel||1),dur,.1))}
function tronBass(ac,dest,midi,t,dur,vel){
 var f=M(midi),v=vel||1;
 var lp=ac.createBiquadFilter();lp.type="lowpass";lp.Q.value=4.5;
 lp.frequency.setValueAtTime(1500,t);
 lp.frequency.exponentialRampToValueAtTime(260,t+Math.min(dur,.2));
 lp.connect(dest);
 var o=osc(ac,"sawtooth",f,t,dur);
 o.connect(env(ac,lp,t,.006,.036*v,dur,.04));
 var s=osc(ac,"sine",f,t,dur);
 s.connect(env(ac,dest,t,.006,.038*v,dur,.04))}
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
 if(kind==="drum"){var do2=osc(ac,"sine",118,t,.5);do2.frequency.exponentialRampToValueAtTime(52,t+.42);
  do2.connect(env(ac,dest,t,.004,.075*v,.5,.4));
  var ds=ac.createBufferSource();ds.buffer=noiseBuf(ac);ds.loop=true;
  var df=ac.createBiquadFilter();df.type="lowpass";df.frequency.value=900;
  var dg=ac.createGain();dg.gain.setValueAtTime(.012*v,t);
  dg.gain.exponentialRampToValueAtTime(.0001,t+.18);
  ds.connect(df);df.connect(dg);dg.connect(dest);ds.start(t);ds.stop(t+.25);return}
 if(kind==="kick"){var ko=osc(ac,"sine",150,t,.16);ko.frequency.exponentialRampToValueAtTime(48,t+.14);
  ko.connect(env(ac,dest,t,.003,.09*v,.16,.1));return}
 if(kind==="cowbell"){note(ac,dest,"bell",88,t,.3,.5*v);note(ac,dest,"bell",93,t,.3,.3*v);return}
 if(kind==="ride"){var rs=ac.createBufferSource();rs.buffer=noiseBuf(ac);rs.loop=true;
  var rf=ac.createBiquadFilter();rf.type="highpass";rf.frequency.value=8200;
  var rg=ac.createGain();rg.gain.setValueAtTime(.009*v,t);
  rg.gain.exponentialRampToValueAtTime(.0001,t+.32);
  rs.connect(rf);rf.connect(rg);rg.connect(dest);rs.start(t);rs.stop(t+.4);return}
 if(kind==="snare"){perc(ac,dest,"tronsnare",t,.8*v);return}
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
/* Arrangement craft per game (James, 26 Dec: Thumb/Battleships
   differentiation level for EVERY game). Each style is its own
   rhythm section + counter-line, not a recoloured chord loop. */
var ARR={battleships:"naval",brighton:"surf",critter:"woodland",elf:"bigband",
 minecraft:"cavechip",christmas:"carol",rawr:"hymn",connectfour:"sleighjazz",
 home:"ukulele",leaderboards:"fanfare",face1:"folk",face2:"funk",face3:"tarantella",
 face4:"carnival",face5:"spooky",facemonkey:"jungle",facevacuum:"household",facewhale:"underwater",faceflytrap:"sneakyjungle",faceblackhole:"eventhorizon",faceastronaut:"orbit",nerf:"range",redlight:"tiptoe",carcollector:"roadtrip",
 talkdraw:"doodle",adventure:"lullaby",pocketpal:"chipbounce",rps:"duel",drive:"synthwave",duck:"duckling"};
Object.keys(ARR).forEach(function(k){if(T[k])T[k].arr=ARR[k]});
function scheduleBar(ac,dest,th,bar,t){
 var beat=60/th.bpm,barDur=beat*th.bpb,ch=th.chords[bar%th.chords.length];
 var sw=function(bt){return t+bt*beat+((bt%1===.5&&th.swing)?th.swing*beat:0)};
 if(th.tron){/* Tron engine (dark): 16th pulsing bass ostinato
    + analog arp + strings-like pad + sparse heroic lead +
    four-on-floor electronic drums. tron:1 driving, 2 harder,
    3 boss epic. Scheduler fix v379 untouched. */
  var inten=th.tron;
  if(th.pad)ch[1].forEach(function(mm){note(ac,dest,th.pad,mm,t,barDur,.8)});
  for(var si=0;si<16;si++){
   var iv=(si===14)?10:((si%4===2)?12:((si%8===6)?7:0));
   if(bar%4===3&&si===11)iv=3; /* minor-third turn into the dominant */
   var acc=(si%4===0)?1:((si%2===0)?.72:.5);
   tronBass(ac,dest,ch[0]+iv,sw(si*.25),beat*.23,acc*(inten>=3?1:.92))}
  if(inten>=2)tronBass(ac,dest,ch[0],sw(3.75),beat*.2,.42); /* ghost pickup */
  var pat=[0,1,2,1,0,1,2,1];
  for(var ai2=0;ai2<8;ai2++){
   var am=ch[1][pat[ai2]%ch[1].length]+12;
   note(ac,dest,"tronarp",am,sw(ai2*.5),beat*.46,(inten>=3?.95:.85)*(ai2%2?.8:1))}
  if(inten>=2)for(var ai3=0;ai3<8;ai3+=2)
   note(ac,dest,"tronarp",ch[1][(pat[ai3]+1)%ch[1].length]+24,sw(ai3*.5+.25),beat*.28,.3);
  for(var ki2=0;ki2<4;ki2++)perc(ac,dest,"kick",sw(ki2),inten===1?.6:(inten>=3?.9:.72));
  perc(ac,dest,"tronsnare",sw(1),inten===1?.45:(inten>=3?1:.72));
  perc(ac,dest,"tronsnare",sw(3),inten===1?.45:(inten>=3?1:.72));
  for(var hi=0;hi<8;hi++){if(inten===1&&hi%2===0)continue;
   perc(ac,dest,"tronhat",sw(hi*.5),(hi%2?.85:.45)*(inten===1?.7:1))}
  if(inten>=3&&bar%4===3){/* cinematic stab into next cycle, 2 notes */
   note(ac,dest,"tronarp",ch[1][0]+12,sw(3.5),beat*.4,.8);
   note(ac,dest,"tronarp",ch[1][2]+12,sw(3.5),beat*.4,.7)}
  th.mel[bar%th.mel.length].forEach(function(n){
   note(ac,dest,th.lead,n[1],sw(n[0]),n[2]*beat*.96,1)});
  if(bar%2===0)bed(ac,dest,th.bed,t,barDur*2);
  return barDur}
 if(th.piano){/* Joyful piano arrangement (Thumb-level craft):
    left-hand root/fifth/octave bounce, syncopated chord comping
    (add9 voicings), melody on top with occasional octave sparkle,
    light brush/shaker only. Node budget ~55/bar. */
  var root=ch[0],voicing=ch[1];
  note(ac,dest,"piano",root,t,beat*1.6,.95);
  note(ac,dest,"piano",root+7,sw(1),beat*.9,.55);
  note(ac,dest,"piano",root+12,sw(2),beat*.9,.6);
  note(ac,dest,"piano",root+7,sw(3),beat*.9,.5);
  if(th.bpb===3){note(ac,dest,"piano",root+7,sw(1),beat,.5);
   note(ac,dest,"piano",root+12,sw(2),beat,.45)}
  var comp=th.bpb===3?[0,1.5,2.5]:[0,1.5,2,3.5];
  comp.forEach(function(bt,ci){
   voicing.forEach(function(m,mi){
    note(ac,dest,"piano",m+(ci%2?12:0),sw(bt),beat*1.1,(ci===0?.42:.34)*(mi===0?1:.82))});
   note(ac,dest,"piano",voicing[1]+14,sw(bt),beat,.16)}); /* add9 colour */
  th.mel[bar%th.mel.length].forEach(function(n){
   note(ac,dest,"piano",n[1],sw(n[0]),n[2]*beat*1.15,1);
   if(n[0]===0&&bar%2===0)note(ac,dest,"piano",n[1]-12,sw(n[0]),n[2]*beat,.28)});
  if(th.perc){var pb=th.bpb===3?[.5,1.5,2.5]:[.5,1.5,2.5,3.5];
   pb.forEach(function(bt,i){perc(ac,dest,th.perc,sw(bt),i%2?.45:.65)})}
  return barDur}
 if(th.arr){var A=th.arr,root=ch[0],voi=ch[1];
  var mel=function(inst,vel,oct){th.mel[bar%th.mel.length].forEach(function(n){
   note(ac,dest,inst,n[1]+(oct||0),sw(n[0]),n[2]*beat*.96,vel||1)})};
  var stab=function(inst,beats,vel,oct){beats.forEach(function(bt){
   voi.forEach(function(m){note(ac,dest,inst,m+(oct||0),sw(bt),beat*.7,vel)})})};
  var arp=function(inst,steps,vel,oct){steps.forEach(function(bt,i){
   note(ac,dest,inst,voi[i%voi.length]+12+(oct||0),sw(bt),beat*.5,vel)})};
  var walk=function(vel){[0,4,7,11].forEach(function(iv,i){
   if(i<th.bpb)bass(ac,dest,root+iv,sw(i),beat*.95,vel||.75)})};
  var hats=function(kind,vel){for(var i=0;i<th.bpb*2;i++)
   perc(ac,dest,kind,sw(i*.5),(i%2?1:.55)*(vel||1))};
  if(A==="naval"){ /* dramatic: low strings drone, brass motif,
      sonar ping, timpani heartbeat, sea swell */
   voi.forEach(function(m){note(ac,dest,"strings",m-12,t,barDur,1.1)});
   bass(ac,dest,root,t,barDur,.9);mel("brass",1);
   if(bar%2===0)note(ac,dest,"sonar",voi[2]+24,sw(2.5),1.4,.8);
   perc(ac,dest,"drum",t,1);perc(ac,dest,"drum",sw(2.5),.55);
   if(bar%4===3)stab("brass",[3.5],.5)}
  else if(A==="surf"){ /* Brighton surf: twang lead, tremolo
      chord chops, driving bass, shaker + snare backbeat */
   mel("guitar",1.15);stab("guitar",[.5,1.5,2.5,3.5],.34);
   [0,0,7,0].forEach(function(iv,i){bass(ac,dest,root+iv,sw(i),beat*.9,.85)});
   perc(ac,dest,"snare",sw(1),.8);perc(ac,dest,"snare",sw(3),.8);hats("shaker",.8);
   if(bar%2===0)bed(ac,dest,"sea",t,barDur*2)}
  else if(A==="woodland"){ /* Critter: marimba hop, flute
      counter-line, pizzicato pluck bass, woodblock */
   mel("marimba",1.05);arp("flute",[1,2],.5,12);
   [0,7,12].forEach(function(iv,i){note(ac,dest,"pluck",root+iv,sw(i),beat,.9)});
   [.5,1.5,2.5].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.7)});
   if(bar%4===3)note(ac,dest,"flute",voi[2]+24,sw(2.5),beat,.4)}
  else if(A==="bigband"){ /* Elf: brass section stabs, walking
      bass, ride cymbal, piano comping, sleigh sparkle */
   mel("brass",1);stab("brass",[1.5,3.5],.42);walk(.8);
   stab("piano",[0,2.5],.30);hats("ride",.9);
   perc(ac,dest,"sleigh",sw(3),.6)}
  else if(A==="cavechip"){ /* Minecraft: sparse ambient piano
      in a cave, chip sparkle echoes, deep root, cave bed */
   mel("piano",.9);note(ac,dest,"piano",root,t,barDur,.8);
   if(bar%2===1)arp("chip",[2.5,3.5],.35,12);
   if(bar%4===2)note(ac,dest,"box",voi[1]+24,sw(1.5),2,.5);
   if(bar%2===0)bed(ac,dest,"cave",t,barDur*2)}
  else if(A==="carol"){ /* Christmas waltz: bells, choir pad,
      harp arpeggio, sleigh bells on every beat */
   mel("bell",1);voi.forEach(function(m){note(ac,dest,"choir",m,t,barDur,.8)});
   arp("harp",[0,1,2],.7);bass(ac,dest,root,t,beat*1.6,.8);
   [0,1,2].forEach(function(bt){perc(ac,dest,"sleigh",sw(bt),bt?.5:.9)})}
  else if(A==="hymn"){ /* RAWR Welsh hymn: brass + choir in
      harmony, harp runs, marching woodblock */
   mel("brass",1);mel("choir",.7,-12);arp("harp",[0,.5,1,1.5,2,2.5],.5);
   bass(ac,dest,root,t,beat*1.4,.9);bass(ac,dest,root+7,sw(2),beat,.7);
   [0,1,2].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.55)})}
  else if(A==="sleighjazz"){ /* Connect Four: swung piano trio,
      walking bass, brush + sleigh bells, organ pads */
   mel("piano",1);stab("piano",[1.5,3.5],.32);walk(.8);
   voi.forEach(function(m){note(ac,dest,"organ",m,t,barDur,.55)});
   hats("brush",.8);perc(ac,dest,"sleigh",sw(2),.7)}
  else if(A==="ukulele"){ /* Home: sunny uke strums, marimba
      melody, root/fifth bass, shaker */
   mel("marimba",1);for(var ui=0;ui<8;ui++)
    voi.forEach(function(m){note(ac,dest,"pluck",m+12,sw(ui*.5),beat*.4,ui%2?.20:.30)});
   bass(ac,dest,root,t,beat*1.4,.8);bass(ac,dest,root+7,sw(2),beat*1.4,.7);
   hats("shaker",.7)}
  else if(A==="fanfare"){ /* Leaderboards: brass fanfare chords,
      timpani, snare rolls, bell sparkle */
   mel("brass",1.1);stab("brass",[0,2],.5);bass(ac,dest,root,t,beat*1.6,.9);
   perc(ac,dest,"drum",t,1);perc(ac,dest,"drum",sw(2),.8);
   [3,3.25,3.5,3.75].forEach(function(bt){perc(ac,dest,"snare",sw(bt),.5)});
   perc(ac,dest,"sleigh",sw(1),.6)}
  else if(A==="folk"){mel("flute",1);arp("pluck",[0,.5,1,1.5,2,2.5,3,3.5],.5);
   bass(ac,dest,root,t,beat*1.4,.8);bass(ac,dest,root+7,sw(2),beat*1.4,.7);
   hats("shaker",.7);if(bar%2===0)bed(ac,dest,"wind",t,barDur*2)}
  else if(A==="funk"){ /* Face disco funk: syncopated bass,
      wah-style guitar chops, organ stabs, cowbell */
   mel("organ",1);[0,.75,1.5,2.25,3,3.5].forEach(function(bt,i){
    bass(ac,dest,root+[0,12,7,10,12,7][i],sw(bt),beat*.5,.95)});
   stab("guitar",[.5,2.5],.36);stab("organ",[1.5,3.5],.4);
   perc(ac,dest,"cowbell",sw(0),.7);perc(ac,dest,"cowbell",sw(2),.7);
   perc(ac,dest,"kick",sw(0),.9);perc(ac,dest,"kick",sw(2),.9);
   perc(ac,dest,"snare",sw(1),.8);perc(ac,dest,"snare",sw(3),.8)}
  else if(A==="tarantella"){mel("reed",1.05);
   arp("marimba",[0,.5,1,1.5,2,2.5],.55);
   bass(ac,dest,root,t,beat,.9);bass(ac,dest,root+7,sw(1),beat,.7);
   bass(ac,dest,root+12,sw(2),beat,.7);
   [.5,1.5,2.5].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.8)})}
  else if(A==="carnival"){mel("bell",1);arp("box",[0,1,2],.6,12);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.7)});
   bass(ac,dest,root,t,beat*1.2,.85);
   [0,1,2].forEach(function(bt){perc(ac,dest,"sleigh",sw(bt),.6)})}
  else if(A==="spooky"){mel("box",1);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.85)});
   if(bar%2===0)note(ac,dest,"sonar",voi[0]+24,sw(3),1.6,.5);
   bass(ac,dest,root,t,barDur,.7);
   if(bar%2===0)bed(ac,dest,"cave",t,barDur*2)}
  else if(A==="range"){mel("marimba",1);walk(.75);
   stab("pluck",[.5,2.5],.5);hats("wood",.6)}
  else if(A==="tiptoe"){mel("box",1);
   [0,2].forEach(function(bt){note(ac,dest,"pluck",root+12,sw(bt),beat,.7)});
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.6)});
   [1,3].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.5)});
   if(bar%2===0)bed(ac,dest,"cave",t,barDur*2)}
  else if(A==="roadtrip"){mel("pluck",1.05);arp("marimba",[0,.5,1,1.5,2,2.5,3,3.5],.45);
   bass(ac,dest,root,t,beat*1.2,.85);bass(ac,dest,root+7,sw(2),beat*1.2,.75);
   hats("shaker",.75);perc(ac,dest,"kick",sw(0),.6);perc(ac,dest,"kick",sw(2),.6)}
  else if(A==="doodle"){mel("reed",1);arp("marimba",[0,1,2],.6);
   bass(ac,dest,root,t,beat,.85);bass(ac,dest,root+7,sw(2),beat,.7);
   [.5,1.5,2.5].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.65)})}
  else if(A==="lullaby"){mel("box",1);arp("harp",[0,1,2],.6);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.65)});
   bass(ac,dest,root,t,barDur,.6);
   if(bar%2===0)bed(ac,dest,"wind",t,barDur*2)}
  else if(A==="chipbounce"){mel("chip",.95);
   arp("chip",[0,.5,1,1.5,2,2.5,3,3.5],.4);
   [0,7,12,7].forEach(function(iv,i){bass(ac,dest,root+iv,sw(i),beat*.8,.8)});
   hats("wood",.5)}
  else if(A==="duel"){mel("marimba",1);
   [0,1,2,3].forEach(function(bt){perc(ac,dest,"drum",sw(bt),bt%2?.5:.95)});
   stab("pluck",[1.5,3.5],.5);walk(.7)}
  else if(A==="synthwave"){mel("guitar",.9);
   arp("tronarp",[0,.5,1,1.5,2,2.5,3,3.5],.65);
   [0,0,0,0].forEach(function(iv,i){bass(ac,dest,root,sw(i),beat*.9,.9);
    perc(ac,dest,"kick",sw(i),.85)});
   perc(ac,dest,"snare",sw(1),.7);perc(ac,dest,"snare",sw(3),.7)}
  else if(A==="duckling"){mel("flute",1);arp("harp",[0,1,2],.55);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.6)});
   bass(ac,dest,root,t,barDur,.55);
   if(bar%2===0)bed(ac,dest,"wind",t,barDur*2)}
  else if(A==="jungle"){ /* Monkey: marimba bounce, flute
      bird-calls, hand-drum + woodblock, root/fifth hop */
   mel("marimba",1.05);arp("flute",[1.5,3.5],.45,12);
   [0,7,12,7].forEach(function(iv,i){bass(ac,dest,root+iv,sw(i),beat*.85,.85)});
   perc(ac,dest,"drum",sw(0),.8);perc(ac,dest,"drum",sw(2.5),.55);
   [.5,1.5,2.5,3.5].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.55)});
   hats("shaker",.55);if(bar%2===0)bed(ac,dest,"wind",t,barDur*2)}
  else if(A==="household"){ /* Vacuum: reed tune over oompah
      piano, woodblock clatter, low hum drone = the motor */
   mel("reed",1);stab("piano",[1,3],.34);
   bass(ac,dest,root,t,beat*1.1,.9);bass(ac,dest,root+7,sw(2),beat*1.1,.8);
   note(ac,dest,"strings",root-12,t,barDur,.55);
   [.5,1.5,2.5,3.5].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.6)});
   if(bar%4===3)perc(ac,dest,"cowbell",sw(3.5),.45)}
  else if(A==="underwater"){ /* Whale: slow flute over harp
      currents, string swell, sonar call, sea bed */
   mel("flute",1);arp("harp",[0,1,2,3],.55);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.75)});
   bass(ac,dest,root,t,barDur,.65);
   if(bar%2===1)note(ac,dest,"sonar",voi[2]+12,sw(2.5),1.8,.55);
   if(bar%2===0)bed(ac,dest,"sea",t,barDur*2)}
  else if(A==="sneakyjungle"){ /* Flytrap: creeping reed,
      marimba tiptoe, heartbeat drum, leaves in the wind */
   mel("reed",1);arp("marimba",[.5,1.5,2.5,3.5],.45);
   bass(ac,dest,root,t,beat*1.6,.85);bass(ac,dest,root,sw(2),beat,.6);
   perc(ac,dest,"drum",sw(0),.85);perc(ac,dest,"drum",sw(.5),.5);
   perc(ac,dest,"drum",sw(2),.7);
   [1,3].forEach(function(bt){perc(ac,dest,"wood",sw(bt),.55)});
   if(bar%2===0)bed(ac,dest,"wind",t,barDur*2)}
  else if(A==="eventhorizon"){ /* Black Hole: warm synth
      drift, music-box starlight, deep root, cave rumble */
   mel("warmsynth",1);
   voi.forEach(function(m){note(ac,dest,"warmpad",m,t,barDur,.85)});
   arp("box",[1.5,3.5],.4,12);
   bass(ac,dest,root,t,barDur,.8);
   if(bar%2===0)note(ac,dest,"sonar",voi[0]+24,sw(3),1.8,.4);
   if(bar%2===0)bed(ac,dest,"cave",t,barDur*2)}
  else if(A==="orbit"){ /* Astronaut: bell melody, harp
      starlight, string swell, sleigh sparkle, steady bass */
   mel("bell",1);arp("harp",[0,1,2,3],.5);
   voi.forEach(function(m){note(ac,dest,"strings",m,t,barDur,.65)});
   bass(ac,dest,root,t,beat*1.8,.8);bass(ac,dest,root+7,sw(2),beat*1.6,.7);
   perc(ac,dest,"sleigh",sw(1),.45);perc(ac,dest,"sleigh",sw(3),.45)}
  else{mel(th.lead,1);bass(ac,dest,root,t,beat*1.8,1)}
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
 var TRIM={"battleships": 0.852, "brighton": 1.274, "critter": 1.759, "elf": 1.11, "minecraft": 1.284, "christmas": 1.217, "humbird1": 0.689, "humbird2": 0.556, "humbird3": 0.685, "humbird4": 0.702, "humbird5": 0.707, "rawr": 1.289, "connectfour": 0.7, "home": 1.335, "leaderboards": 1.136, "nerf": 1.244, "redlight": 2.187, "carcollector": 1.273, "fingering1": 1.289, "fingering2": 1.245, "fingering3": 1.203, "fingering4": 1.123, "fingering5": 1.175, "fingering6": 1.259, "fingeringboss1": 1.097, "fingeringboss2": 0.978, "fingeringboss3": 0.989, "face1": 1.163, "face2": 1.023, "face3": 1.084, "face4": 1.396, "face5": 1.202, "facemonkey": 1.06, "facevacuum": 1.149, "facewhale": 0.892, "faceflytrap": 1.072, "faceblackhole": 0.913, "faceastronaut": 1.231, "talkdraw": 1.303, "adventure": 1.274, "pocketpal": 1.513, "rps": 1.047, "drive": 1.0, "duck": 0.977}; /* measured 26 Dec offline 8 bars/theme: menu RMS -26dB, peak capped .62 (piano crest ~23dB was clipping/loud: HumBird2 was -20.5dB, +5.5dB over target) */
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
  cur._lv=undefined; /* re-apply gain: interruption can strand it at 0 */
  try{if(window.__jjhqAudioResume&&window.__jjhqAudioResume.unlock)
    window.__jjhqAudioResume.unlock(!!fromGesture)}catch(e){}
  function recreate(){
   /* Safari dead-context recovery (James, 26 Dec: Safari needed
      tab close/reopen; Chrome homepage restarted but in-game did
      not): an interrupted context whose resume() never reaches
      "running", or a "running" context whose clock is frozen,
      is closed and rebuilt — graph, theme, bar and duck kept. */
   if(Date.now()-(cur.lastRecreate||0)<5000)return false;
   cur.lastRecreate=Date.now();
   var AC2=window.AudioContext||window.webkitAudioContext;
   if(!AC2)return false;
   var old=cur.ac;
   try{cur.ac=new AC2()}catch(e){return false}
   try{if(old&&old.state!=="closed")old.close()}catch(e){}
   try{if(window.__jjhqAudioResume)window.__jjhqAudioResume.track(cur.ac)}catch(e){}
   var ch2=chain(cur.ac,cur.th);
   cur.master=ch2.master;cur.bus=ch2.bus;cur.next=0;cur._lv=undefined;
   try{cur.ac.addEventListener("statechange",function(){
     tick();setTimeout(tick,400);setTimeout(tick,1600)})}catch(e){}
   try{var rp2=cur.ac.resume();if(rp2&&rp2.catch)rp2.catch(function(){})}catch(e){}
   return true}
  if(cur.ac&&cur.ac.state==="closed"){if(!recreate())return false}
  else if(cur.ac&&fromGesture&&!document.hidden){
   var probe=cur.ac,probeT=probe.currentTime;
   setTimeout(function(){
    if(!cur||cur.ac!==probe||document.hidden||ls("jjhq_sound_off")==="1")return;
    var dead=probe.state!=="running"||
      (cur.started&&probe.currentTime-probeT<.1);
    if(dead&&recreate()){cur.next=cur.ac.currentTime+.08;tick()}
   },750)}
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
  var gap=Date.now()-(cur.lastGesture||0);cur.lastGesture=Date.now();
  if(ls("jjhq_sound_off")!=="1"&&(cur.returned||ac.state!=="running"||!cur.started||gap>1200||Date.now()-(cur.lastTick||0)>1500))revive(true);
  cur.returned=false;
  if(!cur.unlocked||cur._wasReturned){cur.unlocked=true;cur._wasReturned=false;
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
 function musicReturned(){if(document.hidden)return;
   cur.returned=true;cur._wasReturned=true;revive(true);
   setTimeout(function(){if(cur&&!document.hidden)revive(true)},700);
   setTimeout(function(){if(cur&&!document.hidden)revive(true)},1800);}
 document.addEventListener("visibilitychange",musicReturned);
 window.addEventListener("pageshow",musicReturned);
 window.addEventListener("focus",musicReturned);
 window.addEventListener("orientationchange",musicReturned);
 document.addEventListener("resume",musicReturned);
 function musicLeft(){cur.returned=true;cur._wasReturned=true}
 window.addEventListener("pagehide",musicLeft);
 window.addEventListener("blur",musicLeft);
 document.addEventListener("freeze",musicLeft);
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
