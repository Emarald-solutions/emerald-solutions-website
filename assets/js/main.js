/**
 * Emerald Solutions — Multi-Page Application Controller
 * Routes: #/home | #/catalogue (Horizontal Showcase) | #/cart | #/checkout | #/whatsapp
 * Connects 3D Hardware Inspector Add-to-Cart, Horizontal Rail Drag & Arrows,
 * Dedicated Cart Page, Dedicated Checkout Page, and WhatsApp Directory.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'emerald_solutions_cart_v1';

  const catalog = window.EMERALD_CATALOG;
  const logic = window.EmeraldStoreLogic;
  if (!catalog || !logic) return;

  const { STORE_INFO, CATEGORIES, PRODUCTS, WHATSAPP_DESKS, TESTIMONIALS } = catalog;
  const {
    formatNaira,
    filterAndSortProducts,
    filterTestimonials,
    computeFlyToCartArc,
    addToCart,
    updateCartItemQty,
    removeFromCart,
    calculateCartTotals,
    generateOrderReference,
    buildWhatsAppOrderUrl,
    buildWhatsAppDeskUrl,
    resolveRoute,
  } = logic;

  const state = {
    route: 'home',
    category: 'all',
    query: '',
    sort: 'featured',
    catalogLayout: 'horizontal', // 'horizontal' | 'grid'
    testimonialFilter: 'all', // 'all' | 'homeowner' | 'plumber'
    selectedVariantByProduct: {},
    cart: loadCart(),
    deliveryMethod: 'delivery',
    activeProductId: null,
    activeVariantIndex: 0,
    activeQty: 1,
    confirmedOrder: null,
  };

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage restrictions
    }
  }

  const els = {};

  function cacheElements() {
    els.pages = document.querySelectorAll('[data-page]');
    els.routeLinks = document.querySelectorAll('[data-route-link]');

    // Header & Mobile Nav
    els.headerCartBtn = document.getElementById('btn-header-cart');
    els.cartCountBadge = document.getElementById('header-cart-count');
    els.mobileNavToggle = document.getElementById('mobile-nav-toggle');
    els.mobileMenu = document.getElementById('mobile-menu');
    els.mobileNavClose = document.getElementById('mobile-nav-close');
    els.mobileCartCount = document.getElementById('mobile-cart-count');

    // Home Page Elements
    els.homeFeaturedRail = document.getElementById('home-featured-rail');
    els.homeTestimonialsGrid = document.getElementById('home-testimonials-grid');
    els.testimonialFilterButtons = document.querySelectorAll('[data-testimonial-filter]');
    els.inspectorAddBtn = document.getElementById('inspector-add-cart');
    els.claritySlider = document.getElementById('clarity-slider');
    els.clarityMask = document.getElementById('clarity-before-mask');
    els.clarityHandle = document.getElementById('clarity-handle');
    els.clarityPercentLabel = document.getElementById('clarity-percent-label');

    // Catalogue Page Elements
    els.categoryBar = document.getElementById('category-tabs');
    els.searchInput = document.getElementById('catalog-search');
    els.sortSelect = document.getElementById('catalog-sort');
    els.resultsMeta = document.getElementById('catalog-results-meta');
    els.productGrid = document.getElementById('product-grid');
    els.emptyState = document.getElementById('catalog-empty');
    els.resetFiltersBtn = document.getElementById('btn-reset-filters');
    els.btnLayoutHorizontal = document.getElementById('btn-layout-horizontal');
    els.btnLayoutGrid = document.getElementById('btn-layout-grid');
    els.railControlsBar = document.getElementById('rail-controls-bar');
    els.railCounter = document.getElementById('rail-counter');
    els.railProgress = document.getElementById('rail-progress');
    els.railPrevBtn = document.getElementById('rail-prev-btn');
    els.railNextBtn = document.getElementById('rail-next-btn');
    els.catalogueCartRibbon = document.getElementById('catalogue-cart-ribbon');
    els.catalogueCartSummary = document.getElementById('catalogue-cart-summary');

    // Cart Page Elements
    els.cartPageTitle = document.getElementById('cart-page-title');
    els.cartEmptyView = document.getElementById('cart-empty-view');
    els.cartFilledView = document.getElementById('cart-filled-view');
    els.cartFreeShippingNote = document.getElementById('cart-free-shipping-note');
    els.cartFreeShippingBar = document.getElementById('cart-free-shipping-bar');
    els.cartItemsList = document.getElementById('cart-items-list');
    els.cartUpsellRail = document.getElementById('cart-upsell-rail');
    els.cartSubtotal = document.getElementById('cart-subtotal');
    els.cartDeliveryFee = document.getElementById('cart-delivery-fee');
    els.cartTotal = document.getElementById('cart-total');
    els.cartFulfillmentRadios = document.querySelectorAll('input[name="cart-fulfillment-method"]');

    // Checkout Page Elements
    els.checkoutStepKicker = document.getElementById('checkout-step-kicker');
    els.checkoutStep2 = document.getElementById('checkout-step-2');
    els.checkoutStep3 = document.getElementById('checkout-step-3');
    els.checkoutEmptyView = document.getElementById('checkout-empty-view');
    els.checkoutActiveView = document.getElementById('checkout-active-view');
    els.checkoutForm = document.getElementById('checkout-form');
    els.checkoutFulfillmentRadios = document.querySelectorAll('input[name="checkout-fulfillment-method"]');
    els.checkoutAddressWrap = document.getElementById('checkout-address-wrap');
    els.checkoutName = document.getElementById('checkout-name');
    els.checkoutPhone = document.getElementById('checkout-phone');
    els.checkoutAddress = document.getElementById('checkout-address');
    els.checkoutNotes = document.getElementById('checkout-notes');
    els.checkoutError = document.getElementById('checkout-error');
    els.checkoutReviewItems = document.getElementById('checkout-review-items');
    els.checkoutSubtotal = document.getElementById('checkout-subtotal');
    els.checkoutDeliveryFee = document.getElementById('checkout-delivery-fee');
    els.checkoutTotal = document.getElementById('checkout-total');

    // Order Confirmation View
    els.orderConfirmView = document.getElementById('order-confirm-view');
    els.confirmOrderRef = document.getElementById('confirm-order-ref');
    els.confirmCustomer = document.getElementById('confirm-customer');
    els.confirmFulfillment = document.getElementById('confirm-fulfillment');
    els.confirmItemsList = document.getElementById('confirm-items-list');
    els.confirmTotal = document.getElementById('confirm-total');
    els.confirmWaBtn = document.getElementById('confirm-wa-btn');

    // WhatsApp Directory Page
    els.waDirectoryGrid = document.getElementById('whatsapp-directory-grid');

    // Product Detail Modal
    els.productModal = document.getElementById('product-modal');
    els.productModalBackdrop = document.getElementById('product-modal-backdrop');
    els.productModalClose = document.getElementById('product-modal-close');
    els.pdpImg = document.getElementById('pdp-img');
    els.pdpMeta = document.getElementById('pdp-meta');
    els.pdpTitle = document.getElementById('pdp-title');
    els.pdpPrice = document.getElementById('pdp-price');
    els.pdpDesc = document.getElementById('pdp-desc');
    els.pdpSpecs = document.getElementById('pdp-specs');
    els.pdpVariantsWrap = document.getElementById('pdp-variants-wrap');
    els.pdpVariants = document.getElementById('pdp-variants');
    els.pdpQtyDec = document.getElementById('pdp-qty-dec');
    els.pdpQtyVal = document.getElementById('pdp-qty-val');
    els.pdpQtyInc = document.getElementById('pdp-qty-inc');
    els.pdpAddBtn = document.getElementById('pdp-add-to-cart');
    els.pdpWaLink = document.getElementById('pdp-wa-link');

    els.toastContainer = document.getElementById('toast-container');
    els.footerYear = document.getElementById('footer-year');
  }

  /* ========================================================================
     Multi-Page Hash Router (#/home, #/catalogue, #/cart, #/checkout, #/whatsapp)
     ======================================================================== */
  function navigateTo(routeName, pushHash) {
    const target = resolveRoute('#/' + routeName);
    state.route = target;

    if (pushHash !== false) {
      const desiredHash = '#/' + target;
      if (window.location.hash !== desiredHash) {
        window.location.hash = desiredHash;
      }
    }

    els.pages.forEach((pageEl) => {
      const isMatch = pageEl.getAttribute('data-page') === target;
      if (isMatch) {
        pageEl.classList.remove('hidden');
      } else {
        pageEl.classList.add('hidden');
      }
    });

    // Update header rounded pill nav active state
    document.querySelectorAll('header nav [data-route-link]').forEach((link) => {
      const isActive = link.getAttribute('data-route-link') === target;
      link.classList.toggle('nav-link-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Update footer pilled nav active state
    document.querySelectorAll('footer nav [data-route-link]').forEach((link) => {
      const isActive = link.getAttribute('data-route-link') === target;
      link.classList.toggle('footer-pill-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (target === 'home') {
      if (window.__EMERALD_3D_SCENE__) {
        window.setTimeout(() => window.__EMERALD_3D_SCENE__.resize(), 30);
      }
      if (window.__EMERALD_CAROUSEL__) {
        window.setTimeout(() => window.__EMERALD_CAROUSEL__.resize(), 30);
      }
    } else if (target === 'catalogue') {
      renderCategoryTabs();
      renderCatalog();
    } else if (target === 'cart') {
      renderCartPage();
    } else if (target === 'checkout') {
      renderCheckoutPage();
    } else if (target === 'whatsapp') {
      renderWhatsAppDirectory();
    }
  }

  /* ========================================================================
     Home Page: Featured Horizontal Preview Rail
     ======================================================================== */
  function renderHomeFeaturedRail() {
    if (!els.homeFeaturedRail) return;
    els.homeFeaturedRail.textContent = '';

    const featured = PRODUCTS.slice(0, 6);
    featured.forEach((product, idx) => {
      const card = buildProductCard(product, idx, true);
      els.homeFeaturedRail.appendChild(card);
    });
  }

  function createStarRowSvg(rating) {
    const wrap = document.createElement('div');
    wrap.className = 'flex items-center gap-1 text-[#08482D]';
    wrap.setAttribute('aria-label', `${rating} out of 5 stars`);

    for (let i = 0; i < rating; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 20 20');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'w-4 h-4');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute(
        'd',
        'M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z'
      );
      svg.appendChild(path);
      wrap.appendChild(svg);
    }
    return wrap;
  }

  function renderHomeTestimonials() {
    if (!els.homeTestimonialsGrid) return;
    els.homeTestimonialsGrid.textContent = '';

    const items = filterTestimonials(TESTIMONIALS, state.testimonialFilter);
    items.forEach((entry) => {
      const card = document.createElement('article');
      card.className =
        'testimonial-card bg-white rounded-2xl border border-[#dce5d0] p-6 flex flex-col justify-between gap-5';

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'space-y-4';

      const topRow = document.createElement('div');
      topRow.className = 'flex items-center justify-between gap-3';
      topRow.appendChild(createStarRowSvg(entry.rating || 5));

      const quoteGlyph = document.createElement('span');
      quoteGlyph.className = 'font-hand text-3xl leading-none text-[#08482D]/35 select-none';
      quoteGlyph.setAttribute('aria-hidden', 'true');
      quoteGlyph.textContent = '“';
      topRow.appendChild(quoteGlyph);

      const quote = document.createElement('blockquote');
      quote.className = 'text-[15px] text-[#101410] leading-relaxed';
      quote.textContent = `“${entry.quote}”`;

      bodyWrap.appendChild(topRow);
      bodyWrap.appendChild(quote);

      const footer = document.createElement('div');
      footer.className = 'pt-4 border-t border-[#ebf2e1] space-y-2.5';

      const personRow = document.createElement('div');
      personRow.className = 'flex items-center gap-3';

      const avatar = document.createElement('div');
      avatar.className =
        'w-10 h-10 rounded-full bg-[#DAE7C7] text-[#08482D] font-heading font-bold text-sm inline-flex items-center justify-center shrink-0';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = entry.initials;

      const meta = document.createElement('div');
      meta.className = 'min-w-0';

      const nameEl = document.createElement('p');
      nameEl.className = 'text-sm font-bold font-heading text-[#101410] truncate';
      nameEl.textContent = entry.name;

      const subEl = document.createElement('p');
      subEl.className = 'text-xs text-[#5E5E61] truncate';
      subEl.textContent = `${entry.roleLabel} · ${entry.location}`;

      meta.appendChild(nameEl);
      meta.appendChild(subEl);
      personRow.appendChild(avatar);
      personRow.appendChild(meta);

      const productLine = document.createElement('p');
      productLine.className = 'text-xs font-medium text-[#08482D]';
      productLine.textContent = `Bought: ${entry.productBought}`;

      footer.appendChild(personRow);
      footer.appendChild(productLine);

      card.appendChild(bodyWrap);
      card.appendChild(footer);
      els.homeTestimonialsGrid.appendChild(card);
    });

    // Sync active filter button styling
    if (els.testimonialFilterButtons) {
      els.testimonialFilterButtons.forEach((btn) => {
        const isActive = btn.getAttribute('data-testimonial-filter') === state.testimonialFilter;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.className = isActive
          ? 'min-h-[38px] px-4 rounded-full bg-[#08482D] text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors'
          : 'min-h-[38px] px-4 rounded-full text-[#5E5E61] hover:text-[#101410] text-xs sm:text-sm font-medium whitespace-nowrap transition-colors';
      });
    }
  }

  /* ========================================================================
     Catalogue Page: Horizontal Showcase Rail + Grid Mode
     ======================================================================== */
  function renderCategoryTabs() {
    if (!els.categoryBar) return;
    els.categoryBar.textContent = '';

    CATEGORIES.forEach((cat) => {
      const count =
        cat.id === 'all'
          ? PRODUCTS.length
          : PRODUCTS.filter((p) => p.category === cat.id).length;
      const isActive = state.category === cat.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.category = cat.id;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.className = isActive
        ? 'px-4 min-h-[40px] rounded-full text-sm font-semibold bg-[#08482D] text-white whitespace-nowrap shrink-0 transition-colors'
        : 'px-4 min-h-[40px] rounded-full text-sm font-medium bg-white text-[#101410] border border-[#dce5d0] hover:border-[#08482D] whitespace-nowrap shrink-0 transition-colors';
      btn.textContent = `${cat.label} (${count})`;

      btn.addEventListener('click', () => {
        state.category = cat.id;
        renderCategoryTabs();
        renderCatalog();
        if (els.productGrid) els.productGrid.scrollLeft = 0;
      });

      els.categoryBar.appendChild(btn);
    });
  }

  function applyCatalogLayoutClasses() {
    if (!els.productGrid) return;
    const isHorizontal = state.catalogLayout === 'horizontal';

    if (isHorizontal) {
      els.productGrid.className =
        'horizontal-rail flex gap-5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4';
      if (els.railControlsBar) els.railControlsBar.classList.remove('hidden');
    } else {
      els.productGrid.className =
        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6';
      if (els.railControlsBar) els.railControlsBar.classList.add('hidden');
    }

    if (els.btnLayoutHorizontal && els.btnLayoutGrid) {
      els.btnLayoutHorizontal.setAttribute('aria-pressed', isHorizontal ? 'true' : 'false');
      els.btnLayoutGrid.setAttribute('aria-pressed', !isHorizontal ? 'true' : 'false');

      els.btnLayoutHorizontal.className = isHorizontal
        ? 'min-h-[34px] px-3.5 rounded-full bg-[#08482D] text-white text-xs font-semibold whitespace-nowrap transition-colors'
        : 'min-h-[34px] px-3.5 rounded-full text-[#5E5E61] hover:text-[#101410] text-xs font-semibold whitespace-nowrap transition-colors';

      els.btnLayoutGrid.className = !isHorizontal
        ? 'min-h-[34px] px-3.5 rounded-full bg-[#08482D] text-white text-xs font-semibold whitespace-nowrap transition-colors'
        : 'min-h-[34px] px-3.5 rounded-full text-[#5E5E61] hover:text-[#101410] text-xs font-semibold whitespace-nowrap transition-colors';
    }
  }

  function buildProductCard(product, idx, isHorizontalCard) {
    const selectedIdx = state.selectedVariantByProduct[product.id] || 0;
    const activeVariant = product.variants[selectedIdx] || product.variants[0];

    const card = document.createElement('article');
    card.className = isHorizontalCard
      ? 'product-card w-[292px] sm:w-[332px] lg:w-[356px] shrink-0 snap-center bg-white rounded-2xl border border-[#dce5d0] overflow-hidden flex flex-col justify-between'
      : 'product-card bg-white rounded-2xl border border-[#dce5d0] overflow-hidden flex flex-col justify-between';
    card.dataset.productId = product.id;

    // Top Image Stage
    const imgBtn = document.createElement('button');
    imgBtn.type = 'button';
    imgBtn.className =
      'relative block w-full aspect-[4/3] bg-[#eef4e5] p-5 flex items-center justify-center overflow-hidden border-b border-[#e5edd9] cursor-pointer text-left';
    imgBtn.setAttribute('aria-label', `View details for ${product.name}`);
    imgBtn.addEventListener('click', () => openProductModal(product.id));

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.className = 'product-card-img max-h-full max-w-full object-contain mix-blend-multiply';
    imgBtn.appendChild(img);

    // Body
    const body = document.createElement('div');
    body.className = 'p-5 flex-1 flex flex-col justify-between gap-4';

    const info = document.createElement('div');

    const meta = document.createElement('p');
    meta.className = 'text-xs text-[#5E5E61] font-medium';
    meta.textContent = `${product.categoryLabel} · ${product.stockStatus}`;

    const titleBtn = document.createElement('button');
    titleBtn.type = 'button';
    titleBtn.className =
      'mt-1.5 text-left text-base font-bold font-heading text-[#101410] hover:text-[#08482D] transition-colors leading-snug';
    titleBtn.textContent = product.name;
    titleBtn.addEventListener('click', () => openProductModal(product.id));

    const spec = document.createElement('p');
    spec.className = 'mt-1.5 text-sm text-[#5E5E61] leading-relaxed line-clamp-2';
    spec.textContent = product.shortSpec;

    info.appendChild(meta);
    info.appendChild(titleBtn);
    info.appendChild(spec);

    // Inline Quick Variant Switcher on Cards with multiple options
    const priceEl = document.createElement('span');
    priceEl.className = 'text-lg font-bold text-[#101410] tabular-nums';
    priceEl.textContent = formatNaira(activeVariant.price);

    if (product.variants.length > 1) {
      const varRow = document.createElement('div');
      varRow.className = 'mt-3 flex flex-wrap gap-1.5';
      product.variants.forEach((v, vIdx) => {
        const vBtn = document.createElement('button');
        vBtn.type = 'button';
        const isSel = vIdx === selectedIdx;
        vBtn.className = isSel
          ? 'px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#DAE7C7] text-[#08482D] border border-[#08482D]/40'
          : 'px-2.5 py-1 rounded-full text-[11px] font-medium bg-white text-[#5E5E61] border border-[#dce5d0] hover:border-[#08482D]/50';
        vBtn.textContent = v.label.replace(' Complete Set', '').replace('Single Unit + ', '+ ');
        vBtn.addEventListener('click', () => {
          state.selectedVariantByProduct[product.id] = vIdx;
          renderCatalog();
          renderHomeFeaturedRail();
        });
        varRow.appendChild(vBtn);
      });
      info.appendChild(varRow);
    }

    // Footer: Price + Add to Cart + Details
    const footer = document.createElement('div');
    footer.className = 'pt-3 border-t border-[#ebf2e1] space-y-3';

    const priceRow = document.createElement('div');
    priceRow.className = 'flex items-baseline justify-between gap-2';

    const skuText = document.createElement('span');
    skuText.className = 'text-xs text-[#6e736e] tabular-nums';
    skuText.textContent = product.sku;

    priceRow.appendChild(priceEl);
    priceRow.appendChild(skuText);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'flex items-center gap-2.5';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className =
      'flex-1 min-h-[44px] px-4 rounded-full bg-[#08482D] hover:bg-[#063823] text-white text-sm font-semibold whitespace-nowrap transition-colors';
    addBtn.textContent = 'Add to Cart';
    addBtn.setAttribute('aria-label', `Add ${product.name} to cart`);
    addBtn.addEventListener('click', () => {
      const chosen = product.variants[state.selectedVariantByProduct[product.id] || 0] || product.variants[0];
      handleAddToCart(product, chosen.label, 1, chosen.price, img);
    });

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className =
      'min-h-[44px] px-4 rounded-full bg-white hover:bg-[#eef4e5] text-[#101410] border border-[#dce5d0] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors';
    detailsBtn.textContent = 'Details';
    detailsBtn.setAttribute('aria-label', `Inspect ${product.name} details`);
    detailsBtn.addEventListener('click', () => openProductModal(product.id));

    actionsRow.appendChild(addBtn);
    actionsRow.appendChild(detailsBtn);

    footer.appendChild(priceRow);
    footer.appendChild(actionsRow);

    body.appendChild(info);
    body.appendChild(footer);

    card.appendChild(imgBtn);
    card.appendChild(body);
    return card;
  }

  function updateRailProgress() {
    if (!els.productGrid || state.catalogLayout !== 'horizontal') return;
    const totalCards = els.productGrid.children.length;
    if (totalCards === 0) return;

    const maxScroll = Math.max(1, els.productGrid.scrollWidth - els.productGrid.clientWidth);
    const ratio = Math.min(1, Math.max(0, els.productGrid.scrollLeft / maxScroll));
    const currentIndex = Math.min(totalCards, Math.max(1, Math.round(ratio * (totalCards - 1)) + 1));

    if (els.railCounter) {
      els.railCounter.textContent = `${totalCards} ${totalCards === 1 ? 'item' : 'items'}`;
    }
    if (els.railProgress) {
      const pct = Math.max(12, Math.round((currentIndex / totalCards) * 100));
      els.railProgress.style.width = `${pct}%`;
    }
  }

  function renderCatalog() {
    if (!els.productGrid) return;
    applyCatalogLayoutClasses();

    const items = filterAndSortProducts(PRODUCTS, {
      category: state.category,
      query: state.query,
      sort: state.sort,
    });

    if (els.resultsMeta) {
      const suffix = state.catalogLayout === 'horizontal' ? ' · Swipe or scroll sideways' : '';
      els.resultsMeta.textContent =
        items.length === 1
          ? `1 item in stock${suffix}`
          : `${items.length} items in stock${suffix}`;
    }

    els.productGrid.textContent = '';

    if (items.length === 0) {
      if (els.emptyState) els.emptyState.classList.remove('hidden');
      if (els.railControlsBar) els.railControlsBar.classList.add('hidden');
      return;
    }

    if (els.emptyState) els.emptyState.classList.add('hidden');

    const isHorizontal = state.catalogLayout === 'horizontal';
    items.forEach((product, idx) => {
      els.productGrid.appendChild(buildProductCard(product, idx, isHorizontal));
    });

    updateRailProgress();
    syncCatalogueCartRibbon();
  }

  function syncCatalogueCartRibbon() {
    if (!els.catalogueCartRibbon) return;
    const totals = calculateCartTotals(state.cart, state.deliveryMethod, STORE_INFO);
    if (totals.itemCount > 0) {
      els.catalogueCartRibbon.classList.remove('hidden');
      els.catalogueCartSummary.textContent = `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'} · ${formatNaira(totals.subtotal)}`;
    } else {
      els.catalogueCartRibbon.classList.add('hidden');
    }
  }

  function enableDragScroll(railEl) {
    if (!railEl) return;
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    railEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('button, a, input, select')) return;
      isDown = true;
      railEl.classList.add('is-dragging');
      startX = e.pageX - railEl.offsetLeft;
      startScrollLeft = railEl.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      railEl.classList.remove('is-dragging');
    });

    railEl.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - railEl.offsetLeft;
      const walk = (x - startX) * 1.35;
      railEl.scrollLeft = startScrollLeft - walk;
    });
  }

  /* ========================================================================
     Cart Page Rendering (#/cart)
     ======================================================================== */
  function syncFulfillmentRadios() {
    els.cartFulfillmentRadios.forEach((r) => {
      r.checked = r.value === state.deliveryMethod;
    });
    els.checkoutFulfillmentRadios.forEach((r) => {
      r.checked = r.value === state.deliveryMethod;
    });
  }

  function renderCartPage() {
    syncFulfillmentRadios();
    const totals = calculateCartTotals(state.cart, state.deliveryMethod, STORE_INFO);

    if (els.cartPageTitle) {
      els.cartPageTitle.textContent = `Your Cart (${totals.itemCount})`;
    }

    if (state.cart.length === 0) {
      if (els.cartEmptyView) els.cartEmptyView.classList.remove('hidden');
      if (els.cartFilledView) els.cartFilledView.classList.add('hidden');
      return;
    }

    if (els.cartEmptyView) els.cartEmptyView.classList.add('hidden');
    if (els.cartFilledView) els.cartFilledView.classList.remove('hidden');

    // Free delivery progress
    const progressPct = Math.min(100, Math.round((totals.subtotal / STORE_INFO.freeDeliveryThreshold) * 100));
    if (els.cartFreeShippingBar) {
      els.cartFreeShippingBar.style.width = state.deliveryMethod === 'pickup' ? '100%' : `${progressPct}%`;
    }
    if (els.cartFreeShippingNote) {
      if (state.deliveryMethod === 'pickup') {
        els.cartFreeShippingNote.textContent = `Free shop pickup at ${STORE_INFO.address} (${STORE_INFO.hours}).`;
      } else if (totals.qualifiesFreeDelivery) {
        els.cartFreeShippingNote.textContent = 'You have free delivery on this order.';
      } else {
        els.cartFreeShippingNote.textContent = `Add ${formatNaira(totals.remainingForFreeDelivery)} more for free delivery.`;
      }
    }

    // Cart items
    els.cartItemsList.textContent = '';
    state.cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'py-5 flex flex-col sm:flex-row sm:items-center gap-4';

      const thumb = document.createElement('img');
      thumb.src = item.image;
      thumb.alt = item.name;
      thumb.className =
        'w-20 h-20 rounded-xl object-contain mix-blend-multiply bg-[#f4f4f1] border border-[#e4e4de] p-2 shrink-0';

      const details = document.createElement('div');
      details.className = 'flex-1 min-w-0';

      const title = document.createElement('p');
      title.className = 'text-base font-bold font-heading text-slate-900 leading-snug';
      title.textContent = item.name;

      const meta = document.createElement('p');
      meta.className = 'text-xs text-slate-500 mt-1';
      meta.textContent = `${item.variant} · SKU ${item.sku} · ${formatNaira(item.unitPrice)} each`;

      details.appendChild(title);
      details.appendChild(meta);

      const controls = document.createElement('div');
      controls.className = 'flex items-center justify-between sm:justify-end gap-4 shrink-0';

      const stepper = document.createElement('div');
      stepper.className = 'inline-flex items-center rounded-xl border border-[#e4e4de] bg-white';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-bold';
      decBtn.textContent = '−';
      decBtn.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
      decBtn.addEventListener('click', () => {
        state.cart = updateCartItemQty(state.cart, item.key, -1);
        saveCart(state.cart);
        syncCartBadges();
        renderCartPage();
      });

      const qtyText = document.createElement('span');
      qtyText.className = 'w-9 text-center text-sm font-bold text-slate-900 tabular-nums';
      qtyText.textContent = String(item.quantity);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 font-bold';
      incBtn.textContent = '+';
      incBtn.setAttribute('aria-label', `Increase quantity of ${item.name}`);
      incBtn.addEventListener('click', () => {
        state.cart = updateCartItemQty(state.cart, item.key, 1);
        saveCart(state.cart);
        syncCartBadges();
        renderCartPage();
      });

      stepper.appendChild(decBtn);
      stepper.appendChild(qtyText);
      stepper.appendChild(incBtn);

      const rightCol = document.createElement('div');
      rightCol.className = 'text-right min-w-[96px]';

      const lineTotal = document.createElement('p');
      lineTotal.className = 'text-base font-bold text-slate-900 tabular-nums';
      lineTotal.textContent = formatNaira(item.unitPrice * item.quantity);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'mt-0.5 text-xs font-medium text-slate-500 hover:text-red-600';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', () => {
        state.cart = removeFromCart(state.cart, item.key);
        saveCart(state.cart);
        syncCartBadges();
        renderCartPage();
      });

      rightCol.appendChild(lineTotal);
      rightCol.appendChild(removeBtn);

      controls.appendChild(stepper);
      controls.appendChild(rightCol);

      li.appendChild(thumb);
      li.appendChild(details);
      li.appendChild(controls);
      els.cartItemsList.appendChild(li);
    });

    // Totals
    els.cartSubtotal.textContent = formatNaira(totals.subtotal);
    els.cartDeliveryFee.textContent = totals.deliveryFee === 0 ? 'Free' : formatNaira(totals.deliveryFee);
    els.cartTotal.textContent = formatNaira(totals.total);

    // Upsell Horizontal Accessories Rail
    renderCartUpsellRail();
  }

  function renderCartUpsellRail() {
    if (!els.cartUpsellRail) return;
    els.cartUpsellRail.textContent = '';

    const cartIds = new Set(state.cart.map((c) => c.productId));
    const candidates = PRODUCTS.filter((p) => !cartIds.has(p.id)).slice(0, 4);

    candidates.forEach((p) => {
      const card = document.createElement('div');
      card.className =
        'w-[240px] shrink-0 bg-white rounded-2xl border border-[#dce5d0] p-4 flex flex-col justify-between gap-3';

      const top = document.createElement('div');
      top.className = 'flex items-center gap-3';

      const img = document.createElement('img');
      img.src = p.image;
      img.alt = p.name;
      img.className = 'w-14 h-14 rounded-xl object-contain mix-blend-multiply bg-[#eef4e5] p-1 shrink-0';

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';

      const name = document.createElement('p');
      name.className = 'text-xs font-bold text-[#101410] line-clamp-2';
      name.textContent = p.name;

      const price = document.createElement('p');
      price.className = 'mt-1 text-xs font-bold text-[#08482D] tabular-nums';
      price.textContent = formatNaira(p.price);

      textWrap.appendChild(name);
      textWrap.appendChild(price);
      top.appendChild(img);
      top.appendChild(textWrap);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className =
        'w-full min-h-[38px] rounded-full bg-[#DAE7C7] hover:bg-[#08482D] text-[#08482D] hover:text-white text-xs font-semibold transition-colors';
      addBtn.textContent = '+ Quick Add';
      addBtn.addEventListener('click', () => {
        const def = p.variants[0];
        handleAddToCart(p, def.label, 1, def.price, img);
        renderCartPage();
      });

      card.appendChild(top);
      card.appendChild(addBtn);
      els.cartUpsellRail.appendChild(card);
    });
  }

  /* ========================================================================
     Checkout Page Rendering (#/checkout)
     ======================================================================== */
  function renderCheckoutPage() {
    syncFulfillmentRadios();

    if (state.confirmedOrder) {
      if (els.checkoutStepKicker) els.checkoutStepKicker.textContent = 'Order sent';
      if (els.checkoutStep2) els.checkoutStep2.className = 'text-[#5E5E61]';
      if (els.checkoutStep3) els.checkoutStep3.className = 'text-[#08482D] font-bold';

      els.checkoutEmptyView.classList.add('hidden');
      els.checkoutActiveView.classList.add('hidden');
      els.orderConfirmView.classList.remove('hidden');

      const order = state.confirmedOrder;
      els.confirmOrderRef.textContent = `Order ${order.orderRef} Confirmed`;
      els.confirmCustomer.textContent = `${order.customerName} · ${order.customerPhone}`;
      els.confirmFulfillment.textContent =
        order.deliveryMethod === 'pickup'
          ? `Shop Pickup · ${STORE_INFO.address}`
          : `Delivery to ${order.customerAddress}`;

      els.confirmItemsList.textContent = '';
      order.items.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'flex justify-between gap-3 py-2.5 text-sm border-b border-[#ebf2e1] last:border-b-0';
        const left = document.createElement('span');
        left.className = 'text-[#5E5E61]';
        left.textContent = `${item.quantity}× ${item.name} (${item.variant})`;
        const right = document.createElement('span');
        right.className = 'font-semibold text-[#101410] tabular-nums shrink-0';
        right.textContent = formatNaira(item.unitPrice * item.quantity);
        li.appendChild(left);
        li.appendChild(right);
        els.confirmItemsList.appendChild(li);
      });

      els.confirmTotal.textContent = formatNaira(order.totals.total);
      els.confirmWaBtn.href = buildWhatsAppOrderUrl(order, STORE_INFO.whatsappNumber);
      return;
    }

    if (els.checkoutStepKicker) els.checkoutStepKicker.textContent = 'Order details';
    if (els.checkoutStep2) els.checkoutStep2.className = 'text-[#08482D] font-bold';
    if (els.checkoutStep3) els.checkoutStep3.className = 'text-[#6e736e]';
    els.orderConfirmView.classList.add('hidden');

    if (state.cart.length === 0) {
      els.checkoutEmptyView.classList.remove('hidden');
      els.checkoutActiveView.classList.add('hidden');
      return;
    }

    els.checkoutEmptyView.classList.add('hidden');
    els.checkoutActiveView.classList.remove('hidden');

    if (state.deliveryMethod === 'pickup') {
      els.checkoutAddressWrap.classList.add('hidden');
      els.checkoutAddress.required = false;
    } else {
      els.checkoutAddressWrap.classList.remove('hidden');
      els.checkoutAddress.required = true;
    }

    els.checkoutReviewItems.textContent = '';
    state.cart.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'py-3 flex items-center justify-between gap-3 text-sm';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-3 min-w-0';

      const thumb = document.createElement('img');
      thumb.src = item.image;
      thumb.alt = item.name;
      thumb.className = 'w-12 h-12 rounded-lg object-contain mix-blend-multiply bg-[#f4f4f1] p-1 shrink-0';

      const textWrap = document.createElement('div');
      textWrap.className = 'min-w-0';

      const name = document.createElement('p');
      name.className = 'font-semibold text-slate-900 truncate';
      name.textContent = `${item.quantity}× ${item.name}`;

      const variant = document.createElement('p');
      variant.className = 'text-xs text-slate-500 truncate';
      variant.textContent = item.variant;

      textWrap.appendChild(name);
      textWrap.appendChild(variant);
      left.appendChild(thumb);
      left.appendChild(textWrap);

      const price = document.createElement('span');
      price.className = 'font-bold text-slate-900 tabular-nums shrink-0';
      price.textContent = formatNaira(item.unitPrice * item.quantity);

      li.appendChild(left);
      li.appendChild(price);
      els.checkoutReviewItems.appendChild(li);
    });

    const totals = calculateCartTotals(state.cart, state.deliveryMethod, STORE_INFO);
    els.checkoutSubtotal.textContent = formatNaira(totals.subtotal);
    els.checkoutDeliveryFee.textContent = totals.deliveryFee === 0 ? 'Free' : formatNaira(totals.deliveryFee);
    els.checkoutTotal.textContent = formatNaira(totals.total);
  }

  /* ========================================================================
     WhatsApp Directory Rendering (#/whatsapp)
     ======================================================================== */
  function renderWhatsAppDirectory() {
    if (!els.waDirectoryGrid || !Array.isArray(WHATSAPP_DESKS)) return;
    els.waDirectoryGrid.textContent = '';

    WHATSAPP_DESKS.forEach((desk) => {
      const card = document.createElement('article');
      card.className =
        'wa-desk-card bg-white rounded-2xl border border-[#dce5d0] p-6 flex flex-col justify-between gap-5';
      card.dataset.deskId = desk.id;

      const top = document.createElement('div');

      const meta = document.createElement('p');
      meta.className = 'text-xs font-semibold text-[#08482D]';
      meta.textContent = `${desk.tag} · ${desk.hours}`;

      const title = document.createElement('h2');
      title.className = 'mt-2 text-lg font-bold font-heading text-[#101410] leading-snug';
      title.textContent = desk.title;

      const desc = document.createElement('p');
      desc.className = 'mt-2 text-sm text-[#5E5E61] leading-relaxed';
      desc.textContent = desk.description;

      top.appendChild(meta);
      top.appendChild(title);
      top.appendChild(desc);

      const link = document.createElement('a');
      link.href = buildWhatsAppDeskUrl(desk, STORE_INFO.whatsappNumber);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className =
        'w-full min-h-[44px] px-5 rounded-full bg-[#DAE7C7] hover:bg-[#08482D] text-[#08482D] hover:text-white text-sm font-semibold inline-flex items-center justify-between transition-colors';

      const labelSpan = document.createElement('span');
      labelSpan.textContent = desk.ctaLabel;
      const arrowSpan = document.createElement('span');
      arrowSpan.setAttribute('aria-hidden', 'true');
      arrowSpan.textContent = '→';

      link.appendChild(labelSpan);
      link.appendChild(arrowSpan);

      card.appendChild(top);
      card.appendChild(link);
      els.waDirectoryGrid.appendChild(card);
    });
  }

  /* ========================================================================
     Product Detail Modal (PDP)
     ======================================================================== */
  function openProductModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !els.productModal) return;

    state.activeProductId = product.id;
    state.activeVariantIndex = state.selectedVariantByProduct[product.id] || 0;
    state.activeQty = 1;

    renderProductModal(product);

    els.productModal.classList.remove('hidden');
    els.productModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    if (els.productModalClose) els.productModalClose.focus();
  }

  function closeProductModal() {
    if (!els.productModal) return;
    els.productModal.classList.add('hidden');
    els.productModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overflow-hidden');
  }

  function renderProductModal(product) {
    const variant = product.variants[state.activeVariantIndex] || product.variants[0];

    els.pdpImg.src = product.image;
    els.pdpImg.alt = product.name;
    els.pdpMeta.textContent = `${product.categoryLabel} · SKU ${product.sku} · ${product.stockStatus}`;
    els.pdpTitle.textContent = product.name;
    els.pdpPrice.textContent = formatNaira(variant.price);
    els.pdpDesc.textContent = product.description;
    els.pdpQtyVal.textContent = String(state.activeQty);

    els.pdpSpecs.textContent = '';
    product.specs.forEach((line) => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5 text-sm text-slate-700';
      const check = document.createElement('span');
      check.className = 'text-[#08482D] font-bold shrink-0';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      const text = document.createElement('span');
      text.textContent = line;
      li.appendChild(check);
      li.appendChild(text);
      els.pdpSpecs.appendChild(li);
    });

    els.pdpVariants.textContent = '';
    if (product.variants.length > 1) {
      els.pdpVariantsWrap.classList.remove('hidden');
      product.variants.forEach((v, idx) => {
        const isSelected = idx === state.activeVariantIndex;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        btn.className = isSelected
          ? 'px-3.5 min-h-[40px] rounded-full text-sm font-semibold border-2 border-[#08482D] bg-[#DAE7C7] text-[#08482D] whitespace-nowrap transition-colors'
          : 'px-3.5 min-h-[40px] rounded-full text-sm font-medium border border-[#dce5d0] bg-white text-[#101410] hover:border-[#08482D]/60 whitespace-nowrap transition-colors';
        btn.textContent = v.label;
        btn.addEventListener('click', () => {
          state.activeVariantIndex = idx;
          renderProductModal(product);
        });
        els.pdpVariants.appendChild(btn);
      });
    } else {
      els.pdpVariantsWrap.classList.add('hidden');
    }

    const inquiryMsg = `Hello Emerald Solutions, I want to inquire about ${product.name} (${variant.label} — ${formatNaira(variant.price)}).`;
    els.pdpWaLink.href = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(inquiryMsg)}`;
  }

  /* ========================================================================
     Cart State Helpers, Flying Thumbnail Arc & Toast
     ======================================================================== */
  function triggerCartCounterPop() {
    if (els.headerCartBtn) {
      els.headerCartBtn.classList.remove('cart-btn-catch');
      void els.headerCartBtn.offsetWidth;
      els.headerCartBtn.classList.add('cart-btn-catch');
    }
    if (els.cartCountBadge) {
      els.cartCountBadge.classList.remove('cart-count-pop');
      void els.cartCountBadge.offsetWidth;
      els.cartCountBadge.classList.add('cart-count-pop');
    }
  }

  function flyProductToCart(product, sourceEl, onArrive) {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetEl = els.cartCountBadge || els.headerCartBtn;
    if (prefersReduced || !sourceEl || !targetEl || !computeFlyToCartArc) {
      if (typeof onArrive === 'function') onArrive();
      return false;
    }

    const startRect = sourceEl.getBoundingClientRect();
    const endRect = targetEl.getBoundingClientRect();
    if (startRect.width <= 0 || startRect.height <= 0 || endRect.width <= 0 || endRect.height <= 0) {
      if (typeof onArrive === 'function') onArrive();
      return false;
    }

    const arc = computeFlyToCartArc(startRect, endRect, { steps: 20 });
    const thumbSize = Math.round(Math.max(62, Math.min(88, Math.min(startRect.width, startRect.height) * 0.7)));

    const flyer = document.createElement('div');
    flyer.className = 'fly-cart-thumb';
    flyer.setAttribute('aria-hidden', 'true');
    flyer.setAttribute('data-flying-thumb', 'true');
    flyer.style.width = `${thumbSize}px`;
    flyer.style.height = `${thumbSize}px`;
    flyer.style.left = `${(arc.startX - thumbSize / 2).toFixed(1)}px`;
    flyer.style.top = `${(arc.startY - thumbSize / 2).toFixed(1)}px`;

    const thumbImg = document.createElement('img');
    thumbImg.src = product.image;
    thumbImg.alt = '';
    thumbImg.referrerPolicy = 'no-referrer';
    flyer.appendChild(thumbImg);
    document.body.appendChild(flyer);

    let finished = false;
    const finalize = () => {
      if (finished) return;
      finished = true;
      flyer.remove();
      triggerCartCounterPop();
      if (typeof onArrive === 'function') onArrive();
    };

    if (typeof flyer.animate === 'function') {
      const waKeyframes = arc.keyframes.map((pt) => ({
        offset: pt.offset,
        transform: `translate3d(${pt.dx}px, ${pt.dy}px, 0) scale(${pt.scale}) rotate(${pt.rotate}deg)`,
        opacity: pt.opacity,
      }));

      const anim = flyer.animate(waKeyframes, {
        duration: arc.durationMs,
        easing: 'linear',
        fill: 'forwards',
      });
      anim.onfinish = finalize;
      anim.oncancel = finalize;
      window.setTimeout(finalize, arc.durationMs + 160);
    } else {
      finalize();
    }

    return true;
  }

  function handleAddToCart(product, variantLabel, qty, unitPrice, sourceEl) {
    state.cart = addToCart(state.cart, product, variantLabel, qty, unitPrice);
    state.confirmedOrder = null;
    saveCart(state.cart);
    syncCartBadges();
    syncCatalogueCartRibbon();

    const startedFly = flyProductToCart(product, sourceEl);
    if (!startedFly) {
      triggerCartCounterPop();
    }
    showToast(`Added ${product.name} to cart`);
  }

  function syncCartBadges() {
    const totals = calculateCartTotals(state.cart, state.deliveryMethod, STORE_INFO);
    if (els.cartCountBadge) els.cartCountBadge.textContent = String(totals.itemCount);
    if (els.mobileCartCount) els.mobileCartCount.textContent = String(totals.itemCount);
    if (els.headerCartBtn) {
      els.headerCartBtn.setAttribute('aria-label', `Go to Cart page (${totals.itemCount} items)`);
    }
  }

  function showToast(message) {
    if (!els.toastContainer) return;
    els.toastContainer.textContent = '';

    const toast = document.createElement('div');
    toast.className =
      'store-toast pointer-events-auto bg-[#08482D] text-white px-4 py-3 rounded-2xl shadow-xl text-sm font-medium flex items-center justify-between gap-4 border border-[#0b5c3a]';

    const text = document.createElement('span');
    text.textContent = message;

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'text-[#DAE7C7] hover:text-white font-semibold whitespace-nowrap shrink-0';
    viewBtn.textContent = 'View Cart →';
    viewBtn.addEventListener('click', () => {
      toast.remove();
      navigateTo('cart');
    });

    toast.appendChild(text);
    toast.appendChild(viewBtn);
    els.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      window.setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  /* ========================================================================
     Mobile Menu & Clarity Slider
     ======================================================================== */
  function openMobileMenu() {
    if (!els.mobileMenu) return;
    els.mobileMenu.classList.remove('hidden');
    els.mobileMenu.setAttribute('aria-hidden', 'false');
    if (els.mobileNavToggle) els.mobileNavToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('overflow-hidden');
  }

  function closeMobileMenu() {
    if (!els.mobileMenu) return;
    els.mobileMenu.classList.add('hidden');
    els.mobileMenu.setAttribute('aria-hidden', 'true');
    if (els.mobileNavToggle) els.mobileNavToggle.setAttribute('aria-expanded', 'false');
    if (!els.productModal || els.productModal.classList.contains('hidden')) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  function updateClarityComparison(value) {
    const pct = Math.max(8, Math.min(92, Number(value) || 52));
    if (els.clarityMask) els.clarityMask.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    if (els.clarityHandle) els.clarityHandle.style.left = `${pct}%`;
    if (els.clarityPercentLabel) els.clarityPercentLabel.textContent = `${100 - pct}% Filtered`;
  }

  /* ========================================================================
     Event Binding
     ======================================================================== */
  function bindEvents() {
    // Hashchange listener for Back/Forward navigation
    window.addEventListener('hashchange', () => {
      navigateTo(resolveRoute(window.location.hash), false);
    });

    // Multi-page nav links
    els.routeLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = link.getAttribute('data-route-link');
        if (target) {
          e.preventDefault();
          navigateTo(target);
        }
      });
    });

    // Department jump links -> filtered Horizontal Catalogue Page
    document.querySelectorAll('[data-jump-category]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const cat = link.getAttribute('data-jump-category');
        if (cat) state.category = cat;
        navigateTo('catalogue');
      });
    });

    // Footer Back-to-Top button
    const backToTopBtn = document.getElementById('footer-back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Curved Hero Carousel card click -> open Product Detail Modal
    window.addEventListener('emerald:open-product', (e) => {
      const productId = e && e.detail && e.detail.productId;
      if (productId) openProductModal(productId);
    });

    // Interactive Hardware Inspector Add to Cart button
    if (els.inspectorAddBtn) {
      els.inspectorAddBtn.addEventListener('click', () => {
        const productId = els.inspectorAddBtn.dataset.productId;
        const product = PRODUCTS.find((p) => p.id === productId);
        if (!product) return;
        const def = product.variants[0];
        handleAddToCart(product, def.label, 1, def.price, els.inspectorAddBtn);
      });
    }

    // Catalogue Search, Sort, Layout Switcher & Horizontal Rail Arrows
    if (els.searchInput) {
      els.searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        renderCatalog();
      });
    }
    if (els.sortSelect) {
      els.sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value;
        renderCatalog();
      });
    }
    if (els.resetFiltersBtn) {
      els.resetFiltersBtn.addEventListener('click', () => {
        state.category = 'all';
        state.query = '';
        state.sort = 'featured';
        if (els.searchInput) els.searchInput.value = '';
        if (els.sortSelect) els.sortSelect.value = 'featured';
        renderCategoryTabs();
        renderCatalog();
      });
    }
    if (els.btnLayoutHorizontal) {
      els.btnLayoutHorizontal.addEventListener('click', () => {
        state.catalogLayout = 'horizontal';
        renderCatalog();
      });
    }
    if (els.btnLayoutGrid) {
      els.btnLayoutGrid.addEventListener('click', () => {
        state.catalogLayout = 'grid';
        renderCatalog();
      });
    }
    if (els.railPrevBtn && els.productGrid) {
      els.railPrevBtn.addEventListener('click', () => {
        els.productGrid.scrollBy({ left: -370, behavior: 'smooth' });
      });
    }
    if (els.railNextBtn && els.productGrid) {
      els.railNextBtn.addEventListener('click', () => {
        els.productGrid.scrollBy({ left: 370, behavior: 'smooth' });
      });
    }
    if (els.productGrid) {
      els.productGrid.addEventListener('scroll', updateRailProgress, { passive: true });
      enableDragScroll(els.productGrid);
    }
    if (els.homeFeaturedRail) {
      enableDragScroll(els.homeFeaturedRail);
    }

    // Clarity Slider
    if (els.claritySlider) {
      els.claritySlider.addEventListener('input', (e) => updateClarityComparison(e.target.value));
    }

    // Quick FAQ Accordion
    const faqButtons = document.querySelectorAll('[data-faq-toggle]');
    faqButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!item || !panel) return;

        const isOpen = btn.getAttribute('aria-expanded') === 'true';

        // Close other items so the FAQ stays compact and easy to scan
        faqButtons.forEach((otherBtn) => {
          if (otherBtn === btn) return;
          const otherItem = otherBtn.closest('.faq-item');
          const otherPanelId = otherBtn.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          otherBtn.setAttribute('aria-expanded', 'false');
          if (otherItem) otherItem.setAttribute('data-open', 'false');
          if (otherPanel) otherPanel.classList.add('hidden');
        });

        btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        item.setAttribute('data-open', isOpen ? 'false' : 'true');
        panel.classList.toggle('hidden', isOpen);
      });
    });

    // Customer Testimonials Role Filter
    if (els.testimonialFilterButtons) {
      els.testimonialFilterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextFilter = btn.getAttribute('data-testimonial-filter') || 'all';
          state.testimonialFilter = nextFilter;
          renderHomeTestimonials();
        });
      });
    }

    // Cart & Checkout Fulfillment Radio Sync
    function onFulfillmentChange(e) {
      state.deliveryMethod = e.target.value;
      syncFulfillmentRadios();
      if (state.route === 'cart') renderCartPage();
      if (state.route === 'checkout') renderCheckoutPage();
    }
    els.cartFulfillmentRadios.forEach((r) => r.addEventListener('change', onFulfillmentChange));
    els.checkoutFulfillmentRadios.forEach((r) => r.addEventListener('change', onFulfillmentChange));

    // Checkout Form Submission
    if (els.checkoutForm) {
      els.checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = els.checkoutName.value.trim();
        const phone = els.checkoutPhone.value.trim();
        const address = els.checkoutAddress.value.trim();
        const notes = els.checkoutNotes.value.trim();

        if (!name || !phone || (state.deliveryMethod === 'delivery' && !address)) {
          els.checkoutError.textContent =
            state.deliveryMethod === 'delivery'
              ? 'Please enter your full name, phone number, and delivery address.'
              : 'Please enter your full name and phone number for store pickup.';
          els.checkoutError.classList.remove('hidden');
          return;
        }

        els.checkoutError.classList.add('hidden');
        const totals = calculateCartTotals(state.cart, state.deliveryMethod, STORE_INFO);
        state.confirmedOrder = {
          orderRef: generateOrderReference(new Date()),
          customerName: name,
          customerPhone: phone,
          deliveryMethod: state.deliveryMethod,
          customerAddress: address,
          notes: notes,
          items: state.cart.map((i) => Object.assign({}, i)),
          totals: totals,
        };
        state.cart = [];
        saveCart(state.cart);
        syncCartBadges();
        els.checkoutForm.reset();
        renderCheckoutPage();
      });
    }

    // Mobile Nav
    if (els.mobileNavToggle) els.mobileNavToggle.addEventListener('click', openMobileMenu);
    if (els.mobileNavClose) els.mobileNavClose.addEventListener('click', closeMobileMenu);
    if (els.mobileMenu) {
      els.mobileMenu.addEventListener('click', (e) => {
        if (e.target === els.mobileMenu) closeMobileMenu();
      });
    }

    // PDP Modal
    if (els.productModalClose) els.productModalClose.addEventListener('click', closeProductModal);
    if (els.productModalBackdrop) els.productModalBackdrop.addEventListener('click', closeProductModal);
    if (els.pdpQtyDec) {
      els.pdpQtyDec.addEventListener('click', () => {
        if (state.activeQty > 1) {
          state.activeQty -= 1;
          els.pdpQtyVal.textContent = String(state.activeQty);
        }
      });
    }
    if (els.pdpQtyInc) {
      els.pdpQtyInc.addEventListener('click', () => {
        if (state.activeQty < 99) {
          state.activeQty += 1;
          els.pdpQtyVal.textContent = String(state.activeQty);
        }
      });
    }
    if (els.pdpAddBtn) {
      els.pdpAddBtn.addEventListener('click', () => {
        const product = PRODUCTS.find((p) => p.id === state.activeProductId);
        if (!product) return;
        const variant = product.variants[state.activeVariantIndex] || product.variants[0];
        handleAddToCart(product, variant.label, state.activeQty, variant.price, els.pdpImg || els.pdpAddBtn);
        closeProductModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (els.productModal && !els.productModal.classList.contains('hidden')) {
          closeProductModal();
        } else if (els.mobileMenu && !els.mobileMenu.classList.contains('hidden')) {
          closeMobileMenu();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    bindEvents();
    renderHomeFeaturedRail();
    renderHomeTestimonials();
    renderCategoryTabs();
    renderCatalog();
    renderWhatsAppDirectory();
    updateClarityComparison(els.claritySlider ? els.claritySlider.value : 52);
    syncCartBadges();
    if (els.footerYear) els.footerYear.textContent = String(new Date().getFullYear());

    // Resolve initial route cleanly
    navigateTo(resolveRoute(window.location.hash), false);
  });
})();
