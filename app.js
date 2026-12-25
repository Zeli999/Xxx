/* Conti & Moretti — interaktivní e-shop pro luxusní italská křesla */
(function () {
  'use strict';

  var D = window.STORE_DATA;
  var U = window.StoreUtils;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var view = $('#view');
  var hdr = $('#hdr');
  var menu = $('#menu');
  var menuBtn = $('#menuBtn');
  var cartBtn = $('#cartBtn');
  var cartCnt = $('#cartCnt');
  var cartDrawer = $('#cartDrawer');
  var cartBackdrop = $('#cartBackdrop');
  var cartClose = $('#cartClose');
  var cartShipping = $('#cartShipping');
  var cartItemsEl = $('#cartItems');
  var cartFoot = $('#cartFoot');
  var toastEl = $('#toast');
  var mobileBuy = $('#mobileBuy');

  var CART_KEY = 'jsf_cart_v1';
  var ORDERS_KEY = 'jsf_orders_v1';
  var PROMO_KEY = 'jsf_promo_v1';
  var INQ_KEY = 'jsf_inquiries_v1';

  var cart = loadJSON(CART_KEY, []);
  var promoCode = loadJSON(PROMO_KEY, '');
  var lastOrder = null;
  var toastTimer = null;
  var craftTimer = null;
  var curRoute = null;

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore quota */ }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function getProduct(slug) {
    for (var i = 0; i < D.PRODUCTS.length; i++) {
      if (D.PRODUCTS[i].slug === slug) return D.PRODUCTS[i];
    }
    return null;
  }
  function variantPrice(p, swatchId, finishId) {
    var sw = p.swatches.filter(function (s) { return s.id === swatchId; })[0] || p.swatches[0];
    var fi = p.finishes.filter(function (f) { return f.id === finishId; })[0] || p.finishes[0];
    return p.basePrice + (sw ? sw.delta : 0) + (fi ? fi.delta : 0);
  }
  function cartCount() {
    var total = 0;
    for (var i = 0; i < cart.length; i++) total += cart[i].qty;
    return total;
  }
  function cartSubtotal() {
    var sum = 0;
    for (var i = 0; i < cart.length; i++) sum += cart[i].unitPrice * cart[i].qty;
    return sum;
  }
  function calcTotals(shippingMethod) {
    var sub = cartSubtotal();
    var promo = promoCode && D.PROMO_CODES[promoCode] ? D.PROMO_CODES[promoCode] : null;
    var discount = promo ? Math.round(sub * (promo.percent / 100)) : 0;
    var afterDisc = Math.max(0, sub - discount);
    var ship = 0;
    if (sub > 0 && shippingMethod !== 'pickup') {
      ship = afterDisc >= D.FREE_SHIPPING_THRESHOLD ? 0 : D.SHIPPING_FEE;
    }
    var total = afterDisc + ship;
    var vat = Math.round(total - total / 1.21);
    return { subtotal: sub, discount: discount, promo: promo, shipping: ship, total: total, vat: vat };
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    toastEl.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-on');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2800);
  }

  function addToCart(slug, swatchId, finishId, qty, openAfter) {
    var p = getProduct(slug);
    if (!p) return;
    var sw = p.swatches.filter(function (s) { return s.id === swatchId; })[0] || p.swatches[0];
    var fi = p.finishes.filter(function (f) { return f.id === finishId; })[0] || p.finishes[0];
    var unitPrice = variantPrice(p, sw.id, fi.id);
    var key = p.slug + '__' + sw.id + '__' + fi.id;
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key === key) { existing = cart[i]; break; }
    }
    var q = Math.max(1, parseInt(qty, 10) || 1);
    if (existing) {
      existing.qty += q;
    } else {
      cart.push({
        key: key,
        slug: p.slug,
        name: p.name,
        image: p.image,
        cardPos: p.cardPos,
        swatchId: sw.id,
        swatchName: sw.name,
        finishId: fi.id,
        finishName: fi.name,
        unitPrice: unitPrice,
        qty: q
      });
    }
    saveJSON(CART_KEY, cart);
    renderCart();
    if (openAfter) {
      openCart();
    } else {
      showToast('Přidáno do košíku: ' + p.name);
    }
  }

  function updateQty(key, delta) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key === key) {
        cart[i].qty += delta;
        if (cart[i].qty <= 0) cart.splice(i, 1);
        break;
      }
    }
    saveJSON(CART_KEY, cart);
    renderCart();
    if (curRoute && curRoute.name === 'pokladna') mount(curRoute, true);
  }

  function removeItem(key) {
    cart = cart.filter(function (it) { return it.key !== key; });
    saveJSON(CART_KEY, cart);
    renderCart();
    if (curRoute && curRoute.name === 'pokladna') mount(curRoute, true);
  }

  function openCart() {
    renderCart();
    cartDrawer.classList.add('is-open');
    cartBackdrop.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }
  function closeCart() {
    cartDrawer.classList.remove('is-open');
    cartBackdrop.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartBackdrop.setAttribute('aria-hidden', 'true');
    if (!menu.classList.contains('is-open')) document.body.classList.remove('no-scroll');
  }

  function renderCart() {
    var cnt = cartCount();
    cartCnt.textContent = '(' + cnt + ')';
    var totals = calcTotals('delivery');
    var remaining = Math.max(0, D.FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount));
    var pct = Math.min(100, Math.round(((totals.subtotal - totals.discount) / D.FREE_SHIPPING_THRESHOLD) * 100));

    if (totals.subtotal === 0) {
      cartShipping.innerHTML = 'Doprava bílými rukavicemi zdarma při objednávce nad <strong class="num">' + U.formatCZK(D.FREE_SHIPPING_THRESHOLD) + '</strong>.';
    } else if (remaining > 0) {
      cartShipping.innerHTML = 'Do dopravy bílými rukavicemi zdarma zbývá <strong class="num">' + U.formatCZK(remaining) + '</strong>.<div class="ship-bar"><span style="width:' + pct + '%"></span></div>';
    } else {
      cartShipping.innerHTML = '<strong>Doprava bílými rukavicemi s vynesením zdarma je aktivní.</strong><div class="ship-bar"><span style="width:100%"></span></div>';
    }

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '' +
        '<div class="cart-empty">' +
          '<p>Váš košík je zatím prázdný.</p>' +
          '<a class="btn btn-primary" href="#kolekce" data-close-cart>Prohlédnout kolekci</a>' +
        '</div>';
      cartFoot.innerHTML = '';
      return;
    }

    cartItemsEl.innerHTML = cart.map(function (it) {
      return '' +
        '<div class="cart-item">' +
          '<a class="cart-item-img img-frame" href="#produkt/' + esc(it.slug) + '" data-close-cart>' +
            '<img src="' + esc(it.image) + '" alt="' + esc(it.name) + '" style="object-position:' + esc(it.cardPos || 'center') + '">' +
          '</a>' +
          '<div class="cart-item-info">' +
            '<div class="cart-item-top">' +
              '<a class="cart-item-title" href="#produkt/' + esc(it.slug) + '" data-close-cart>' + esc(it.name) + '</a>' +
              '<span class="cart-item-price num">' + U.formatCZK(it.unitPrice * it.qty) + '</span>' +
            '</div>' +
            '<span class="cart-item-meta">' + esc(it.swatchName) + ' · ' + esc(it.finishName) + '</span>' +
            '<div class="cart-item-actions">' +
              '<div class="mini-qty" role="group" aria-label="Množství">' +
                '<button type="button" data-qminus="' + esc(it.key) + '" aria-label="Odebrat kus">−</button>' +
                '<span class="num">' + it.qty + '</span>' +
                '<button type="button" data-qplus="' + esc(it.key) + '" aria-label="Přidat kus">+</button>' +
              '</div>' +
              '<button type="button" class="cart-rm" data-qrm="' + esc(it.key) + '">Odebrat</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }).join('');

    U.bindImageFallbacks(cartItemsEl);

    cartFoot.innerHTML = '' +
      '<form class="promo-row" id="promoForm">' +
        '<input type="text" name="code" placeholder="Slevový kód (např. MILANO10)" value="' + esc(promoCode) + '" aria-label="Slevový kód">' +
        '<button type="submit">' + (promoCode ? 'Upravit' : 'Použít') + '</button>' +
      '</form>' +
      (promoCode && totals.promo ? '<div class="promo-msg">' + esc(totals.promo.label) + ' (−' + U.formatCZK(totals.discount) + ') · <button type="button" class="cart-rm" id="promoClear">Zrušit kód</button></div>' : '<div class="promo-msg" id="promoMsg"></div>') +
      '<div class="sum-line"><span>Mezisoučet</span><span class="num">' + U.formatCZK(totals.subtotal) + '</span></div>' +
      (totals.discount > 0 ? '<div class="sum-line"><span>Sleva (' + esc(promoCode) + ')</span><span class="num">−' + U.formatCZK(totals.discount) + '</span></div>' : '') +
      '<div class="sum-line"><span>Doprava</span><span class="num">' + (totals.shipping === 0 ? 'Zdarma' : U.formatCZK(totals.shipping)) + '</span></div>' +
      '<div class="sum-line is-total"><span>Celkem vč. DPH</span><span class="num">' + U.formatCZK(totals.total) + '</span></div>' +
      '<a class="btn btn-accent drawer-cta" href="#pokladna" data-close-cart>Přejít k objednávce</a>';
  }

  /* ---------- Reusable UI builders ---------- */
  function productCard(p) {
    var swatches = p.swatches.map(function (sw) {
      return '<span class="swatch-dot" style="background:' + esc(sw.hex) + '" title="' + esc(sw.name) + '"></span>';
    }).join('');
    return '' +
      '<article class="pcard">' +
        '<div class="pcard-media img-frame">' +
          '<a href="#produkt/' + esc(p.slug) + '" aria-label="' + esc(p.name) + '">' +
            '<img src="' + esc(p.image) + '" alt="' + esc(p.alt) + '" style="object-position:' + esc(p.cardPos || 'center') + '" loading="lazy">' +
          '</a>' +
          '<button class="pcard-quick" type="button" data-quick="' + esc(p.slug) + '">Přidat do košíku</button>' +
        '</div>' +
        '<div class="pcard-body">' +
          '<div class="pcard-kicker">' + esc(p.category) + ' · ' + esc(p.origin) + '</div>' +
          '<div class="pcard-top">' +
            '<a class="pcard-title" href="#produkt/' + esc(p.slug) + '">' + esc(p.name) + '</a>' +
            '<span class="pcard-price num">' + U.formatCZK(p.basePrice) + '</span>' +
          '</div>' +
          '<p class="pcard-desc">' + esc(p.shortDesc) + '</p>' +
          '<div class="pcard-foot">' +
            '<div class="swatch-row" aria-label="Dostupné potahy">' + swatches + '</div>' +
            '<span class="pcard-stock">' + esc(p.stockShort) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function footer() {
    return '' +
      '<footer class="ft">' +
        '<div class="container">' +
          '<div class="ft-grid">' +
            '<div class="ft-brand">' +
              '<a class="wordmark" href="#home"><strong>CONTI</strong><i>&amp;</i><span>MORETTI</span></a>' +
              '<p class="lead" style="font-size:13.5px;max-width:34ch;">Italská křesla vyráběná v Lombardii. Individuální čalounění a soukromé konzultace v Praze i Miláně.</p>' +
            '</div>' +
            '<div class="ft-col">' +
              '<strong>Navigace</strong>' +
              '<a href="#kolekce">Kolekce křesel</a>' +
              '<a href="#atelier">Ateliér a řemeslo</a>' +
              '<a href="#magazin">Magazín</a>' +
              '<a href="#kontakt">Kontakt a vzorník</a>' +
            '</div>' +
            '<div class="ft-col">' +
              '<strong>Showroom Praha</strong>' +
              '<span>Pařížská 14, Praha 1</span>' +
              '<span>Po–Pá 10:00–19:00</span>' +
              '<a href="tel:+420224810420">+420 224 810 420</a>' +
              '<a href="mailto:praha@contimoretti.cz">praha@contimoretti.cz</a>' +
            '</div>' +
            '<div class="ft-col">' +
              '<strong>Ateliér Milán</strong>' +
              '<span>Via Solferino 18, Brera</span>' +
              '<span>Út–So 10:30–19:30</span>' +
              '<a href="tel:+39026578410">+39 02 657 8410</a>' +
              '<a href="mailto:milano@contimoretti.cz">milano@contimoretti.cz</a>' +
            '</div>' +
          '</div>' +
          '<div class="ft-base">' +
            '<span>© 2026 Conti &amp; Moretti. Všechna práva vyhrazena.</span>' +
            '<button class="ul-link" type="button" data-top>Zpět nahoru</button>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  /* ================= VIEWS ================= */
  var VIEWS = {};

  VIEWS.home = function () {
    var catBtns = D.CATEGORIES.map(function (c, i) {
      return '<button class="seg-btn' + (i === 0 ? ' is-on' : '') + '" type="button" data-hcat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    return '' +
      '<section class="hero-full" data-dark-hero>' +
        '<img class="hero-bg" src="' + esc(D.IMAGES.hero) + '" alt="Prosluněný milánský interiér s křeslem Palazzo 01 od Conti & Moretti">' +
        '<div class="hero-scrim" aria-hidden="true"></div>' +
        '<div class="container hero-full-inner">' +
          '<div class="hero-full-copy">' +
            '<span class="hero-eyebrow">Conti &amp; Moretti · Milán &amp; Praha · Kolekce 2026</span>' +
            '<h1 class="disp disp-hero">Italské řemeslo pro moderní interiér.</h1>' +
            '<p class="hero-lead">Ručně vyráběná křesla z plnolící toskánské kůže, vlny buklé a ořechu Canaletto. Každý kus čalouníme na míru v Lombardii.</p>' +
            '<div class="hero-actions">' +
              '<a class="btn btn-light" href="#kolekce">Prohlédnout kolekci</a>' +
              '<a class="hero-link" href="#kontakt">Objednat vzorník zdarma</a>' +
            '</div>' +
          '</div>' +
          '<a class="hero-spot" href="#produkt/palazzo-01">' +
            '<span class="hero-spot-k">Vybraný kus</span>' +
            '<strong>Palazzo 01</strong>' +
            '<span class="num">148 000 Kč · Zobrazit detail →</span>' +
          '</a>' +
        '</div>' +
      '</section>' +

      '<section class="trust-strip" aria-label="Služby a záruky">' +
        '<div class="container">' +
          '<div class="trust-grid">' +
            '<div class="trust-item"><strong>10letá záruka</strong><span>Na masivní dřevěné a ocelové kostry</span></div>' +
            '<div class="trust-item"><strong>Doprava bílými rukavicemi</strong><span>Vynesení a montáž po celé ČR zdarma nad 150 tis. Kč</span></div>' +
            '<div class="trust-item"><strong>Vzorník kůží zdarma</strong><span>Dárková kazeta se vzorky kůží a buklé do 48 hodin</span></div>' +
            '<div class="trust-item"><strong>Showroom Pařížská 14</strong><span>Celá kolekce k osobnímu vyzkoušení v Praze</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="sec">' +
        '<div class="container">' +
          '<div class="sec-head">' +
            '<div class="sec-head-left">' +
              '<span class="eyebrow">Vybraná kolekce</span>' +
              '<h2 class="disp disp-h1">Šest ikonických tvarů.</h2>' +
            '</div>' +
            '<a class="btn btn-outline" href="#kolekce">Všechny modely a filtry</a>' +
          '</div>' +
          '<div class="filter-bar">' +
            '<div class="seg-tabs" role="group" aria-label="Filtrovat podle kategorie">' + catBtns + '</div>' +
            '<span class="eyebrow num" id="homeCount">' + D.PRODUCTS.length + ' modelů</span>' +
          '</div>' +
          '<div class="prod-grid" id="homeGrid">' + D.PRODUCTS.map(productCard).join('') + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="craft-band" data-dark id="craftBand">' +
        '<div class="container">' +
          '<div class="craft-grid">' +
            '<div class="craft-left">' +
              '<div>' +
                '<span class="eyebrow">Původ a řemeslo</span>' +
                '<h2 class="disp disp-h1" style="margin-top:12px;">Čtyři pilíře naší dílny.</h2>' +
              '</div>' +
              '<div class="craft-tabs" role="tablist">' +
                D.CRAFT.map(function (c, i) {
                  return '<button class="craft-tab' + (i === 0 ? ' is-on' : '') + '" type="button" role="tab" data-ci="' + i + '">' +
                    '<span class="craft-tab-n">' + esc(c.n) + '</span>' +
                    '<span class="craft-tab-t">' + esc(c.title) + '</span>' +
                    '<span class="craft-tab-bar"></span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="craft-right">' +
              '<div class="craft-stage">' +
                D.CRAFT.map(function (c, i) {
                  return '<img src="' + esc(c.image) + '" alt="' + esc(c.title) + '" class="' + (i === 0 ? 'is-on' : '') + '" style="object-position:' + esc(c.pos) + '">';
                }).join('') +
              '</div>' +
              '<p class="craft-desc" id="craftDesc">' + esc(D.CRAFT[0].desc) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="sec">' +
        '<div class="container">' +
          '<div class="sec-head">' +
            '<div class="sec-head-left">' +
              '<span class="eyebrow">Knihovna materiálů</span>' +
              '<h2 class="disp disp-h2">Vyrobeno pro dotek i čas.</h2>' +
            '</div>' +
            '<a class="btn btn-ghost" href="#atelier">Více o našem ateliéru</a>' +
          '</div>' +
          '<div class="mat-grid">' +
            D.MATERIALS.map(function (m) {
              return '<article class="mat-card">' +
                '<div class="mat-swatch" style="background:' + esc(m.swatch) + '"></div>' +
                '<span class="eyebrow">' + esc(m.origin) + '</span>' +
                '<h3>' + esc(m.name) + '</h3>' +
                '<p>' + esc(m.desc) + '</p>' +
              '</article>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.kolekce = function () {
    var catBtns = D.CATEGORIES.map(function (c, i) {
      return '<button class="seg-btn' + (i === 0 ? ' is-on' : '') + '" type="button" data-ccat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    return '' +
      '<section class="page-top">' +
        '<div class="container">' +
          '<div class="page-top-grid">' +
            '<div>' +
              '<span class="eyebrow">Katalog</span>' +
              '<h1 class="disp disp-h1" style="margin-top:10px;">Kolekce italských křesel</h1>' +
            '</div>' +
            '<p class="lead">Filtrujte podle materiálu, konstrukce či skladové dostupnosti. Všechny modely lze objednat ve více odstínech kůže a buklé.</p>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="sec" style="padding-top:0;">' +
        '<div class="container">' +
          '<div class="cat-toolbar">' +
            '<div class="seg-tabs" role="group" aria-label="Kategorie">' + catBtns + '</div>' +
            '<div class="cat-controls-right">' +
              '<input class="search-input" type="search" id="catSearch" placeholder="Hledat model nebo materiál…" aria-label="Hledat model">' +
              '<select class="sort-select" id="catSort" aria-label="Řazení">' +
                '<option value="featured">Doporučené</option>' +
                '<option value="price-asc">Cena: od nejnižší</option>' +
                '<option value="price-desc">Cena: od nejvyšší</option>' +
                '<option value="name">Název: A–Ž</option>' +
              '</select>' +
              '<label class="stock-toggle"><input type="checkbox" id="catStock"><span>Pouze skladem</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="prod-grid" id="catGrid"></div>' +
          '<div class="cat-empty" id="catEmpty" style="display:none;">' +
            '<p>Pro zvolenou kombinaci filtrů jsme nenašli žádné křeslo.</p>' +
            '<button class="btn btn-outline" type="button" id="catReset">Obnovit všechny filtry</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.produkt = function (r) {
    var p = r.p;
    var related = D.PRODUCTS.filter(function (x) { return x.slug !== p.slug; }).slice(0, 3);
    var specsRows = Object.keys(p.specs).map(function (k) {
      return '<tr><th>' + esc(k) + '</th><td>' + esc(p.specs[k]) + '</td></tr>';
    }).join('');
    return '' +
      '<section class="pdp">' +
        '<div class="container">' +
          '<nav class="breadcrumb" aria-label="Drobečková navigace">' +
            '<a href="#home">Domů</a><span>/</span>' +
            '<a href="#kolekce">Kolekce</a><span>/</span>' +
            '<span>' + esc(p.name) + '</span>' +
          '</nav>' +
          '<div class="pdp-grid">' +
            '<div class="pdp-gallery">' +
              '<div class="pdp-stage" id="pdpStage">' +
                '<img src="' + esc(p.image) + '" alt="' + esc(p.alt) + '" style="object-position:' + esc(p.cardPos || 'center') + '">' +
              '</div>' +
              '<div class="pdp-thumbs">' +
                '<button class="pdp-thumb is-on" type="button" data-gview="main" aria-label="Celkový pohled">' +
                  '<img src="' + esc(p.image) + '" alt="Celkový pohled">' +
                '</button>' +
                '<button class="pdp-thumb" type="button" data-gview="detail" aria-label="Detail materiálu a šití">' +
                  '<img src="' + esc(p.image) + '" alt="Detail materiálu" style="transform:scale(1.9);transform-origin:' + esc(p.zoomOrigin || '50% 50%') + '">' +
                '</button>' +
                '<button class="pdp-thumb" type="button" data-gview="blueprint" aria-label="Technický výkres a rozměry">' +
                  '<span class="pdp-thumb-lbl">Rozměry (mm)</span>' +
                '</button>' +
              '</div>' +
            '</div>' +

            '<div class="pdp-info">' +
              '<div class="pdp-header">' +
                '<span class="eyebrow">' + esc(p.category) + ' · Design ' + esc(p.designer) + ' · ' + esc(p.origin) + '</span>' +
                '<h1 class="pdp-title">' + esc(p.name) + '</h1>' +
                '<div class="pdp-price-row">' +
                  '<span class="pdp-price num" id="pdpPrice">' + U.formatCZK(p.basePrice) + '</span>' +
                  '<span class="pdp-vat">včetně 21 % DPH</span>' +
                '</div>' +
              '</div>' +

              '<p class="pdp-desc">' + esc(p.fullDesc) + '</p>' +

              '<div class="pdp-group">' +
                '<div class="pdp-group-head"><strong>Potahový materiál</strong><span id="pdpSwatchLbl">' + esc(p.swatches[0].name) + '</span></div>' +
                '<div class="swatch-grid" id="pdpSwatches">' +
                  p.swatches.map(function (sw, i) {
                    return '<button class="swatch-btn' + (i === 0 ? ' is-on' : '') + '" type="button" data-sw="' + esc(sw.id) + '">' +
                      '<span class="swatch-chip" style="background:' + esc(sw.hex) + '"></span>' +
                      '<span>' + esc(sw.name) + (sw.delta ? ' (' + (sw.delta > 0 ? '+' : '−') + U.formatCZK(Math.abs(sw.delta)) + ')' : '') + '</span>' +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +

              '<div class="pdp-group">' +
                '<div class="pdp-group-head"><strong>Konstrukce / podnož</strong><span id="pdpFinishLbl">' + esc(p.finishes[0].name) + '</span></div>' +
                '<div class="finish-grid" id="pdpFinishes">' +
                  p.finishes.map(function (fi, i) {
                    return '<button class="finish-btn' + (i === 0 ? ' is-on' : '') + '" type="button" data-fi="' + esc(fi.id) + '">' +
                      esc(fi.name) + (fi.delta ? ' (' + (fi.delta > 0 ? '+' : '−') + U.formatCZK(Math.abs(fi.delta)) + ')' : '') +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +

              '<div class="pdp-buy-row">' +
                '<div class="qty-step">' +
                  '<button type="button" id="pdpQtyDec" aria-label="Snížit počet">−</button>' +
                  '<span class="num" id="pdpQtyVal">1</span>' +
                  '<button type="button" id="pdpQtyInc" aria-label="Zvýšit počet">+</button>' +
                '</div>' +
                '<button class="btn btn-accent pdp-add-btn" type="button" id="pdpAddBtn">Přidat do košíku</button>' +
              '</div>' +

              '<div class="pdp-stock-note">' +
                '<strong>' + esc(p.leadTime) + '</strong>' +
                '<span>Kód: ' + esc(p.sku) + ' · Doprava bílými rukavicemi po celé ČR a SR</span>' +
              '</div>' +

              '<table class="spec-table" aria-label="Technické specifikace">' +
                '<tbody>' + specsRows + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +

          '<div class="pdp-story">' +
            '<div>' +
              '<span class="eyebrow">Řemeslné zpracování</span>' +
              '<h2 class="disp disp-h2" style="margin-top:10px;">Navrženo pro desetiletí používání.</h2>' +
            '</div>' +
            '<div class="pdp-story-body">' +
              p.story.map(function (para) { return '<p style="margin:0;">' + esc(para) + '</p>'; }).join('') +
            '</div>' +
          '</div>' +

          '<div class="pdp-related">' +
            '<div class="sec-head" style="margin-bottom:32px;">' +
              '<h2 class="disp disp-h2">Další modely z kolekce</h2>' +
              '<a class="btn btn-ghost" href="#kolekce">Celý katalog</a>' +
            '</div>' +
            '<div class="prod-grid">' + related.map(productCard).join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.pokladna = function () {
    if (lastOrder) {
      return '' +
        '<section class="chk">' +
          '<div class="container">' +
            '<div class="order-done">' +
              '<span class="eyebrow">Objednávka přijata</span>' +
              '<h1 class="disp disp-h1">Objednávka č. ' + esc(lastOrder.id) + ' potvrzena.</h1>' +
              '<p class="lead">Děkujeme, ' + esc(lastOrder.name) + '. Potvrzení a detailní harmonogram dopravy jsme odeslali na adresu <strong>' + esc(lastOrder.email) + '</strong>.</p>' +
              '<div style="border-top:var(--hair-soft);border-bottom:var(--hair-soft);padding:16px 0;display:flex;flex-direction:column;gap:8px;">' +
                lastOrder.items.map(function (it) {
                  return '<div class="sum-line"><span>' + it.qty + '× ' + esc(it.name) + ' (' + esc(it.swatchName) + ', ' + esc(it.finishName) + ')</span><span class="num">' + U.formatCZK(it.unitPrice * it.qty) + '</span></div>';
                }).join('') +
                '<div class="sum-line is-total"><span>Celková částka vč. DPH</span><span class="num">' + U.formatCZK(lastOrder.totals.total) + '</span></div>' +
              '</div>' +
              '<p style="font-size:13.5px;color:var(--ink-2);margin:0;">Doručení: ' + esc(lastOrder.shippingLabel) + ' · Platba: ' + esc(lastOrder.paymentLabel) + '</p>' +
              '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;">' +
                '<a class="btn btn-primary" href="#kolekce">Zpět do kolekce</a>' +
                '<a class="btn btn-outline" href="#home">Úvodní stránka</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>';
    }

    if (cart.length === 0) {
      return '' +
        '<section class="chk">' +
          '<div class="container">' +
            '<div class="order-done" style="text-align:center;align-items:center;">' +
              '<h1 class="disp disp-h2">Váš košík je prázdný</h1>' +
              '<p class="lead">Před dokončením objednávky si nejprve vyberte své křeslo v našem katalogu.</p>' +
              '<a class="btn btn-primary" href="#kolekce">Prohlédnout kolekci</a>' +
            '</div>' +
          '</div>' +
        '</section>';
    }

    var totals = calcTotals('delivery');
    return '' +
      '<section class="chk">' +
        '<div class="container">' +
          '<span class="eyebrow">Dokončení objednávky</span>' +
          '<h1 class="disp disp-h1" style="margin-top:8px;">Pokladna</h1>' +
          '<div class="chk-grid">' +
            '<form class="chk-form" id="chkForm" novalidate>' +
              '<div class="chk-section">' +
                '<h2>1. Kontaktní a doručovací údaje</h2>' +
                '<div class="form-row">' +
                  '<div class="field"><label for="chkName">Jméno a příjmení *</label><input id="chkName" name="name" required autocomplete="name"></div>' +
                  '<div class="field"><label for="chkEmail">E-mail *</label><input id="chkEmail" name="email" type="email" required autocomplete="email"></div>' +
                '</div>' +
                '<div class="form-row">' +
                  '<div class="field"><label for="chkPhone">Telefon *</label><input id="chkPhone" name="phone" type="tel" required placeholder="+420 777 000 000" autocomplete="tel"></div>' +
                  '<div class="field"><label for="chkCompany">Firma / IČO (volitelné)</label><input id="chkCompany" name="company" autocomplete="organization"></div>' +
                '</div>' +
                '<div class="field"><label for="chkStreet">Ulice a číslo popisné *</label><input id="chkStreet" name="street" required autocomplete="street-address"></div>' +
                '<div class="form-row">' +
                  '<div class="field"><label for="chkCity">Město *</label><input id="chkCity" name="city" required autocomplete="address-level2"></div>' +
                  '<div class="field"><label for="chkZip">PSČ *</label><input id="chkZip" name="zip" required placeholder="110 00" autocomplete="postal-code"></div>' +
                '</div>' +
              '</div>' +

              '<div class="chk-section">' +
                '<h2>2. Způsob dopravy</h2>' +
                '<label class="radio-card is-on"><span class="radio-card-l"><input type="radio" name="shipping" value="delivery" checked><span><strong>Doprava bílými rukavicemi</strong><span>Vynesení, ustavení v interiéru a odvoz obalů</span></span></span><span class="radio-card-price num">' + (totals.shipping === 0 ? 'Zdarma' : U.formatCZK(D.SHIPPING_FEE)) + '</span></label>' +
                '<label class="radio-card"><span class="radio-card-l"><input type="radio" name="shipping" value="pickup"><span><strong>Osobní odběr — Showroom Praha 1</strong><span>Pařížská 14, po telefonické domluvě</span></span></span><span class="radio-card-price">Zdarma</span></label>' +
              '</div>' +

              '<div class="chk-section">' +
                '<h2>3. Způsob platby</h2>' +
                '<label class="radio-card is-on"><span class="radio-card-l"><input type="radio" name="payment" value="transfer" checked><span><strong>Bankovní převod</strong><span>Zálohová faktura po potvrzení dostupnosti v ateliéru</span></span></span><span class="radio-card-price">Zdarma</span></label>' +
                '<label class="radio-card"><span class="radio-card-l"><input type="radio" name="payment" value="card"><span><strong>Platební karta online</strong><span>Zabezpečená platba bez poplatku</span></span></span><span class="radio-card-price">Zdarma</span></label>' +
                '<label class="radio-card"><span class="radio-card-l"><input type="radio" name="payment" value="cod"><span><strong>Platba při doručení (dobírka)</strong><span>Kartou u našeho technika po prohlédnutí křesla</span></span></span><span class="radio-card-price">Zdarma</span></label>' +
              '</div>' +

              '<div class="field"><label for="chkNote">Poznámka k objednávce (patro, výtah, termín)</label><textarea id="chkNote" name="note" rows="3" placeholder="Např. doručení do 2. patra, osobní výtah k dispozici…"></textarea></div>' +
              '<div class="field-err" id="chkErr" role="alert"></div>' +
              '<button class="btn btn-accent" type="submit" style="height:52px;width:100%;font-size:14px;">Závazně objednat — <span class="num" id="chkSubmitTotal">' + U.formatCZK(totals.total) + '</span></button>' +
            '</form>' +

            '<aside class="chk-summary">' +
              '<h3>Shrnutí objednávky</h3>' +
              cart.map(function (it) {
                return '<div class="chk-sum-item">' +
                  '<img src="' + esc(it.image) + '" alt="' + esc(it.name) + '" style="object-position:' + esc(it.cardPos || 'center') + '">' +
                  '<div><strong style="display:block;font-weight:600;">' + it.qty + '× ' + esc(it.name) + '</strong><span style="color:var(--ink-2);font-size:12px;">' + esc(it.swatchName) + ' · ' + esc(it.finishName) + '</span></div>' +
                  '<span class="num" style="font-weight:600;white-space:nowrap;">' + U.formatCZK(it.unitPrice * it.qty) + '</span>' +
                '</div>';
              }).join('') +
              '<div style="border-top:var(--hair-soft);padding-top:14px;display:flex;flex-direction:column;gap:8px;" id="chkTotalsBox">' +
                '<div class="sum-line"><span>Mezisoučet</span><span class="num">' + U.formatCZK(totals.subtotal) + '</span></div>' +
                (totals.discount > 0 ? '<div class="sum-line"><span>Sleva (' + esc(promoCode) + ')</span><span class="num">−' + U.formatCZK(totals.discount) + '</span></div>' : '') +
                '<div class="sum-line"><span>Doprava</span><span class="num" id="chkShipVal">' + (totals.shipping === 0 ? 'Zdarma' : U.formatCZK(totals.shipping)) + '</span></div>' +
                '<div class="sum-line is-total"><span>Celkem</span><span class="num" id="chkTotalVal">' + U.formatCZK(totals.total) + '</span></div>' +
                '<div class="sum-line" style="font-size:12px;"><span>Z toho 21 % DPH</span><span class="num" id="chkVatVal">' + U.formatCZK(totals.vat) + '</span></div>' +
              '</div>' +
            '</aside>' +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.atelier = function () {
    return '' +
      '<section class="studio-hero">' +
        '<div class="container">' +
          '<div class="studio-hero-grid">' +
            '<div style="display:flex;flex-direction:column;gap:20px;">' +
              '<span class="eyebrow">Ateliér Conti &amp; Moretti</span>' +
              '<h1 class="disp disp-h1">Křeslo jako dědictví, ne sezónní doplněk.</h1>' +
              '<p class="lead">Založili jsme dům Conti &amp; Moretti mezi milánskou čtvrtí Brera a pražským Josefovem s jediným cílem: spojit klidnou italskou architekturu sedacího nábytku s průhledným původem každého kusu kůže a dřeva.</p>' +
              '<div><a class="btn btn-primary" href="#kontakt">Rezervovat návštěvu showroomu</a></div>' +
            '</div>' +
            '<div class="img-frame" style="--ar:4/3;border-radius:var(--r-s);">' +
              '<img src="' + esc(D.IMAGES.hero) + '" alt="Ateliér Conti & Moretti v Miláně">' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="sec" style="padding-top:24px;">' +
        '<div class="container">' +
          '<div class="sec-head"><h2 class="disp disp-h2">Naše čtyři zásady</h2></div>' +
          '<div class="principles-list">' +
            D.PRINCIPLES.map(function (pr) {
              return '<div class="pr-row"><span class="pr-n num">' + esc(pr.n) + '</span><h3 class="pr-t">' + esc(pr.title) + '</h3><p class="pr-d">' + esc(pr.desc) + '</p></div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="sec" style="padding-top:0;">' +
        '<div class="container">' +
          '<div class="sec-head"><h2 class="disp disp-h2">Showroomy v Praze a Miláně</h2></div>' +
          '<div class="studio-showrooms">' +
            D.SHOWROOMS.map(function (s) {
              return '<div class="showroom-card">' +
                '<span class="eyebrow">' + esc(s.city) + '</span>' +
                '<h3>' + esc(s.addr[0]) + '</h3>' +
                '<p>' + esc(s.addr[1]) + '</p>' +
                '<p>' + esc(s.hours) + '</p>' +
                '<p><a class="ul-link" href="tel:' + esc(s.phone.replace(/\s+/g, '')) + '">' + esc(s.phone) + '</a> · <a class="ul-link" href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></p>' +
                '<div class="showroom-time num">Místní čas: <span data-tz="' + esc(s.tz) + '">—</span></div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.magazin = function (r) {
    var list = D.JOURNAL;
    if (r.slug) {
      var art = list.filter(function (a) { return a.slug === r.slug; })[0] || list[0];
      return '' +
        '<article class="mag-read container">' +
          '<a class="ul-link" href="#magazin" style="font-size:13px;color:var(--ink-2);">← Zpět do magazínu</a>' +
          '<div style="margin-top:28px;display:flex;flex-direction:column;gap:14px;">' +
            '<span class="eyebrow">' + esc(art.topic) + ' · ' + esc(art.date) + ' · ' + art.readMin + ' min čtení</span>' +
            '<h1 class="disp disp-h1">' + esc(art.title) + '</h1>' +
            '<p class="lead">' + esc(art.dek) + '</p>' +
          '</div>' +
          '<div class="img-frame" style="--ar:16/10;margin-top:32px;border-radius:var(--r-s);">' +
            '<img src="' + esc(art.image) + '" alt="' + esc(art.title) + '">' +
          '</div>' +
          '<div class="mag-prose">' +
            '<p style="margin:0;">' + esc(art.body[0]) + '</p>' +
            '<blockquote class="mag-pull">„' + esc(art.pullQuote) + '“</blockquote>' +
            art.body.slice(1).map(function (para) { return '<p style="margin:0;">' + esc(para) + '</p>'; }).join('') +
          '</div>' +
        '</article>';
    }

    var lead = list[0];
    var topics = ['Vše', 'Materiál', 'Architektura', 'Řemeslo'];
    return '' +
      '<section class="page-top">' +
        '<div class="container">' +
          '<span class="eyebrow">Magazín</span>' +
          '<h1 class="disp disp-h1" style="margin-top:10px;">Poznámky o řemesle a interiéru</h1>' +
          '<div class="seg-tabs" style="margin-top:28px;" role="group" aria-label="Témata">' +
            topics.map(function (t, i) {
              return '<button class="seg-btn' + (i === 0 ? ' is-on' : '') + '" type="button" data-mt="' + esc(t) + '">' + esc(t) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="sec" style="padding-top:0;">' +
        '<div class="container">' +
          '<a class="mag-feat" href="#magazin/' + esc(lead.slug) + '">' +
            '<div class="mag-feat-img img-frame"><img src="' + esc(lead.image) + '" alt="' + esc(lead.title) + '"></div>' +
            '<div style="display:flex;flex-direction:column;gap:14px;">' +
              '<span class="eyebrow">Hlavní článek · ' + esc(lead.topic) + ' · ' + esc(lead.date) + '</span>' +
              '<h2 class="disp disp-h2">' + esc(lead.title) + '</h2>' +
              '<p class="lead">' + esc(lead.dek) + '</p>' +
              '<span class="btn btn-ghost" style="width:max-content;">Přečíst článek</span>' +
            '</div>' +
          '</a>' +
          '<div class="mag-list" id="magList">' +
            list.map(function (a) {
              return '<a class="mag-row" href="#magazin/' + esc(a.slug) + '" data-topic="' + esc(a.topic) + '">' +
                '<span class="eyebrow num">' + esc(a.n) + '</span>' +
                '<span class="mag-row-t">' + esc(a.title) + '</span>' +
                '<span class="eyebrow">' + esc(a.topic) + '</span>' +
                '<span class="eyebrow num" style="text-align:right;">' + a.readMin + ' min</span>' +
              '</a>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>';
  };

  VIEWS.kontakt = function () {
    return '' +
      '<section class="page-top">' +
        '<div class="container">' +
          '<span class="eyebrow">Kontakt &amp; konzultace</span>' +
          '<h1 class="disp disp-h1" style="margin-top:10px;">Navštivte nás nebo si vyžádejte vzorník</h1>' +
        '</div>' +
      '</section>' +
      '<section class="sec" style="padding-top:0;">' +
        '<div class="container">' +
          '<div class="contact-grid">' +
            '<div class="contact-card">' +
              '<h2 class="disp disp-h2" style="font-size:32px;">Napište nám</h2>' +
              '<p class="lead" style="font-size:14.5px;">Domluvte si soukromou zkoušku křesel v Pařížské ulici nebo si nechte zdarma zaslat lněnou kazetu se vzorky kůží a buklé.</p>' +
              '<form id="inqForm" style="display:flex;flex-direction:column;gap:14px;" novalidate>' +
                '<div class="form-row">' +
                  '<div class="field"><label for="inqName">Jméno *</label><input id="inqName" name="name" required></div>' +
                  '<div class="field"><label for="inqEmail">E-mail *</label><input id="inqEmail" name="email" type="email" required></div>' +
                '</div>' +
                '<div class="field"><label for="inqType">Téma dotazu</label><select id="inqType" name="type"><option>Objednat vzorník kůží a látek zdarma</option><option>Rezervace schůzky v showroomu Praha 1</option><option>Projektová spolupráce pro architekty</option><option>Dotaz k vybranému křeslu</option></select></div>' +
                '<div class="field"><label for="inqMsg">Zpráva *</label><textarea id="inqMsg" name="message" rows="4" required placeholder="O které modely nebo materiály máte zájem…"></textarea></div>' +
                '<div class="field-err" id="inqErr" role="alert"></div>' +
                '<button class="btn btn-primary" type="submit" style="height:48px;width:max-content;">Odeslat zprávu</button>' +
              '</form>' +
              '<div id="inqDone" style="display:none;padding:16px 0;"></div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:20px;">' +
              D.SHOWROOMS.map(function (s) {
                return '<div class="showroom-card">' +
                  '<span class="eyebrow">' + esc(s.city) + '</span>' +
                  '<h3>' + esc(s.addr[0]) + '</h3>' +
                  '<p>' + esc(s.addr[1]) + '</p>' +
                  '<p>' + esc(s.hours) + '</p>' +
                  '<p><a class="ul-link" href="tel:' + esc(s.phone.replace(/\s+/g, '')) + '">' + esc(s.phone) + '</a> · <a class="ul-link" href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></p>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div style="margin-top:76px;">' +
            '<h2 class="disp disp-h2">Časté dotazy</h2>' +
            '<div class="faq-list">' +
              D.FAQ.map(function (f) {
                return '<div class="qa">' +
                  '<button class="qa-q" type="button" aria-expanded="false"><span>' + esc(f.q) + '</span><span class="qa-sign">+</span></button>' +
                  '<div class="qa-a"><div><p>' + esc(f.a) + '</p></div></div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  };

  /* ================= ROUTE INITIALIZERS ================= */
  var INIT = {};

  INIT.home = function () {
    var grid = $('#homeGrid');
    var countEl = $('#homeCount');
    $$('[data-hcat]', view).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-hcat');
        $$('[data-hcat]', view).forEach(function (x) { x.classList.toggle('is-on', x === btn); });
        var list = cat === 'Vše' ? D.PRODUCTS : D.PRODUCTS.filter(function (p) { return p.categories.indexOf(cat) > -1; });
        grid.innerHTML = list.map(productCard).join('');
        countEl.textContent = list.length + (list.length === 1 ? ' model' : list.length >= 2 && list.length <= 4 ? ' modely' : ' modelů');
        U.bindImageFallbacks(grid);
      });
    });

    /* Craftsmanship dark band tabs with auto-advance */
    var band = $('#craftBand');
    var tabs = $$('.craft-tab', band);
    var imgs = $$('.craft-stage img', band);
    var desc = $('#craftDesc', band);
    var active = 0;

    function setCraft(i) {
      active = i;
      tabs.forEach(function (t, idx) {
        t.classList.remove('is-on');
        if (idx === i) { void t.offsetWidth; t.classList.add('is-on'); }
        t.setAttribute('aria-selected', idx === i ? 'true' : 'false');
      });
      imgs.forEach(function (im, idx) { im.classList.toggle('is-on', idx === i); });
      desc.textContent = D.CRAFT[i].desc;
    }

    clearInterval(craftTimer);
    craftTimer = setInterval(function () {
      if (!document.getElementById('craftBand')) { clearInterval(craftTimer); return; }
      setCraft((active + 1) % D.CRAFT.length);
    }, 6200);

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        setCraft(i);
        clearInterval(craftTimer);
        craftTimer = setInterval(function () {
          if (!document.getElementById('craftBand')) { clearInterval(craftTimer); return; }
          setCraft((active + 1) % D.CRAFT.length);
        }, 6200);
      });
    });
  };

  INIT.kolekce = function () {
    var state = { cat: 'Vše', q: '', sort: 'featured', stock: false };
    var grid = $('#catGrid');
    var empty = $('#catEmpty');
    var search = $('#catSearch');
    var sort = $('#catSort');
    var stock = $('#catStock');

    function render() {
      var list = D.PRODUCTS.slice();
      if (state.cat !== 'Vše') list = list.filter(function (p) { return p.categories.indexOf(state.cat) > -1; });
      if (state.stock) list = list.filter(function (p) { return p.inStock; });
      if (state.q.trim()) {
        var q = state.q.trim().toLowerCase();
        list = list.filter(function (p) {
          return (p.name + ' ' + p.shortDesc + ' ' + p.category + ' ' + p.designer + ' ' + p.origin).toLowerCase().indexOf(q) > -1;
        });
      }
      if (state.sort === 'price-asc') list.sort(function (a, b) { return a.basePrice - b.basePrice; });
      else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.basePrice - a.basePrice; });
      else if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'cs'); });

      if (list.length === 0) {
        grid.innerHTML = '';
        empty.style.display = 'block';
      } else {
        empty.style.display = 'none';
        grid.innerHTML = list.map(productCard).join('');
        U.bindImageFallbacks(grid);
      }
    }

    $$('[data-ccat]', view).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.getAttribute('data-ccat');
        $$('[data-ccat]', view).forEach(function (x) { x.classList.toggle('is-on', x === btn); });
        render();
      });
    });
    search.addEventListener('input', function () { state.q = search.value; render(); });
    sort.addEventListener('change', function () { state.sort = sort.value; render(); });
    stock.addEventListener('change', function () { state.stock = stock.checked; render(); });
    $('#catReset').addEventListener('click', function () {
      state = { cat: 'Vše', q: '', sort: 'featured', stock: false };
      search.value = ''; sort.value = 'featured'; stock.checked = false;
      $$('[data-ccat]', view).forEach(function (x, i) { x.classList.toggle('is-on', i === 0); });
      render();
    });
    render();
  };

  INIT.produkt = function (r) {
    var p = r.p;
    var swId = p.swatches[0].id;
    var fiId = p.finishes[0].id;
    var qty = 1;
    var stage = $('#pdpStage');
    var priceEl = $('#pdpPrice');
    var swLbl = $('#pdpSwatchLbl');
    var fiLbl = $('#pdpFinishLbl');
    var qtyVal = $('#pdpQtyVal');

    function updatePrice() {
      var pr = variantPrice(p, swId, fiId);
      priceEl.textContent = U.formatCZK(pr);
      var mPrice = $('#mobBuyPrice');
      if (mPrice) mPrice.textContent = U.formatCZK(pr);
    }

    $$('[data-sw]', view).forEach(function (btn) {
      btn.addEventListener('click', function () {
        swId = btn.getAttribute('data-sw');
        $$('[data-sw]', view).forEach(function (x) { x.classList.toggle('is-on', x === btn); });
        var sw = p.swatches.filter(function (s) { return s.id === swId; })[0];
        if (sw) swLbl.textContent = sw.name;
        updatePrice();
      });
    });

    $$('[data-fi]', view).forEach(function (btn) {
      btn.addEventListener('click', function () {
        fiId = btn.getAttribute('data-fi');
        $$('[data-fi]', view).forEach(function (x) { x.classList.toggle('is-on', x === btn); });
        var fi = p.finishes.filter(function (f) { return f.id === fiId; })[0];
        if (fi) fiLbl.textContent = fi.name;
        updatePrice();
      });
    });

    $('#pdpQtyDec').addEventListener('click', function () { qty = Math.max(1, qty - 1); qtyVal.textContent = qty; });
    $('#pdpQtyInc').addEventListener('click', function () { qty = Math.min(10, qty + 1); qtyVal.textContent = qty; });
    $('#pdpAddBtn').addEventListener('click', function () { addToCart(p.slug, swId, fiId, qty, true); });

    $$('[data-gview]', view).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-gview');
        $$('[data-gview]', view).forEach(function (x) { x.classList.toggle('is-on', x === btn); });
        if (mode === 'blueprint') {
          stage.classList.remove('is-zoom');
          stage.innerHTML = '<div class="pdp-stage-svg">' + U.chairBlueprintSVG(p.dimensions, p.name) + '</div>';
        } else if (mode === 'detail') {
          stage.classList.add('is-zoom');
          stage.innerHTML = '<img src="' + esc(p.image) + '" alt="Detail materiálu ' + esc(p.name) + '" style="object-position:' + esc(p.cardPos || 'center') + ';transform-origin:' + esc(p.zoomOrigin || '50% 50%') + '">';
          U.bindImageFallbacks(stage);
        } else {
          stage.classList.remove('is-zoom');
          stage.innerHTML = '<img src="' + esc(p.image) + '" alt="' + esc(p.alt) + '" style="object-position:' + esc(p.cardPos || 'center') + '">';
          U.bindImageFallbacks(stage);
        }
      });
    });

    /* Mobile sticky buy bar */
    mobileBuy.innerHTML = '' +
      '<div class="mobile-buy-info"><strong>' + esc(p.name) + '</strong><span class="num" id="mobBuyPrice">' + U.formatCZK(p.basePrice) + '</span></div>' +
      '<button class="btn btn-accent" type="button" id="mobBuyBtn" style="padding:11px 18px;">Do košíku</button>';
    mobileBuy.classList.add('is-on');
    mobileBuy.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-mobile-buy');
    $('#mobBuyBtn').addEventListener('click', function () { addToCart(p.slug, swId, fiId, qty, true); });
  };

  INIT.pokladna = function () {
    var form = $('#chkForm');
    if (!form) return;
    var errEl = $('#chkErr');

    function updateShipUI() {
      var method = (form.elements.shipping && form.elements.shipping.value) || 'delivery';
      var t = calcTotals(method);
      $('#chkShipVal').textContent = t.shipping === 0 ? 'Zdarma' : U.formatCZK(t.shipping);
      $('#chkTotalVal').textContent = U.formatCZK(t.total);
      $('#chkVatVal').textContent = U.formatCZK(t.vat);
      $('#chkSubmitTotal').textContent = U.formatCZK(t.total);
      $$('.radio-card', form).forEach(function (card) {
        var inp = $('input', card);
        card.classList.toggle('is-on', !!(inp && inp.checked));
      });
    }

    form.addEventListener('change', updateShipUI);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var phone = form.elements.phone.value.trim();
      var street = form.elements.street.value.trim();
      var city = form.elements.city.value.trim();
      var zip = form.elements.zip.value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !street || !city || !zip) {
        errEl.textContent = 'Prosím vyplňte všechna povinná pole označená hvězdičkou a platný e-mail.';
        return;
      }
      var shipVal = form.elements.shipping.value;
      var payVal = form.elements.payment.value;
      var shipLabels = { delivery: 'Doprava bílými rukavicemi', pickup: 'Osobní odběr — Showroom Praha 1' };
      var payLabels = { transfer: 'Bankovní převod', card: 'Platební karta online', cod: 'Platba při doručení (dobírka)' };
      var t = calcTotals(shipVal);
      var orders = loadJSON(ORDERS_KEY, []);
      var order = {
        id: 'CM-2026-' + (1040 + orders.length + 1),
        date: new Date().toISOString(),
        name: name,
        email: email,
        phone: phone,
        address: street + ', ' + zip + ' ' + city,
        shippingLabel: shipLabels[shipVal],
        paymentLabel: payLabels[payVal],
        items: cart.slice(),
        totals: t
      };
      orders.push(order);
      saveJSON(ORDERS_KEY, orders);
      lastOrder = order;
      cart = [];
      promoCode = '';
      saveJSON(CART_KEY, cart);
      saveJSON(PROMO_KEY, '');
      renderCart();
      mount({ name: 'pokladna' }, true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  INIT.atelier = function () {
    function updateTimes() {
      $$('[data-tz]', view).forEach(function (el) {
        try {
          el.textContent = new Intl.DateTimeFormat('cs-CZ', {
            hour: '2-digit', minute: '2-digit', timeZone: el.getAttribute('data-tz')
          }).format(new Date());
        } catch (e) { el.textContent = '—'; }
      });
    }
    updateTimes();
  };

  INIT.magazin = function () {
    var btns = $$('[data-mt]', view);
    var rows = $$('#magList .mag-row', view);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-mt');
        btns.forEach(function (x) { x.classList.toggle('is-on', x === b); });
        rows.forEach(function (row) {
          row.style.display = (t === 'Vše' || row.getAttribute('data-topic') === t) ? '' : 'none';
        });
      });
    });
  };

  INIT.kontakt = function () {
    var form = $('#inqForm');
    var err = $('#inqErr');
    var done = $('#inqDone');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var msg = form.elements.message.value.trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !msg) {
        err.textContent = 'Vyplňte prosím jméno, platný e-mail a krátkou zprávu.';
        return;
      }
      var list = loadJSON(INQ_KEY, []);
      list.push({ name: name, email: email, type: form.elements.type.value, message: msg, at: new Date().toISOString() });
      saveJSON(INQ_KEY, list);
      form.style.display = 'none';
      done.style.display = 'block';
      done.innerHTML = '<h3 class="disp disp-h2" style="font-size:28px;margin-bottom:8px;">Děkujeme, ' + esc(name) + '.</h3><p class="lead" style="font-size:14.5px;">Vaši zprávu jsme uložili. Náš poradce z pražského showroomu se vám ozve do jednoho pracovního dne na ' + esc(email) + '.</p>';
    });
    $$('.qa', view).forEach(function (qa) {
      var q = $('.qa-q', qa);
      q.addEventListener('click', function () {
        var open = !qa.classList.contains('is-open');
        qa.classList.toggle('is-open', open);
        q.setAttribute('aria-expanded', open ? 'true' : 'false');
        $('.qa-sign', qa).textContent = open ? '−' : '+';
      });
    });
  };

  /* ================= ROUTER ================= */
  function parseRoute() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (!h || h === 'home') return { name: 'home' };
    if (h === 'kolekce' || h === 'work') return { name: 'kolekce' };
    if (h === 'atelier' || h === 'about') return { name: 'atelier' };
    if (h === 'magazin' || h === 'journal') return { name: 'magazin' };
    var mm = h.match(/^(?:magazin|journal)\/([\w-]+)$/);
    if (mm) return { name: 'magazin', slug: mm[1] };
    if (h === 'kontakt' || h === 'contact') return { name: 'kontakt' };
    if (h === 'pokladna') return { name: 'pokladna' };
    var pm = h.match(/^(?:produkt|case)\/([\w-]+)$/);
    if (pm) {
      var p = getProduct(pm[1]);
      return p ? { name: 'produkt', p: p } : { name: 'kolekce' };
    }
    return { name: 'home' };
  }

  function routeTitle(r) {
    var map = {
      home: 'Luxusní italská křesla',
      kolekce: 'Kolekce křesel',
      atelier: 'Ateliér a řemeslo',
      magazin: 'Magazín',
      kontakt: 'Kontakt a showroomy',
      pokladna: 'Pokladna'
    };
    return 'Conti & Moretti — ' + (r.name === 'produkt' ? r.p.name : (map[r.name] || 'Luxusní italská křesla'));
  }

  function mount(r, skipScroll) {
    clearInterval(craftTimer);
    if (r.name !== 'pokladna') lastOrder = null;
    curRoute = r;
    mobileBuy.classList.remove('is-on');
    mobileBuy.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-mobile-buy');

    view.innerHTML = VIEWS[r.name](r) + footer();
    document.title = routeTitle(r);
    U.bindImageFallbacks(view);

    $$('[data-nav]').forEach(function (a) {
      var n = a.getAttribute('data-nav');
      a.classList.toggle('is-on', n === r.name || (n === 'kolekce' && r.name === 'produkt'));
    });

    if (!skipScroll) window.scrollTo(0, 0);
    if (INIT[r.name]) INIT[r.name](r);
    checkHeaderTone();
  }

  function checkHeaderTone() {
    var heroDark = $('[data-dark-hero]', view);
    var band = document.getElementById('craftBand');
    var overHero = !!(heroDark && window.scrollY < heroDark.offsetHeight - 76);
    var overBand = false;
    if (band) {
      var rect = band.getBoundingClientRect();
      overBand = rect.top <= 36 && rect.bottom >= 36;
    }
    hdr.classList.toggle('is-over-hero', overHero && !overBand);
    hdr.classList.toggle('on-dark', overBand);
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    $('.hdr-menu-t', menuBtn).textContent = 'Menu';
    if (!cartDrawer.classList.contains('is-open')) document.body.classList.remove('no-scroll');
  }

  /* ---------- Global Delegated Events ---------- */
  document.addEventListener('click', function (e) {
    var quick = e.target.closest('[data-quick]');
    if (quick) {
      e.preventDefault();
      var p = getProduct(quick.getAttribute('data-quick'));
      if (p) addToCart(p.slug, p.swatches[0].id, p.finishes[0].id, 1, false);
      return;
    }
    if (e.target.closest('[data-close-cart]')) {
      closeCart();
      return;
    }
    var qm = e.target.closest('[data-qminus]');
    if (qm) { updateQty(qm.getAttribute('data-qminus'), -1); return; }
    var qp = e.target.closest('[data-qplus]');
    if (qp) { updateQty(qp.getAttribute('data-qplus'), 1); return; }
    var qr = e.target.closest('[data-qrm]');
    if (qr) { removeItem(qr.getAttribute('data-qrm')); return; }
    if (e.target.closest('#promoClear')) {
      promoCode = '';
      saveJSON(PROMO_KEY, '');
      renderCart();
      if (curRoute && curRoute.name === 'pokladna') mount(curRoute, true);
      return;
    }
    if (e.target.closest('[data-top]')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'promoForm') {
      e.preventDefault();
      var code = (e.target.elements.code.value || '').trim().toUpperCase();
      var msg = $('#promoMsg');
      if (D.PROMO_CODES[code]) {
        promoCode = code;
        saveJSON(PROMO_KEY, code);
        renderCart();
        if (curRoute && curRoute.name === 'pokladna') mount(curRoute, true);
        showToast('Slevový kód ' + code + ' použit');
      } else {
        if (msg) { msg.textContent = 'Neplatný kód. Vyzkoušejte MILANO10.'; msg.classList.add('is-err'); }
      }
    }
  });

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  menuBtn.addEventListener('click', function () {
    var open = !menu.classList.contains('is-open');
    if (open) {
      closeCart();
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      menuBtn.setAttribute('aria-expanded', 'true');
      $('.hdr-menu-t', menuBtn).textContent = 'Zavřít';
      document.body.classList.add('no-scroll');
    } else {
      closeMenu();
    }
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCart(); closeMenu(); }
  });
  window.addEventListener('scroll', checkHeaderTone, { passive: true });
  window.addEventListener('hashchange', function () { closeMenu(); mount(parseRoute()); });

  /* ---------- Boot ---------- */
  renderCart();
  mount(parseRoute());
  window.__store = { state: function () { return { route: curRoute && curRoute.name, cartCount: cartCount() }; } };
})();
