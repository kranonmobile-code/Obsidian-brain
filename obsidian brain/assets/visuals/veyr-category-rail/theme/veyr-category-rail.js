/* VEYR Category Rail
   1 · layout + sideways rail: scrolling, swiping, clicking or the arrows make one
       piece active; the active piece drives the jewel layer, name, price,
       options and the add-to-cart form.
   2 · layered depth: transparent jewel layers crossfade with a small slide/zoom;
       contact shadow, warm glow and under-light live in CSS around them.
   3 · FX canvas per stage: embers, soft smoke and a flickering warm light.
       requestAnimationFrame, paused off-screen (IntersectionObserver) and in a
       hidden tab, fewer particles on mobile, off for prefers-reduced-motion. */
(() => {
  if (customElements.get('veyr-rail-card')) return;

  const reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQ = window.matchMedia('(max-width: 767.98px)');
  const fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------------------------------------------------------------- FX */

  const SPRITES = {};
  function sprite(key, size, stops) {
    if (SPRITES[key]) return SPRITES[key];
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => grad.addColorStop(o, col));
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    SPRITES[key] = c;
    return c;
  }

  const EMBER_COUNT = { off: 0, low: 26, medium: 44, high: 60 };

  class StageFX {
    constructor(canvas, stage, { density = 'medium', smoke = true } = {}) {
      this.canvas = canvas;
      this.stage = stage;
      this.ctx = canvas.getContext('2d');
      this.density = density;
      this.smokeOn = smoke;
      this.embers = [];
      this.smoke = [];
      this.running = false;
      this.visible = false;
      this.last = 0;
      this.t = 0;
      this.loop = this.loop.bind(this);
      this.sprites = {
        hot: sprite('hot', 32, [[0, 'rgba(255,250,230,1)'], [0.25, 'rgba(255,226,160,0.9)'], [0.6, 'rgba(255,170,80,0.25)'], [1, 'rgba(255,140,40,0)']]),
        mid: sprite('mid', 32, [[0, 'rgba(255,214,150,1)'], [0.25, 'rgba(255,154,60,0.85)'], [0.6, 'rgba(255,110,30,0.22)'], [1, 'rgba(255,90,20,0)']]),
        cool: sprite('cool', 32, [[0, 'rgba(255,150,90,0.95)'], [0.3, 'rgba(255,74,28,0.7)'], [0.65, 'rgba(200,40,10,0.18)'], [1, 'rgba(160,30,10,0)']]),
        smoke: sprite('smoke', 128, [[0, 'rgba(206,182,164,0.55)'], [0.45, 'rgba(150,128,116,0.22)'], [1, 'rgba(90,80,76,0)']]),
      };
      this.resize();
      this.seed();
    }

    // Particle budget follows the stage area (reference: the ~690×530 desktop
    // stage), so the small mobile row scene stays as airy as the desktop one.
    areaK() {
      const k = ((this.w || 0) * (this.h || 0)) / (690 * 530);
      return Math.min(1, Math.max(0.28, k));
    }

    targets() {
      const k = this.areaK();
      const base = EMBER_COUNT[this.density] ?? EMBER_COUNT.medium;
      const embers = base === 0 ? 0 : Math.max(10, Math.round(base * k));
      const smoke = this.smokeOn ? Math.max(3, Math.round(6 * Math.min(1, k * 1.6))) : 0;
      return { embers, smoke };
    }

    resize() {
      const r = this.stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, mobileQ.matches ? 1.5 : 1.75);
      this.w = r.width;
      this.h = r.height;
      this.canvas.width = Math.round(r.width * dpr);
      this.canvas.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = parseFloat(getComputedStyle(this.stage).getPropertyValue('--ground')) || 63;
      this.groundY = (this.h * g) / 100;
      this.sizeK = Math.min(1, Math.max(0.72, Math.sqrt(this.areaK()) * 1.15));
    }

    seed() {
      const { embers, smoke } = this.targets();
      this.embers = Array.from({ length: embers }, () => this.ember(true));
      this.smoke = Array.from({ length: smoke }, () => this.puff(true));
    }

    ember(initial = false, burst = false) {
      const spread = this.w * (burst ? 0.12 : 0.3);
      const life = burst ? rand(1.2, 2.4) : rand(2.4, 5);
      const e = {
        x: this.w / 2 + (Math.random() + Math.random() - 1) * spread,
        y: this.groundY + rand(-6, 14),
        vx: rand(-8, 8) + (burst ? rand(-30, 30) : 0),
        vy: -(burst ? rand(55, 110) : rand(16, 44)),
        size: rand(0.9, burst ? 2.6 : 2.2),
        life,
        age: initial ? rand(0, life) : 0,
        wob: rand(0, Math.PI * 2),
        wobF: rand(1.2, 3.2),
        wobA: rand(4, 14),
        flick: rand(5, 11),
      };
      if (initial) e.y -= -e.vy * e.age * 0.85;
      return e;
    }

    puff(initial = false) {
      const life = rand(7, 12);
      return {
        x: this.w / 2 + rand(-0.3, 0.3) * this.w,
        y: this.groundY + rand(-10, 24),
        r0: this.w * rand(0.1, 0.16),
        vx: rand(-5, 5),
        vy: -rand(6, 13),
        life,
        age: initial ? rand(0, life) : 0,
        peak: rand(0.05, 0.1),
      };
    }

    burst(n = 10) {
      if (!this.running || EMBER_COUNT[this.density] === 0) return;
      for (let i = 0; i < n; i++) this.embers.push(this.ember(false, true));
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
      const dt = Math.min((now - this.last) / 1000, 0.05);
      this.last = now;
      this.t += dt;
      this.step(dt);
      this.draw();
      this.raf = requestAnimationFrame(this.loop);
    }

    step(dt) {
      const { embers: targetE, smoke: targetS } = this.targets();
      while (this.smoke.length > targetS) this.smoke.pop();
      while (this.smoke.length < targetS) this.smoke.push(this.puff());
      for (let i = this.embers.length - 1; i >= 0; i--) {
        const e = this.embers[i];
        e.age += dt;
        e.wob += e.wobF * dt;
        e.x += (e.vx + Math.sin(e.wob) * e.wobA) * dt;
        e.y += e.vy * dt;
        e.vy *= 1 - 0.08 * dt;
        if (e.age >= e.life || e.y < -10) {
          if (this.embers.length > targetE) this.embers.splice(i, 1);
          else this.embers[i] = this.ember();
        }
      }
      while (this.embers.length < targetE) this.embers.push(this.ember());
      for (let i = 0; i < this.smoke.length; i++) {
        const s = this.smoke[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age >= s.life) this.smoke[i] = this.puff();
      }
    }

    draw() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      // warm light: slow breath + small firelight flicker at the stone surface
      const breath = 0.5 + 0.5 * Math.sin(this.t * ((Math.PI * 2) / 5.6));
      const flicker = 0.85 + 0.15 * Math.sin(this.t * 13.1) * Math.sin(this.t * 7.3 + 1.7);
      const a = (0.05 + 0.06 * breath) * flicker;
      const gr = ctx.createRadialGradient(w / 2, this.groundY, 0, w / 2, this.groundY, w * 0.42);
      gr.addColorStop(0, `rgba(255,150,64,${a.toFixed(3)})`);
      gr.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);

      // smoke
      ctx.globalCompositeOperation = 'source-over';
      for (const s of this.smoke) {
        const k = s.age / s.life;
        const alpha = s.peak * Math.sin(Math.PI * k);
        if (alpha <= 0.002) continue;
        const r = s.r0 * (1 + k * 1.6);
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.sprites.smoke, s.x - r, s.y - r, r * 2, r * 2);
      }

      // embers
      ctx.globalCompositeOperation = 'lighter';
      for (const e of this.embers) {
        const k = e.age / e.life;
        const fadeIn = Math.min(1, k / 0.12);
        const fadeOut = k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1;
        const tw = 0.7 + 0.3 * Math.sin(e.age * e.flick + e.wob);
        const alpha = Math.max(0, fadeIn * fadeOut * tw);
        if (alpha <= 0.01) continue;
        const spr = k < 0.3 ? this.sprites.hot : k < 0.65 ? this.sprites.mid : this.sprites.cool;
        const size = e.size * (6 - k * 2.2) * (this.sizeK || 1);
        ctx.globalAlpha = alpha;
        ctx.drawImage(spr, e.x - size / 2, e.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    destroy() {
      this.running = false;
      cancelAnimationFrame(this.raf);
      this.embers = [];
      this.smoke = [];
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
    }

    disconnectedCallback() {
      this.ac?.abort();
      this.io?.disconnect();
      this.ro?.disconnect();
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
          fs.append(sel);
        }
        frag.append(fs);
      });
      this.optionsEl.replaceChildren(frag);
      this.markAvailability(item);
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
      const canvas = this.querySelector('[data-fx]');
      const root = this.closest('veyr-category-rail');
      if (!canvas || !this.stage || reduceQ.matches) return;
      const density = root?.dataset.density || 'medium';
      const smoke = root?.dataset.smoke !== 'false';
      if (density === 'off' && !smoke) return;
      this.fx = new StageFX(canvas, this.stage, { density, smoke });

      this.io = new IntersectionObserver(
        (entries) => entries.forEach((en) => this.fx?.setVisible(en.isIntersecting)),
        { rootMargin: '120px 0px' }
      );
      this.io.observe(this.stage);

      this.ro = new ResizeObserver(() => this.fx?.resize());
      this.ro.observe(this.stage);

      document.addEventListener('visibilitychange', () => this.fx?.sync(), { signal: this.ac.signal });
      reduceQ.addEventListener?.('change', () => this.fx?.sync(), { signal: this.ac.signal });
      mobileQ.addEventListener?.('change', () => this.fx?.resize(), { signal: this.ac.signal });
    }
  }

  class VeyrCategoryRail extends HTMLElement {}

  customElements.define('veyr-rail-card', VeyrRailCard);
  if (!customElements.get('veyr-category-rail')) customElements.define('veyr-category-rail', VeyrCategoryRail);
})();
