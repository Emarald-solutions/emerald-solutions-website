/**
 * Emerald Solutions - Interactive Client Script
 * Water Engineering, Geophysical Survey, Solar Pumping & Filtration
 * Location: Barracks Junction, Ilese, Ijebu, Ogun State
 * Contact: 09013834725 | olaoyedamilola2040@gmail.com
 */

document.addEventListener('DOMContentLoaded', () => {
  initFormValidation();
  initEstimator();
  initMobileNav();
  initProductFilter();
  initProductRailControls();
  initLightbox();
  initFaqAccordion();
  initBackToTop();
  initMotionSystem();
  initHeroWaterShader();
  initLiquidGlassHero();
  initCompareSlider();
  initHeroVideo();
});

/* ==========================================================================
   1. Modern Web Form Validation & ARIA Synchronization
   Based on modern-web-guidance: validate-input-after-interaction
   ========================================================================== */
function initFormValidation() {
  const syncAria = (el) => {
    if (!el || typeof el.getAttribute !== 'function') return;
    if (el.matches(':user-invalid') || el.classList.contains('user-invalid-fallback')) {
      el.setAttribute('aria-invalid', 'true');
    } else if (el.matches(':user-valid') || el.classList.contains('user-valid-fallback')) {
      el.setAttribute('aria-invalid', 'false');
    } else {
      el.removeAttribute('aria-invalid');
    }
  };

  document.addEventListener('blur', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) {
      syncAria(e.target);
    }
  }, true);

  document.addEventListener('input', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) && e.target.hasAttribute('aria-invalid')) {
      syncAria(e.target);
    }
  });

  // WeakMap interaction fallback for older browser environments
  if (!CSS.supports('selector(:user-invalid)')) {
    const dirtyState = new WeakMap();

    const updateFallbackState = (input) => {
      const isValid = input.checkValidity();
      input.classList.toggle('user-invalid-fallback', !isValid);
      input.classList.toggle('user-valid-fallback', isValid);
      input.setAttribute('aria-invalid', isValid ? 'false' : 'true');
    };

    const handleFallbackEvent = (e) => {
      const input = e.target;
      if (!input.checkValidity) return;

      if (e.type === 'input' || e.type === 'change') {
        const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(input, state);
        if (state.hasBlurred) updateFallbackState(input);
      } else if (e.type === 'blur') {
        const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(input, state);
        if (state.hasInteracted) updateFallbackState(input);
      }
    };

    document.addEventListener('blur', handleFallbackEvent, true);
    document.addEventListener('input', handleFallbackEvent);
    document.addEventListener('change', handleFallbackEvent);
  }

  // Handle Main Contact Form Submission
  const contactForm = document.getElementById('consultation-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const name = document.getElementById('client-name').value.trim();
      const phone = document.getElementById('client-phone').value.trim();
      const location = document.getElementById('client-location').value.trim();
      const service = document.getElementById('service-type').value;
      const notes = document.getElementById('client-notes').value.trim();

      const message = `Hello Engr. Olaoye (Emerald Solutions),%0A%0AMy name is *${encodeURIComponent(name)}*.%0APhone: *${encodeURIComponent(phone)}*%0ALocation: *${encodeURIComponent(location)}*%0AService Required: *${encodeURIComponent(service)}*%0A%0A*Project Details:*%0A${encodeURIComponent(notes || 'I would like to request a consultation/quote for reliable water solutions.')}`;
      const whatsappUrl = `https://wa.me/2349013834725?text=${message}`;

      // Show friendly confirmation dialog or trigger WhatsApp
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your project request...');
    });
  }
}

/* ==========================================================================
   2. Interactive Smart Water Project Estimator
   ========================================================================== */
function initEstimator() {
  const form = document.getElementById('water-estimator-form');
  if (!form) return;

  const usageType = document.getElementById('est-usage');
  const depthInput = document.getElementById('est-depth');
  const powerInput = document.getElementById('est-power');
  const needsSurvey = document.getElementById('est-survey');
  const needsFilter = document.getElementById('est-filter');

  const resultCard = document.getElementById('estimator-result');
  const recPump = document.getElementById('rec-pump');
  const recPower = document.getElementById('rec-power');
  const recFilter = document.getElementById('rec-filter');
  const recCable = document.getElementById('rec-cable');
  const recSummary = document.getElementById('rec-summary');
  const btnShareWhatsApp = document.getElementById('btn-share-estimator-wa');

  function calculateRecommendation() {
    const usage = usageType.value;
    const depth = parseInt(depthInput.value, 10) || 120;
    const power = powerInput.value;
    const survey = needsSurvey.checked;
    const filter = needsFilter.checked;

    let pumpHP = '1.0 HP Stainless Submersible Pump';
    let cableSpec = '3 x 2.5mm MART Pure Copper Turkey Submersible Cable';
    let powerSpec = '';
    let filterSpec = 'Standard Sediment Filtration';

    // Pump sizing based on depth and usage
    if (usage === 'residential') {
      if (depth <= 100) {
        pumpHP = '1.0 HP Deep-Well Submersible Pump';
      } else if (depth <= 200) {
        pumpHP = '1.5 HP High-Head Submersible Pump';
        cableSpec = '3 x 2.5mm MART Pure Copper Turkey Submersible Cable';
      } else {
        pumpHP = '2.0 HP Heavy-Duty Submersible Pump';
        cableSpec = '3 x 4.0mm MART Pure Copper Turkey Submersible Cable';
      }
    } else if (usage === 'poultry_farm' || usage === 'agricultural') {
      if (depth <= 120) {
        pumpHP = '1.5 HP High-Volume Submersible Pump';
      } else {
        pumpHP = '2.0 HP - 3.0 HP High-Volume Agricultural Submersible Pump';
        cableSpec = '3 x 4.0mm MART Turkey Submersible Cable + 10mm Ropes';
      }
    } else if (usage === 'commercial') {
      pumpHP = '3.0 HP Multi-Stage Industrial Submersible Pump';
      cableSpec = '3 x 4.0mm / 6.0mm MART Turkey Copper Cable';
    } else if (usage === 'maintenance') {
      pumpHP = 'System Diagnostic, Flush & Pump Overhaul / Replacement';
    }

    // Power setup
    if (power === 'solar') {
      if (usage === 'commercial' || depth > 200) {
        powerSpec = '8x 450W Monocrystalline Panels + 3.0kW MPPT Solar Submersible Inverter';
      } else if (usage === 'poultry_farm') {
        powerSpec = '6x 400W Monocrystalline Panels + 2.2kW MPPT Solar Inverter (Zero monthly power bill)';
      } else {
        powerSpec = '4x 400W Monocrystalline Panels + 1.5kW MPPT Solar Pump Controller';
      }
    } else if (power === 'grid') {
      powerSpec = '220V Single-Phase + Automated Starter Control Box & Digital LED Voltage Monitor (0-220V)';
    } else {
      powerSpec = 'Hybrid System: Solar Inverter with Automatic Grid/Gen Changeover Switch';
    }

    // Filtration setup
    if (filter) {
      if (usage === 'poultry_farm' || usage === 'commercial') {
        filterSpec = 'Dual Heavy-Duty Big-Blue Housing + PPF Cotton Sediment + Activated Carbon Core';
      } else {
        filterSpec = 'So-Safe Inline Single Water Purifier with PPF Cotton Cartridge + Carbon Block';
      }
    } else {
      filterSpec = 'Basic Inline Strainer (Recommend adding So-Safe Purifier for drinking water)';
    }

    recPump.textContent = pumpHP;
    recPower.textContent = powerSpec;
    recFilter.textContent = filterSpec;
    recCable.textContent = cableSpec;

    const summaryText = `Custom configuration for ${usage.replace('_', ' ').toUpperCase()} at approx. ${depth}ft depth: ${pumpHP}, powered by ${powerSpec}. ${survey ? 'Includes Geophysical Site Survey.' : ''}`;
    recSummary.textContent = summaryText;

    // Update WhatsApp Button
    if (btnShareWhatsApp) {
      const waText = `Hello Engr. Olaoye (Emerald Solutions),%0A%0AI used your website Water Project Estimator:%0A- *Property Type:* ${usage}%0A- *Estimated Depth:* ${depth} ft%0A- *Power Type:* ${power}%0A- *Geophysical Survey:* ${survey ? 'Yes, required' : 'Already have data'}%0A- *Recommended Pump:* ${pumpHP}%0A- *Power Solution:* ${powerSpec}%0A- *Filtration:* ${filterSpec}%0A- *Cables/Accessories:* ${cableSpec}%0A%0APlease provide an official cost estimate and site visit date.`;
      btnShareWhatsApp.href = `https://wa.me/2349013834725?text=${waText}`;
    }
  }

  [usageType, depthInput, powerInput, needsSurvey, needsFilter].forEach(elem => {
    if (elem) elem.addEventListener('change', calculateRecommendation);
    if (elem && elem.type === 'range') elem.addEventListener('input', () => {
      document.getElementById('depth-val-display').textContent = `${depthInput.value} ft`;
      calculateRecommendation();
    });
  });

  calculateRecommendation();
}

/* ==========================================================================
   3. Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const closeBtn = document.getElementById('mobile-nav-close');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !mobileMenu) return;

  const openMenu = () => {
    mobileMenu.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    toggleBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
  };

  const closeMenu = () => {
    mobileMenu.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  };

  toggleBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close when clicking outside modal panel
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });
}

/* ==========================================================================
   4. Product Filter Tabs & Responsive Rail
   ========================================================================== */
function initProductFilter() {
  const filterBtns = document.querySelectorAll('.product-filter-btn');
  const productCards = document.querySelectorAll('.product-item');
  const rail = document.getElementById('product-rail');

  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-viridian-700', 'bg-emerald-700', 'text-white', 'shadow');
        b.classList.add('bg-white', 'text-slate-700', 'border', 'border-[#e6e4dc]', 'hover:bg-slate-100');
      });
      btn.classList.add('bg-viridian-700', 'text-white', 'shadow');
      btn.classList.remove('bg-white', 'text-slate-700', 'border', 'border-[#e6e4dc]', 'hover:bg-slate-100');

      const filter = btn.dataset.filter;

      if (rail) {
        rail.scrollLeft = 0;
        if (filter !== 'all') {
          rail.classList.add('product-grid-mode');
        } else {
          rail.classList.remove('product-grid-mode');
        }
      }

      productCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'flex';
          card.classList.add('is-visible');
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   4b. Product Rail Navigation Controls (Smooth Scroll)
   ========================================================================== */
function initProductRailControls() {
  const rail = document.getElementById('product-rail');
  const prevBtn = document.getElementById('product-rail-prev');
  const nextBtn = document.getElementById('product-rail-next');

  if (!rail) return;

  const scrollStep = 360;

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      rail.scrollBy({ left: -scrollStep, behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      rail.scrollBy({ left: scrollStep, behavior: 'smooth' });
    });
  }

  const updateButtons = () => {
    if (prevBtn) {
      const isAtStart = rail.scrollLeft <= 10;
      prevBtn.classList.toggle('opacity-40', isAtStart);
      prevBtn.classList.toggle('pointer-events-none', isAtStart);
    }
    if (nextBtn) {
      const isAtEnd = rail.scrollLeft >= (rail.scrollWidth - rail.clientWidth - 10);
      nextBtn.classList.toggle('opacity-40', isAtEnd);
      nextBtn.classList.toggle('pointer-events-none', isAtEnd);
    }
  };

  rail.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons, { passive: true });
  updateButtons();
}

/* ==========================================================================
   5. Image Lightbox for Official Flyers and Credentials
   ========================================================================== */
function initLightbox() {
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const triggerImages = document.querySelectorAll('[data-lightbox]');

  if (!lightbox || !lightboxImg) return;

  const openLightbox = (src, caption) => {
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Emerald Solutions Equipment & Verification';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('active');
    document.body.classList.add('overflow-hidden');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.classList.remove('overflow-hidden');
    lightboxImg.src = '';
  };

  triggerImages.forEach(img => {
    img.addEventListener('click', () => {
      const src = img.dataset.fullsrc || img.src;
      const caption = img.dataset.caption || img.alt;
      openLightbox(src, caption);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.id === 'lightbox-backdrop') {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });
}

/* ==========================================================================
   6. FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqButtons = document.querySelectorAll('.faq-toggle');

  faqButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const answer = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');

      // Close all others
      faqButtons.forEach(otherBtn => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          if (otherBtn.nextElementSibling) otherBtn.nextElementSibling.classList.add('hidden');
          const otherIcon = otherBtn.querySelector('.faq-icon');
          if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
        }
      });

      // Toggle current
      btn.setAttribute('aria-expanded', !isExpanded);
      if (isExpanded) {
        answer.classList.add('hidden');
        if (icon) icon.style.transform = 'rotate(0deg)';
      } else {
        answer.classList.remove('hidden');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });
}

/* ==========================================================================
   7. Back to Top & Header Scroll Shadow
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');

  let ticking = false;

  function onScroll() {
    const scrollY = window.scrollY;

    // 1. Back to top visibility
    if (scrollY > 400) {
      if (backToTopBtn) backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      if (backToTopBtn) backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
    }

    // 2. Header shadow & frosted glass intensification
    if (header) {
      if (scrollY > 20) {
        header.classList.add('shadow-md', 'bg-white/95');
        header.classList.remove('bg-white/80');
      } else {
        header.classList.remove('shadow-md', 'bg-white/95');
        header.classList.add('bg-white/80');
      }
    }

    // 3. Smooth Header Scroll Progress Indicator
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   Helper: User Toast Notification
   ========================================================================== */
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-24 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium flex items-center gap-3 transition-transform transform translate-y-0 duration-300 border border-slate-700';
  toast.innerHTML = `<span class="text-emerald-400">✓</span> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* ==========================================================================
   8. Motion System (Framer Motion / Motion One Style WAAPI & Reveals)
   Progressive enhancement with natural easing and strict reduced motion
   ========================================================================== */
function initMotionSystem() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // Mark document as motion-ready for progressive styling
  document.documentElement.classList.add('motion-ready');

  const revealElements = document.querySelectorAll('.motion-reveal');
  const cardElements = document.querySelectorAll('#services article, .product-rail-card, #why-us article, #faq details, .compare-container');
  cardElements.forEach(el => el.classList.add('motion-card'));

  if ('IntersectionObserver' in window) {
    // 1. Observe macro sections
    const sectionObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => sectionObserver.observe(el));

    // 2. Observe micro cards with spring-like progressive stagger
    const cardObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, Math.min(idx * 50, 250));
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -30px 0px'
    });

    cardElements.forEach(el => cardObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
    cardElements.forEach(el => el.classList.add('is-visible'));
  }

  // 3. Smooth anchor scrolling helper with exact header clearance
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 88;
        const targetY = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: targetY,
          behavior: 'smooth'
        });
        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, targetId);
        }
      }
    });
  });
}

/* ==========================================================================
   9. 21st Water Slow-Mo Fluid Shader / 3D Subterranean Hydrogeological Scene
   Zero external dependencies, pauses when offscreen, respects reduced motion
   ========================================================================== */
function initHeroWaterShader() {
  const canvas = document.getElementById('hero-water-canvas');
  if (!canvas) return;

  // If Three.js is present, hero-3d-scene.js owns the WebGL context
  if (typeof window.THREE !== 'undefined' && typeof window.initHero3DScene === 'function') {
    // 3D scene architecture is active
    return;
  }

  // Fallback 2D canvas wave generator
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let animationFrameId = null;
  let isRunning = false;
  let step = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Harmonic wave layers (Deep Well Azure & Aquifer Viridian)
  const waves = [
    { wavelength: 0.007, amplitude: 26, speed: 0.012, color: 'rgba(2, 132, 199, 0.22)' },
    { wavelength: 0.005, amplitude: 32, speed: 0.008, color: 'rgba(5, 150, 105, 0.18)' },
    { wavelength: 0.009, amplitude: 18, speed: 0.015, color: 'rgba(56, 189, 248, 0.16)' }
  ];

  function draw() {
    ctx.clearRect(0, 0, width, height);

    waves.forEach((w, index) => {
      ctx.beginPath();
      ctx.moveTo(0, height);

      const baseHeight = height * 0.65 + (index * 20);

      for (let x = 0; x <= width; x += 6) {
        const y = Math.sin(x * w.wavelength + step * w.speed) * w.amplitude +
                  Math.cos(x * (w.wavelength * 0.6) - step * (w.speed * 0.4)) * (w.amplitude * 0.35) +
                  baseHeight;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = w.color;
      ctx.fill();
    });

    if (!prefersReduced) {
      step++;
      animationFrameId = requestAnimationFrame(draw);
    }
  }

  function start() {
    if (!isRunning && !prefersReduced) {
      isRunning = true;
      draw();
    }
  }

  function stop() {
    if (isRunning) {
      isRunning = false;
      cancelAnimationFrame(animationFrameId);
    }
  }

  draw();

  const heroSection = document.getElementById('hero');
  if (heroSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          start();
        } else {
          stop();
        }
      });
    }, { threshold: 0.05 });
    observer.observe(heroSection);
  } else if (!prefersReduced) {
    start();
  }
}

/* ==========================================================================
   9b. Apple-Style Liquid Glass Optical Refraction
   Applies dynamic SVG displacement map and chromatic fringe to hero panels
   ========================================================================== */
function initLiquidGlassHero() {
  if (typeof window.liquidGlass !== 'function') return;

  // 1. Right Hero Consultant Dossier Card
  const consultantCard = document.getElementById('hero-consultant-card');
  if (consultantCard) {
    window.liquidGlass(consultantCard, {
      scale: -85,       // Negative displacement creates subtle magnifying optical bulge
      chroma: 5,        // RGB chromatic fringe at the rim
      border: 0.08,     // Confines refraction to 8% perimeter rim
      mapBlur: 14,      // Smooth curvature of glass edge
      blur: 4,          // Backdrop blur for crystal-clear text readability
      saturate: 1.45    // Enhanced saturation for vibrant water/aquifer background
    });
  }

  // 2. On-Site Rig Operations Live Pill Badge
  const rigBadge = document.getElementById('hero-rig-badge');
  if (rigBadge) {
    window.liquidGlass(rigBadge, {
      scale: -55,
      chroma: 3,
      border: 0.12,
      mapBlur: 8,
      blur: 2,
      saturate: 1.3
    });
  }

  // 3. Technical Groundwork Strip (VES, Copper, Solar, Workshop)
  const groundworkStrip = document.getElementById('hero-groundwork-strip');
  if (groundworkStrip) {
    window.liquidGlass(groundworkStrip, {
      scale: -65,
      chroma: 4,
      border: 0.06,
      mapBlur: 10,
      blur: 3,
      saturate: 1.35
    });
  }
}

/* ==========================================================================
   10. 21st Compare Slider: Filtration Proof Interactive Split
   ========================================================================== */
function initCompareSlider() {
  const container = document.getElementById('compare-container');
  const beforeLayer = document.getElementById('compare-before-layer');
  const handleLine = document.getElementById('compare-handle-line');
  const handleBtn = document.getElementById('compare-handle-btn');

  if (!container || !beforeLayer || !handleLine || !handleBtn) return;

  let isDragging = false;
  let currentPercentage = 50;

  function updatePosition(percentage) {
    currentPercentage = Math.max(0, Math.min(100, percentage));
    beforeLayer.style.width = `${currentPercentage}%`;
    handleLine.style.left = `${currentPercentage}%`;
    handleBtn.setAttribute('aria-valuenow', Math.round(currentPercentage));
  }

  function calculateFromClientX(clientX) {
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    updatePosition(percentage);
  }

  const onPointerDown = (e) => {
    isDragging = true;
    container.classList.add('is-dragging');
    calculateFromClientX(e.clientX);
    container.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    calculateFromClientX(e.clientX);
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    container.classList.remove('is-dragging');
    try {
      container.releasePointerCapture(e.pointerId);
    } catch {
      // noop
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointercancel', onPointerUp);

  handleBtn.addEventListener('keydown', (e) => {
    const step = 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      updatePosition(currentPercentage - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      updatePosition(currentPercentage + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      updatePosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      updatePosition(100);
    }
  });

  updatePosition(50);
}

/* ==========================================================================
   11. Hero Background Video Controller & Performance Optimization
   Supports manual toggle, intersection observation (pauses when out of view),
   and prefers-reduced-motion compliance.
   ========================================================================== */
function initHeroVideo() {
  const toggleBtn = document.getElementById('hero-motion-toggle');
  const toggleText = document.getElementById('hero-motion-toggle-text');
  const pauseIcon = document.getElementById('motion-toggle-icon-pause');
  const playIcon = document.getElementById('motion-toggle-icon-play');

  if (!toggleBtn) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateButtonUI(isPaused) {
    if (isPaused) {
      if (pauseIcon) pauseIcon.classList.add('hidden');
      if (playIcon) playIcon.classList.remove('hidden');
      if (toggleText) toggleText.textContent = 'Play animation';
      toggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      if (pauseIcon) pauseIcon.classList.remove('hidden');
      if (playIcon) playIcon.classList.add('hidden');
      if (toggleText) toggleText.textContent = 'Pause animation';
      toggleBtn.setAttribute('aria-pressed', 'false');
    }
  }

  if (prefersReduced) {
    updateButtonUI(true);
  }

  toggleBtn.addEventListener('click', () => {
    const sceneCtrl = window.hero3DScene;
    if (!sceneCtrl) return;
    if (sceneCtrl.isPaused()) {
      sceneCtrl.resume();
      updateButtonUI(false);
    } else {
      sceneCtrl.pause();
      updateButtonUI(true);
    }
  });
}
