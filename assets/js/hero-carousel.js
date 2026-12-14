/**
 * Emerald Solutions — Curved Cylindrical Product Carousel & Web Animations Entrance
 * Vanilla JS · Driven by Web Animations clock + 1:1 pointer drag with momentum coast.
 */
(function () {
  'use strict';

  const math = window.EmeraldCarouselMath;
  const catalog = window.EMERALD_CATALOG;
  const logic = window.EmeraldStoreLogic;
  if (!math || !catalog || !logic) return;

  const {
    DEFAULT_CONFIG,
    computeCylinderCardGeometry,
    buildRoundedQuadPath,
    applyMomentumStep,
  } = math;

  const SHOWCASE_ITEMS = [
    { id: 'pumping-machine-copper-aluminum', shortName: 'Surface Pump' },
    { id: 'big-blue-filter-housing', shortName: 'Big Blue Filter' },
    { id: 'high-head-pressure-pump', shortName: 'Pressure Pump' },
    { id: 'ceramic-water-purifier', shortName: 'Ceramic Purifier' },
    { id: 'automatic-booster-pump', shortName: 'Booster Pump' },
    { id: 'pump-control-box', shortName: 'Control Box' },
    { id: 'inline-chlorine-feeder', shortName: 'Chlorine Feeder' },
    { id: 'submersible-pump-set', shortName: 'Submersible Pump' },
    { id: 'digital-voltage-protector', shortName: 'Voltage Guard' },
    { id: 'so-safe-single-filter', shortName: 'Single Filter' },
  ];

  // Bright sage-mint studio backdrops so every curved card silhouette pops against #F5F8EF
  const CARD_BACKDROPS = [
    'linear-gradient(180deg, #e8f2dc 0%, #d4e5c0 100%)',
    'linear-gradient(180deg, #e3efd4 0%, #cde0b6 100%)',
    'linear-gradient(180deg, #eaf3df 0%, #d7e7c5 100%)',
    'linear-gradient(180deg, #e4f0d6 0%, #cfe2b9 100%)',
    'linear-gradient(180deg, #e6f1d9 0%, #d2e4be 100%)',
  ];

  const reducedMotionQuery =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  function runEntranceAnimations() {
    if (prefersReducedMotion()) return;
    if (typeof Element.prototype.animate !== 'function') return;

    const easeOutExpo = 'cubic-bezier(0.16, 1, 0.3, 1)';
    const easeBack = 'cubic-bezier(0.22, 1.2, 0.36, 1)';

    const nav = document.querySelector('[data-anim="nav"]');
    if (nav) {
      nav.animate(
        [
          { opacity: 0, transform: 'translateY(-14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 480, easing: easeOutExpo, fill: 'backwards' }
      );
    }

    const badge = document.querySelector('[data-anim="badge"]');
    if (badge) {
      badge.classList.remove('hero-badge-pulse');
      const pop = badge.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(0.88)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 480, delay: 90, easing: easeBack, fill: 'backwards' }
      );
      pop.onfinish = () => {
        badge.classList.add('hero-badge-pulse');
      };
    }

    const headlineLines = document.querySelectorAll('[data-anim="headline-line"]');
    headlineLines.forEach((line, idx) => {
      line.animate(
        [
          { opacity: 0, transform: 'translateY(26px)', filter: 'blur(9px)' },
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
        ],
        {
          duration: 640,
          delay: 150 + idx * 110,
          easing: easeOutExpo,
          fill: 'backwards',
        }
      );
    });

    const subline = document.querySelector('[data-anim="subline"]');
    if (subline) {
      subline.animate(
        [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 520, delay: 320, easing: easeOutExpo, fill: 'backwards' }
      );
    }

    const carousel = document.querySelector('[data-anim="carousel"]');
    if (carousel) {
      carousel.animate(
        [
          { opacity: 0, transform: 'translateY(30px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 640, delay: 380, easing: easeOutExpo, fill: 'backwards' }
      );
    }

    const cta = document.querySelector('[data-anim="cta"]');
    if (cta) {
      cta.animate(
        [
          { opacity: 0, transform: 'translateY(12px) scale(0.9)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 520, delay: 500, easing: easeBack, fill: 'backwards' }
      );
    }

    const strokePaths = document.querySelectorAll('[data-anim-stroke]');
    strokePaths.forEach((pathEl, idx) => {
      try {
        const len = Math.ceil(pathEl.getTotalLength());
        pathEl.style.strokeDasharray = `${len}`;
        pathEl.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          {
            duration: 680,
            delay: 580 + idx * 90,
            easing: easeOutExpo,
            fill: 'backwards',
          }
        );
      } catch {
        // ignore if element is hidden
      }
    });

    const notes = document.querySelectorAll('[data-anim="note"]');
    notes.forEach((note, idx) => {
      note.animate(
        [
          { opacity: 0, transform: note.dataset.noteTransformFrom || 'translateY(8px)' },
          { opacity: 1, transform: note.dataset.noteTransformTo || 'translateY(0)' },
        ],
        {
          duration: 460,
          delay: 720 + idx * 80,
          easing: easeOutExpo,
          fill: 'backwards',
        }
      );
    });
  }

  function initHeroCarousel() {
    const stage = document.getElementById('curved-reel-stage');
    if (!stage) return;

    const showcaseList = SHOWCASE_ITEMS.map((entry) => {
      const product = catalog.PRODUCTS.find((p) => p.id === entry.id);
      return product ? { product, shortName: entry.shortName } : null;
    }).filter(Boolean);

    // Build 10 tall showcase card elements
    stage.textContent = '';
    const cardNodes = showcaseList.slice(0, 10).map(({ product, shortName }, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'reel-cylinder-card';
      card.dataset.productId = product.id;
      card.setAttribute('aria-label', `${product.name}, ${logic.formatNaira(product.price)}. Tap to view details.`);
      card.style.background = CARD_BACKDROPS[index % CARD_BACKDROPS.length];

      // Living image container (gentle breathing float when motion is allowed)
      const mediaWrap = document.createElement('div');
      mediaWrap.className = 'reel-card-media';
      mediaWrap.style.setProperty('--reel-phase', `${(index * -0.75).toFixed(2)}s`);

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.name;
      img.draggable = false;
      img.loading = 'eager';
      img.referrerPolicy = 'no-referrer';
      img.className = 'reel-card-img';
      mediaWrap.appendChild(img);

      // Soft bottom caption gradient + product info
      const caption = document.createElement('div');
      caption.className = 'reel-card-caption';

      const iconCircle = document.createElement('span');
      iconCircle.className = 'reel-card-badge-icon';
      iconCircle.setAttribute('aria-hidden', 'true');
      iconCircle.innerHTML =
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path stroke-linecap="round" stroke-linejoin="round" d="M10 4.5v11M4.5 10h11"/></svg>';

      const textGroup = document.createElement('span');
      textGroup.className = 'reel-card-text';

      const nameEl = document.createElement('span');
      nameEl.className = 'reel-card-name';
      nameEl.textContent = shortName;

      const priceEl = document.createElement('span');
      priceEl.className = 'reel-card-price tabular-nums';
      priceEl.textContent = logic.formatNaira(product.price);

      textGroup.appendChild(nameEl);
      textGroup.appendChild(priceEl);
      caption.appendChild(iconCircle);
      caption.appendChild(textGroup);

      card.appendChild(mediaWrap);
      card.appendChild(caption);
      stage.appendChild(card);

      return { el: card, product, index };
    });

    // Long-running Web Animations clock with monotonic performance.now() fallback
    let clockAnim = null;
    if (typeof document.documentElement.animate === 'function') {
      try {
        clockAnim = document.documentElement.animate(
          { '--reel-clock': ['0', '1'] },
          { duration: 1e9, iterations: Infinity }
        );
      } catch {
        clockAnim = null;
      }
    }

    let stageWidth = stage.clientWidth || window.innerWidth || 1440;
    let isMobileMode = window.innerWidth <= 820;
    let scale = 1;
    let activeConfig = DEFAULT_CONFIG;

    function updateMetrics() {
      stageWidth = stage.clientWidth || window.innerWidth || 1440;
      isMobileMode = window.innerWidth <= 820;
      if (isMobileMode) {
        scale = stageWidth / 640;
        const virtualH = Math.max(320, 252 / Math.max(scale, 0.35));
        activeConfig = Object.assign({}, DEFAULT_CONFIG, {
          centerX: 320,
          radiusNorm: 360,
          pitch: 176,
          baseWidth: 152,
          edgeWidthGain: 34,
          pushStrength: 0.08,
          baseHeight: 238,
          edgeHeightGain: 74,
          edgeHeightExp: 2.5,
          centerY: virtualH * 0.52,
          archLift: 10,
          cornerRadius: 14,
          autoSpeed: 42,
        });
      } else {
        const virtualWidth = 1440;
        scale = stageWidth / virtualWidth;
        const stageHeightPx = stage.clientHeight || 360;
        const virtualH = stageHeightPx / Math.max(scale, 0.25);
        activeConfig = Object.assign({}, DEFAULT_CONFIG, {
          centerX: 720,
          radiusNorm: 706,
          pitch: 196,
          baseWidth: 170,
          edgeWidthGain: 48,
          pushStrength: 0.083,
          baseHeight: 262,
          edgeHeightGain: 86,
          edgeHeightExp: 2.6,
          centerY: virtualH * 0.515,
          archLift: 12,
          cornerRadius: 15,
          autoSpeed: 50,
        });
      }
    }

    updateMetrics();

    // State: scrollOffset shifts cards right -> left (negative direction)
    let scrollOffset = 0;
    let velocity = 0; // virtual units / sec
    let isDragging = false;
    let dragPointerId = null;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let totalDragPx = 0;
    let suppressClickUntil = 0;
    let lastClockMs =
      clockAnim && typeof clockAnim.currentTime === 'number'
        ? clockAnim.currentTime
        : performance.now();
    let lastPerfMs = performance.now();

    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragPointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerTime = performance.now();
      totalDragPx = 0;
      velocity = 0;
      stage.classList.add('is-grabbing');
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== dragPointerId) return;
      const now = performance.now();
      const dxPx = e.clientX - lastPointerX;
      const dtSec = Math.max(0.004, (now - lastPointerTime) / 1000);
      totalDragPx += Math.abs(dxPx);

      const dxVirtual = dxPx / Math.max(scale, 0.2);
      scrollOffset += dxVirtual;

      // Exponentially smoothed release velocity (virtual units / sec)
      const instantV = dxVirtual / dtSec;
      velocity = velocity * 0.45 + instantV * 0.55;

      lastPointerX = e.clientX;
      lastPointerTime = now;
    });

    function endDrag(e) {
      if (!isDragging || e.pointerId !== dragPointerId) return;
      isDragging = false;
      dragPointerId = null;
      stage.classList.remove('is-grabbing');
      if (totalDragPx > 8) {
        suppressClickUntil = performance.now() + 260;
      }
      totalDragPx = 0;
      velocity = Math.max(-2200, Math.min(2200, velocity));
    }

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // Click handler opens product detail modal unless user was dragging
    cardNodes.forEach(({ el, product }) => {
      el.addEventListener('click', (e) => {
        if (performance.now() < suppressClickUntil) {
          e.preventDefault();
          return;
        }
        window.dispatchEvent(
          new CustomEvent('emerald:open-product', { detail: { productId: product.id } })
        );
      });
    });

    function renderFrame(rafTime) {
      const nowPerf = typeof rafTime === 'number' ? rafTime : performance.now();
      const clockNow =
        clockAnim && typeof clockAnim.currentTime === 'number'
          ? clockAnim.currentTime
          : nowPerf;

      let dtMs = clockNow - lastClockMs;
      if (dtMs <= 0) {
        dtMs = nowPerf - lastPerfMs;
      }
      lastClockMs = clockNow;
      lastPerfMs = nowPerf;
      const dt = Math.max(0, Math.min(0.05, dtMs / 1000));

      const homePage = document.getElementById('page-home');
      const isVisible = homePage && !homePage.classList.contains('hidden');

      if (isVisible) {
        if (!isDragging) {
          if (Math.abs(velocity) > 0.5) {
            const step = applyMomentumStep(velocity, dt);
            scrollOffset += step.deltaOffset;
            velocity = step.velocity;
          }
          if (!prefersReducedMotion()) {
            scrollOffset -= activeConfig.autoSpeed * dt;
          }
        }

        const totalSpan = activeConfig.cardCount * activeConfig.pitch;
        if (Math.abs(scrollOffset) > totalSpan * 10) {
          scrollOffset = scrollOffset % totalSpan;
        }

        const marginPx = 60;
        for (let i = 0; i < cardNodes.length; i += 1) {
          const item = cardNodes[i];
          const rawT = i * activeConfig.pitch + scrollOffset;
          const geom = computeCylinderCardGeometry(rawT, activeConfig);

          const leftPx = geom.boxLeft * scale;
          const topPx = geom.boxTop * scale;
          const widthPx = geom.boxWidth * scale;
          const heightPx = geom.boxHeight * scale;

          const offscreen =
            leftPx + widthPx < -marginPx || leftPx > stageWidth + marginPx;

          if (offscreen) {
            item.el.style.visibility = 'hidden';
            continue;
          }

          item.el.style.visibility = 'visible';
          item.el.style.width = `${widthPx.toFixed(2)}px`;
          item.el.style.height = `${heightPx.toFixed(2)}px`;
          item.el.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${topPx.toFixed(2)}px, 0)`;
          item.el.style.clipPath = buildRoundedQuadPath(
            geom.localPts,
            activeConfig.cornerRadius,
            scale
          );
          item.el.style.zIndex = String(10 + Math.round(geom.d * 20));
        }

        stage.dataset.scrollOffset = scrollOffset.toFixed(1);
      }

      window.requestAnimationFrame(renderFrame);
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(updateMetrics, 80);
    });

    window.__EMERALD_CAROUSEL__ = {
      resize: updateMetrics,
      getOffset: () => scrollOffset,
      nudge: (deltaVirtual) => {
        scrollOffset += Number(deltaVirtual) || 0;
      },
    };

    window.requestAnimationFrame(renderFrame);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroCarousel();
    runEntranceAnimations();
  });
})();
