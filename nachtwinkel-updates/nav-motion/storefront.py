"""Weave the customer experience into the verified v4 closure, without global state."""
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASELINE = '652e819a58820f57f01c26c09838cefa81d0edcadaba303fe76673205d407311'


def enhance(script):
    # The receipt protects both the original and an already-applied build.
    extra = (HERE / 'shop.js').read_text(encoding='utf-8')
    version = sha256(Path(__file__).read_bytes() + extra.encode()).hexdigest()[:16]
    marker = '// nw-store-' + version + ' '
    if script.startswith(marker):
        header, _, output = script.partition('\n')
        if header == marker + sha256(output.encode()).hexdigest():
            return script
    if sha256(script.encode()).hexdigest() != BASELINE:
        raise ValueError('Use a clean copy of v4. The customer source differs from the verified baseline.')

    def replace(old, new):
        nonlocal script
        if script.count(old) != 1:
            raise ValueError('Expected one integration point: ' + old[:60])
        script = script.replace(old, new)

    def cut(start, end):
        nonlocal script
        a = script.index('  function ' + start)
        b = script.index('  ' + end, a)
        script = script[:a] + script[b:]

    cut('renderStoreStrip()', 'function renderBanners()')
    cut('renderSearchResults()', '/* ---------------- sheets: account')
    replace('  start();', extra + '\n  start();')
    replace('    S.cat = cat;', '''    S.cat = cat;
    shop.index = null;
    shop.stale = false;
    if (S.ui.method !== 'delivery' || !deliveryReady()) {
      if (S.ui.method === 'delivery') toast('Leveren kan even niet. Je kan wel afhalen.', true);
      S.ui.method = 'pickup';
    }''')
    replace('if (!p || p.active === false) { delete S.cart[id];',
            "if (!p || p.active === false || !catVisible(p.category_id)) { shop.removed.push(p ? p.name : 'Artikel #' + id); delete S.cart[id];")
    replace('    renderBadges(); renderProductLists();\n    if (S.ui.page',
            '    renderBadges(); updateQuantities(id); renderStoreStrip();\n    if (S.ui.page')
    for line in ["    const sr = topSheet('search'); if (sr) renderSearchResults();",
                 "    const pr = topSheet('promo'); if (pr && pr.dataset.promo) $('#promoProducts', pr).innerHTML = gridHtml(promoProducts(pr.dataset.promo));",
                 "    const fv = topSheet('favorites'); if (fv) $('.sheet-body', fv).innerHTML = favoritesHtml();"]:
        replace(line + '\n', '')
    replace("    $('#demoPill').hidden", """    if (topSheet('search')) renderSearchResults();
    $('#demoPill').hidden""")
    replace('<div class="cat-tile-icon">✨</div>', '''<div class="cat-tile-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></div>''')
    replace('    const f = S.ui.form, cur = S.ui.loc', '    prefillForm();\n    const f = S.ui.form, cur = S.ui.loc')
    replace("    if (!z.ok) h += '<div class=\"loc-st bad\">❌ ' + E(z.reason) + '</div>';", """    if (!z.ok) h += '<div class="loc-st bad">' + E(z.reason) + '</div><button class="nw-fix" data-act="instead-pickup">Liever afhalen</button>';""")
    replace('if (S.locState) { S.locState.dirty = true;', 'if (S.locState) { S.locState.seq++; S.locState.adjusted = false; S.locState.dirty = true;')
    replace('        const r = await NW.geocode(', '        const request = ++st.seq;\n        const r = await NW.geocode(')
    replace('        if (S.locState !== st) return;\n        if (!r)', '        if (S.locState !== st || request !== st.seq) return;\n        if (!r)')
    replace("    if (byUser) st.adjusted = true;", "    if (byUser) { st.adjusted = true; st.seq++; }")
    replace("    if (q.age_restricted && !S.ui.ageOk) return toast('Bevestig dat je 18+ bent', true);",
            """    if (q.age_restricted && !S.ui.ageOk) {
      const age = $('#cartContent [data-act="age"]');
      if (age) { age.focus({preventScroll:true}); age.scrollIntoView({block:'center', behavior:motionMode()}); }
      return toast('Bevestig dat je 18+ bent', true);
    }""")
    replace("    S.cart = {}; saveCart();", "    shop.scroll.home = 0; shop.scroll.cart = 0; shop.removed = [];\n    S.cart = {}; saveCart();")
    replace(" : 'Vandaag besteld, vandaag in huis'", " : E(NW.shopStatus(s).label)")
    replace("    const s = settings(), del = s.delivery_enabled !== false;", "    const s = settings(), del = deliveryReady();")
    replace('<div class="delivery-opt-icon">🏪</div>', """<div class="delivery-opt-icon">' + IC.bag + '</div>""")
    replace('<div class="delivery-opt-icon">🚲</div><div class="delivery-opt-name">Leveren</div><div class="delivery-opt-meta">\' +',
            """<div class="delivery-opt-icon">' + IC.scooter + '</div><div class="delivery-opt-name">Leveren</div><div class="delivery-opt-meta">' +""")
    replace('<div class="delivery-opt-icon">🚲</div>', """<div class="delivery-opt-icon">' + IC.scooter + '</div>""")
    replace('name="full_name" placeholder="Naam" autocomplete="name"', 'name="full_name" aria-label="Naam" placeholder="Naam" autocomplete="name"')
    replace('placeholder="Gsm · 04xx xx xx xx" autocomplete="tel"', 'aria-label="Gsm-nummer" placeholder="Gsm-nummer" autocomplete="tel"')
    replace("i.classList.add('invalid'); i.focus(); i.addEventListener('input', function () { i.classList.remove('invalid'); }, { once: true });",
            """i.classList.add('invalid'); i.setAttribute('aria-invalid','true');
        const note = document.createElement('span');
        note.className = 'nw-field-error'; note.textContent = msg; note.setAttribute('role','alert');
        note.id = 'nw-error-' + name;
        if (!document.getElementById(note.id)) {
          i.closest('.row2').after(note);
          i.setAttribute('aria-describedby',note.id);
          i.addEventListener('input', function () {
            i.classList.remove('invalid'); i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); note.remove();
          }, {once:true});
        }
        i.focus({preventScroll:true}); i.scrollIntoView({block:'center',behavior:motionMode()});""")
    replace("    if (delta > 0 && p.stock", "    if (shop.busy) return;\n    if (delta > 0 && p.stock")
    replace("    if (t.dataset.act === 'age')", """    if (shop.busy && t.dataset.act !== 'checkout') return;
    if (t.dataset.act === 'age')""")
    replace("    try { setCatalog(await S.api.getCatalog()); } catch (e) { return; }",
            "    try { setCatalog(await S.api.getCatalog()); } catch (e) { shop.stale = true; renderNetwork(); renderCartCta(); return; }")
    replace("    try { setCatalog(await S.api.getCatalog()); renderAll(); } catch (e) { /* */ }",
            "    try { setCatalog(await S.api.getCatalog()); renderAll(); } catch (e) { shop.stale = true; renderNetwork(); renderCartCta(); }")
    replace("    const sub = del ? (q.goods_cents", """    const sub = !NW.shopStatus(s).open ? 'Mandje bewaard' : shortage(q) ? 'Nog ' + eur(shortage(q)) + ' voor levering' :
      del && !locQuote() && q.delivery_fee_cents > 0 ? 'Vanafprijs · check je adres' :
      del ? (q.goods_cents""")
    replace("    }).join('');\n  }\n  function renderCats", "    }).join('');\n    bannerPaging();\n  }\n  function renderCats")
    replace("    if (m !== lastMinute) {", """    if (m !== lastMinute) {
      const open = NW.shopStatus(settings()).open;
      if (shop.lastOpen !== null && shop.lastOpen !== open) { renderCart(); renderMiniCart(); }
      shop.lastOpen = open;""")
    replace("const delOk = s.delivery_enabled !== false;", "const delOk = deliveryReady();")
    replace("      c.innerHTML = '<div class=\"empty-state\">", "      c.innerHTML = removedItems() + '<div class=\"empty-state\">")
    replace("c.innerHTML = '<div class=\"cart-list\">' + lines + '</div>' + errs + hints", """c.innerHTML = removedItems() + '<div class="cart-list">' + lines + '</div>' + errs + stockFix(q) + hints""")
    replace("    if (!S.user && !guestAllowed()) html =", """    const barrier = checkoutBarrier(q);
    if (shop.busy) html = '<button class="btn-neon full" disabled aria-busy="true">Bezig met bestellen…</button>';
    else if (navigator.onLine === false || shop.stale) html = '<button class="btn-neon full" data-act="retry-shop">VERBINDING CONTROLEREN</button>';
    else if (!st.open) html = '<button class="btn-neon full" disabled>' + E(st.label.toUpperCase()) + '</button>';
    else if (barrier) html = '<button class="btn-neon full" data-act="nav" data-page="home">' + E(barrier) + ' →</button>';
    else if (!S.user && !guestAllowed()) html =""")
    replace("""    else if (!st.open) html = '<button class="btn-neon full" disabled>GESLOTEN · ' + E(st.label.toUpperCase()) + '</button>';
""", "")
    replace('    setTimeout(renderCart, 0);', '    renderStoreStrip(); renderMiniCart(); setTimeout(renderCart, 0);')
    replace("    if (main !== 'all') setTimeout(function () { const t = $('#gridTitleBar'); if (t) t.scrollIntoView({ behavior: 'smooth'",
            "    setTimeout(function () { const t = $('#gridTitleBar'); if (t) t.scrollIntoView({ behavior: motionMode()")
    replace("    $('#searchInput').addEventListener('input', NW.debounce(renderSearchResults, 120));",
            """    const input = $('#searchInput',topSheet('search'));
    input.maxLength = 90;
    input.addEventListener('input', NW.debounce(() => renderSearchResults(), 80));
    input.focus({preventScroll:true});
    renderSearchResults();""")
    replace("    renderProfile(); renderBadges();\n  }\n  function favoritesHtml", "    renderProfile(); renderBadges(); renderStoreStrip();\n  }\n  function favoritesHtml")
    replace("    renderBadges(); renderProductLists(); renderCart();\n    dropAllSheets();", "    renderBadges(); renderProductLists(); renderCart(); renderStoreStrip();\n    dropAllSheets();")
    replace("    'method': function (t) { S.ui.method = t.dataset.v; NW.store.set('nw_method', S.ui.method); renderCart(); },", "    'method': setMethod,")
    replace("    'checkout': function (t) { checkout(t); },", "    'checkout': safeCheckout,")
    replace("    S.ui.page = page;", """    if (S.ui.page !== page) shop.scroll[S.ui.page] = window.scrollY;
    else shop.scroll[page] = 0;
    S.ui.page = page;""")
    replace("    window.scrollTo(0, 0);\n    renderMiniCart();", "    renderMiniCart();")
    replace("    if (page === 'deals') renderDeals();", """    if (page === 'deals') renderDeals();
    if (page === 'home') renderStoreStrip();
    window.scrollTo(0, shop.scroll[page] || 0);""")
    # Keep the location and edited text together if a user cancels an address change.
    replace("    const st = { mode: mode, lat: cur ?", """    const before = ['street','postal_code','city'].map(k => [k, f[k]]);
    const st = { mode: mode, lat: cur ?""")
    replace("onClose: function () { if (S.locMap && S.locState === st)", """onClose: function () {
        if (!st.confirmed && st.mode === 'address') before.forEach(([k,v]) => { f[k] = v; });
        if (S.locMap && S.locState === st)""")
    replace("    S.ui.loc = loc;", "    st.confirmed = true;\n    S.ui.loc = loc;")
    replace("    'loc-switch': function (t) { openLocSheet", """    'loc-switch': function (t) {
      const current = sheets[sheets.length-1];
      if (current && current.id === 'loc' && current.onClose) current.onClose();
      openLocSheet""")
    replace("    const q = quote(), f = S.ui.form, del = S.ui.method === 'delivery';", """    const q = quote(), f = S.ui.form, del = S.ui.method === 'delivery';
    const signature = () => JSON.stringify([cartItems(), S.ui.method, S.ui.couponId, S.ui.payFull, S.ui.payment, S.ui.ageOk, S.ui.loc, S.ui.form, quote().total_cents]);""")
    replace('    busy(btn, true);\n    if (now > 0)', '    const reviewed = signature();\n    busy(btn, true);\n    if (now > 0)')
    replace('      const order = await S.api.placeOrder({', """      if (reviewed !== signature() || !NW.shopStatus(settings()).open || navigator.onLine === false || shop.stale || quote().errors.length) {
        throw new Error('Controleer je mandje en verbinding opnieuw. Er is niets besteld.');
      }
      const order = await S.api.placeOrder({""")
    return marker + sha256(script.encode()).hexdigest() + '\n' + script
