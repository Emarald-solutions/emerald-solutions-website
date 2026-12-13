/**
 * hero-3d-scene.js — Subterranean Hydrogeological 3D Scene Architecture
 * Emerald Solutions | Groundwater Exploration & Rig Borehole Visualization
 * 
 * Powered by Three.js (r128).
 * Features:
 *   1. Subterranean Aquifer Geological Strata (undulating dual-mesh topography & fracture zones)
 *   2. Procedural Borehole Column Architecture (drill casing, glowing depth rings, slotted intake screen)
 *   3. Hydraulic Groundwater Stream (1,000+ buoyant hydro-particles migrating along drawdown vectors)
 *   4. VES Sounding Pulse (concentric resistivity waves expanding through geological strata)
 *   5. Interactive Mouse Parallax with smooth lerp dampening
 *   6. 60 FPS performance lifecycle with IntersectionObserver pause & reduced-motion fallback
 */

(function (global) {
  'use strict';

  function initHero3DScene() {
    const canvas = document.getElementById('hero-water-canvas');
    if (!canvas) return;

    if (typeof THREE === 'undefined') {
      console.warn('[Hero3DScene] Three.js not loaded. Skipping 3D initialization.');
      return;
    }

    // Check WebGL availability
    try {
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        console.warn('[Hero3DScene] WebGL not supported on this device.');
        return;
      }
    } catch (e) {
      return;
    }

    const heroSection = document.getElementById('hero');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Dimensions & DPR
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || (heroSection ? heroSection.clientHeight : 700);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(dpr);

    // Scene & Camera
    const scene = new THREE.Scene();
    // Gentle fog to softly blend deep horizons without muting foreground objects
    scene.fog = new THREE.FogExp2(0x0a1926, 0.015);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 2, 20);

    // Mouse Parallax tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 2;

    function onMouseMove(e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = mouseX * 2.4;
      targetY = 2 - mouseY * 1.5;
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // -------------------------------------------------------------------------
    // 1. Geological Aquifer Strata (Dual Mesh: Bedrock Shading + Vibrant Viridian Wireframe)
    // -------------------------------------------------------------------------
    const strataWidth = 85;
    const strataDepth = 55;
    const strataSegX = 48;
    const strataSegY = 36;
    const strataGeom = new THREE.PlaneGeometry(strataWidth, strataDepth, strataSegX, strataSegY);

    const posAttr = strataGeom.attributes.position;
    const baseZ = new Float32Array(posAttr.count);

    for (let i = 0; i < posAttr.count; i++) {
      const u = posAttr.getX(i);
      const v = posAttr.getY(i);
      // Realistic geological subterranean fracture topology with prominent elevation folds
      const elevation =
        Math.sin(u * 0.12) * Math.cos(v * 0.14) * 3.0 +
        Math.sin(u * 0.05 + v * 0.08) * 2.2 +
        Math.cos(u * 0.20) * 1.2;
      posAttr.setZ(i, elevation);
      baseZ[i] = elevation;
    }
    strataGeom.computeVertexNormals();

    // Shaded depth bedrock material
    const strataMatDepth = new THREE.MeshStandardMaterial({
      color: 0x061b24,
      roughness: 0.7,
      metalness: 0.35,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    });
    const strataMeshDepth = new THREE.Mesh(strataGeom, strataMatDepth);
    strataMeshDepth.rotation.x = -Math.PI / 2.3;
    strataMeshDepth.position.set(0, -6.5, -2);
    scene.add(strataMeshDepth);

    // Glowing mineral contour wireframe (Viridian/Emerald vitality)
    const strataMatWire = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    const strataMeshWire = new THREE.Mesh(strataGeom, strataMatWire);
    strataMeshWire.rotation.x = -Math.PI / 2.3;
    strataMeshWire.position.set(0, -6.46, -2);
    scene.add(strataMeshWire);

    // -------------------------------------------------------------------------
    // 2. Borehole Wellhead & Structural Drill Column
    // Positioned in the central gap between hero text and consultant card (x = 1.8)
    // -------------------------------------------------------------------------
    const boreholeGroup = new THREE.Group();
    boreholeGroup.position.set(1.6, 0, 3);
    scene.add(boreholeGroup);

    // Stainless Steel Drill String / Casing
    const casingGeom = new THREE.CylinderGeometry(0.32, 0.32, 24, 18);
    const casingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85
    });
    const casingMesh = new THREE.Mesh(casingGeom, casingMat);
    boreholeGroup.add(casingMesh);

    // Slotted Intake Well Screen (Aquifer water extraction zone)
    const screenGeom = new THREE.CylinderGeometry(0.55, 0.55, 7.5, 20, 10, true);
    const screenMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.85
    });
    const screenMesh = new THREE.Mesh(screenGeom, screenMat);
    screenMesh.position.y = -4.5;
    boreholeGroup.add(screenMesh);

    // Concentric Glowing Depth Marker Rings (20m, 40m, 60m, 80m, 100m)
    const depthLevels = [5.5, 2.8, 0.0, -2.8, -5.5];
    const depthRings = [];

    depthLevels.forEach((yPos, idx) => {
      const ringGeom = new THREE.TorusGeometry(0.72, 0.055, 8, 32);
      const isCopper = (idx % 2 === 1);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isCopper ? 0xc26127 : 0x10b981,
        transparent: true,
        opacity: 0.9
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = yPos;
      boreholeGroup.add(ring);
      depthRings.push(ring);
    });

    // Submersible Impeller / Drilling Bit at depth
    const bitGroup = new THREE.Group();
    bitGroup.position.y = -8.5;
    const bitCoreGeom = new THREE.ConeGeometry(0.55, 1.3, 14);
    const bitMat = new THREE.MeshStandardMaterial({
      color: 0xc26127,
      metalness: 0.9,
      roughness: 0.25
    });
    const bitMesh = new THREE.Mesh(bitCoreGeom, bitMat);
    bitMesh.rotation.x = Math.PI;
    bitGroup.add(bitMesh);

    // Impeller blades
    for (let b = 0; b < 3; b++) {
      const bladeGeom = new THREE.BoxGeometry(0.14, 0.55, 0.85);
      const blade = new THREE.Mesh(bladeGeom, bitMat);
      blade.rotation.y = (b * Math.PI * 2) / 3;
      blade.position.y = 0.2;
      bitGroup.add(blade);
    }
    boreholeGroup.add(bitGroup);

    // -------------------------------------------------------------------------
    // 3. VES Sounding Pulse (Resistivity Waves Expanding Through Aquifer)
    // -------------------------------------------------------------------------
    const pulseCount = 2;
    const pulses = [];
    for (let p = 0; p < pulseCount; p++) {
      const pGeom = new THREE.TorusGeometry(0.8, 0.06, 6, 40);
      const pMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.8
      });
      const pMesh = new THREE.Mesh(pGeom, pMat);
      pMesh.rotation.x = Math.PI / 2;
      pMesh.position.y = -4.5;
      boreholeGroup.add(pMesh);
      pulses.push({ mesh: pMesh, mat: pMat, offset: p * 0.5 });
    }

    // -------------------------------------------------------------------------
    // 4. Hydraulic Groundwater Hydro-Particles (Drawdown migration stream)
    // -------------------------------------------------------------------------
    const particleCount = 1050;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color(0x10b981), // Viridian Emerald
      new THREE.Color(0x38bdf8), // Crisp Cyan Aquifer
      new THREE.Color(0x06b6d4), // Deep Aquifer Blue
      new THREE.Color(0xffffff), // Pure Mineral White
      new THREE.Color(0xc26127)  // Copper Accent
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      // Broad subterranean spread across the entire viewport width
      particlePositions[i3] = (Math.random() - 0.5) * 48;
      particlePositions[i3 + 1] = -8 + Math.random() * 14;
      particlePositions[i3 + 2] = -12 + Math.random() * 20;

      // Drift velocities toward borehole suction center
      particleVelocities[i3] = (Math.random() - 0.5) * 0.02;
      particleVelocities[i3 + 1] = 0.01 + Math.random() * 0.02;
      particleVelocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

      const col = palette[Math.floor(Math.random() * palette.length)];
      particleColors[i3] = col.r;
      particleColors[i3 + 1] = col.g;
      particleColors[i3 + 2] = col.b;
    }

    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeom.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    // Circular particle texture with glowing center (power-of-two 64x64 for WebGL optimization)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pCtx = pCanvas.getContext('2d');
    const pGrad = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    pGrad.addColorStop(0.3, 'rgba(16, 185, 129, 0.9)');
    pGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.5)');
    pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 64, 64);

    const pTexture = new THREE.CanvasTexture(pCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.58,
      vertexColors: true,
      map: pTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // -------------------------------------------------------------------------
    // 5. Lighting Architecture
    // -------------------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0x0a1926, 1.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x10b981, 1.5);
    dirLight.position.set(10, 16, 12);
    scene.add(dirLight);

    // Borehole Intake Light (Viridian glow)
    const wellLight = new THREE.PointLight(0x10b981, 3.2, 26);
    wellLight.position.set(1.6, -4.5, 3);
    scene.add(wellLight);

    // Bedrock Fissure Light (Copper warmth on left side)
    const fissureLight = new THREE.PointLight(0xc26127, 2.2, 22);
    fissureLight.position.set(-8, -6, 2);
    scene.add(fissureLight);

    // -------------------------------------------------------------------------
    // 6. Responsive Resize Handling
    // -------------------------------------------------------------------------
    let resizeTimer = null;
    function handleResize() {
      if (!canvas || !heroSection) return;
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || heroSection.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(handleResize, 100);
    }, { passive: true });

    // -------------------------------------------------------------------------
    // 7. Render Loop & IntersectionObserver Optimization
    // -------------------------------------------------------------------------
    let animId = null;
    let isVisible = true;
    let userPaused = false;
    let clock = new THREE.Clock();
    let elapsed = 0;

    function renderFrame() {
      elapsed += Math.min(clock.getDelta(), 0.1);

      // Camera parallax lerp with dampening
      camera.position.x += (targetX - camera.position.x) * 0.045;
      camera.position.y += (targetY - camera.position.y) * 0.045;
      camera.lookAt(0.5, -0.5, 0);

      // Undulate Geological Strata (hydrostatic groundwater pressure waves)
      const pAttr = strataGeom.attributes.position;
      for (let i = 0; i < pAttr.count; i++) {
        const u = pAttr.getX(i);
        const v = pAttr.getY(i);
        const wave = Math.sin(u * 0.16 + elapsed * 0.9) * Math.cos(v * 0.18 + elapsed * 0.6) * 0.55;
        pAttr.setZ(i, baseZ[i] + wave);
      }
      pAttr.needsUpdate = true;

      // Rotate drill bit impeller
      bitGroup.rotation.y += 0.04;

      // Pulse depth marker rings subtly
      depthRings.forEach((ring, idx) => {
        const s = 1 + Math.sin(elapsed * 2.5 + idx * 0.8) * 0.06;
        ring.scale.set(s, s, s);
      });

      // Expand VES Sounding Pulses
      pulses.forEach((p) => {
        let prog = (elapsed * 0.35 + p.offset) % 1;
        const scale = 1 + prog * 16;
        p.mesh.scale.set(scale, scale, 1);
        p.mat.opacity = (1 - prog) * 0.85;
      });

      // Hydraulic particle stream migration towards borehole intake
      const pPos = particleGeom.attributes.position.array;
      const suctionTargetX = boreholeGroup.position.x;
      const suctionTargetY = -4.5;
      const suctionTargetZ = boreholeGroup.position.z;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const dx = suctionTargetX - pPos[i3];
        const dy = suctionTargetY - pPos[i3 + 1];
        const dz = suctionTargetZ - pPos[i3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist > 0.9) {
          pPos[i3] += (dx / dist) * 0.026;
          pPos[i3 + 1] += particleVelocities[i3 + 1];
          pPos[i3 + 2] += (dz / dist) * 0.022;
        } else {
          // Re-emerge at the aquifer periphery
          pPos[i3] = (Math.random() - 0.5) * 48;
          pPos[i3 + 1] = -8 + Math.random() * 3;
          pPos[i3 + 2] = -12 + Math.random() * 20;
        }

        // Bound check
        if (pPos[i3 + 1] > 8) {
          pPos[i3 + 1] = -8;
          pPos[i3] = (Math.random() - 0.5) * 48;
        }
      }
      particleGeom.attributes.position.needsUpdate = true;

      // Gentle lighting breath
      wellLight.intensity = 2.8 + Math.sin(elapsed * 3) * 0.5;

      renderer.render(scene, camera);
    }

    function animate() {
      if (!isVisible || userPaused) { animId = null; return; }
      animId = requestAnimationFrame(animate);
      renderFrame();
    }

    function start() {
      if (animId || userPaused || !isVisible) return;
      clock.getDelta(); // discard the time spent paused so motion resumes smoothly
      animate();
    }

    function stop() {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    }

    // Public control used by the hero "Pause animation" button
    global.hero3DScene = {
      pause: function () { userPaused = true; stop(); },
      resume: function () { userPaused = false; start(); },
      isPaused: function () { return userPaused; }
    };

    // Single static frame for reduced motion preference
    if (prefersReducedMotion) {
      userPaused = true;
      renderFrame();
      return;
    }

    // Lifecycle: run only while the hero is on screen
    if ('IntersectionObserver' in window && heroSection) {
      isVisible = false;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) start(); else stop();
        });
      }, { threshold: 0.05 });
      observer.observe(heroSection);
    } else {
      start();
    }
  }

  // Export
  global.initHero3DScene = initHero3DScene;

  // Auto-init on DOMContentLoaded if not deferred
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero3DScene);
  } else {
    initHero3DScene();
  }
})(window);
