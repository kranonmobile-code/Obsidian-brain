/**
 * VEYR — AURELIS DREMPEL, boot.
 *
 * Deze module is klein en laadt altijd. Ze maakt de sectie volledig bruikbaar
 * zonder 3D: kleur, maat, prijs, variant, poster en add to cart (v9; daarvoor
 * slide-to-add). v9 ook: de einddatum van een aangezette verkoop met een
 * aftelklok, en een handgebaar dat draaien en inzoomen voordoet. Zodra de
 * sectie in de buurt van het beeld komt, haalt ze de 3D-bundel op (uit
 * Content > Files) en legt het canvas over de pixelgelijke poster.
 *
 * v10 (05-12): de 3D is altijd actief en meteen bedienbaar. Er is geen knop
 * "View in 3D" en geen terugval op een stilstaande poster meer. Oorzaak van
 * "bevroren op mobiel": iOS in energiebesparing ververst hooguit 30 keer per
 * seconde (33,3 ms per beeld); de oude meting zag "boven 33 ms" en schakelde
 * de 3D uit. Nu regelt de scene zelf haar scherpte (QUALITY in scene.js): een
 * toestel dat het niet bijhoudt, krijgt een lagere pixelratio, nooit minder
 * beweging. Een verloren WebGL-context bouwt zichzelf opnieuw op, een trede
 * lichter. Alleen zonder WebGL2 blijft de poster staan.
 *
 * De commit wacht nooit op beeld: variant, prijs, kleurregel en aria gaan
 * direct; de duik in het water is daarna alleen nog regie.
 *
 * Opties worden op POSITIE gekoppeld, nooit op naam: een vertaalde winkel
 * hernoemt optie en waarden. De winkelwagen loopt uitsluitend via het eigen
 * <product-form-component> van het thema.
 */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
const COARSE = window.matchMedia('(pointer: coarse)');
const HINT_REST = 5000;   // ms rust na de laatste aanraking voor het gebaar terugkomt
const LEVELS = 7;         // aantal kwaliteitstreden in scene.js (QUALITY)

/**
 * Welke weergave dit toestel krijgt: 'A' (volledig), 'B' (lichter) of 'P'
 * (alleen poster, uitsluitend zonder WebGL2 of halve-floatdoelen). v10:
 * databesparing en een zwak toestel krijgen B, nooit meer de poster; iOS
 * meldt geen geheugen, dus een iPhone krijgt A en de regelaar beslist.
 */
function chooseTier() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return { tier: 'P', why: 'webgl2' };
    const ok = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    if (!ok) return { tier: 'P', why: 'halffloat' };
  } catch {
    return { tier: 'P', why: 'webgl2' };
  }
  const conn = navigator.connection;
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  if ((conn && conn.saveData) || mem <= 2 || cores <= 2) return { tier: 'B', why: 'toestel' };
  return { tier: 'A', why: '' };
}

class VeyrAurelis3D extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready === 'true') {
      // Opnieuw ingehangen (editor, morph): de UI is al bedraad, alleen 3D,
      // zicht, winkelwagen en aftelklok opnieuw.
      this.#watchView();
      this.#watchCart();
      if (this.countTick && !this.saleOver) { clearInterval(this.countT); this.countT = setInterval(this.countTick, 1000); }
      if (!this.scene && this.tier && this.tier.tier !== 'P') this.#lazyBoot();
      return;
    }
    this.dataset.ready = 'true';

    this.variants = this.#json('[data-a3d-variants]', []);
    this.states = this.#json('[data-a3d-states]', []);
    this.config = this.#json('[data-a3d-config]', {});
    if (!this.states.length) return;

    this.index = parseInt(this.dataset.startIndex, 10) || 0;
    this.sceneEl = this.querySelector('[data-a3d-scene]');
    this.#edgeColour();
    this.picture = this.querySelector('[data-a3d-poster]');
    this.stage = this.querySelector('[data-a3d-stage]');
    this.hintEl = this.querySelector('[data-a3d-hint]');
    this.swatches = [...this.querySelectorAll('[data-a3d-swatch]')];
    this.sizes = [...this.querySelectorAll('[data-a3d-size]')];
    this.priceEls = [...this.querySelectorAll('[data-a3d-price]')];
    this.tagEl = this.querySelector('[data-a3d-tag]');
    this.wasEls = [...this.querySelectorAll('[data-a3d-was-amount]')];
    this.nowLabelEls = [...this.querySelectorAll('[data-a3d-now-label]')];
    this.colourEls = [...this.querySelectorAll('[data-a3d-colour-name]')];
    this.statusEl = this.querySelector('[data-a3d-status]');
    this.variantInput = this.querySelector('[data-a3d-variant-input]');
    this.form = this.querySelector('product-form-component');
    this.size = this.#currentSize();

    this.#wireSwatches();
    this.#wireSizes();
    this.#wireCta();
    this.#wireDeadline();
    this.#syncUI(false);
    this.#watchCart();
    this.#watchView();

    const t = chooseTier();
    this.tier = t;
    this.dataset.tier = t.tier;
    if (t.tier === 'P') return;   // geen WebGL2: de poster is de sectie, alles werkt
    this.#lazyBoot();
  }

  disconnectedCallback() {
    this.#teardown();
    if (this.nearIO) this.nearIO.disconnect();
    if (this.viewIO) { this.viewIO.disconnect(); this.viewIO = null; }
    if (this.onVis) { document.removeEventListener('visibilitychange', this.onVis); this.onVis = null; }
    clearTimeout(this.retryT);
    clearInterval(this.countT);
    if (this.onCart) document.removeEventListener('cart:update', this.onCart);
    this.cartWired = false;
  }

  /** Laad 3D nu, ongeacht de observer (editor, tests). */
  load3d() {
    if (this.nearIO) this.nearIO.disconnect();
    return this.#boot();
  }

  /**
   * (v4) Naadloze onderrand: de sluier onderaan de sectie loopt uit in de
   * achtergrondkleur van de volgende sectie; is die doorzichtig, dan die van
   * de pagina, en anders zwart. (v6) Bovenaan hetzelfde met de vorige sectie.
   */
  #edgeColour() {
    const sec = this.closest('.shopify-section') || this;
    const vol = (el) => {
      for (let n = el, i = 0; n && i < 4; n = n.firstElementChild, i++) {
        const c = getComputedStyle(n).backgroundColor;
        if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) return c;
      }
      return '';
    };
    const c = vol(sec.nextElementSibling) || vol(document.body) || '#000';
    this.style.setProperty('--a3d-next', c);
    // (v6) en bovenaan: de nacht van de sectie begint in de kleur van de
    // sectie erboven, zodat er geen naad is tussen de site en de lucht
    const p = vol(sec.previousElementSibling) || vol(document.body) || '#000';
    this.style.setProperty('--a3d-prev', p);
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

  /** "19 CM" -> 19; onbekend -> de grootste geconfigureerde maat. */
  #sizeNum(value) {
    const n = parseInt(String(value || '').replace(/[^0-9]/g, ''), 10);
    const keys = Object.keys(this.config.links || { 19: 43 }).map(Number);
    if (keys.includes(n)) return n;
    return Math.max(...keys);
  }

  /* ---------------------------------------------------------- zicht */

  /**
   * (v10) Eén observer voor de hele levensduur: data-inview pauzeert de
   * CSS-animaties buiten beeld, de scene rendert alleen in beeld en met een
   * zichtbaar tabblad, het handgebaar loopt alleen in beeld.
   */
  #watchView() {
    if (this.viewIO || !this.sceneEl) return;
    if (!('IntersectionObserver' in window)) {
      this.inView = true;
      this.toggleAttribute('data-inview', true);
      return;
    }
    this.viewIO = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      this.inView = e.isIntersecting;
      this.toggleAttribute('data-inview', this.inView);
      this.#visibility();
      if (this.scene && e.intersectionRatio >= 0.35 && !this.entered) this.#enter();
    }, { threshold: [0, 0.35] });
    this.viewIO.observe(this.sceneEl);
    this.onVis = () => this.#visibility();
    document.addEventListener('visibilitychange', this.onVis);
  }

  #visibility() {
    const on = Boolean(this.inView) && document.visibilityState === 'visible';
    if (this.scene) this.scene.setVisible(on);
    if (on) this.#hintArm(this.hintShown ? 1500 : 2600);
    else this.#hintOff();
  }

  /* ------------------------------------------------------------ 3D laden */

  /** Eerste kwaliteitstrede: desktop scherp (0), aanraakscherm zonder MSAA in de spiegeling (1), tier B (2). */
  #startLevel() {
    if (this.tier && this.tier.tier === 'B') return 2;
    return COARSE.matches ? 1 : 0;
  }

  #lazyBoot() {
    if (!('IntersectionObserver' in window)) { this.#boot(); return; }
    if (this.nearIO) this.nearIO.disconnect();
    // (v10) ruim vooraf (de sectie staat direct onder de hero): de opbouw is
    // klaar voor ze in beeld schuift, en loopt in stukken (scene.js)
    this.nearIO = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        this.nearIO.disconnect();
        this.#boot();
      }
    }, { rootMargin: '1200px 0px' });
    this.nearIO.observe(this);
  }

  async #boot() {
    if (this.booting || this.scene || !this.config.bundle || !this.config.glb) return;
    this.booting = true;
    const gen = (this.gen = (this.gen || 0) + 1);
    // na een mislukte poging: een nieuwe URL, zodat geen cache de fout bewaart
    const vers = (u) => (this.fails ? `${u}${u.includes('?') ? '&' : '?'}r=${this.fails}` : u);
    try {
      if (!this.glbBuffer) {
        const res = await fetch(vers(this.config.glb));
        if (!res.ok) throw new Error('glb ' + res.status);
        this.glbBuffer = await res.arrayBuffer();
      }
      if (!this.mod) this.mod = await import(vers(this.config.bundle));
      if (gen !== this.gen || !this.isConnected) return;
      await this.#mountScene(gen);
      if (this.scene) this.fails = 0;
    } catch (err) {
      if (gen === this.gen) this.#teardown();
      this.fails = (this.fails || 0) + 1;
      if (window.Shopify && window.Shopify.designMode) console.warn('[veyr-aurelis-3d]', err);
      if (this.fails <= 3 && this.isConnected) {
        // tijdelijk (netwerk, te veel contexten): opnieuw, een trede lichter
        this.qLevel = Math.min(LEVELS - 1, (this.qLevel ?? this.#startLevel()) + 1);
        clearTimeout(this.retryT);
        this.retryT = setTimeout(() => this.#boot(), 1200 * this.fails);
      } else {
        this.dataset.tier = 'P';   // de poster blijft: kopen werkt gewoon
      }
    } finally {
      this.booting = false;
    }
  }

  async #mountScene(gen) {
    this.#watchCart();
    const s = this.states[this.index];
    const canvas = document.createElement('canvas');
    canvas.className = 'veyr-a3d__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    this.sceneEl.insertBefore(canvas, this.stage);
    this.canvas = canvas;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      // eigen afbraak (dispose verliest de context bewust): negeren
      if (this.canvas === canvas) this.#contextLost();
    });
    const scene = await this.mod.mount(canvas, {
      glb: this.glbBuffer.slice(0),
      tier: this.tier.tier === 'B' ? 'B' : 'A',
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      quality: this.qLevel ?? this.#startLevel(),
      govern: this.dataset.probe !== 'off',
      reducedMotion: REDUCED.matches,
      links: this.config.links,
      rocks: this.config.rocks || null,
      colour: s.position || 6,
      size: this.#sizeNum(this.size),
      onState: () => this.#showPosterFor(this.index),
      onQuality: (n) => { this.qLevel = n; this.dataset.quality = String(n); },
    });
    if (gen !== this.gen || !this.isConnected || this.canvas !== canvas) {
      // intussen afgebroken of vervangen
      try { scene.dispose(); } catch { /* al weg */ }
      return;
    }
    this.scene = scene;
    this.qLevel = scene.qLevel;
    this.dataset.quality = String(scene.qLevel);
    this.#resize();
    this.ro = new ResizeObserver(() => this.#resize());
    this.ro.observe(this.sceneEl);

    this.#wireStage();
    this.dataset.live = 'true';
    // een lange stabiele periode wist de teller van verloren contexten
    clearTimeout(this.lossT);
    this.lossT = setTimeout(() => { this.losses = 0; }, 30000);

    // Staat de sectie bij het mounten al in beeld, dan niet op de volgende
    // observer-callback wachten.
    const r = this.sceneEl.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const zicht = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, r.height);
    if (zicht > 0) this.inView = true;
    this.#visibility();
    if (zicht >= 0.35 && !this.entered) this.#enter();
  }

  #resize() {
    if (!this.scene) return;
    const r = this.sceneEl.getBoundingClientRect();
    this.scene.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
  }

  /** Eerste keer echt in beeld: canvas over de identieke poster, dan de entree. */
  #enter() {
    this.entered = true;
    this.dataset.entered = 'true';
    // de draai-entree één keer per bezoek; een herbouw (context) komt stil terug
    if (!REDUCED.matches && !this.hadEntrance) {
      this.hadEntrance = true;
      this.scene.entrance();
    }
    this.#hintArm(this.hintShown ? 1500 : 2600);
  }

  /**
   * (v10) Context verloren (iOS ruimt GPU-geheugen op, of de driver gaf op):
   * de scene vanzelf opnieuw opbouwen, een trede lichter. Geen knop. Gebeurt
   * het met de pagina op de achtergrond, dan is het geen tekort van ons en
   * blijft de trede.
   */
  #contextLost() {
    const opAchtergrond = document.visibilityState !== 'visible';
    if (!opAchtergrond) {
      this.losses = (this.losses || 0) + 1;
      this.qLevel = Math.min(LEVELS - 1, (this.qLevel ?? this.#startLevel()) + 1);
    }
    this.#teardown();
    if ((this.losses || 0) <= 4) {
      clearTimeout(this.retryT);
      this.retryT = setTimeout(() => { if (this.isConnected) this.#boot(); }, 400 * Math.max(1, this.losses || 1));
    } else {
      this.dataset.tier = 'P';
    }
  }

  #teardown() {
    this.gen = (this.gen || 0) + 1;   // een lopende opbouw gooit haar scene weg
    clearTimeout(this.lossT);
    if (this.ro) { this.ro.disconnect(); this.ro = null; }
    const scene = this.scene;
    const canvas = this.canvas;
    this.scene = null;
    this.canvas = null;               // eerst: het contextlost-event van dispose negeren
    if (scene) {
      try { scene.dispose(); } catch { /* context al weg */ }
    }
    if (canvas) canvas.remove();
    if (this.stage) this.stage.hidden = true;
    const orbit = this.querySelector('[data-a3d-orbit]');
    if (orbit) orbit.hidden = true;
    if (this.engaged) this.#engage(false);
    this.#hintOff();
    this.dataset.live = 'false';
    this.entered = false;
    delete this.dataset.entered;
  }

  /* ---------------------------------------------------------- handgebaar */

  /**
   * (v9) Een hand die de lus draait en twee vingers die inzoomen. (v10, op
   * verzoek van Serhat: om de 5 seconden) De CSS-cyclus duurt 11 s: 6 s
   * voordoen, 5 s rust, en herhaalt zolang data-hint="on" staat. Aan zolang de
   * 3D draait, de sectie in beeld is en niemand de lus bedient; elke
   * aanraking, scroll-zoom of toets zet het uit, 5 s later komt het terug.
   */
  #hintArm(ms) {
    if (!this.hintEl) return;
    clearTimeout(this.hintT);
    if (this.dataset.hint === 'on') return;   // loopt al: niet herstarten
    this.hintT = setTimeout(() => {
      const kan = this.scene && this.entered && this.inView && !this.touching &&
        document.visibilityState === 'visible' && !REDUCED.matches;
      if (!kan) return;
      this.dataset.hint = 'on';
      this.hintShown = true;
    }, ms ?? HINT_REST);
  }

  #hintOff() {
    clearTimeout(this.hintT);
    if (this.dataset.hint === 'on') this.dataset.hint = 'off';
  }

  /** Bediening van de lus: gebaar weg, en 5 s na de laatste invoer terug. */
  #touched(blijft) {
    this.#hintOff();
    if (!blijft) this.#hintArm(HINT_REST);
  }

  /* ---------------------------------------------------------- draaien */

  /**
   * Draaien en zoomen (v4, 05-12): vrij om beide assen, standaard aan.
   *
   * Het draaivlak (de "hitbox") dekt alleen het vak rond de armband (CSS).
   * Daarbinnen draait één vinger meteen vrij in elke richting en zoomen twee
   * vingers; overal elders in de sectie scrollt de pagina gewoon. De knop
   * 360° zet het vrije draaien uit (dan: horizontale veeg draait, verticale
   * scrollt, ook in het vak) en weer aan. Geen tijdslimiet meer: de keuze
   * blijft staan tot de bezoeker hem zelf wijzigt.
   *
   * Muis en pen: slepen draait altijd. Scrollen zoomt alleen nadat je in het
   * vak hebt geklikt (tot de muis het vak verlaat), of met ctrl (knijpen op
   * een trackpad) - anders scrollt het muiswiel de pagina.
   */
  #wireStage() {
    const st = this.stage;
    const orbit = this.querySelector('[data-a3d-orbit]');
    if (!st) return;
    st.hidden = false;
    if (orbit) orbit.hidden = false;
    if (st.dataset.wired) { this.#engage(this.engagePref !== false); return; }
    st.dataset.wired = 'true';
    if (orbit) orbit.addEventListener('click', () => { this.engagePref = !this.engaged; this.#engage(this.engagePref); });
    this.#engage(true);
    const punten = new Map();
    let sleep = null;     // één vinger of muis
    let knijp = null;     // twee vingers

    const graden = (px, maat) => (px / Math.max(1, maat)) * 200;

    st.addEventListener('pointerdown', (e) => {
      if (!this.scene) return;
      this.touching = true;
      this.#touched(true);
      punten.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (punten.size === 2 && (this.engaged || e.pointerType !== 'touch')) {
        const [a, b] = [...punten.values()];
        knijp = { d: Math.hypot(a.x - b.x, a.y - b.y) };
        if (sleep && sleep.on) this.scene.dragEnd(true);
        sleep = null;
        return;
      }
      sleep = { id: e.pointerId, type: e.pointerType, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
        t0: performance.now(), t: performance.now(), on: false };
    }, { passive: true });

    st.addEventListener('pointermove', (e) => {
      if (!this.scene || !punten.has(e.pointerId)) return;
      punten.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (knijp && punten.size >= 2) {
        const [a, b] = [...punten.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (knijp.d > 0) this.scene.zoomBy(d / knijp.d);
        knijp.d = d;
        return;
      }
      if (!sleep || e.pointerId !== sleep.id) return;
      const dx = e.clientX - sleep.x0;
      const dy = e.clientY - sleep.y0;
      const vrij = sleep.type !== 'touch' || this.engaged;
      if (!sleep.on) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (!vrij && Math.abs(dy) > Math.abs(dx)) { sleep = null; return; }   // de pagina scrolt
        if (!vrij && Math.abs(dx) < 1.4 * Math.abs(dy)) return;
        if (!this.scene.dragStart()) { sleep = null; return; }
        sleep.on = true;
        try { st.setPointerCapture(e.pointerId); } catch { /* nvt */ }
        st.classList.add('is-dragging');
      }
      const now = performance.now();
      const w = st.clientWidth || 1;
      const h = st.clientHeight || 1;
      const ddx = graden(e.clientX - sleep.x, w);
      const ddy = vrij ? graden(e.clientY - sleep.y, Math.max(h, w * 0.7)) : 0;
      this.scene.dragBy(ddx, ddy, (now - sleep.t) / 1000);
      sleep.x = e.clientX; sleep.y = e.clientY; sleep.t = now;
    }, { passive: true });

    const einde = (cancel) => (e) => {
      punten.delete(e.pointerId);
      if (knijp && punten.size < 2) knijp = null;
      if (punten.size === 0) {
        this.touching = false;
        this.#touched(false);
      }
      if (!sleep || e.pointerId !== sleep.id) return;
      const tik = !sleep.on && !cancel && performance.now() - sleep.t0 < 300;
      if (sleep.on && this.scene) this.scene.dragEnd(cancel);
      if (tik && sleep.type === 'touch' && !this.engaged) this.#engage(true);
      if (tik && sleep.type === 'mouse') this.engagedMouse = true;
      sleep = null;
      st.classList.remove('is-dragging');
    };
    st.addEventListener('pointerup', einde(false), { passive: true });
    st.addEventListener('pointercancel', einde(true), { passive: true });
    st.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') this.engagedMouse = true; }, { passive: true });
    st.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.engagedMouse = false; });

    st.addEventListener('wheel', (e) => {
      if (!this.scene) return;
      if (!(this.engagedMouse || e.ctrlKey)) return;   // anders: de pagina scrolt
      e.preventDefault();
      this.#touched(false);
      const k = e.ctrlKey ? 0.01 : 0.0016;
      this.scene.zoomBy(Math.exp(-e.deltaY * k));
    }, { passive: false });

    st.addEventListener('keydown', (e) => {
      if (!this.scene) return;
      const step = e.shiftKey ? 45 : 15;
      const k = e.key;
      if (k === 'ArrowLeft') this.scene.turn(-step, 0);
      else if (k === 'ArrowRight') this.scene.turn(step, 0);
      else if (k === 'ArrowUp') this.scene.turn(0, -step);
      else if (k === 'ArrowDown') this.scene.turn(0, step);
      else if (k === '+' || k === '=') this.scene.zoomBy(1.15);
      else if (k === '-' || k === '_') this.scene.zoomBy(1 / 1.15);
      else if (k === 'Home' || k === '0') this.scene.resetView();
      else return;
      e.preventDefault();
      this.#touched(false);
    });
    st.addEventListener('focus', () => this.scene && this.scene.setFocus(true));
    st.addEventListener('blur', () => this.scene && this.scene.setFocus(false));
  }

  /** Aanraakmodus "vrij draaien" aan of uit (standaard aan). */
  #engage(on) {
    this.engaged = on;
    this.toggleAttribute('data-engaged', on);
    const orbit = this.querySelector('[data-a3d-orbit]');
    if (orbit) orbit.setAttribute('aria-pressed', String(on));
  }

  /* ------------------------------------------------------------ poster */

  #showPosterFor(i) {
    const s = this.states[i];
    if (!s || !this.picture) return;
    const sz = this.#sizeNum(this.size);
    const m = s.posters && s.posters['m' + sz];
    const d = s.posters && s.posters['d' + sz];
    const img = this.picture.querySelector('img');
    const src = this.picture.querySelector('source');
    if (src && d) src.srcset = d;
    if (img && m) {
      img.src = m;
      img.alt = `${this.dataset.productTitle || ''} – ${s.label || ''}`.trim();
    }
  }

  /** Zonder 3D: de poster kruist in 250 ms naar de nieuwe stand. */
  #crossfadePoster() {
    if (!this.picture) return;
    if (REDUCED.matches) { this.#showPosterFor(this.index); return; }
    this.picture.classList.add('is-fading');
    clearTimeout(this.fadeT);
    this.fadeT = setTimeout(() => {
      this.#showPosterFor(this.index);
      const img = this.picture.querySelector('img');
      const done = () => this.picture.classList.remove('is-fading');
      if (img && !img.complete) img.addEventListener('load', done, { once: true });
      else done();
    }, 125);
  }

  /* ---------------------------------------------------------- varianten */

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

  #choose(i, size) {
    const sameColour = i === this.index;
    const sameSize = size === undefined || size === this.size;
    this.#touched(false);
    this.index = i;
    if (size !== undefined) this.size = size;
    this.#syncUI(true);
    const s = this.states[i];
    if (this.scene) {
      this.scene.select(s.position || 6, this.#sizeNum(this.size));
    } else if (!(sameColour && sameSize)) {
      this.#crossfadePoster();
    }
  }

  #syncUI(announce) {
    const s = this.states[this.index];
    if (!s) return;
    const variant = this.#match(s.optionValue, this.size);

    this.swatches.forEach((el, i) => {
      const on = i === this.index;
      el.setAttribute('aria-checked', String(on));
      el.tabIndex = on ? 0 : -1;
    });
    this.colourEls.forEach((el) => { el.textContent = s.label || ''; });
    if (variant) this.priceEls.forEach((el) => { el.textContent = variant.price; });
    // (v9) doorstreepte prijs alleen uit Shopify (compare), alleen bij een
    // aangezette verkoop die nog loopt; de Liquid geeft compare anders null
    const sale = Boolean(variant && variant.compare && this.config.sale && this.config.sale.on && !this.saleOver);
    if (this.tagEl) this.tagEl.toggleAttribute('data-sale', sale);
    this.wasEls.forEach((el) => { el.textContent = sale ? variant.compare : ''; });
    this.nowLabelEls.forEach((el) => { el.textContent = sale ? 'Sale price' : 'Price'; });
    // (v16) Serhat: "bij elke kleur die sale". De aftelklok en het DEAL-label
    // horen bij de verkoopperiode zelf en staan bij elke kleur; de doorstreepte
    // prijs blijft alleen waar Shopify een echte vergelijkprijs heeft.
    const saleOn = Boolean(this.config.sale && this.config.sale.on && !this.saleOver);
    if (this.tagEl) this.tagEl.toggleAttribute('data-deal', saleOn);
    if (this.deadline) this.deadline.hidden = !(saleOn && this.saleEnd);

    this.sizes.forEach((el) => {
      const v = this.#match(s.optionValue, el.dataset.value);
      const same = v && v.size === el.dataset.value;
      el.toggleAttribute('data-unavailable', !(same && v.available));
      el.setAttribute('aria-checked', String(el.dataset.value === this.size));
      el.tabIndex = el.dataset.value === this.size ? 0 : -1;
      if (v) el.href = v.url;
    });

    if (this.variantInput) this.variantInput.value = variant ? String(variant.id) : '';
    const can = Boolean(variant && variant.available);
    this.#setOrderable(can, s);
    if (announce && this.statusEl) {
      this.statusEl.textContent = `${s.label || ''}${this.size ? ', ' + this.size : ''}${variant ? ', ' + variant.price : ''}${can ? '' : ', sold out'}`;
    }
  }

  #setOrderable(can, state) {
    const cta = this.cta;
    if (!cta) return;
    cta.toggleAttribute('data-disabled', !can);
    cta.setAttribute('aria-disabled', String(!can));
    this.ctaIdleText = can
      ? (this.dataset.ctaLabel || 'Add to cart')
      : (state && state.optionValue ? 'Sold out' : 'Not available');
    if (!cta.dataset.state || cta.dataset.state === 'idle' || !can) this.#ctaState('idle');
  }

  /* ------------------------------------------------------------ invoer */

  #wireSwatches() {
    this.swatches.forEach((el, i) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (el.getAttribute('aria-disabled') === 'true') return;
        this.#choose(i);
      });
      el.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        let next = i;
        for (let k = 0; k < this.swatches.length; k++) {
          next = (next + step + this.swatches.length) % this.swatches.length;
          if (this.swatches[next].getAttribute('aria-disabled') !== 'true') break;
        }
        this.swatches[next].focus();
        this.#choose(next);
      });
    });
  }

  #wireSizes() {
    this.sizes.forEach((el, i) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (el.getAttribute('aria-disabled') === 'true') return;
        this.#choose(this.index, el.dataset.value);
      });
      el.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = this.sizes[(i + step + this.sizes.length) % this.sizes.length];
        next.focus();
        this.#choose(this.index, next.dataset.value);
      });
    });
  }

  #watchCart() {
    // Na een geslaagde toevoeging: één rustige kring onder het lusmidden.
    if (this.cartWired) return;
    this.cartWired = true;
    this.onCart = () => {
      if (!this.pendingAdd) return;
      this.pendingAdd = false;
      if (this.scene) this.scene.added();
      if (this.cta && this.cta.dataset.state === 'adding') {
        this.#ctaState('added');
        clearTimeout(this.ctaT);
        this.ctaT = setTimeout(() => this.#ctaState('idle'), 1900);
      }
    };
    document.addEventListener('cart:update', this.onCart);
  }

  /**
   * (v9) Add to cart. Eén knop die het formulier van het thema verstuurt
   * (requestSubmit, zodat de eigen cartflow, foutmelding en cart:update van
   * het thema gewoon werken). Tijdens het toevoegen loopt een vulling door de
   * knop; na cart:update staat er even "Added".
   */
  #wireCta() {
    const cta = this.querySelector('[data-a3d-cta]');
    const native = this.querySelector('.veyr-a3d__cta-wrap');
    if (!cta || !this.form) return;
    this.cta = cta;
    this.ctaLabel = cta.querySelector('[data-a3d-cta-label]');
    cta.hidden = false;
    if (native) native.classList.add('veyr-a3d__cta-wrap--replaced');
    this.#fitCta();
    if ('ResizeObserver' in window) {
      let breed = cta.clientWidth;
      new ResizeObserver(() => {
        if (cta.clientWidth === breed) return;
        breed = cta.clientWidth;
        this.#fitCta();
      }).observe(cta);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.#fitCta());
    cta.addEventListener('click', () => {
      if (cta.hasAttribute('data-disabled') || cta.dataset.state === 'adding') return;
      const inner = this.form.querySelector('form');
      if (!inner) return;
      this.pendingAdd = true;
      this.#ctaState('adding');
      clearTimeout(this.ctaT);
      // geen cart:update (fout, of een thema zonder dat event): terug naar rust
      this.ctaT = setTimeout(() => { this.pendingAdd = false; this.#ctaState('idle'); }, 5000);
      if (typeof inner.requestSubmit === 'function') inner.requestSubmit();
      else inner.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });
  }

  #ctaState(st) {
    if (!this.cta) return;
    this.cta.dataset.state = st;
    if (this.ctaLabel) {
      const tekst = st === 'adding' ? 'Adding' : st === 'added' ? 'Added' : (this.ctaIdleText || this.dataset.ctaLabel || 'Add to cart');
      if (this.ctaLabel.textContent !== tekst) {
        this.ctaLabel.textContent = tekst;
        this.#fitCta();
      }
    }
  }

  /**
   * (v10) Het knoplabel past altijd op één regel, in elke taal: eerst minder
   * letterafstand, dan een kleinere letter, als laatste zonder tasicoon. Een
   * Nederlandse winkel toonde "Aan winkelwagen toevoegen" afgeknipt tot
   * "WINKELWAGEN TOEVOEG". Meet alleen bij een nieuwe tekst, een andere
   * knopbreedte en na het laden van het lettertype; nooit per beeld.
   */
  #fitCta() {
    const cta = this.cta;
    const lab = this.ctaLabel;
    if (!cta || !lab || cta.hidden) return;
    const icon = cta.querySelector('.veyr-a3d__cta-icon');
    cta.style.removeProperty('--ls');
    cta.style.removeProperty('font-size');
    cta.removeAttribute('data-tight');
    cta.removeAttribute('data-wrap');
    const past = (regels) => {
      const cs = getComputedStyle(cta);
      const ruimte = cta.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(ruimte > 0)) return true;   // niet zichtbaar: niets te meten
      const gap = parseFloat(cs.columnGap) || 0;
      const ic = icon && getComputedStyle(icon).display !== 'none' ? icon.offsetWidth + gap : 0;
      const ls = parseFloat(getComputedStyle(lab).letterSpacing) || 0;
      if (Math.max(lab.offsetWidth, lab.scrollWidth) - ls + ic > ruimte + 0.5) return false;
      if (regels === 1) return true;
      const lh = parseFloat(getComputedStyle(lab).lineHeight) || parseFloat(cs.fontSize) * 1.15;
      return lab.offsetHeight <= lh * regels + 1 && lab.offsetHeight <= cta.clientHeight;
    };
    if (past(1)) return;
    // Volgorde: eerst lucht tussen de letters weg, dan het (overbodige) tasje,
    // dan pas twee regels, en als allerlaatste de letter zelf kleiner.
    // Leesbaarheid gaat voor sier: liever twee regels dan een te kleine letter.
    const fs0 = parseFloat(getComputedStyle(cta).fontSize) || 12;
    const ls0 = (parseFloat(getComputedStyle(lab).letterSpacing) || 0) / fs0;
    const stappen = [];
    for (const v of [0.22, 0.16, 0.11]) if (v < ls0 - 0.005) stappen.push([v, false, 1, 1]);
    const ls1 = Math.min(ls0, 0.11);
    stappen.push([ls1, true, 1, 1], [0.07, true, 1, 1], [0.07, true, 0.94, 1],
      [ls1, true, 1, 2], [0.07, true, 1, 2], [0.07, true, 0.94, 2], [0.07, true, 0.88, 2],
      [0.05, true, 0.82, 2], [0.04, true, 0.76, 2]);
    for (const [ls, krap, k, regels] of stappen) {
      cta.style.setProperty('--ls', `${ls}em`);
      cta.toggleAttribute('data-tight', krap);
      cta.toggleAttribute('data-wrap', regels > 1);
      if (k === 1) cta.style.removeProperty('font-size');
      else cta.style.fontSize = `${(fs0 * k).toFixed(2)}px`;
      if (past(regels)) return;
    }
  }

  /**
   * (v9) Einddatum van een aangezette verkoop (instelling, JJJJ-MM-DD): het
   * einde is 23:59:59 lokale tijd op die dag. Toont "Sale ends 28 Feb" en een
   * aftelklok; na het einde verdwijnt de hele verkoopweergave vanzelf. Zonder
   * geldige datum geen aftelklok.
   */
  #wireDeadline() {
    const el = this.querySelector('[data-a3d-deadline]');
    if (!el) return;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(el.dataset.ends || '');
    if (!m) { el.remove(); return; }
    this.deadline = el;
    this.saleEnd = new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59).getTime();
    const lab = el.querySelector('[data-a3d-deadline-label]');
    try {
      const lang = document.documentElement.lang || 'en';
      const fmt = new Intl.DateTimeFormat(/^en(-|$)/i.test(lang) ? 'en-GB' : lang, { day: 'numeric', month: 'short' });
      if (lab) lab.textContent = `${el.dataset.label || 'Sale ends'} ${fmt.format(new Date(this.saleEnd))}`;
    } catch { /* oude browser: Liquid-tekst blijft staan */ }
    const count = el.querySelector('[data-a3d-count]');
    const p2 = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const left = this.saleEnd - Date.now();
      if (left <= 0) {
        clearInterval(this.countT);
        this.saleOver = true;
        this.#syncUI(false);
        return;
      }
      if (!count) return;
      const sec = Math.floor(left / 1000);
      const d = Math.floor(sec / 86400);
      const h = Math.floor((sec % 86400) / 3600);
      const mi = Math.floor((sec % 3600) / 60);
      const se = sec % 60;
      count.textContent = `${d > 0 ? d + 'D ' : ''}${p2(h)}:${p2(mi)}:${p2(se)}`;
    };
    this.countTick = tick;
    tick();
    if (!this.saleOver) this.countT = setInterval(tick, 1000);
  }
}

if (!customElements.get('veyr-aurelis-3d')) {
  customElements.define('veyr-aurelis-3d', VeyrAurelis3D);
}
