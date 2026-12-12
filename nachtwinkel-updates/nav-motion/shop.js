  // This module is included inside the store's existing closure, before start().
  const shop = {
    intro: !NW.store.get('nw_welcome_seen', false),
    query: null, index: null, removed: [], busy: false, stale: false,
    scroll: Object.create(null), lastOpen: null
  };
  const motionMode = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  function deliveryReady() { return settings().delivery_enabled !== false && zones().length > 0; }
  function availability(p) { return p.stock == null ? 99 : Math.max(0, Math.min(99, Math.floor(p.stock))); }
  function shortage(q) {
    return S.ui.method === 'delivery' ? Math.max(0, (settings().delivery_min_cents | 0) - q.goods_cents) : 0;
  }
  function setMethod(t) {
    const next = t.dataset.v;
    if (next === 'delivery' && !deliveryReady()) return;
    if (next === S.ui.method || shop.busy) return;
    S.ui.method = next;
    NW.store.set('nw_method', next);
    renderStoreStrip(); renderMiniCart(); renderCart();
    if (t.matches(':focus-visible')) {
      const area = S.ui.page === 'cart' ? '#cartContent' : '#storeStrip';
      const button = $(area + ' [data-act="method"][data-v="' + next + '"]');
      if (button) button.focus({preventScroll: true});
    }
  }
  function renderStoreStrip() {
    if (!S.cat) return;
    const s = settings(), st = NW.shopStatus(s), del = S.ui.method === 'delivery', z = del ? locQuote() : null;
    const choice = (key, icon, name, hint, enabled) =>
      '<button data-act="method" data-v="' + key + '" aria-pressed="' + (S.ui.method === key) + '"' +
      (enabled ? '' : ' disabled') + '>' + icon + '<span>' + name + '<small>' + E(hint) + '</small></span></button>';
    const fee = z && z.ok ? eur(z.fee_cents) : 'vanaf ' + eur(NW.minDeliveryFee(s));
    const pickHint = st.open ? '± ' + (s.pickup_eta_min || 15) + ' min · gratis' : 'Gratis';
    const delHint = !deliveryReady() ? 'Niet beschikbaar' : st.open && s.delivery_eta ? s.delivery_eta : fee;
    const status = '<button class="nw-status' + (st.open ? '' : ' is-closed') + '" data-act="store-info"><i></i>' + E(st.label) + '</button>';
    let info = '';
    if (del) {
      const cost = quote().delivery_fee_cents === 0 ? 'Gratis levering' : 'Levering ' + fee;
      const min = s.delivery_min_cents > 0 ? ' · min. ' + eur(s.delivery_min_cents) : '';
      info = '<button class="nw-address" data-act="' + (z ? 'loc-edit' : 'loc-address') + '">' + IC.pin +
        '<span><b>' + (z ? z.ok ? 'Leverplek wijzigen' : 'Kies een andere plek' : 'Check je leveradres') +
        '</b><small>' + (z && !z.ok ? 'Buiten de leverzone' : E(cost + min)) + '</small></span><i>›</i></button>';
    }
    const live = visibleOrders().find(o => NW.ORDER_OPEN.includes(o.status) || o.status === 'awaiting_payment');
    const previous = lastOrder();
    let next = '';
    if (live) {
      next = '<button data-act="orders" class="nw-next">' + IC.clock + '<span><small>Bestelling #' + E(String(live.number)) +
        '</small><b>' + E(live.status === 'awaiting_payment' ? 'Betaling afronden' : NW.orderStatus(live.status, live.method).label) +
        '</b></span><i>›</i></button>';
    } else if (previous) {
      next = '<button data-act="repeat" class="nw-next">' + IC.bag + '<span><b>Opnieuw bestellen</b><small>' +
        E(previous.items.map(i => i.name).filter(Boolean).join(' · ')) + '</small></span><i>›</i></button>';
    } else if (shop.intro && !S.user && !cartCount() && st.open) {
      next = '<div class="nw-intro"><button data-act="how">' + IC.moon + '<span>Zo bestel je' +
        (guestAllowed() ? ' zonder account' : ' bij ons') + ' <b>›</b></span></button><button data-act="hide-how" aria-label="Uitleg verbergen">' + IC.close + '</button></div>';
    }
    if (!st.open) info += '<p class="nw-notice">Bestellen kan ' + (st.mode === 'closed' ? 'even niet' : 'vanaf ' + E(st.openText)) + '. Je mandje blijft bewaard.</p>';
    const html = '<div class="nw-topline">' + status + '<button class="nw-info" data-act="store-info">Winkelinfo <span>›</span></button></div>' +
      '<div class="nw-mode" role="group" aria-label="Hoe wil je bestellen?">' +
      choice('pickup', IC.bag, 'Afhalen', pickHint, true) + choice('delivery', IC.scooter, 'Leveren', delHint, deliveryReady()) +
      '</div>' + info + '<button class="nw-search" data-act="search">' + IC.search + 'Waar heb je zin in?</button>' + next;
    if (shop.strip !== html) { $('#storeStrip').innerHTML = html; shop.strip = html; }
    renderNetwork();
  }
  function dismissGuide() {
    shop.intro = false;
    NW.store.set('nw_welcome_seen', true);
    renderStoreStrip();
  }
  function guide() {
    const s = settings();
    const steps = [
      ['Kies je producten', 'Zoek op naam of blader door de categorieën. Tik op + om iets toe te voegen.'],
      [deliveryReady() ? 'Afhalen of laten leveren' : 'Afhalen in de winkel',
        deliveryReady() ? 'Afhalen is gratis. Kies Leveren en check je adres voor de bezorgkosten.' : (s.store_address || 'Nachtwinkel Herentals') + ' · afhalen is gratis.'],
      ['Controleer je mandje', (guestAllowed() ? 'Je kan zonder account bestellen. ' : 'Log in om te bestellen. ') +
        (prepayOn() ? 'Je ziet vooraf hoeveel je online betaalt.' : 'Je ziet je totaal voor je bestelt.')]
    ];
    openSheet({id:'how', title:'ZO <span class="neon">BESTEL JE</span>',
      html:'<ol class="nw-steps">' + steps.map(([name, text], idx) => '<li><b>' + (idx+1) + '</b><span><strong>' +
        E(name) + '</strong>' + E(text) + '</span></li>').join('') + '</ol>',
      foot:'<button class="btn-neon full" data-act="browse">BEKIJK PRODUCTEN</button>'});
  }
  function renderNetwork() {
    const el = $('#nwNetwork');
    const online = navigator.onLine !== false;
    el.hidden = online && !shop.stale;
    const text = online ? 'Bijwerken lukt even niet. Controleer de prijzen opnieuw.' : 'Je bent offline. Je mandje blijft bewaard.';
    el.innerHTML = el.hidden ? '' : '<span>' + text + '</span><button data-act="retry-shop">Opnieuw</button>';
  }
  async function retryShop() {
    if (!S.ready || shop.syncing || navigator.onLine === false) return;
    shop.syncing = true;
    try {
      setCatalog(await S.api.getCatalog());
      if (S.user) await loadUserData();
      renderAll();
    } catch (e) {
      shop.stale = true;
      renderNetwork(); renderCartCta();
    } finally { shop.syncing = false; }
  }
  window.addEventListener('offline', () => {
    shop.stale = true;
    if (S.ready) { renderNetwork(); renderCartCta(); }
  });
  window.addEventListener('online', retryShop);

  function bannerPaging() {
    const list = $('#banners'), dots = $('#nwDots'), cards = Array.from(list.children);
    dots.hidden = cards.length < 2;
    dots.innerHTML = '';
    list.onscroll = null;
    if (dots.hidden) return;
    const buttons = cards.map((card, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Actie ' + (i + 1) + ' van ' + cards.length);
      b.addEventListener('click', () => list.scrollTo({left: card.offsetLeft - cards[0].offsetLeft, behavior:motionMode()}));
      dots.append(b);
      return b;
    });
    let active = -1;
    list.onscroll = function () {
      const dx = cards[1].offsetLeft - cards[0].offsetLeft;
      const next = Math.min(cards.length-1, Math.max(0, Math.round(list.scrollLeft / (dx || 1))));
      if (next === active) return;
      active = next;
      buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === active)));
    };
    list.onscroll();
  }

  // Never reuse historical prices, payment data, personal details or age consent.
  function lastOrder() {
    return visibleOrders().filter(o => o.status === 'completed' && Array.isArray(o.items) && o.items.length)
      .sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
  }
  function repeatPlan(order) {
    const grouped = new Map(), rows = [];
    for (const item of order.items) {
      const id = Number(item.product_id), qty = Number(item.qty);
      if (!Number.isSafeInteger(qty) || qty < 1) continue;
      const row = grouped.get(id) || {id, name:item.name, qty:0};
      row.qty += qty;
      grouped.set(id, row);
    }
    for (const row of grouped.values()) {
      const p = M.prod.get(row.id);
      const max = p && p.active !== false && catVisible(p.category_id) ? availability(p) : 0;
      const now = S.cart[row.id] || 0;
      const add = Math.max(0, Math.min(row.qty, max) - now);
      let label = !max ? 'Niet beschikbaar' : !add ? 'Al in je mandje' : '+' + add + ' · ' + eur(add * p.price_cents);
      if (max && row.qty > max) label += ' · max. ' + max;
      rows.push({id:row.id, name:p ? p.name : row.name, add, label});
    }
    return rows;
  }
  function repeatOrder(swap) {
    const order = lastOrder();
    if (!order) return toast('Deze bestelling is niet meer beschikbaar.', true);
    const rows = repeatPlan(order);
    const count = rows.reduce((a,r) => a+r.add,0);
    const el = openSheet({id:'repeat',swap, title:'OPNIEUW <span class="neon">BESTELLEN</span>',
      sub:'Je mandje blijft behouden. We vullen alleen aan wat ontbreekt.',
      html:'<ul class="nw-repeat">' + rows.map(r => '<li><span>' + E(r.name || 'Product') +
        '</span><b>' + E(r.label) + '</b></li>').join('') + '</ul><p class="nw-note">Huidige prijzen per regel. Kortingen en eventuele leverkosten zie je in je mandje.</p>',
      foot:count ? '<button class="btn-neon full" data-act="repeat-add">VOEG ' + count + (count === 1 ? ' ARTIKEL' : ' ARTIKELEN') + ' TOE</button>' :
        '<button class="btn-neon full" data-act="close-sheet">TERUG</button>'});
    el.plan = JSON.stringify([order.id, rows]);
  }
  function applyRepeat() {
    const el = topSheet('repeat'), order = lastOrder();
    if (!el || !order || shop.busy) return;
    const rows = repeatPlan(order);
    if (el.plan !== JSON.stringify([order.id, rows])) {
      repeatOrder(true);
      return toast('De prijzen of aantallen zijn veranderd. Kijk nog even na.', true);
    }
    rows.forEach(r => { if (r.add) S.cart[r.id] = (S.cart[r.id] || 0) + r.add; });
    S.ui.ageOk = false;
    saveCart(); renderProductLists(); renderBadges(); renderStoreStrip();
    shop.scroll.cart = 0;
    go('cart',true);
  }
  function removedItems() {
    return shop.removed.length ? '<div class="nw-removed" role="status"><span>Niet meer beschikbaar en uit je mandje gehaald' +
      ' · ' + E(shop.removed.join(', ')) + '</span><button data-act="dismiss-removed" aria-label="Sluiten">' + IC.close + '</button></div>' : '';
  }
  function stockFix(q) {
    if (!q.errors.some(e => e.code === 'stock')) return '';
    return '<button class="nw-fix" data-act="fix-stock">Pas aan de voorraad aan</button>';
  }
  function fitStock() {
    for (const {product_id:id} of quote().errors.filter(e => e.code === 'stock')) {
      const p = M.prod.get(id);
      if (!p || !availability(p)) delete S.cart[id];
      else S.cart[id] = Math.min(S.cart[id], availability(p));
    }
    saveCart(); renderProductLists(); renderBadges(); renderCart(); renderStoreStrip();
  }

  function simplify(text) {
    return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g,' ').trim();
  }
  function oneEdit(a,b) {
    if (Math.abs(a.length-b.length) > 1) return false;
    if (a.length > b.length) return oneEdit(b,a);
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length < b.length) return a.slice(i) === b.slice(i+1);
    return a.slice(i+1) === b.slice(i+1) ||
      (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
  }
  function indexedProducts() {
    if (shop.index) return shop.index;
    shop.index = visibleProducts().map(p => {
      const name = simplify(p.name), words = name.split(' ');
      const terms = simplify([name,catName(p.category_id),catName(M.mainOf(p.category_id)),p.description || ''].join(' '));
      return {p, name, terms, compact:terms.replace(/ /g,''), tokens:words.concat(words.slice(1).map((w,i) => words[i]+w))};
    });
    return shop.index;
  }
  function renderSearchResults(limit = 24) {
    const sheet = topSheet('search');
    if (!sheet) return;
    const inp = $('#searchInput',sheet), out = $('#searchOut',sheet);
    const raw = inp.value.trim(), q = simplify(raw), words = q.split(' ');
    const changed = shop.query !== raw;
    shop.query = raw;
    if (changed) out.parentElement.scrollTop = 0;
    const tags = M.mains.map(c => '<button class="filter-pill" data-act="main" data-id="' + E(c.id) + '">' + E(c.name) + '</button>').join('');
    const browse = '<div class="search-hint">Categorieën</div><div class="search-tags">' + tags + '</div>';
    if (!q) {
      const favs = visibleProducts().filter(p => S.favorites.has(Number(p.id)));
      out.innerHTML = browse + (favs.length ? '<div class="search-hint">Je favorieten</div><div class="product-grid">' + gridHtml(favs) + '</div>' : '');
      return;
    }
    const hits = [], near = [];
    for (const x of indexedProducts()) {
      let fuzzy = false;
      const match = words.every(w => {
        if (x.terms.includes(w) || x.compact.includes(w)) return true;
        if (w.length < 4 || /\d/.test(w) || !x.tokens.some(t => oneEdit(w,t))) return false;
        fuzzy = true;
        return true;
      });
      if (!match) continue;
      const score = (availability(x.p) ? 0 : 10) + (x.name.startsWith(q) ? 0 : words.every(w => x.name.includes(w)) ? 1 : 2);
      (fuzzy ? near : hits).push({p:x.p,score});
    }
    const matches = (hits.length ? hits : near).sort((a,b) => a.score-b.score);
    const heading = hits.length ? hits.length + (hits.length === 1 ? ' resultaat' : ' resultaten') : near.length ? 'Bedoelde je een van deze producten?' : 'Niets gevonden voor “' + E(raw) + '”';
    out.innerHTML = '<div role="status" class="search-hint">' + heading + '</div>' +
      (matches.length ? '<div class="product-grid">' + gridHtml(matches.slice(0,limit).map(m => m.p)) + '</div>' +
      (matches.length > limit ? '<button class="nw-fix" data-act="more-results">Meer resultaten</button>' : '') :
      '<button class="nw-fix" data-act="reset-search">Wis zoekopdracht</button>' + browse);
  }
  function updateQuantities(id) {
    const p = M.prod.get(id);
    if (!p) return;
    // Keep the images, scrollers and other products mounted on each +/-.
    $$('.product-card[data-id="' + Number(id) + '"]').forEach(card => {
      const old = $('.qty-control, .add-btn', card);
      if (!old) return;
      const focus = old.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
      const action = document.activeElement.dataset.act;
      old.outerHTML = qtyCtrl(p);
      if (focus) {
        const node = $('[data-act="' + action + '"]',card) || $('[data-act="inc"],.add-btn',card);
        if (node) node.focus({preventScroll:true});
      }
    });
  }
  function checkoutBarrier(q) {
    if (shop.busy) return 'Bezig met bestellen…';
    if (navigator.onLine === false || shop.stale) return 'Wacht op verbinding';
    if (!NW.shopStatus(settings()).open) return 'De winkel is gesloten';
    if (S.ui.method === 'delivery' && !deliveryReady()) return 'Levering is nu niet beschikbaar';
    if (shortage(q)) return 'Nog ' + eur(shortage(q)) + ' voor levering';
    return '';
  }
  async function safeCheckout(t) {
    const why = checkoutBarrier(quote());
    if (why) return toast(why, true);
    shop.busy = true;
    try { await checkout(t); }
    finally { shop.busy = false; renderCartCta(); }
  }
  Object.assign(ACT, {
    'instead-pickup':() => {
      closeSheet();
      const pick = $('#storeStrip [data-v=pickup]');
      if (pick) setMethod(pick);
    },
    'how':guide, 'hide-how':dismissGuide, 'repeat':() => repeatOrder(false), 'repeat-add':applyRepeat,
    'browse':() => { dismissGuide(); filterMain('all'); },
    'retry-shop':retryShop, 'fix-stock':fitStock,
    'dismiss-removed':() => { shop.removed = []; renderCart(); },
    'more-results':() => renderSearchResults($$('#searchOut .product-card').length + 24),
    'reset-search':() => { const inp = $('#searchInput'); inp.value = ''; renderSearchResults(); inp.focus(); }
  });
