/**
 * VEYR — AURELIS "Ravine" colour chooser.
 *
 * Two masters, both permanently assigned to one <video> each:
 *   forward — every arrival clip, concatenated in block order
 *   reverse — every departure clip, same order, same offsets
 *
 * A switch from A to B is therefore four seeks and two crossfades:
 *
 *   1. seek reverse to start[A]  — its first frame IS the frame on screen,
 *      because the departure is the arrival reversed, so this handover
 *      crossfades two identical frames and cannot be seen.
 *   2. play reverse until start[A] + duration[A] − dissolve.
 *   3. seek forward to start[B], play, and crossfade over the dissolve. Both
 *      sides show the empty-water head every clip begins with; measured over
 *      all 42 ordered pairs this seam reads 0,2x to 0,7x against the motion
 *      around it, so it is quieter than the film itself.
 *   4. pause forward on the last frame of clip B, the rest pose, which is the
 *      same frame as poster[B].
 *
 * Clip boundaries carry forced keyframes, so every seek is frame-exact.
 *
 * The cart is never touched here. The theme's <product-form-component> owns
 * it; this file only keeps the hidden variant input in step with the colour
 * and size, then asks that component to submit.
 */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

// Eén frame op 30 fps. De clips liggen kop aan kont in de master, dus het
// tijdstip start+duration is al het EERSTE frame van de volgende kleur -- en
// dat is leeg water, want daar begint elke clip mee. Stoppen we daarop, dan
// rust de sectie op een lege plas in plaats van op het juweel. Gemeten op goud:
// doel 1,800 s gaf exact 1,801 s en toonde de opkomst van ijsblauw. De
// ruststand is het LAATSTE frame van de eigen clip, dus één frame eerder.
const FRAME = 1 / 30;

class VeyrAurelisRavine extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready === 'true') return;
    this.dataset.ready = 'true';

    this.variants = this.#json('[data-veyr-rav-variants]', []);
    this.states = this.#json('[data-veyr-rav-states]', []);
    this.media = this.#json('[data-veyr-rav-media]', {});
    if (!this.states.length) return;

    this.dissolve = (parseInt(this.dataset.dissolveMs, 10) || 350) / 1000;
    this.index = parseInt(this.dataset.startIndex, 10) || 0;
    this.token = 0;

    this.poster = this.querySelector('[data-veyr-rav-poster]');
    this.vForward = this.querySelector('[data-veyr-rav-video="forward"]');
    this.vReverse = this.querySelector('[data-veyr-rav-video="reverse"]');
    this.swatches = [...this.querySelectorAll('[data-veyr-rav-swatch]')];
    this.steps = [...this.querySelectorAll('.veyr-rav__step')];
    this.sizes = [...this.querySelectorAll('[data-veyr-rav-size]')];
    this.priceEl = this.querySelector('[data-veyr-rav-price]');
    this.colourEl = this.querySelector('[data-veyr-rav-colour-name]');
    this.statusEl = this.querySelector('[data-veyr-rav-status]');
    this.variantInput = this.querySelector('[data-veyr-rav-variant-input]');
    this.form = this.querySelector('product-form-component');

    this.size = this.#currentSize();

    this.#wireMedia();
    this.#wireSwatches();
    this.#wireSizes();
    this.#wireArrows();
    this.#wireSlide();
    this.#syncUI();
  }

  #json(sel, fallback) {
    const el = this.querySelector(sel);
    if (!el) return fallback;
    try { return JSON.parse(el.textContent); } catch { return fallback; }
  }

  #currentSize() {
    const active = this.sizes.find((s) => s.getAttribute('aria-checked') === 'true');
    if (active) return active.dataset.value;
    return this.sizes.length ? this.sizes[0].dataset.value : '';
  }

  /* ---------------------------------------------------------------- media */

  #wireMedia() {
    if (!this.media.forward || !this.media.reverse) return;
    this.vForward.src = this.media.forward;
    this.vReverse.src = this.media.reverse;
    // preload="none" in the markup keeps the homepage light; we only start
    // fetching once the visitor has shown intent by reaching the section.
    // Bewaard, zodat een eerste interactie die vóór de observer valt - een
    // deeplink met toetsenbord, of een pijl direct na het laden - de masters
    // alsnog ophaalt in plaats van op een niet-geladen seek te stranden.
    this.laadMasters = () => {
      if (this.vForward.preload === 'auto') return;
      this.vForward.preload = 'auto';
      this.vReverse.preload = 'auto';
      this.vForward.load();
      this.vReverse.load();
    };
    const start = this.laadMasters;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { start(); io.disconnect(); }
      }, { rootMargin: '200px' });
      io.observe(this);
    } else {
      start();
    }
  }

  /** Seek and wait until the frame is actually decoded and presented. */
  #seek(video, time) {
    return new Promise((resolve) => {
      if (Math.abs(video.currentTime - time) < 0.005 && video.readyState >= 2) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        video.removeEventListener('seeked', finish);
        resolve();
      };
      video.addEventListener('seeked', finish, { once: true });
      // A seek on a not-yet-buffered range can stall; do not hang the UI on
      // it, but give it enough room that the common case really lands.
      setTimeout(finish, 900);
      try { video.currentTime = time; } catch { finish(); }
    });
  }

  /**
   * Play `video` until `until` seconds, or until the token is superseded.
   *
   * The guard is a STALL watchdog, not a wall clock. A fixed cap was wrong:
   * seeking to a distant offset in a 3,5 MB master makes the CDN serve a new
   * byte range, and that re-buffer easily costs more than the clip's own
   * length. Measured: with a cap of span + 1,5 s the arrival was cut off
   * 0,13-0,17 s short on every colour that needed a cold range. Waiting on
   * *progress* instead tolerates a slow range while still refusing to hang.
   */
  #playUntil(video, until, span, token) {
    return new Promise((resolve) => {
      let raf = 0;
      let timer = 0;
      let laatsteTijd = video.currentTime;
      let laatsteVoortgang = performance.now();
      const hardeGrens = performance.now() + Math.max(span, 0) * 1000 + 15000;
      const stop = (why) => {
        if (raf) cancelAnimationFrame(raf);
        if (timer) clearInterval(timer);
        resolve(why);
      };
      const check = () => {
        if (token !== this.token) { stop('aborted'); return; }
        const t = video.currentTime;
        if (t >= until) { stop('done'); return; }
        if (t > laatsteTijd + 0.001) { laatsteTijd = t; laatsteVoortgang = performance.now(); }
        else if (performance.now() - laatsteVoortgang > 2500) { stop('stalled'); return; }
        if (performance.now() > hardeGrens) { stop('timeout'); return; }
        raf = requestAnimationFrame(check);
      };
      // requestAnimationFrame alone is not enough. A background tab, a
      // low-power mode or a preview pane that is visible but not compositing
      // delivers no frame callbacks at all while the video keeps playing --
      // measured here: 0 callbacks in 500 ms with visibilityState "visible".
      // The clip then runs past its own end into the next colour and the
      // promise never settles. The interval is the guarantee; rAF only makes
      // the stop frame-accurate on the frames that do arrive.
      timer = setInterval(check, 25);
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* autoplay refused; the watchdog ends it */ });
      raf = requestAnimationFrame(check);
    });
  }

  async #transition(to) {
    const from = this.index;
    if (to === from) return;
    const a = this.states[from];
    const b = this.states[to];
    if (!a || !b) return;

    this.index = to;
    this.#syncUI();

    if (REDUCED.matches || !this.media.forward) {
      this.#showPoster(to);
      return;
    }

    if (this.laadMasters) this.laadMasters();

    // Elke klik verhoogt het token; een lopende overgang ziet dat en stopt.
    // De winnaar pauzeert beide masters op zijn eigen slotframe, dus een
    // afgebroken overgang hoeft zelf niets op te ruimen.
    const token = ++this.token;
    // 1. Departure. reverse[start[A]] is the frame already on screen.
    await this.#seek(this.vReverse, a.start);
    if (token !== this.token) return;
    this.#show(this.vReverse);
    const handover = a.start + Math.max(a.duration - this.dissolve, 0);
    await this.#playUntil(this.vReverse, handover, handover - a.start, token);
    if (token !== this.token) return;

    // 2. Arrival. Both sides are on empty water here, so the crossfade has
    //    nothing to betray it.
    await this.#seek(this.vForward, b.start);
    if (token !== this.token) return;
    this.vForward.style.transitionDuration = `${this.dissolve}s`;
    this.#show(this.vForward);
    const rust = b.start + b.duration - FRAME;
    const eind = await this.#playUntil(this.vForward, rust, b.duration, token);
    if (token !== this.token) return;

    // 3. Rest on the closing frame, which is exactly poster[B]. If playback
    //    could not reach it -- a stalled range, a refused autoplay -- snap to
    //    it anyway, so the rest pose is never a half-risen jewel.
    this.vForward.pause();
    this.vReverse.pause();
    if (eind !== 'done') {
      try { this.vForward.currentTime = rust; } catch { /* nvt */ }
    }
  }

  #show(video) {
    [this.vForward, this.vReverse].forEach((v) => {
      v.classList.toggle('is-active', v === video);
    });
    if (this.poster) this.poster.classList.add('is-hidden');
  }

  #showPoster(i) {
    const s = this.states[i];
    if (this.poster && s && s.poster) {
      this.poster.src = s.poster;
      this.poster.classList.remove('is-hidden');
    }
    [this.vForward, this.vReverse].forEach((v) => v.classList.remove('is-active'));
  }

  /* -------------------------------------------------------------- variants */

  #match(colour, size) {
    if (!colour) return null;
    const ofColour = this.variants.filter((v) => v.colour === colour);
    if (!ofColour.length) return null;
    return (
      ofColour.find((v) => v.size === size && v.available) ||
      ofColour.find((v) => v.size === size) ||
      ofColour.find((v) => v.available) ||
      ofColour[0]
    );
  }

  #syncUI() {
    const s = this.states[this.index];
    if (!s) return;
    const variant = this.#match(s.optionValue, this.size);

    this.swatches.forEach((el, i) => {
      const on = i === this.index;
      el.setAttribute('aria-checked', String(on));
      el.tabIndex = on ? 0 : -1;
    });
    this.steps.forEach((el, i) => {
      el.toggleAttribute('data-active', i === this.index);
      el.toggleAttribute('data-passed', i < this.index);
    });
    if (this.colourEl) this.colourEl.textContent = s.label || '';
    if (this.priceEl && variant) this.priceEl.textContent = variant.price;

    // Sizes that do not exist in this colour are marked, not hidden, so the
    // row does not reflow under the pointer mid-choice.
    this.sizes.forEach((el) => {
      const v = this.#match(s.optionValue, el.dataset.value);
      const same = v && v.size === el.dataset.value;
      el.toggleAttribute('data-unavailable', !(same && v.available));
      el.setAttribute('aria-checked', String(el.dataset.value === this.size));
      el.tabIndex = el.dataset.value === this.size ? 0 : -1;
      if (v) el.href = v.url;
    });

    if (this.variantInput) {
      this.variantInput.value = variant ? String(variant.id) : '';
    }
    this.#setOrderable(Boolean(variant && variant.available), s);
  }

  #setOrderable(can, state) {
    const slide = this.querySelector('[data-veyr-rav-slide]');
    const text = this.querySelector('[data-veyr-rav-slide-text]');
    if (slide) slide.toggleAttribute('data-disabled', !can);
    if (text) {
      text.textContent = can
        ? 'SLIDE TO ADD'
        : (state && state.optionValue ? 'SOLD OUT' : 'NOT AVAILABLE');
    }
  }

  /* ---------------------------------------------------------------- inputs */

  #wireSwatches() {
    this.swatches.forEach((el, i) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.#transition(i);
      });
      el.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (i + step + this.swatches.length) % this.swatches.length;
        this.swatches[next].focus();
        this.#transition(next);
      });
    });
  }

  #wireSizes() {
    this.sizes.forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.size = el.dataset.value;
        this.#syncUI();
      });
    });
  }

  #wireArrows() {
    const prev = this.querySelector('[data-veyr-rav-prev]');
    const next = this.querySelector('[data-veyr-rav-next]');
    if (prev) prev.addEventListener('click', () => {
      this.#transition((this.index - 1 + this.states.length) % this.states.length);
    });
    if (next) next.addEventListener('click', () => {
      this.#transition((this.index + 1) % this.states.length);
    });
  }

  /* ----------------------------------------------------------------- slide */

  #wireSlide() {
    const slide = this.querySelector('[data-veyr-rav-slide]');
    const track = this.querySelector('[data-veyr-rav-track]');
    const fill = this.querySelector('[data-veyr-rav-fill]');
    const handle = this.querySelector('[data-veyr-rav-handle]');
    const native = this.querySelector('.veyr-rav__cta-wrap');
    if (!slide || !track || !handle || !this.form) return;

    // Only now that the control is proven wireable do we hide the plain button.
    slide.hidden = false;
    if (native) native.classList.add('veyr-rav__cta-wrap--replaced');

    let dragging = false;
    let travel = 0;

    const reset = (animate) => {
      handle.style.transition = animate ? 'transform .25s ease' : 'none';
      handle.style.transform = 'translateX(0px)';
      if (fill) fill.style.width = '0%';
    };

    const commit = () => {
      if (slide.hasAttribute('data-disabled')) { reset(true); return; }
      // Submit the real <form> so the theme's product-form-component runs its
      // own handler; never post to /cart/add from here.
      const inner = this.form.querySelector('form');
      if (!inner) { reset(true); return; }
      if (typeof inner.requestSubmit === 'function') {
        inner.requestSubmit();
      } else {
        inner.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      setTimeout(() => reset(true), 260);
    };

    const move = (x) => {
      if (!dragging) return;
      travel = track.clientWidth - handle.offsetWidth - 8;
      const dx = Math.max(0, Math.min(travel, x));
      handle.style.transition = 'none';
      handle.style.transform = `translateX(${dx}px)`;
      if (fill) fill.style.width = `${(dx / travel) * 100}%`;
    };

    const end = (x) => {
      if (!dragging) return;
      dragging = false;
      travel = track.clientWidth - handle.offsetWidth - 8;
      if (x >= travel * 0.82) commit(); else reset(true);
    };

    handle.addEventListener('pointerdown', (e) => {
      if (slide.hasAttribute('data-disabled')) return;
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      this._ox = e.clientX;
    });
    handle.addEventListener('pointermove', (e) => move(e.clientX - this._ox));
    handle.addEventListener('pointerup', (e) => end(e.clientX - this._ox));
    handle.addEventListener('pointercancel', () => { dragging = false; reset(true); });

    // Keyboard and assistive tech get a direct commit; dragging is not required.
    handle.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      commit();
    });
  }
}

if (!customElements.get('veyr-aurelis-ravine')) {
  customElements.define('veyr-aurelis-ravine', VeyrAurelisRavine);
}
