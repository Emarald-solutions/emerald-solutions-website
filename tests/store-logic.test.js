const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PRODUCTS, STORE_INFO, WHATSAPP_DESKS, TESTIMONIALS } = require('../assets/js/store-data.js');
const {
  formatNaira,
  filterAndSortProducts,
  filterTestimonials,
  computeFlyToCartArc,
  addToCart,
  updateCartItemQty,
  removeFromCart,
  calculateCartTotals,
  buildWhatsAppOrderUrl,
  buildWhatsAppDeskUrl,
  resolveRoute,
} = require('../assets/js/store-logic.js');

test('formatNaira formats amounts with comma separators', () => {
  assert.equal(formatNaira(0), '₦0');
  assert.equal(formatNaira(8500), '₦8,500');
  assert.equal(formatNaira(135000), '₦135,000');
  assert.equal(formatNaira(1250000), '₦1,250,000');
});

test('catalog includes all 18 products covering every requested hardware item with valid local image files', () => {
  assert.equal(PRODUCTS.length, 18);

  const requiredQueries = [
    'Single Water Filter',
    'Big Blue',
    'String, Sediment',
    'Ceramic Water Purifier',
    'Faucet',
    'Chlorine Feeder',
    'Chlorine Tablets',
    'Household Chlorine',
    'TDS',
    'Float Switch',
    'Copper & Aluminum',
    'Pressure Pump',
    'Automatic Pump Control',
    'Booster Pump',
    'Voltage Protector',
    'Surge Protector',
    'Control Box',
  ];

  requiredQueries.forEach((q) => {
    const matches = filterAndSortProducts(PRODUCTS, { query: q });
    assert.ok(matches.length >= 1, `Expected catalog search for "${q}" to match at least 1 product`);
  });

  // Verify every product image file exists on disk
  PRODUCTS.forEach((p) => {
    const absPath = path.resolve(__dirname, '..', p.image);
    assert.ok(fs.existsSync(absPath), `Missing image asset for ${p.id}: ${p.image}`);
  });
});

test('filterAndSortProducts filters by category, search query, and sorts by price', () => {
  const filtersOnly = filterAndSortProducts(PRODUCTS, { category: 'filters' });
  assert.equal(filtersOnly.length, 5);
  assert.ok(filtersOnly.every((p) => p.category === 'filters'));

  const searchResult = filterAndSortProducts(PRODUCTS, { query: 'Big Blue' });
  assert.ok(searchResult.some((p) => p.id === 'big-blue-filter-housing'));

  const ascending = filterAndSortProducts(PRODUCTS, { sort: 'price-asc' });
  assert.ok(ascending[0].price <= ascending[ascending.length - 1].price);

  const descending = filterAndSortProducts(PRODUCTS, { sort: 'price-desc' });
  assert.ok(descending[0].price >= descending[descending.length - 1].price);
});

test('cart operations merge matching variants, keep distinct variants separate, and handle removal', () => {
  const pump = PRODUCTS.find((p) => p.id === 'pumping-machine-copper-aluminum');
  let cart = [];
  cart = addToCart(cart, pump, '0.5 HP Pure Copper', 1, 72000);
  cart = addToCart(cart, pump, '0.5 HP Pure Copper', 2, 72000);
  cart = addToCart(cart, pump, '0.5 HP Aluminum Winding', 1, 62000);

  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[1].quantity, 1);

  cart = updateCartItemQty(cart, cart[1].key, -1);
  assert.equal(cart.length, 1);

  cart = removeFromCart(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals applies pickup free, delivery fee below threshold, and free delivery above threshold', () => {
  const filter = PRODUCTS.find((p) => p.id === 'so-safe-single-filter');
  const smallCart = addToCart([], filter, 'Single Filter + 1 Core', 1, 38500);

  const pickupTotals = calculateCartTotals(smallCart, 'pickup', STORE_INFO);
  assert.equal(pickupTotals.subtotal, 38500);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.total, 38500);

  const deliveryTotals = calculateCartTotals(smallCart, 'delivery', STORE_INFO);
  assert.equal(deliveryTotals.deliveryFee, 4500);
  assert.equal(deliveryTotals.total, 43000);
  assert.equal(deliveryTotals.qualifiesFreeDelivery, false);

  const subPump = PRODUCTS.find((p) => p.id === 'submersible-pump-set');
  const largeCart = addToCart([], subPump, '1.5 HP Complete Set', 1, 168000);
  const freeDeliveryTotals = calculateCartTotals(largeCart, 'delivery', STORE_INFO);
  assert.equal(freeDeliveryTotals.deliveryFee, 0);
  assert.equal(freeDeliveryTotals.total, 168000);
  assert.equal(freeDeliveryTotals.qualifiesFreeDelivery, true);
});

test('buildWhatsAppOrderUrl encodes order ref, items, and totals cleanly', () => {
  const filter = PRODUCTS.find((p) => p.id === 'so-safe-single-filter');
  const items = addToCart([], filter, 'Single Filter + 1 Core', 2, 38500);
  const totals = calculateCartTotals(items, 'delivery', STORE_INFO);
  const url = buildWhatsAppOrderUrl(
    {
      orderRef: 'ES-4821',
      customerName: 'Tunde Adeyemi',
      customerPhone: '08012345678',
      deliveryMethod: 'delivery',
      customerAddress: 'Ijebu-Ode',
      items,
      totals,
      notes: 'Call on arrival',
    },
    STORE_INFO.whatsappNumber
  );

  assert.ok(url.startsWith('https://wa.me/2349013834725?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('ES-4821'));
  assert.ok(decoded.includes('2x Single Water Filter (So-Safe 10")'));
  assert.ok(decoded.includes('₦81,500'));
});

test('buildWhatsAppDeskUrl builds pre-filled WhatsApp directory URLs for every desk', () => {
  assert.ok(Array.isArray(WHATSAPP_DESKS) && WHATSAPP_DESKS.length >= 5);
  WHATSAPP_DESKS.forEach((desk) => {
    const url = buildWhatsAppDeskUrl(desk, STORE_INFO.whatsappNumber);
    assert.ok(url.startsWith('https://wa.me/2349013834725?text='));
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    assert.equal(decoded, desk.prefill);
  });
});

test('resolveRoute normalizes hash paths to valid pages and falls back to home', () => {
  assert.equal(resolveRoute(''), 'home');
  assert.equal(resolveRoute('#/home'), 'home');
  assert.equal(resolveRoute('#/catalogue'), 'catalogue');
  assert.equal(resolveRoute('#/cart'), 'cart');
  assert.equal(resolveRoute('#/checkout'), 'checkout');
  assert.equal(resolveRoute('#/whatsapp'), 'whatsapp');
  assert.equal(resolveRoute('#/CATALOGUE?cat=pumps'), 'catalogue');
  assert.equal(resolveRoute('#/unknown-page'), 'home');
});

test('filterTestimonials returns Ogun State homeowner and estate plumber reviews cleanly', () => {
  assert.ok(Array.isArray(TESTIMONIALS) && TESTIMONIALS.length === 6);
  const all = filterTestimonials(TESTIMONIALS, 'all');
  const homeowners = filterTestimonials(TESTIMONIALS, 'homeowner');
  const plumbers = filterTestimonials(TESTIMONIALS, 'plumber');

  assert.equal(all.length, 6);
  assert.equal(homeowners.length, 3);
  assert.equal(plumbers.length, 3);
  assert.ok(homeowners.every((t) => t.roleType === 'homeowner'));
  assert.ok(plumbers.every((t) => t.roleType === 'plumber'));
});

test('computeFlyToCartArc creates a smooth upward arc landing cleanly on the cart counter', () => {
  const startRect = { left: 200, top: 520, width: 220, height: 160 };
  const endRect = { left: 1320, top: 22, width: 24, height: 20 };

  const arc = computeFlyToCartArc(startRect, endRect, { steps: 20 });
  assert.equal(arc.keyframes.length, 21);
  assert.ok(arc.durationMs >= 540 && arc.durationMs <= 760);

  const first = arc.keyframes[0];
  const mid = arc.keyframes[10];
  const last = arc.keyframes[arc.keyframes.length - 1];

  // Starts at origin and lands accurately at target center offset
  assert.equal(first.dx, 0);
  assert.equal(first.dy, 0);
  assert.equal(first.scale, 1);
  assert.ok(Math.abs(last.dx - (arc.endX - arc.startX)) < 0.05);
  assert.ok(Math.abs(last.dy - (arc.endY - arc.startY)) < 0.05);
  assert.ok(last.scale <= 0.25);

  // Midpoint bows above the straight-line midpoint to form an arc
  const straightMidDy = (arc.endY - arc.startY) * 0.5;
  assert.ok(mid.dy < straightMidDy - 25, `Expected mid.dy (${mid.dy}) to arc above straight line (${straightMidDy})`);
});
