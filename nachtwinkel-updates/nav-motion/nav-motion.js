/* Presentation only: routing, original SVGs, labels and cart badge remain owned by app.js. */
(function () {
  'use strict';
  const nav = document.querySelector('.bottom-nav');
  if (!nav || nav.classList.contains('nav-motion')) return;
  const buttons = Array.from(nav.querySelectorAll('.nav-item'));
  if (!buttons.length || buttons.some(function (b) { return !b.querySelector('svg') || !b.querySelector('span:not(.cart-badge)'); })) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const surface = document.createElementNS(NS, 'svg');
  surface.classList.add('nw-nav-surface');
  surface.setAttribute('aria-hidden', 'true');
  surface.setAttribute('focusable', 'false');
  surface.setAttribute('preserveAspectRatio', 'none');
  const fill = document.createElementNS(NS, 'path');
  const edge = document.createElementNS(NS, 'path');
  fill.classList.add('nw-nav-fill');
  edge.classList.add('nw-nav-edge');
  surface.append(fill, edge);
  nav.prepend(surface);
  const items = buttons.map(function (button) {
    const icon = button.querySelector('svg');
    const label = button.querySelector('span:not(.cart-badge)');
    const glyph = document.createElement('span');
    const disc = document.createElement('span');
    glyph.className = 'nw-nav-glyph';
    glyph.setAttribute('aria-hidden', 'true');
    disc.className = 'nw-nav-disc';
    icon.classList.add('nw-nav-symbol');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    label.classList.add('nw-nav-label');
    glyph.append(disc, icon);
    button.prepend(glyph);
    return { button: button, center: 0, lift: 0, velocity: 0 };
  });
  nav.classList.add('nav-motion');
  document.documentElement.classList.add('nw-nav-motion');
  let width = 0, height = 0, selected = -1, x = 0, velocity = 0, frame = 0, lastTime = 0;
  const clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
  const current = function () { return Math.max(0, buttons.findIndex(function (b) { return b.classList.contains('active'); })); };
  function paint() {
    // Keep the full notch inside the viewport, including the two end tabs at 320 px.
    const half = Math.min(43, width / buttons.length * .48);
    const center = clamp(x, half, Math.max(half, width - half));
    // Slightly flatten the basin during travel, like the reference, then let it settle.
    const depth = 32 - Math.min(17, Math.abs(velocity) * .012);
    const top = 24, bottom = top + depth;
    const line = 'M 0 ' + top + ' H ' + (center - half) +
      ' C ' + (center - half * .56) + ' ' + top + ' ' + (center - half * .78) + ' ' + bottom + ' ' + center + ' ' + bottom +
      ' C ' + (center + half * .78) + ' ' + bottom + ' ' + (center + half * .56) + ' ' + top + ' ' + (center + half) + ' ' + top + ' H ' + width;
    edge.setAttribute('d', line);
    fill.setAttribute('d', line + ' V ' + height + ' H 0 Z');
    items.forEach(function (item) {
      const disc = clamp(item.lift, 0, 1);
      item.button.style.setProperty('--nw-lift', item.lift.toFixed(4));
      item.button.style.setProperty('--nw-disc', disc.toFixed(4));
      item.button.style.setProperty('--nw-scale', (.45 + .55 * disc).toFixed(4));
    });
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }
  function snap() {
    stop();
    x = items[selected].center;
    velocity = 0;
    items.forEach(function (item, i) { item.lift = i === selected ? 1 : 0; item.velocity = 0; });
    paint();
  }
  function tick(time) {
    const dt = Math.min((time - (lastTime || time - 16.67)) / 1000, .032);
    lastTime = time;
    // Small integration steps keep the spring stable on slow devices and interrupted frames.
    const steps = Math.max(1, Math.ceil(dt / .008));
    const step = dt / steps;
    const target = items[selected].center;
    for (let n = 0; n < steps; n++) {
      velocity += ((target - x) * 455 - velocity * 40) * step;
      x += velocity * step;
      items.forEach(function (item, i) {
        // Let the old disc fold down first. On long jumps, wait for the notch
        // to approach the new tab before lifting it. Retaps retain momentum.
        const approach = clamp(1 - Math.abs(target - x) / (width / buttons.length || 1), 0, 1);
        const rising = i === selected;
        item.velocity += (( (rising ? approach : 0) - item.lift) * (rising ? 530 : 780)
          - item.velocity * (rising ? 32 : 46)) * step;
        item.lift += item.velocity * step;
      });
    }
    paint();
    const settled = Math.abs(target - x) < .12 && Math.abs(velocity) < .8 && items.every(function (item, i) {
      return Math.abs(item.lift - (i === selected ? 1 : 0)) < .002 && Math.abs(item.velocity) < .01;
    });
    if (settled) snap();
    else frame = requestAnimationFrame(tick);
  }
  function sync() {
    const next = current();
    if (next === selected) return;
    nav.classList.toggle('nw-draw', selected >= 0 && !reduced.matches && !document.hidden && !document.getElementById('boot'));
    selected = next;
    buttons.forEach(function (button, i) {
      if (i === selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    // Never animate through a loading overlay, or replay motion on restore/reduced-motion.
    if (!width || reduced.matches || document.hidden || document.getElementById('boot')) snap();
    else if (!frame) { lastTime = 0; frame = requestAnimationFrame(tick); }
  }
  function measure() {
    width = nav.clientWidth;
    height = nav.clientHeight;
    surface.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    const left = nav.getBoundingClientRect().left;
    items.forEach(function (item) { const r = item.button.getBoundingClientRect(); item.center = r.left - left + r.width / 2; });
    if (selected < 0) sync();
    snap();
  }
  // Observe the existing router, so Back, direct links, mini-cart and in-page links all agree.
  const observer = new MutationObserver(sync);
  buttons.forEach(function (button) { observer.observe(button, { attributes: true, attributeFilter: ['class'] }); });
  if (window.ResizeObserver) new ResizeObserver(measure).observe(nav);
  else window.addEventListener('resize', measure, { passive: true });
  const motionChanged = function () { if (selected >= 0) snap(); };
  if (reduced.addEventListener) reduced.addEventListener('change', motionChanged);
  else reduced.addListener(motionChanged);
  document.addEventListener('visibilitychange', motionChanged);
  window.addEventListener('pageshow', measure);
  measure();
})();
