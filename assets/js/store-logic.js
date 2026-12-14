/**
 * Emerald Solutions - Pure E-Commerce Store Logic (UMD for Browser + Node tests)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EmeraldStoreLogic = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function formatNaira(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return '₦' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function filterAndSortProducts(products, options) {
    const opts = options || {};
    const category = opts.category || 'all';
    const query = (opts.query || '').trim().toLowerCase();
    const sort = opts.sort || 'featured';

    const filtered = products.filter(function (item) {
      const matchesCategory = category === 'all' || item.category === category;
      if (!matchesCategory) return false;
      if (!query) return true;
      const haystack = [
        item.name,
        item.categoryLabel,
        item.shortSpec,
        item.description,
        item.sku,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    const sorted = filtered.slice();
    if (sort === 'price-asc') {
      sorted.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (sort === 'price-desc') {
      sorted.sort(function (a, b) {
        return b.price - a.price;
      });
    } else {
      sorted.sort(function (a, b) {
        return (a.featuredOrder || 0) - (b.featuredOrder || 0);
      });
    }

    return sorted;
  }

  function makeCartKey(productId, variantLabel) {
    return productId + '::' + (variantLabel || 'default');
  }

  function addToCart(cart, product, variantLabel, quantity, unitPrice) {
    const qty = Math.max(1, Math.min(99, parseInt(quantity, 10) || 1));
    const chosenVariant =
      variantLabel ||
      (product.variants && product.variants.length ? product.variants[0].label : 'Standard');
    const resolvedPrice =
      typeof unitPrice === 'number' && !Number.isNaN(unitPrice)
        ? unitPrice
        : product.price;
    const key = makeCartKey(product.id, chosenVariant);

    const next = cart.map(function (entry) {
      return Object.assign({}, entry);
    });

    const existing = next.find(function (entry) {
      return entry.key === key;
    });

    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + qty);
    } else {
      next.push({
        key: key,
        productId: product.id,
        sku: product.sku,
        name: product.name,
        image: product.image,
        variant: chosenVariant,
        unitPrice: resolvedPrice,
        quantity: qty,
      });
    }

    return next;
  }

  function updateCartItemQty(cart, key, delta) {
    const next = [];
    for (let i = 0; i < cart.length; i++) {
      const item = cart[i];
      if (item.key !== key) {
        next.push(Object.assign({}, item));
      } else {
        const updatedQty = item.quantity + delta;
        if (updatedQty > 0) {
          next.push(Object.assign({}, item, { quantity: Math.min(99, updatedQty) }));
        }
      }
    }
    return next;
  }

  function removeFromCart(cart, key) {
    return cart.filter(function (item) {
      return item.key !== key;
    });
  }

  function calculateCartTotals(cart, deliveryMethod, config) {
    const cfg = Object.assign(
      { freeDeliveryThreshold: 150000, standardDeliveryFee: 4500 },
      config || {}
    );

    let itemCount = 0;
    let subtotal = 0;

    for (let i = 0; i < cart.length; i++) {
      const qty = Math.max(0, cart[i].quantity || 0);
      itemCount += qty;
      subtotal += qty * (cart[i].unitPrice || 0);
    }

    let deliveryFee = 0;
    if (deliveryMethod === 'delivery' && subtotal > 0) {
      deliveryFee = subtotal >= cfg.freeDeliveryThreshold ? 0 : cfg.standardDeliveryFee;
    }

    return {
      itemCount: itemCount,
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      total: subtotal + deliveryFee,
      qualifiesFreeDelivery: subtotal >= cfg.freeDeliveryThreshold,
      remainingForFreeDelivery: Math.max(0, cfg.freeDeliveryThreshold - subtotal),
    };
  }

  function generateOrderReference(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    const suffix = String(d.getTime()).slice(-4);
    return 'ES-' + suffix;
  }

  function buildWhatsAppOrderUrl(order, whatsappNumber) {
    const phone = whatsappNumber || '2349013834725';
    const lines = [
      'Hello Emerald Solutions, I just placed an order on your store:',
      '',
      'Order Ref: ' + order.orderRef,
      'Customer: ' + order.customerName,
      'Phone: ' + order.customerPhone,
      'Fulfillment: ' +
        (order.deliveryMethod === 'pickup'
          ? 'Store Pickup (Barracks Junction, Ilese)'
          : 'Doorstep Delivery — ' + order.customerAddress),
      '',
      'Items:',
    ];

    order.items.forEach(function (item) {
      lines.push(
        '- ' +
          item.quantity +
          'x ' +
          item.name +
          ' (' +
          item.variant +
          ') — ' +
          formatNaira(item.unitPrice * item.quantity)
      );
    });

    lines.push('');
    lines.push('Subtotal: ' + formatNaira(order.totals.subtotal));
    lines.push(
      'Delivery: ' +
        (order.totals.deliveryFee === 0 ? 'Free' : formatNaira(order.totals.deliveryFee))
    );
    lines.push('Total: ' + formatNaira(order.totals.total));

    if (order.notes) {
      lines.push('');
      lines.push('Note: ' + order.notes);
    }

    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  const VALID_ROUTES = ['home', 'catalogue', 'cart', 'checkout', 'whatsapp'];

  function resolveRoute(hashString) {
    const cleaned = String(hashString || '')
      .replace(/^#\/?/, '')
      .split('?')[0]
      .trim()
      .toLowerCase();
    if (VALID_ROUTES.indexOf(cleaned) !== -1) {
      return cleaned;
    }
    return 'home';
  }

  function buildWhatsAppDeskUrl(desk, whatsappNumber) {
    const phone = whatsappNumber || '2349013834725';
    const message =
      (desk && desk.prefill) ||
      'Hello Emerald Solutions, I would like to inquire about water pump accessories and filters.';
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  }

  function filterTestimonials(testimonials, roleType) {
    const list = Array.isArray(testimonials) ? testimonials : [];
    const role = (roleType || 'all').trim().toLowerCase();
    if (role === 'all') return list.slice();
    return list.filter(function (entry) {
      return entry.roleType === role;
    });
  }

  function computeFlyToCartArc(startRect, endRect, options) {
    const opts = options || {};
    const steps = Math.max(8, Math.min(36, parseInt(opts.steps, 10) || 18));

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    const totalDx = endX - startX;
    const totalDy = endY - startY;
    const distance = Math.hypot(totalDx, totalDy);

    // Compute an elevated quadratic Bezier control point so the thumbnail arcs gracefully
    const arcLift = Math.max(72, Math.min(220, distance * 0.28));
    const controlX = startX + totalDx * 0.44;
    const rawControlY = Math.min(startY, endY) - arcLift;
    const controlY = Math.max(18, rawControlY);

    const durationMs = Math.round(Math.max(540, Math.min(760, 460 + distance * 0.24)));
    const tiltDir = totalDx >= 0 ? 1 : -1;

    const keyframes = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // Smooth ease-in-out cubic progression along the curve
      const t = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const inv = 1 - t;

      const x = inv * inv * startX + 2 * inv * t * controlX + t * t * endX;
      const y = inv * inv * startY + 2 * inv * t * controlY + t * t * endY;

      // Subtle launch lift pop, then graceful shrink into the cart counter
      const launchBoost = Math.sin(Math.min(1, u * 3.2) * Math.PI) * 0.08 * (1 - u);
      const baseScale = 1 - 0.8 * Math.pow(t, 1.15);
      const scale = Number(Math.max(0.18, baseScale + launchBoost).toFixed(3));
      const rotate = Number((Math.sin(t * Math.PI) * 10 * tiltDir).toFixed(2));
      const opacity = u < 0.78 ? 1 : Number(Math.max(0.15, 1 - ((u - 0.78) / 0.22) * 0.85).toFixed(3));

      keyframes.push({
        offset: Number(u.toFixed(4)),
        dx: Number((x - startX).toFixed(2)),
        dy: Number((y - startY).toFixed(2)),
        scale: scale,
        rotate: rotate,
        opacity: opacity,
      });
    }

    return {
      startX: startX,
      startY: startY,
      endX: endX,
      endY: endY,
      controlX: controlX,
      controlY: controlY,
      distance: Math.round(distance),
      durationMs: durationMs,
      keyframes: keyframes,
    };
  }

  return {
    formatNaira: formatNaira,
    filterAndSortProducts: filterAndSortProducts,
    filterTestimonials: filterTestimonials,
    computeFlyToCartArc: computeFlyToCartArc,
    makeCartKey: makeCartKey,
    addToCart: addToCart,
    updateCartItemQty: updateCartItemQty,
    removeFromCart: removeFromCart,
    calculateCartTotals: calculateCartTotals,
    generateOrderReference: generateOrderReference,
    buildWhatsAppOrderUrl: buildWhatsAppOrderUrl,
    buildWhatsAppDeskUrl: buildWhatsAppDeskUrl,
    resolveRoute: resolveRoute,
  };
});
