/* VEYR Scroll Intro - onboarding-overlay.
   EEN VEEG = EEN SCENE. Tijdens de veeg scrubt de film mee onder je vinger; bij
   loslaten landt hij altijd precies op de volgende scene. Daardoor gaat in datzelfde
   gebaar de huidige tekst van het scherm en komt de volgende erin - nooit meerdere
   vegen waarin bijna niets verandert. Een gebaar kan nooit verder dan een scene.
   De intro sluit UITSLUITEND via de Enter- of skip-knop. */
(function(){
  function init(root){
    if (root.dataset.oiInit) return;
    root.dataset.oiInit = '1';

    var once = root.dataset.once === 'true';
    var STORE_KEY = 'veyr_intro_seen_v2';
    try { if (once && sessionStorage.getItem(STORE_KEY)) { root.remove(); return; } } catch(e){}
    if (window.Shopify && window.Shopify.designMode) { root.remove(); return; }

    /* Het thema zet transform/filter op <main>; daardoor zou position:fixed aan main
       ankeren in plaats van aan de viewport. Op <body> klopt alles. */
    if (root.parentElement !== document.body) document.body.appendChild(root);

    var cfg = JSON.parse(root.querySelector('[data-oi="config"]').textContent);
    var T = cfg.T, N = T.length - 1;

    var BEAT_SWIPE = Math.max(100, parseFloat(root.dataset.beatswipe) || 300);
    var OPEN_SWIPE = Math.max(100, parseFloat(root.dataset.openswipe) || 480);
    function dragFull(k){ return k === 0 ? OPEN_SWIPE : BEAT_SWIPE; }

    var q = function(s){ return root.querySelector('[data-oi="' + s + '"]'); };
    var sheet = q('sheet'), video = q('video'), plate = q('plate');
    var cue = q('cue'), finalHint = q('final'), skipBtn = q('skip'), enterBtn = q('enter');
    var bar = q('bar');
    var logolayer = q('logolayer'), logomask = q('logomask'), logomark = q('logomark');

    var beats = Array.prototype.slice.call(root.querySelectorAll('.veyr-oi__beat')).map(function(el){
      return { el: el, k: +el.dataset.k,
        inD: {x:+el.dataset.inx, y:+el.dataset.iny},
        outD: {x:+el.dataset.outx, y:+el.dataset.outy}, e: 1, v: 0 };
    });
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var DUR = T[N];
    var PLATEAU = 0.26, FLIGHT = 0.62;
    var OM_IN = 15.5, ZE_IN = 0.68, OM_OUT = 12.0, ZE_OUT = 0.42;

    root.hidden = false;
    document.documentElement.classList.add('veyr-oi-lock');

    fetch(root.dataset.video)
      .then(function(r){ if(!r.ok) throw 0; return r.blob(); })
      .then(function(b){ video.src = URL.createObjectURL(b); video.load(); })
      .catch(function(){ video.src = root.dataset.video; video.load(); });

    video.addEventListener('loadedmetadata', function(){
      DUR = Math.min(video.duration - 0.05, T[N]);
      video.pause(); video.currentTime = 0;
    });

    function vh(){ return window.innerHeight; }
    function placeLogo(){
      var cw = window.innerWidth, ch = vh();
      var scale = Math.max(cw / cfg.VIDEO_W, ch / cfg.VIDEO_H);
      var dw = cfg.VIDEO_W * scale, dh = cfg.VIDEO_H * scale;
      var px = (cw - dw)/2 + cfg.LOGO_U * dw;
      var py = (ch - dh)/2 + cfg.LOGO_V * dh;
      var markW = dw * 0.36;
      logomask.style.left = px+'px'; logomask.style.top = py+'px';
      /* De plaat moet het film-embleem dekken (tot ~160x125 videopixels vanaf het
         midden) en tegelijk zacht op nul kunnen uitlopen. Bij 0.50 x 0.26 zit dat
         embleem op ~65% van de ellips, dus blijft 35% over voor de uitloop. */
      logomask.style.width = (dw*0.50)+'px'; logomask.style.height = (dh*0.26)+'px';
      logomark.style.left = px+'px'; logomark.style.top = py+'px';
      logomark.style.width = markW+'px'; logomark.style.height = (markW*772/793)+'px';
    }
    window.addEventListener('resize', placeLogo);
    placeLogo();

    function clamp01(x){ return x<0?0:x>1?1:x; }
    function smoothstep(u){ u=clamp01(u); return u*u*(3-2*u); }
    function smootherstep(u){ u=clamp01(u); return u*u*u*(u*(u*6-15)+10); }

    function mapTime(x){
      var k = Math.min(N-1, Math.floor(x));
      var f = x-k;
      if (k===0){ f = clamp01((f-0.04)/0.96); }   /* openingskader houdt heel even stil */
      return Math.min(DUR, T[k] + (T[k+1]-T[k])*f);
    }

    /* ---- scene-navigatie ---- */
    var anchorIdx = 0;      /* de scene waar we op gelanden zijn */
    var posTarget = 0;      /* waar we heen willen, in scene-eenheden */
    var pos = 0;            /* wat er nu getoond wordt, volgt posTarget vloeiend */
    var dragging = false, dragPx = 0;
    var lastInput = performance.now();
    function noteInput(){ lastInput = performance.now(); }

    function beginGesture(){ dragPx = 0; dragging = true; noteInput(); }
    function moveGesture(dy){
      if (dismissing) return;
      noteInput();
      dragPx += dy;
      var f = dragPx / dragFull(dragPx >= 0 ? anchorIdx : Math.max(0, anchorIdx-1));
      if (f > 1) f = 1; else if (f < -1) f = -1;
      var t = anchorIdx + f;
      posTarget = t < 0 ? 0 : (t > N ? N : t);
    }
    function endGesture(vel){
      if (dismissing) return;
      var f = dragPx / dragFull(dragPx >= 0 ? anchorIdx : Math.max(0, anchorIdx-1));
      var adv = 0;
      if (f > 0.22 || (f > 0.05 && vel > 450)) adv = 1;
      else if (f < -0.22 || (f < -0.05 && vel < -450)) adv = -1;
      anchorIdx = Math.max(0, Math.min(N, anchorIdx + adv));
      posTarget = anchorIdx;
      dragging = false;
      dragPx = 0;
    }
    function step(dir){
      if (dismissing) return;
      noteInput();
      anchorIdx = Math.max(0, Math.min(N, anchorIdx + dir));
      posTarget = anchorIdx;
    }

    /* wiel: een burst telt als een gebaar, met dezelfde landingsregel */
    var wheelActive = false, wheelTimer = 0, wheelVel = 0, lastWheelT = 0;
    function onWheel(e){
      e.preventDefault();
      var now = performance.now();
      if (!wheelActive){ wheelActive = true; beginGesture(); }
      var d = e.deltaY * (e.deltaMode === 1 ? 18 : 1);
      var dt = Math.max(8, now - lastWheelT); lastWheelT = now;
      wheelVel = d / dt * 1000;
      moveGesture(d);
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(function(){ wheelActive = false; endGesture(wheelVel); }, 130);
    }

    var touchY = 0, lastTouchT = 0, lastDY = 0;
    function onTouchStart(e){ touchY = e.touches[0].clientY; lastTouchT = performance.now(); lastDY = 0; beginGesture(); }
    function onTouchMove(e){
      e.preventDefault();
      var y = e.touches[0].clientY, dy = touchY - y;
      touchY = y;
      var now = performance.now(), dt = Math.max(8, now - lastTouchT);
      lastTouchT = now; lastDY = dy / dt * 1000;
      moveGesture(dy);
    }
    function onTouchEnd(){ endGesture(lastDY); }
    function onKey(e){
      if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown'){ e.preventDefault(); step(1); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp'){ e.preventDefault(); step(-1); }
      else if (e.key === 'Escape'){ dismiss(); }
    }
    root.addEventListener('wheel', onWheel, {passive:false});
    root.addEventListener('touchstart', onTouchStart, {passive:true});
    root.addEventListener('touchmove', onTouchMove, {passive:false});
    root.addEventListener('touchend', onTouchEnd, {passive:true});
    root.addEventListener('touchcancel', onTouchEnd, {passive:true});
    window.addEventListener('keydown', onKey);
    if (skipBtn) skipBtn.addEventListener('click', function(){ dismiss(); });
    if (enterBtn) enterBtn.addEventListener('click', function(){ dismiss(); });

    var dismissing = false;
    function dismiss(){
      if (dismissing) return;
      dismissing = true;
      try { if (once) sessionStorage.setItem(STORE_KEY, '1'); } catch(e){}
      sheet.style.transition = 'transform .72s cubic-bezier(.7,0,.2,1), opacity .72s ease';
      sheet.style.transform = 'translate3d(0,-100%,0) scale(.96)';
      sheet.style.opacity = '0';
      root.style.pointerEvents = 'none';
      window.setTimeout(function(){
        document.documentElement.classList.remove('veyr-oi-lock');
        window.scrollTo(0, 0);
        root.remove();
      }, 720);
    }

    var vel = 0, lastT = performance.now();
    function frame(now){
      if (dismissing) return;
      var dt = Math.min(0.033,(now-lastT)/1000) || 0.016;
      lastT = now;

      /* onder de vinger strak volgen, bij loslaten zacht landen */
      var k = dragging ? 13.0 : 6.5;
      var prev = pos;
      pos += (posTarget - pos) * (1 - Math.exp(-dt * k));
      vel += (((pos - prev)/dt) - vel) * (1 - Math.exp(-dt * 5));

      var x = pos;
      var progress = N > 0 ? pos / N : 0;

      if (!reduced && video.readyState >= 2){
        var t = mapTime(x);
        if (Math.abs(t - video.currentTime) > 0.01) video.currentTime = t;
        var breath = Math.sin(now/1000*0.53*6.2832)*3;
        var ty = Math.max(-10, Math.min(10, -vel*26)) + breath;
        var rz = Math.max(-0.65, Math.min(0.65, vel*7));
        plate.style.transform = 'translate3d(0,'+ty.toFixed(2)+'px,0) scale(1.045) rotate('+rz.toFixed(3)+'deg)';
      }

      for (var i=0;i<beats.length;i++){
        var it = beats[i];
        var s = x - it.k, d = Math.abs(s);
        var entry = s < 0;
        var dir = entry ? it.inD : it.outD;
        var tE = d <= PLATEAU ? 0 : smootherstep((d-PLATEAU)/(FLIGHT-PLATEAU));
        if (reduced){ it.e = tE; it.v = 0; }
        else {
          var om = entry?OM_IN:OM_OUT, ze = entry?ZE_IN:ZE_OUT;
          it.v += (-om*om*(it.e-tE) - 2*ze*om*it.v)*dt;
          it.e += it.v*dt;
        }
        var e = it.e;
        var tx = dir.x*e*(window.innerWidth*0.5 + it.el.offsetWidth/2 + 24);
        var tyb = dir.y*e*(vh()*0.5 + it.el.offsetHeight/2 + 24);
        it.el.style.transform = 'translate3d('+tx.toFixed(1)+'px,'+tyb.toFixed(1)+'px,0)';
        it.el.style.opacity = (1 - smoothstep((Math.abs(e)-0.65)/0.35)).toFixed(3);
        if (!reduced){
          it.el.style.filter = 'blur('+(Math.min(1,Math.abs(e))*8).toFixed(2)+'px)';
          it.el.style.setProperty('--oi-ls',(Math.min(Math.abs(e)/0.4,1)*0.05).toFixed(4)+'em');
        }
      }

      logolayer.style.opacity = smoothstep((x-3.55)/0.75).toFixed(3);
      if (skipBtn){
        var skipOp = 1 - smoothstep((x-5.10)/0.80);
        skipBtn.style.opacity = skipOp.toFixed(3);
        skipBtn.style.pointerEvents = skipOp < 0.15 ? 'none' : 'auto';
      }

      var fadeOut = 1 - smoothstep((progress - 0.22) / 0.20);
      var idle = (now - lastInput) > 1500 && progress < 0.94;
      cue.style.opacity = Math.max(fadeOut, idle ? 1 : 0).toFixed(3);

      if (finalHint) finalHint.style.opacity = '0';
      if (bar) bar.style.width = (progress*100).toFixed(2) + '%';

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function boot(){
    var nodes = document.querySelectorAll('.veyr-oi');
    for (var i=0;i<nodes.length;i++) init(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();