/* VEYR Category Rail
   1 · layout + sideways rail: scrolling, swiping, clicking or the arrows make one
       piece active; the active piece drives the jewel layer, name, price,
       options and the add-to-cart form.
   2 · layered depth (2.5D): transparent jewel layers crossfade with a small
       slide/zoom. One clock drives the hover and its contact shadow, the
       under-light flares with the fire, and a masked sheen sweeps the metal.
   3 · FX in two screen-blended canvases around the jewel. Behind it: light
       pool on the stone, procedural lit smoke and distant (softer) embers.
       In front: near embers with temperature colour and motion blur, spark
       pops, low wisps, foreground bokeh, and specular glints placed on the
       jewel's own brightest pixels. requestAnimationFrame, paused off-screen
       and in a hidden tab, budgets scaled to the stage area with a frame-time
       governor, and one still frame for prefers-reduced-motion. */
(() => {
  if (customElements.get('veyr-rail-card')) return;

  const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQ = window.matchMedia('(max-width: 767.98px)');
  const fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (a, b, v) => {
    const x = clamp01((v - a) / (b - a));
    return x * x * (3 - 2 * x);
  };

  /* ---------------------------------------------------------------- noise */

  // Smooth value noise (Perlin permutation, smoothstep interpolation). It drives
  // the flicker, the smoke drift and the ember turbulence, so nothing in the
  // fire moves on a visible sine.
  const P = new Uint8Array(512);
  {
    const p = Array.from({ length: 256 }, (_, i) => i);
    let s = 0x2f6b1d35;
    const rnd = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  }
  const fade = (t) => t * t * (3 - 2 * t);
  function n3(x, y, z) {
    const X = Math.floor(x);
    const Y = Math.floor(y);
    const Z = Math.floor(z);
    const u = fade(x - X);
    const v = fade(y - Y);
    const w = fade(z - Z);
    const xi = X & 255;
    const yi = Y & 255;
    const zi = Z & 255;
    const A = P[xi] + yi;
    const B = P[xi + 1] + yi;
    const AA = P[A] + zi;
    const AB = P[A + 1] + zi;
    const BA = P[B] + zi;
    const BB = P[B + 1] + zi;
    const x1 = P[AA] + (P[BA] - P[AA]) * u;
    const x2 = P[AB] + (P[BB] - P[AB]) * u;
    const x3 = P[AA + 1] + (P[BA + 1] - P[AA + 1]) * u;
    const x4 = P[AB + 1] + (P[BB + 1] - P[AB + 1]) * u;
    const y1 = x1 + (x2 - x1) * v;
    const y2 = x3 + (x4 - x3) * v;
    return ((y1 + (y2 - y1) * w) / 255) * 2 - 1;
  }
  const n1 = (x) => n3(x, 0.37, 0.71);

  /* ---------------------------------------------------------------- sprites */

  const canvasOf = (w, h, paint) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    return c;
  };

  const radial = (size, stops) =>
    canvasOf(size, size, (g, s) => {
      const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      stops.forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    });

  // ember colour by temperature: deep red → orange → yellow → near-white
  const TEMP = [
    [0, 96, 20, 6],
    [0.22, 196, 52, 12],
    [0.45, 255, 116, 30],
    [0.7, 255, 186, 92],
    [0.88, 255, 226, 160],
    [1, 255, 248, 228],
  ];
  const tempRGB = (t) => {
    t = clamp01(t);
    let i = 1;
    while (i < TEMP.length - 1 && TEMP[i][0] < t) i++;
    const a = TEMP[i - 1];
    const b = TEMP[i];
    const k = (t - a[0]) / (b[0] - a[0] || 1);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
  };
  const TEMP_CSS = Array.from({ length: 64 }, (_, i) => {
    const [r, g, b] = tempRGB(i / 63);
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  });

  let SPR = null;
  function sprites() {
    if (SPR) return SPR;
    const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    // ember bloom, one per temperature band
    const halo = Array.from({ length: 6 }, (_, i) => {
      const c = tempRGB(i / 5);
      return radial(64, [[0, rgba(c, 0.95)], [0.16, rgba(c, 0.55)], [0.42, rgba(c, 0.14)], [1, rgba(c, 0)]]);
    });
    const white = radial(64, [
      [0, 'rgba(255,253,248,1)'],
      [0.2, 'rgba(255,246,228,0.55)'],
      [0.5, 'rgba(255,226,190,0.12)'],
      [1, 'rgba(255,220,180,0)'],
    ]);
    // an out-of-focus ember: soft disc with the faint bright rim of real lens bokeh
    const bokeh = radial(96, [
      [0, 'rgba(255,164,84,0.34)'],
      [0.62, 'rgba(255,150,70,0.4)'],
      [0.84, 'rgba(255,196,128,0.55)'],
      [0.93, 'rgba(255,150,70,0.18)'],
      [1, 'rgba(255,140,60,0)'],
    ]);
    // one glint ray: sharp in the middle, tapering to nothing, soft across
    const ray = canvasOf(160, 12, (g, w, h) => {
      const gx = g.createLinearGradient(0, 0, w, 0);
      gx.addColorStop(0, 'rgba(255,250,242,0)');
      gx.addColorStop(0.36, 'rgba(255,250,242,0.12)');
      gx.addColorStop(0.5, 'rgba(255,253,248,1)');
      gx.addColorStop(0.64, 'rgba(255,250,242,0.12)');
      gx.addColorStop(1, 'rgba(255,250,242,0)');
      g.fillStyle = gx;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      const gy = g.createLinearGradient(0, 0, 0, h);
      gy.addColorStop(0, 'rgba(0,0,0,0)');
      gy.addColorStop(0.5, 'rgba(0,0,0,1)');
      gy.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gy;
      g.fillRect(0, 0, w, h);
    });
    SPR = { halo, white, bokeh, ray };
    return SPR;
  }

  // Procedural smoke: fbm value noise shaped by a soft round body. Built one
  // variant per frame (a few ms each) and tinted twice: a neutral grey body and
  // a warm copy for the part of the plume that the fire lights from below.
  const SMOKE = { neutral: [], warm: [] };
  const SMOKE_VARIANTS = 4;
  function buildSmoke() {
    const v = SMOKE.neutral.length;
    if (v >= SMOKE_VARIANTS) return;
    const S = 96;
    const base = canvasOf(S, S, (g) => {
      const im = g.createImageData(S, S);
      const d = im.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const nx = x / S - 0.5;
          const ny = y / S - 0.5;
          const r = Math.sqrt(nx * nx + ny * ny) * 2;
          if (r >= 1) continue;
          let f = 0;
          let amp = 0.6;
          let fr = 2.6;
          for (let o = 0; o < 4; o++) {
            f += n3(nx * fr + v * 17.3, ny * fr - v * 5.1, v * 3.7 + o * 11.1) * amp;
            amp *= 0.52;
            fr *= 2.1;
          }
          const body = Math.pow(1 - r, 1.6);
          const i = (y * S + x) * 4;
          d[i] = d[i + 1] = d[i + 2] = 255;
          d[i + 3] = Math.pow(clamp01(f * 0.9 + 0.5), 1.8) * body * 255;
        }
      }
      g.putImageData(im, 0, 0);
    });
    const tint = (col) =>
      canvasOf(S, S, (g, w, h) => {
        g.drawImage(base, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = col;
        g.fillRect(0, 0, w, h);
      });
    SMOKE.neutral.push(tint('rgb(214,204,198)'));
    SMOKE.warm.push(tint('rgb(255,146,74)'));
  }

  // The brightest specular points of a cut-out, found once per image: local
  // luminance maxima in the top ~1.5 % of opaque pixels, spread apart. Glints
  // then land on metal and stones that really catch the light.
  const HL = new Map();
  function highlights(url) {
    if (!url) return Promise.resolve([]);
    if (HL.has(url)) return HL.get(url);
    const job = new Promise((resolve) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onerror = () => resolve([]);
      im.onload = () => {
        try {
          const W = 160;
          const H = Math.max(1, Math.round((im.naturalHeight / im.naturalWidth) * W));
          const c = document.createElement('canvas');
          c.width = W;
          c.height = H;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(im, 0, 0, W, H);
          const d = g.getImageData(0, 0, W, H).data;
          const lum = new Float32Array(W * H);
          const vals = [];
          for (let i = 0, j = 0; i < d.length; i += 4, j++) {
            if (d[i + 3] < 200) continue;
            const L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            lum[j] = L;
            vals.push(L);
          }
          if (vals.length < 60) return resolve([]);
          vals.sort((a, b) => a - b);
          const thr = Math.max(vals[Math.floor(vals.length * 0.985)], 168);
          const cand = [];
          for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
              const j = y * W + x;
              const L = lum[j];
              if (L < thr || L < lum[j - 1] || L < lum[j + 1] || L < lum[j - W] || L < lum[j + W]) continue;
              cand.push([x, y, L]);
            }
          }
          cand.sort((a, b) => b[2] - a[2]);
          const md2 = (W * 0.045) ** 2;
          const pts = [];
          for (const p of cand) {
            if (pts.length >= 28) break;
            if (pts.some((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < md2)) continue;
            pts.push(p);
          }
          const top = pts[0]?.[2] || 255;
          resolve(pts.map(([x, y, L]) => [(x + 0.5) / W, (y + 0.5) / H, L / top]));
        } catch (err) {
          resolve([]);
        }
      };
      im.src = url;
    });
    HL.set(url, job);
    return job;
  }

  /* ---------------------------------------------------------------- stage FX */

  const EMBER_COUNT = { off: 0, low: 26, medium: 44, high: 60 };

  class StageFX {
    constructor(stage, { back, front, density = 'medium', smoke = true } = {}) {
      this.stage = stage;
      this.back = back || null;
      this.front = front || null;
      this.bctx = back ? back.getContext('2d') : null;
      this.fctx = front ? front.getContext('2d') : null;
      this.density = density;
      this.smokeOn = smoke;
      this.embers = [];
      this.sparks = [];
      this.smoke = [];
      this.wisps = [];
      this.bokeh = [];
      this.glints = [];
      this.running = false;
      this.visible = false;
      this.last = 0;
      this.t = rand(0, 60); // every stage burns on its own phase
      this.heat = 0.85;
      this.flare = 0;
      this.q = 1;
      this.slowFor = 0;
      this.ema = 16.7;
      this.nextPop = rand(1.5, 4);
      this.nextGlint = 0;
      this.glintAt = 0;
      this.glintSrc = null;
      this.floatEl = null;
      this.shadowEl = null;
      this.mode = 'float';
      this.loop = this.loop.bind(this);
      this.spr = sprites();
      this.resize();
      this.seed();
    }

    // stage size relative to the ~600 px reference: scales speeds and distances
    get uu() {
      return Math.max(0.45, this.unit || 1);
    }

    // Particle budget follows the stage area (reference: the ~690×530 desktop
    // stage), so the small mobile row scene stays as airy as the desktop one.
    areaK() {
      const k = ((this.w || 0) * (this.h || 0)) / (690 * 530);
      return Math.min(1, Math.max(0.28, k));
    }

    targets() {
      const k = this.areaK() * this.q;
      const base = EMBER_COUNT[this.density] ?? EMBER_COUNT.medium;
      return {
        embers: base === 0 ? 0 : Math.max(8, Math.round(base * k)),
        smoke: this.smokeOn ? Math.max(4, Math.round(12 * Math.min(1, k * 1.5))) : 0,
        wisps: this.smokeOn ? (this.w > 420 ? 2 : 1) : 0,
        bokeh: base === 0 ? 0 : this.w > 420 ? 3 : 1,
      };
    }

    resize() {
      const r = this.stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, mobileQ.matches ? 1.5 : 1.75);
      // light and smoke are soft: a 0.6× back buffer looks the same and saves most of the fill
      this.bs = Math.min(this.dpr, 1) * 0.6;
      this.w = r.width;
      this.h = r.height;
      if (this.front) {
        this.front.width = Math.round(r.width * this.dpr);
        this.front.height = Math.round(r.height * this.dpr);
      }
      if (this.back) {
        this.back.width = Math.max(1, Math.round(r.width * this.bs));
        this.back.height = Math.max(1, Math.round(r.height * this.bs));
      }
      const cs = getComputedStyle(this.stage);
      const g = (parseFloat(cs.getPropertyValue('--ground-base')) || 63) + (parseFloat(cs.getPropertyValue('--vcr-ground-shift')) || 0);
      this.groundY = (this.h * g) / 100;
      this.unit = Math.sqrt(this.w * this.h) / 600;
      this.sizeK = Math.min(1, Math.max(0.72, Math.sqrt(this.areaK()) * 1.15));
      if (!this.running) this.draw();
    }

    seed() {
      const tg = this.targets();
      this.embers = Array.from({ length: tg.embers }, () => this.ember({ initial: true }));
      this.smoke = Array.from({ length: tg.smoke }, () => this.puff(true));
      this.wisps = Array.from({ length: tg.wisps }, () => this.wisp(true));
      this.bokeh = Array.from({ length: tg.bokeh }, () => this.bokehP(true));
    }

    ember({ initial = false, spark = false, x, y } = {}) {
      const uu = this.uu;
      const life = spark ? rand(0.45, 1.15) : rand(2.6, 6.2);
      const e = {
        x: x ?? this.w / 2 + (Math.random() + Math.random() - 1) * this.w * 0.27,
        y: y ?? this.groundY + rand(-4, 9) * uu,
        vx: spark ? rand(-1, 1) * rand(30, 140) * uu : rand(-6, 6) * uu,
        vy: spark ? -rand(90, 230) * uu : -rand(12, 30) * uu,
        rise: rand(22, 54) * uu,
        turb: rand(9, 26) * uu,
        size: spark ? rand(0.7, 1.3) : Math.random() < 0.14 ? rand(2.4, 3.4) : rand(1, 2.2),
        temp0: spark ? rand(0.92, 1) : rand(0.6, 1),
        life,
        age: 0,
        seed: rand(0, 64),
        flick: rand(5, 13),
        front: Math.random() < 0.42,
        spark,
      };
      if (initial) {
        e.age = rand(0, life * 0.85);
        e.y -= e.age * rand(14, 30) * uu;
      }
      return e;
    }

    puff(initial = false, x, y) {
      const uu = this.uu;
      const life = rand(8, 14);
      const s = {
        x: x ?? this.w / 2 + rand(-0.26, 0.26) * this.w,
        y: y ?? this.groundY + rand(-0.02, 0.05) * this.h,
        vx: 0,
        vy: 0,
        rise: rand(7, 15) * uu,
        r0: Math.max(this.w, this.h) * rand(0.1, 0.17),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.14, 0.14),
        life,
        age: 0,
        seed: rand(0, 64),
        tex: (Math.random() * SMOKE_VARIANTS) | 0,
        peak: rand(0.3, 0.48),
      };
      if (initial) {
        s.age = rand(0, life * 0.9);
        s.y -= s.age * s.rise * 0.8;
      }
      return s;
    }

    // low smoke that creeps sideways along the stone, in front of it
    wisp(initial = false) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const s = this.puff(false, this.w * (0.5 + side * rand(0.2, 0.36)), this.groundY + rand(0.01, 0.07) * this.h);
      s.side = side;
      s.rise = rand(1, 3) * this.uu;
      s.peak = rand(0.1, 0.16);
      s.r0 *= 1.25;
      s.life = rand(10, 16);
      if (initial) s.age = rand(0, s.life * 0.8);
      return s;
    }

    // out-of-focus embers close to the lens, kept to the sides of the piece
    bokehP(initial = false) {
      const uu = this.uu;
      const side = Math.random() < 0.5 ? rand(0.04, 0.27) : rand(0.73, 0.96);
      const b = {
        x: this.w * side,
        y: this.h * rand(0.75, 1.05),
        vx: rand(-4, 4) * uu,
        vy: -rand(5, 11) * uu,
        r: rand(7, 15) * Math.max(0.55, this.unit || 1),
        life: rand(6, 10),
        age: 0,
        peak: rand(0.1, 0.2),
        seed: rand(0, 64),
      };
      if (initial) {
        b.age = rand(0, b.life * 0.8);
        b.y += b.vy * b.age;
      }
      return b;
    }

    // a log-pop: a few sparks, a breath of smoke and a brief rise in the light
    pop(x) {
      if (EMBER_COUNT[this.density] === 0) return;
      const px = x ?? this.w / 2 + rand(-0.2, 0.2) * this.w;
      const py = this.groundY + rand(-2, 5) * this.uu;
      const n = mobileQ.matches ? 4 : 7;
      for (let i = 0; i < n; i++) this.sparks.push(this.ember({ spark: true, x: px + rand(-3, 3), y: py }));
      if (this.smokeOn) this.smoke.push(this.puff(false, px, py));
      this.flare = Math.max(this.flare, 0.22);
      this.flash();
    }

    // the landing of a new piece
    burst(n = 10) {
      if (!this.running || EMBER_COUNT[this.density] === 0) return;
      for (let i = 0; i < n; i++) {
        this.sparks.push(this.ember({ spark: true, x: this.w / 2 + rand(-0.08, 0.08) * this.w, y: this.groundY }));
      }
      this.flare = Math.max(this.flare, 0.4);
      this.flash();
    }

    // the under-light on the jewel (CSS) follows the fire's flares
    flash() {
      this.stage.classList.add('is-flare');
      clearTimeout(this.flashT);
      this.flashT = setTimeout(() => this.stage.classList.remove('is-flare'), 240);
    }

    setJewel(fig, mode) {
      this.floatEl = fig?.querySelector('.vcr-jewel__float') || null;
      this.mode = mode;
      this.glintSrc = null;
      this.glints.length = 0;
      this.glintAt = this.t + 0.95; // let the piece land first
      this.nextGlint = 0;
    }

    setVisible(v) {
      this.visible = v;
      this.sync();
    }

    sync() {
      const should = this.visible && !document.hidden && !reduceQ.matches;
      if (should && !this.running) {
        this.running = true;
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.loop);
      } else if (!should && this.running) {
        this.running = false;
        cancelAnimationFrame(this.raf);
      }
    }

    loop(now) {
      if (!this.running) return;
      const ms = now - this.last;
      this.last = now;
      const dt = Math.min(ms / 1000, 0.05);
      this.t += dt;
      this.govern(ms, dt);
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(this.loop);
    }

    // Frame-time governor: a device that cannot hold ~40 fps sheds particles
    // in steps instead of stuttering, and climbs back when there is headroom.
    govern(ms, dt) {
      if (ms > 0 && ms < 250) this.ema += (ms - this.ema) * 0.05;
      if (this.ema > 25) {
        this.slowFor += dt;
        if (this.slowFor > 1.5 && this.q > 0.45) {
          this.q = Math.max(0.45, this.q - 0.15);
          this.slowFor = 0;
        }
      } else {
        this.slowFor = 0;
        if (this.ema < 18 && this.q < 1) this.q = Math.min(1, this.q + dt * 0.02);
      }
    }

    tempOf(e) {
      const k = e.age / e.life;
      return e.spark ? e.temp0 * (1 - k * k * 0.75) : e.temp0 * Math.pow(1 - k, 0.7);
    }

    step(dt) {
      const { t, uu } = this;
      const tg = this.targets();

      // fire intensity: layered noise plus decaying flares
      this.flare *= Math.exp(-dt * 2.4);
      this.heat = 0.82 + 0.13 * n1(t * 0.55) + 0.06 * n1(t * 2.3 + 40) + 0.03 * n1(t * 7.9 + 90) + this.flare;

      this.nextPop -= dt;
      if (this.nextPop <= 0) {
        this.pop();
        this.nextPop = rand(2.6, 7.5);
      }

      // hover: one clock for the jewel and its contact shadow, so the shadow
      // tightens and darkens exactly when the piece dips towards the stone
      const f = Math.sin(t * ((Math.PI * 2) / 6));
      if (this.floatEl) {
        if (this.mode === 'hang') this.floatEl.style.rotate = `${(f * 0.55).toFixed(3)}deg`;
        else this.floatEl.style.translate = `0 ${(-(f + 1) * 1.2).toFixed(3)}%`;
      }
      if (this.shadowEl) {
        const up = this.mode === 'hang' ? 0.3 : (f + 1) / 2;
        this.shadowEl.style.transform = `scaleX(${(1 - up * 0.14).toFixed(3)})`;
        this.shadowEl.style.opacity = (1 - up * 0.32).toFixed(3);
      }

      // embers: drift on a turbulent field, buoyancy fading as they cool
      const nk = 0.012 / uu;
      for (let i = this.embers.length - 1; i >= 0; i--) {
        const e = this.embers[i];
        e.age += dt;
        const temp = this.tempOf(e);
        const a = n3(e.x * nk, e.y * nk, t * 0.3 + e.seed) * Math.PI * 2.4;
        const tx = Math.cos(a) * e.turb;
        const ty = -e.rise * (0.3 + 0.7 * temp) + Math.sin(a) * e.turb * 0.5;
        e.vx += (tx - e.vx) * Math.min(1, dt * 2.2);
        e.vy += (ty - e.vy) * Math.min(1, dt * 1.5);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.age >= e.life || e.y < -12) {
          if (this.embers.length > tg.embers) this.embers.splice(i, 1);
          else this.embers[i] = this.ember();
        }
      }
      while (this.embers.length < tg.embers) this.embers.push(this.ember());

      // sparks: ballistic with a little drag, gone within about a second
      const grav = 160 * uu;
      const drag = Math.exp(-dt * 1.3);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.age += dt;
        s.vy += grav * dt;
        s.vx *= drag;
        s.vy *= drag;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age >= s.life) this.sparks.splice(i, 1);
      }

      // smoke and wisps: slow turbulent drift, rising, turning, spreading
      const sk = 0.006 / uu;
      const drift = (s, lateral) => {
        s.age += dt;
        const a = n3(s.x * sk, s.y * sk, t * 0.07 + s.seed) * Math.PI * 2;
        const tx = lateral ?? Math.cos(a) * 9 * uu;
        s.vx += (tx - s.vx) * Math.min(1, dt * 0.6);
        s.vy += (-s.rise + Math.sin(a) * 4 * uu - s.vy) * Math.min(1, dt * 0.5);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
      };
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        drift(s);
        if (s.age >= s.life) {
          if (this.smoke.length > tg.smoke) this.smoke.splice(i, 1);
          else this.smoke[i] = this.puff();
        }
      }
      while (this.smoke.length < tg.smoke) this.smoke.push(this.puff());
      for (let i = 0; i < this.wisps.length; i++) {
        const s = this.wisps[i];
        drift(s, s.side * 6 * uu);
        if (s.age >= s.life) this.wisps[i] = this.wisp();
      }

      for (let i = 0; i < this.bokeh.length; i++) {
        const b = this.bokeh[i];
        b.age += dt;
        b.x += (b.vx + n1(t * 0.2 + b.seed) * 3 * uu) * dt;
        b.y += b.vy * dt;
        if (b.age >= b.life) this.bokeh[i] = this.bokehP();
      }

      for (let i = this.glints.length - 1; i >= 0; i--) {
        this.glints[i].age += dt;
        if (this.glints[i].age >= this.glints[i].life) this.glints.splice(i, 1);
      }
      if (this.glintSrc && t >= this.glintAt) {
        this.nextGlint -= dt;
        if (this.nextGlint <= 0) {
          // constant twinkle: up to seven stars at once, a new one every ~0.15 s
          if (this.glints.length < 7) this.spawnGlint();
          this.nextGlint = rand(0.07, 0.24);
        }
      }
    }

    // map one of the jewel's highlight points onto the stage, through the
    // image's object-fit: contain / 50% 100% box and every live transform
    spawnGlint() {
      const src = this.glintSrc?.();
      if (!src || !src.pts.length) return;
      const { img, pts } = src;
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      const er = img.getBoundingClientRect();
      const sr = this.stage.getBoundingClientRect();
      if (!nw || !nh || !er.width || !er.height) return;
      const sc = Math.min(er.width / nw, er.height / nh);
      const dw = nw * sc;
      const dh = nh * sc;
      const ox = er.left - sr.left + (er.width - dw) / 2;
      const oy = er.top - sr.top + (er.height - dh);
      let pi = (Math.random() * pts.length) | 0;
      for (let k = 0; k < 4 && this.glints.some((g) => g.pi === pi); k++) pi = (Math.random() * pts.length) | 0;
      const p = pts[pi];
      const m = Math.min(this.w, this.h);
      this.glints.push({
        pi,
        x: ox + p[0] * dw,
        y: oy + p[1] * dh,
        size: Math.max(8, m * rand(0.035, 0.075) * (0.65 + 0.35 * p[2])),
        rot: rand(-0.35, 0.35),
        spin: rand(-0.6, 0.6),
        age: 0,
        life: rand(0.45, 0.8),
      });
    }

    draw() {
      const { w, h } = this;
      if (!w || !h) return;
      buildSmoke(); // one variant per frame until all exist, then a no-op
      const b = this.bctx;
      if (b) {
        b.setTransform(1, 0, 0, 1, 0, 0);
        b.globalAlpha = 1;
        b.globalCompositeOperation = 'source-over';
        b.clearRect(0, 0, this.back.width, this.back.height);
        b.setTransform(this.bs, 0, 0, this.bs, 0, 0);
        b.globalCompositeOperation = 'lighter';
        b.lineCap = 'round';
        this.drawLight(b);
        this.drawSmoke(b, this.smoke, this.bs, 1);
        for (const e of this.embers) if (!e.front) this.drawEmber(b, e, 0.7, 0.8);
        b.globalAlpha = 1;
      }
      const f = this.fctx;
      if (f) {
        f.setTransform(1, 0, 0, 1, 0, 0);
        f.globalAlpha = 1;
        f.globalCompositeOperation = 'source-over';
        f.clearRect(0, 0, this.front.width, this.front.height);
        f.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        f.globalCompositeOperation = 'lighter';
        f.lineCap = 'round';
        this.drawSmoke(f, this.wisps, this.dpr, 0.9);
        this.drawBokeh(f);
        for (const e of this.embers) if (e.front) this.drawEmber(f, e, 1, 1);
        for (const s of this.sparks) this.drawEmber(f, s, 1, 1);
        this.drawGlints(f);
        f.globalAlpha = 1;
      }
    }

    drawLight(ctx) {
      const { w, h } = this;
      const H = this.heat;
      const cx = w / 2;
      const gy = this.groundY;
      // 1 · the fire lifts the whole scene a little
      let g = ctx.createRadialGradient(cx, gy - h * 0.05, 0, cx, gy - h * 0.05, Math.max(w, h) * 0.62);
      g.addColorStop(0, `rgba(255,128,48,${(0.15 * H).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(240,90,28,${(0.055 * H).toFixed(3)})`);
      g.addColorStop(1, 'rgba(200,60,20,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // 2 · light pool on the stone's top face, flattened by perspective
      ctx.save();
      ctx.translate(cx, gy + h * 0.012);
      ctx.scale(1, 0.3);
      const R = w * 0.32;
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(255,226,170,${(0.5 * H).toFixed(3)})`);
      g.addColorStop(0.28, `rgba(255,160,72,${(0.3 * H).toFixed(3)})`);
      g.addColorStop(0.7, `rgba(214,78,20,${(0.08 * H).toFixed(3)})`);
      g.addColorStop(1, 'rgba(180,50,10,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      // the hottest point of the bed, almost white where the fire is deepest
      const K = w * 0.09;
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, K);
      g.addColorStop(0, `rgba(255,244,214,${(0.42 * H).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-K, -K, K * 2, K * 2);
      ctx.restore();
      // 3 · a faint column of light rising through the smoke
      ctx.save();
      ctx.translate(cx, gy - h * 0.16);
      ctx.scale(0.5, 1.5);
      const C = h * 0.3;
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, C);
      g.addColorStop(0, `rgba(255,150,72,${(0.09 * H).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,120,50,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-C, -C, C * 2, C * 2);
      ctx.restore();
    }

    // smoke is grey haze above, lit warm from below where it leaves the fire
    drawSmoke(ctx, list, scale, k) {
      const ready = SMOKE.neutral.length;
      if (!ready || !list.length) return;
      const top = this.groundY - this.h * 0.45;
      const span = this.groundY - top;
      for (const s of list) {
        const p = s.age / s.life;
        const a = smooth(0, 0.18, p) * (1 - smooth(0.55, 1, p)) * s.peak * k;
        if (a < 0.004) continue;
        const r = s.r0 * (0.55 + 1.6 * Math.pow(p, 0.8));
        const warm = clamp01((s.y - top) / span);
        const cs = Math.cos(s.rot) * scale;
        const sn = Math.sin(s.rot) * scale;
        ctx.setTransform(cs, sn, -sn, cs, s.x * scale, s.y * scale);
        const i = s.tex % ready;
        ctx.globalAlpha = a * (1 - warm * 0.45);
        ctx.drawImage(SMOKE.neutral[i], -r, -r, r * 2, r * 2);
        const wa = a * warm * warm * this.heat * 0.85;
        if (wa > 0.004) {
          ctx.globalAlpha = wa;
          ctx.drawImage(SMOKE.warm[i], -r, -r, r * 2, r * 2);
        }
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    // bloom by temperature, then a core streak along the velocity (≈1/25 s
    // shutter), so fast sparks read as motion and slow embers as points
    drawEmber(ctx, e, dim, scaleK) {
      const k = e.age / e.life;
      const fadeIn = Math.min(1, k / (e.spark ? 0.04 : 0.1));
      const fadeOut = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
      const fl = e.spark ? 1 : 0.72 + 0.28 * n1(e.age * e.flick + e.seed * 7);
      const a = fadeIn * fadeOut * fl * dim;
      if (a < 0.02) return;
      const temp = this.tempOf(e);
      const s = e.size * this.sizeK * scaleK;
      const hs = s * (6 + temp * 6);
      ctx.globalAlpha = a * (0.34 + 0.46 * temp);
      ctx.drawImage(this.spr.halo[Math.round(temp * 5)], e.x - hs / 2, e.y - hs / 2, hs, hs);
      const sh = e.spark ? 0.05 : 0.04;
      const dx = e.vx * sh;
      let dy = e.vy * sh;
      if (Math.abs(dx) + Math.abs(dy) < 0.3) dy = -0.3;
      ctx.globalAlpha = a;
      ctx.strokeStyle = TEMP_CSS[(temp * 63) | 0];
      ctx.lineWidth = s;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x - dx, e.y - dy);
      ctx.stroke();
    }

    drawBokeh(ctx) {
      for (const b of this.bokeh) {
        const p = b.age / b.life;
        const a = smooth(0, 0.25, p) * (1 - smooth(0.6, 1, p)) * b.peak * (0.75 + 0.25 * this.heat);
        if (a < 0.005) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(this.spr.bokeh, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
    }

    // a four-point star with faint diagonals and a small bloom
    drawGlints(ctx) {
      if (!this.glints.length) return;
      const { ray, white } = this.spr;
      const d = this.dpr;
      for (const g of this.glints) {
        const p = g.age / g.life;
        const env = Math.pow(Math.sin(Math.PI * p), 1.6);
        if (env < 0.01) continue;
        const L = g.size * (0.45 + 0.55 * env);
        const c = L * 0.55;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.globalAlpha = env * 0.85;
        ctx.drawImage(white, g.x - c, g.y - c, c * 2, c * 2);
        const ang = g.rot + g.spin * g.age;
        for (let r = 0; r < 4; r++) {
          const th = ang + (r * Math.PI) / 4;
          const long = r % 2 === 0;
          const len = long ? L * 2 : L * 0.9;
          const wid = Math.max(1, L * (long ? 0.075 : 0.05));
          const cs = Math.cos(th) * d;
          const sn = Math.sin(th) * d;
          ctx.setTransform(cs, sn, -sn, cs, g.x * d, g.y * d);
          ctx.globalAlpha = env * (long ? 0.95 : 0.4);
          ctx.drawImage(ray, -len / 2, -wid / 2, len, wid);
        }
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }

    // prefers-reduced-motion: one composed frame, no loop
    still() {
      for (let i = 0; i < SMOKE_VARIANTS; i++) buildSmoke();
      this.embers = [];
      this.sparks = [];
      this.bokeh = [];
      this.heat = 0.9;
      this.draw();
    }

    destroy() {
      this.running = false;
      cancelAnimationFrame(this.raf);
      clearTimeout(this.flashT);
      this.embers = [];
      this.sparks = [];
      this.smoke = [];
      this.wisps = [];
      this.bokeh = [];
      this.glints = [];
    }
  }

  /* ---------------------------------------------------------------- card */

  let uid = 0;

  class VeyrRailCard extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.uid = ++uid;

      let raw = [];
      try {
        raw = JSON.parse(this.querySelector('script[data-items]')?.textContent || '[]');
      } catch (err) {
        console.warn('[veyr-category-rail] item data unreadable', err);
      }
      // cut-out pieces first (stable), so index 0 matches the server-rendered piece
      this.items = raw
        .map((it, i) => [it, i])
        .sort((a, b) => (b[0].cut ? 1 : 0) - (a[0].cut ? 1 : 0) || a[1] - b[1])
        .map(([it]) => it);
      if (!this.items.length) return;

      this.stage = this.querySelector('[data-stage]');
      this.jewels = this.querySelector('[data-jewels]');
      this.track = this.querySelector('[data-track]');
      this.progress = this.querySelector('[data-progress]');
      this.nameEl = this.querySelector('[data-name]');
      this.priceEl = this.querySelector('[data-price]');
      this.optionsEl = this.querySelector('[data-options]');
      this.detailsEl = this.querySelector('[data-details]');
      this.soldoutEl = this.querySelector('[data-soldout]');
      this.formEl = this.querySelector('product-form-component');
      this.variantInput = this.querySelector('[data-variant-input]');

      this.index = 0;
      this.chosen = new Map();
      this.figs = new Map();
      this.swapToken = 0;
      this.ac = new AbortController();
      const sig = { signal: this.ac.signal };

      const first = this.jewels?.querySelector('[data-jewel]');
      if (first) this.figs.set(first.dataset.jewel, first);

      this.renderThumbs();
      this.renderOptions(this.items[0]);
      if (this.optionsEl && 'ResizeObserver' in window) {
        this.optRO = new ResizeObserver(() => {
          const w = this.optionsEl.clientWidth;
          if (w && Math.abs(w - (this.optionsW || 0)) > 1) this.renderOptions(this.items[this.index]);
        });
        this.optRO.observe(this.optionsEl);
      }
      this.updateRail(false);
      this.preload(1);
      this.preload(-1);

      this.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => this.step(-1), sig));
      this.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => this.step(1), sig));

      if (this.track) {
        this.track.addEventListener('scroll', () => this.onScroll(), { passive: true, signal: this.ac.signal });
        this.track.addEventListener('scrollend', () => this.endProgrammatic(), sig);
        this.track.addEventListener('click', (e) => {
          const t = e.target.closest('[data-index]');
          if (t) this.goTo(Number(t.dataset.index));
        }, sig);
        this.track.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          this.step(e.key === 'ArrowRight' ? 1 : -1);
          this.track.querySelector(`[data-index="${this.index}"]`)?.focus({ preventScroll: true });
        }, sig);
      }

      this.bindSwipe(sig);
      this.bindParallax(sig);
      this.bindFx();
      this.attachJewel(first);
    }

    disconnectedCallback() {
      this.ac?.abort();
      this.io?.disconnect();
      this.ro?.disconnect();
      this.optRO?.disconnect();
      this.fx?.destroy();
      clearTimeout(this.scrollSwapT);
      clearTimeout(this.progT);
      this._init = false;
    }

    /* ---- rail ---- */

    renderThumbs() {
      if (!this.track) return;
      const frag = document.createDocumentFragment();
      this.items.forEach((it, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `vcr-thumb${it.cut ? ' vcr-thumb--cut' : ''}`;
        b.dataset.index = String(i);
        b.setAttribute('aria-label', it.title);
        const src = it.cut?.t || it.photo?.t;
        if (src) {
          const img = document.createElement('img');
          img.src = src;
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.width = 120;
          img.height = 120;
          b.append(img);
        }
        frag.append(b);
      });
      this.track.replaceChildren(frag);
    }

    updateRail(scroll = true, smooth = true) {
      if (this.track) {
        this.track.querySelectorAll('[data-index]').forEach((b) => {
          const on = Number(b.dataset.index) === this.index;
          b.setAttribute('aria-current', on ? 'true' : 'false');
        });
        if (scroll) this.scrollToIndex(this.index, smooth);
      }
      if (this.progress) {
        const n = this.items.length;
        this.progress.style.width = `${100 / n}%`;
        this.progress.style.transform = `translateX(${this.index * 100}%)`;
      }
    }

    scrollToIndex(i, smooth = true) {
      const thumb = this.track?.querySelector(`[data-index="${i}"]`);
      if (!thumb) return;
      const left = thumb.offsetLeft - (this.track.clientWidth - thumb.offsetWidth) / 2;
      this.programmatic = true;
      clearTimeout(this.progT);
      this.progT = setTimeout(() => this.endProgrammatic(), 700);
      this.track.scrollTo({ left, behavior: smooth && !reduceQ.matches ? 'smooth' : 'auto' });
    }

    endProgrammatic() {
      clearTimeout(this.progT);
      this.programmatic = false;
    }

    onScroll() {
      if (this.programmatic || this.scrollRaf) return;
      this.scrollRaf = requestAnimationFrame(() => {
        this.scrollRaf = 0;
        const mid = this.track.scrollLeft + this.track.clientWidth / 2;
        let best = this.index;
        let bestD = Infinity;
        this.track.querySelectorAll('[data-index]').forEach((b) => {
          const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid);
          if (d < bestD) {
            bestD = d;
            best = Number(b.dataset.index);
          }
        });
        if (best !== this.index) this.goTo(best, { fromScroll: true });
      });
    }

    step(d) {
      const n = this.items.length;
      if (n < 2) return;
      this.goTo((this.index + d + n) % n, { dir: d });
    }

    goTo(i, { fromScroll = false, dir } = {}) {
      if (i === this.index || !this.items[i]) return;
      const d = dir ?? Math.sign(i - this.index);
      this.index = i;
      const item = this.items[i];
      this.updateInfo(item);
      this.updateRail(!fromScroll);
      clearTimeout(this.scrollSwapT);
      if (fromScroll) this.scrollSwapT = setTimeout(() => this.swapJewel(this.items[this.index], d), 110);
      else this.swapJewel(item, d);
      this.preload(1);
      this.preload(-1);
    }

    /* ---- jewel layer ---- */

    figureFor(item) {
      let fig = this.figs.get(item.handle);
      if (fig) return fig;
      fig = document.createElement('figure');
      fig.dataset.jewel = item.handle;
      const float = document.createElement('span');
      float.className = 'vcr-jewel__float';
      const img = document.createElement('img');
      img.className = 'vcr-jewel__img';
      img.alt = item.title;
      img.decoding = 'async';
      if (item.cut) {
        const c = item.cut;
        fig.className = `vcr-jewel vcr-jewel--${c.mode === 'hang' ? 'hang' : 'float'}`;
        fig.style.setProperty('--s', String((Number(c.scale) || 100) / 100));
        fig.style.setProperty('--lift', `${Number(c.lift) || 0}%`);
        img.sizes = '(min-width: 990px) 34vw, (min-width: 768px) 70vw, 48vw';
        img.srcset = `${c.s} 600w, ${c.m} 900w, ${c.l} 1300w`;
        img.src = c.m;
        float.append(img);
        const tint = document.createElement('span');
        tint.className = 'vcr-jewel__tint';
        tint.setAttribute('aria-hidden', 'true');
        tint.style.setProperty('--mask', `url("${c.m}")`);
        float.append(tint);
        const shine = document.createElement('span');
        shine.className = 'vcr-jewel__shine';
        shine.setAttribute('aria-hidden', 'true');
        shine.style.setProperty('--mask', `url("${c.m}")`);
        float.append(shine);
      } else {
        fig.className = 'vcr-jewel vcr-jewel--photo';
        if (item.photo) {
          img.sizes = '(min-width: 990px) 30vw, (min-width: 768px) 62vw, 34vw';
          img.srcset = `${item.photo.s} 450w, ${item.photo.m} 700w, ${item.photo.l} 900w`;
          img.src = item.photo.m;
          float.append(img);
        }
      }
      fig.append(float);
      this.figs.set(item.handle, fig);
      return fig;
    }

    preload(d) {
      const n = this.items.length;
      if (n < 2) return;
      this.figureFor(this.items[(this.index + d + n) % n]);
    }

    async swapJewel(item, dir) {
      if (!this.jewels) return;
      const token = ++this.swapToken;
      const fig = this.figureFor(item);
      const img = fig.querySelector('img');
      if (img && !img.complete) await Promise.race([img.decode().catch(() => {}), wait(240)]);
      if (token !== this.swapToken) return;

      const d = dir < 0 ? -1 : 1;
      this.jewels.querySelectorAll('.vcr-jewel').forEach((el) => {
        if (el === fig) return;
        if (el.classList.contains('is-active') || el.classList.contains('is-leaving')) {
          el.style.setProperty('--dir', String(d));
          el.classList.remove('is-active');
          el.classList.add('is-leaving');
          clearTimeout(el._leaveT);
          el._leaveT = setTimeout(() => {
            el.classList.remove('is-leaving');
            if (!el.classList.contains('is-active')) el.remove();
          }, 420);
        }
      });

      clearTimeout(fig._leaveT);
      fig.classList.remove('is-active', 'is-leaving');
      fig.style.setProperty('--dir', String(d));
      if (!fig.isConnected) this.jewels.append(fig);
      void fig.offsetWidth; // commit the enter-from state before activating
      fig.classList.add('is-active');
      this.attachJewel(fig);

      clearTimeout(this.landT);
      this.landT = setTimeout(() => {
        if (token !== this.swapToken) return;
        this.stage?.classList.remove('is-landing');
        void this.stage?.offsetWidth;
        this.stage?.classList.add('is-landing');
        this.fx?.burst(mobileQ.matches ? 6 : 10);
        setTimeout(() => this.stage?.classList.remove('is-landing'), 950);
      }, 360);
    }

    // Hand the active piece to the FX layer: the hover/shadow clock, the shadow
    // width, and for cut-outs the jewel's own highlight points for the glints.
    attachJewel(fig) {
      if (!fig || !this.stage) return;
      const mode = fig.classList.contains('vcr-jewel--hang')
        ? 'hang'
        : fig.classList.contains('vcr-jewel--photo')
          ? 'photo'
          : 'float';
      const fw = fig.offsetWidth / (this.stage.offsetWidth || 1);
      const cw = mode === 'hang' ? 0.3 : Math.min(0.62, Math.max(0.22, fw * (mode === 'photo' ? 0.7 : 0.62)));
      this.stage.style.setProperty('--cw', `${(cw * 100).toFixed(1)}%`);
      if (!this.fx) return;
      this.fx.setJewel(fig, mode);
      const item = this.items.find((it) => it.handle === fig.dataset.jewel);
      if (!item?.cut || reduceQ.matches) return;
      const img = fig.querySelector('.vcr-jewel__img');
      const float = fig.querySelector('.vcr-jewel__float');
      highlights(item.cut.s).then((pts) => {
        if (!pts.length || !this.fx || this.fx.floatEl !== float) return;
        this.fx.glintSrc = () => (fig.classList.contains('is-active') ? { img, pts } : null);
      });
    }

    /* ---- product info + form ---- */

    updateInfo(item) {
      if (this.nameEl) {
        this.nameEl.textContent = item.title;
        this.nameEl.href = item.url;
      }
      if (this.detailsEl) this.detailsEl.href = item.url;
      if (this.formEl) this.formEl.dataset.productId = String(item.id);
      const pid = this.formEl?.querySelector('input[name="product-id"]');
      if (pid) pid.value = String(item.id);
      this.renderOptions(item);
    }

    currentVariant(item) {
      const id = this.chosen.get(item.id) ?? item.v0;
      return item.variants.find((v) => v.id === id) || item.variants.find((v) => v.a) || item.variants[0];
    }

    renderOptions(item) {
      const v = this.currentVariant(item);
      this.applyVariant(item, v);
      if (!this.optionsEl) return;
      if (item.single || !item.options?.length || item.variants.length < 2) {
        this.optionsEl.replaceChildren();
        return;
      }
      const frag = document.createDocumentFragment();
      item.options.forEach((name, oi) => {
        const values = [...new Set(item.variants.map((x) => x.o[oi]))];
        // a plain group (not fieldset/legend) so the label can sit inline on phones
        const fs = document.createElement('div');
        fs.className = 'vcr-opt';
        const lg = document.createElement('span');
        lg.className = 'vcr-opt__label';
        lg.textContent = name;
        lg.setAttribute('aria-hidden', 'true');
        fs.append(lg);
        if (values.length <= 5) {
          const wrap = document.createElement('div');
          wrap.className = 'vcr-opt__chips';
          wrap.setAttribute('role', 'radiogroup');
          wrap.setAttribute('aria-label', name);
          values.forEach((val) => {
            const lab = document.createElement('label');
            lab.className = 'vcr-chip';
            const inp = document.createElement('input');
            inp.type = 'radio';
            inp.name = `vcr-${this.uid}-${oi}`;
            inp.value = val;
            inp.checked = v?.o[oi] === val;
            inp.addEventListener('change', () => this.onOption(item, oi, val));
            const span = document.createElement('span');
            span.textContent = val;
            lab.append(inp, span);
            wrap.append(lab);
          });
          fs.append(wrap);
        } else {
          fs.append(this.makeSelect(item, oi, name, values, v));
          fs.classList.add('vcr-opt--select');
        }
        frag.append(fs);
      });
      this.optionsEl.replaceChildren(frag);
      this.fitOptions(item);
      this.markAvailability(item);
    }

    makeSelect(item, oi, name, values, v) {
      const sel = document.createElement('select');
      sel.className = 'vcr-select';
      sel.setAttribute('aria-label', name);
      values.forEach((val) => {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = val;
        o.selected = v?.o[oi] === val;
        sel.append(o);
      });
      sel.addEventListener('change', () => this.onOption(item, oi, sel.value));
      return sel;
    }

    // a chip row that does not fit its panel on one line becomes a select, so
    // every option stays fully in frame instead of running off the screen edge
    fitOptions(item) {
      if (!this.optionsEl) return;
      const v = this.currentVariant(item);
      this.optionsW = this.optionsEl.clientWidth;
      this.optionsEl.querySelectorAll('.vcr-opt').forEach((fs, oi) => {
        const wrap = fs.querySelector('.vcr-opt__chips');
        if (!wrap || !wrap.clientWidth || wrap.scrollWidth <= wrap.clientWidth + 1) return;
        const name = item.options[oi];
        const values = [...new Set(item.variants.map((x) => x.o[oi]))];
        wrap.replaceWith(this.makeSelect(item, oi, name, values, v));
        fs.classList.add('vcr-opt--select');
      });
    }

    onOption(item, oi, val) {
      const cur = this.currentVariant(item);
      const want = cur.o.slice();
      want[oi] = val;
      const exact = item.variants.find((x) => x.o.every((o, k) => o === want[k]));
      const fallback =
        item.variants.find((x) => x.o[oi] === val && x.a) || item.variants.find((x) => x.o[oi] === val);
      const next = exact || fallback;
      if (!next) return;
      this.chosen.set(item.id, next.id);
      if (next !== exact) {
        this.renderOptions(item); // other options had to move
      } else {
        this.applyVariant(item, next);
        this.markAvailability(item);
      }
    }

    markAvailability(item) {
      const v = this.currentVariant(item);
      this.optionsEl?.querySelectorAll('.vcr-opt').forEach((fs, oi) => {
        fs.querySelectorAll('.vcr-chip').forEach((lab) => {
          const val = lab.querySelector('input').value;
          const ok = item.variants.some((x) => x.a && x.o[oi] === val && x.o.every((o, k) => k === oi || o === v.o[k]));
          lab.classList.toggle('is-out', !ok);
        });
      });
    }

    applyVariant(item, v) {
      if (!v) return;
      this.chosen.set(item.id, v.id);
      if (this.priceEl) this.priceEl.textContent = v.p;
      if (this.variantInput) this.variantInput.value = String(v.id);
      const btn = this.formEl?.querySelector('button[name="add"]');
      if (btn) btn.disabled = !v.a;
      if (this.soldoutEl) this.soldoutEl.hidden = !!v.a;
      const atc = this.formEl?.querySelector('add-to-cart-component');
      const media = item.photo?.t || item.cut?.t;
      if (atc && media) atc.dataset.productVariantMedia = media;
    }

    /* ---- gestures + depth ---- */

    bindSwipe(sig) {
      if (!this.stage) return;
      let sx = 0;
      let sy = 0;
      let on = false;
      this.stage.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target.closest('button, a')) return;
        on = true;
        sx = e.clientX;
        sy = e.clientY;
      }, sig);
      const end = (e) => {
        if (!on) return;
        on = false;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) this.step(dx < 0 ? 1 : -1);
      };
      this.stage.addEventListener('pointerup', end, sig);
      this.stage.addEventListener('pointercancel', () => (on = false), sig);
    }

    bindParallax(sig) {
      if (!this.stage) return;
      let raf = 0;
      let px = 0;
      let py = 0;
      const apply = () => {
        raf = 0;
        this.stage.style.setProperty('--px', px.toFixed(3));
        this.stage.style.setProperty('--py', py.toFixed(3));
      };
      this.stage.addEventListener('pointermove', (e) => {
        if (!fineQ.matches || reduceQ.matches || e.pointerType !== 'mouse') return;
        const r = this.stage.getBoundingClientRect();
        px = ((e.clientX - r.left) / r.width) * 2 - 1;
        py = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (!raf) raf = requestAnimationFrame(apply);
      }, sig);
      this.stage.addEventListener('pointerleave', () => {
        px = 0;
        py = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      }, sig);
    }

    bindFx() {
      const back = this.querySelector('[data-fx-back]');
      const front = this.querySelector('[data-fx]');
      const root = this.closest('veyr-category-rail');
      if ((!back && !front) || !this.stage) return;
      const density = root?.dataset.density || 'medium';
      const smoke = root?.dataset.smoke !== 'false';
      if (density === 'off' && !smoke) return;
      this.fx = new StageFX(this.stage, { back, front, density, smoke });
      this.fx.shadowEl = this.stage.querySelector('.vcr-stage__shadow');

      this.ro = new ResizeObserver(() => this.fx?.resize());
      this.ro.observe(this.stage);
      mobileQ.addEventListener?.('change', () => this.fx?.resize(), { signal: this.ac.signal });

      // reduced motion: one composed still (light pool + smoke), no loop
      if (reduceQ.matches) {
        this.fx.still();
        return;
      }
      // JS now owns the hover clock; CSS keyframes stay as the no-FX fallback
      this.stage.dataset.fxLive = '';

      this.io = new IntersectionObserver(
        (entries) => entries.forEach((en) => this.fx?.setVisible(en.isIntersecting)),
        { rootMargin: '120px 0px' }
      );
      this.io.observe(this.stage);

      document.addEventListener('visibilitychange', () => this.fx?.sync(), { signal: this.ac.signal });
      reduceQ.addEventListener?.('change', () => this.fx?.sync(), { signal: this.ac.signal });
    }
  }

  // The section shell: the background smoke loop. The video is fetched only
  // when the section comes near the viewport, plays only while it is on
  // screen and the tab is visible, and stays on its poster frame (a still) for
  // prefers-reduced-motion or when the browser refuses autoplay (low-power mode).
  class VeyrCategoryRail extends HTMLElement {
    connectedCallback() {
      const v = this.querySelector('[data-vcr-smoke]');
      if (!v || this.smokeIO) return;
      this.smoke = v;
      v.muted = true;
      this.sac = new AbortController();
      const sig = { signal: this.sac.signal };
      this.smokeIO = new IntersectionObserver(
        (entries) => {
          this.near = entries.some((en) => en.isIntersecting);
          this.syncSmoke();
        },
        { rootMargin: '200px 0px' }
      );
      this.smokeIO.observe(this);
      document.addEventListener('visibilitychange', () => this.syncSmoke(), sig);
      reduceQ.addEventListener?.('change', () => this.syncSmoke(), sig);
    }

    syncSmoke() {
      const v = this.smoke;
      if (!v) return;
      if (this.near && !document.hidden && !reduceQ.matches) {
        if (!v.getAttribute('src')) v.setAttribute('src', v.dataset.src);
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    }

    disconnectedCallback() {
      this.smokeIO?.disconnect();
      this.smokeIO = null;
      this.sac?.abort();
    }
  }

  customElements.define('veyr-rail-card', VeyrRailCard);
  if (!customElements.get('veyr-category-rail')) customElements.define('veyr-category-rail', VeyrCategoryRail);
})();
