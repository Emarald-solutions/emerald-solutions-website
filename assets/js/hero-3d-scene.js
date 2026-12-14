/**
 * Emerald Solutions — Full 3D Interactive Water Hardware Studio (Three.js r128)
 * True direct-manipulation 3D experience:
 *  - 360° Drag-to-Orbit (mouse & single-finger touch) with smooth spherical damping
 *  - Zoom controls (+/- & pinch/alt-wheel) without trapping normal vertical page scroll
 *  - THREE.Raycaster click & hover picking across 4 distinct hardware assemblies:
 *      1. Automatic Domestic Booster Pump (with spinning 6-vane brass impeller)
 *      2. Electronic Pressure Controller (with live breathing BAR pressure dial)
 *      3. So-Safe 10" Multi-Stage Water Filter (transparent shell + pleated PPF core)
 *      4. DIN Rail Digital Voltage Protector (live procedural 224V / 4.2A LED readout)
 *  - Projected 3D->2D floating HTML hotspot pins synchronized every frame
 *  - Explode View toggle (separates internal sub-assemblies in 3D space)
 *  - Live Flow Power mode ('idle' | 'normal' | 'boost') driving RPM, particles & BAR needle
 *  - Software WebGL detection + afterDraw fenceSync pacing + graceful fallback
 */
(function () {
  'use strict';
  if (typeof window.THREE === 'undefined') return;

  const HOTSPOT_CATALOG = {
    pump: {
      id: 'pump',
      productId: 'pumping-machine-copper-aluminum',
      shortName: 'Pump',
      label: 'Pump',
      title: 'Copper & Aluminum Pumping Machine',
      price: '₦72,000',
      metric: '0.5–1.0 HP · Pure Copper Coil',
      summary: 'Strong water pump with brass impeller for home tanks, showers, and kitchen taps.',
      localAnchor: new THREE.Vector3(-1.32, 0.32, 0.35),
      orbit: { theta: 0.42, phi: 1.18, radius: 5.1, target: new THREE.Vector3(-1.05, 0.05, 0.1) },
    },
    controller: {
      id: 'controller',
      productId: 'automatic-pressure-controller',
      shortName: 'Control',
      label: 'Control',
      title: 'Automatic Pump Control Switch',
      price: '₦26,500',
      metric: 'Auto Start/Stop · Dry-Run Cutoff',
      summary: 'Keeps steady tap pressure and turns off your pump automatically if the tank runs dry.',
      localAnchor: new THREE.Vector3(-0.62, 1.36, 0.32),
      orbit: { theta: 0.15, phi: 1.24, radius: 4.5, target: new THREE.Vector3(-0.65, 0.92, 0.15) },
    },
    filter: {
      id: 'filter',
      productId: 'so-safe-single-filter',
      shortName: 'Filter',
      label: 'Filter',
      title: 'Single Water Filter (So-Safe 10")',
      price: '₦38,500',
      metric: 'Sediment + Carbon · Clean Tap Water',
      summary: 'Clear 10-inch filter housing with sediment cartridge and drinking spout for your kitchen.',
      localAnchor: new THREE.Vector3(1.36, 0.94, 0.35),
      orbit: { theta: -0.45, phi: 1.16, radius: 5.1, target: new THREE.Vector3(1.18, 0.28, 0.0) },
    },
    voltage: {
      id: 'voltage',
      productId: 'digital-voltage-protector',
      shortName: 'Guard',
      label: 'Guard',
      title: 'Digital Voltage Protector',
      price: '₦18,500',
      metric: '220V Display · High & Low Voltage Cutoff',
      summary: 'Cuts power during high spikes or low current so your pump motor does not burn out.',
      localAnchor: new THREE.Vector3(-0.08, -0.42, 1.48),
      orbit: { theta: -0.08, phi: 1.2, radius: 4.3, target: new THREE.Vector3(-0.08, -0.35, 1.18) },
    },
  };

  function detectSoftwareWebGL(gl) {
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '' : '';
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(rendererStr));
    } catch {
      return false;
    }
  }

  function createRadialSpriteTexture(innerColor, midColor, outerColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createContactShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(2, 6, 12, 0.85)');
    grad.addColorStop(0.55, 'rgba(2, 6, 12, 0.42)');
    grad.addColorStop(1, 'rgba(2, 6, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createPressureGaugeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 11;
    ctx.strokeStyle = '#0b7a63';
    ctx.beginPath();
    ctx.arc(128, 128, 92, Math.PI * 0.78, Math.PI * 1.85);
    ctx.stroke();

    ctx.strokeStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(128, 128, 92, Math.PI * 1.85, Math.PI * 2.22);
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 0.78 + (i / 12) * Math.PI * 1.44;
      const isMajor = i % 2 === 0;
      const r1 = isMajor ? 72 : 80;
      const r2 = 96;
      ctx.lineWidth = isMajor ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAR', 128, 174);

    ctx.fillStyle = '#0b7a63';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('AUTO FLOW', 128, 198);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createVoltageDisplayTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 236);

    // Top LED screen (Red Voltage)
    ctx.fillStyle = '#020617';
    ctx.fillRect(28, 34, 200, 68);
    ctx.fillStyle = '#ef4444';
    ctx.font = '700 44px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('224V', 128, 70);

    // Bottom LED screen (Emerald Current)
    ctx.fillStyle = '#020617';
    ctx.fillRect(28, 118, 200, 68);
    ctx.fillStyle = '#10b981';
    ctx.font = '700 40px monospace';
    ctx.fillText('4.2A', 128, 154);

    // Label strip
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 18px sans-serif';
    ctx.fillText('SURGE GUARD 40A', 128, 218);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function buildProceduralStudioEnv(renderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();

      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x06101a);

      const topLight = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 6),
        new THREE.MeshBasicMaterial({ color: 0xf1f5f9, side: THREE.DoubleSide })
      );
      topLight.position.set(0, 10, 2);
      topLight.rotation.x = Math.PI / 2;
      envScene.add(topLight);

      const warmLight = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide })
      );
      warmLight.position.set(-11, 3, 4);
      warmLight.rotation.y = Math.PI / 2.3;
      envScene.add(warmLight);

      const emeraldRim = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 6),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
      );
      emeraldRim.position.set(11, 2, -2);
      emeraldRim.rotation.y = -Math.PI / 2.2;
      envScene.add(emeraldRim);

      const rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt;
    } catch {
      return null;
    }
  }

  function showWebGLFallback(container) {
    const fallback = container.querySelector('[data-hero-fallback]');
    if (fallback) fallback.classList.remove('hidden');
  }

  function initHero3DScene() {
    const container = document.getElementById('hero-3d-stage');
    if (!container) return;

    if (typeof THREE === 'undefined') {
      showWebGLFallback(container);
      return;
    }

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    let isSoftwareGl = false;

    try {
      const testCanvas = document.createElement('canvas');
      const testGl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!testGl) {
        showWebGLFallback(container);
        return;
      }
      isSoftwareGl = detectSoftwareWebGL(testGl);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      showWebGLFallback(container);
      return;
    }

    const initW = Math.max(container.clientWidth || 640, 280);
    const initH = Math.max(container.clientHeight || 480, 280);

    renderer.setSize(initW, initH);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.className = 'block w-full h-full select-none cursor-grab active:cursor-grabbing touch-none';
    renderer.domElement.setAttribute(
      'aria-label',
      'Water pump and filter model — drag to turn or click a part to see details'
    );
    container.insertBefore(renderer.domElement, container.firstChild);

    const scene = new THREE.Scene();

    const envTarget = buildProceduralStudioEnv(renderer);
    const envTex = envTarget && envTarget.texture ? envTarget.texture : null;

    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 60);

    // =========================================================================
    // Architectural Studio Three-Point Lighting
    // =========================================================================
    function srgb(hex) {
      const c = new THREE.Color(hex);
      if (typeof c.convertSRGBToLinear === 'function') c.convertSRGBToLinear();
      return c;
    }

    const hemiLight = new THREE.HemisphereLight(0xbfe3ff, 0x060e16, 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(5.5, 9.0, 6.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    fillLight.position.set(-6.5, 4.0, 4.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.35);
    rimLight.position.set(1.5, 3.8, -6.5);
    scene.add(rimLight);

    // =========================================================================
    // Materials (Calibrated Linear Colors for r128 sRGBEncoding)
    // =========================================================================
    const matPlinth = new THREE.MeshStandardMaterial({
      color: srgb(0x111f2e),
      metalness: 0.12,
      roughness: 0.88,
      envMap: null,
    });

    const matPlinthAccent = new THREE.MeshStandardMaterial({
      color: srgb(0x10b981),
      emissive: srgb(0x0b7a63),
      emissiveIntensity: 1.05,
      metalness: 0.25,
      roughness: 0.35,
    });

    const matDarkSteel = new THREE.MeshStandardMaterial({
      color: srgb(0x1a2a3a),
      metalness: 0.58,
      roughness: 0.42,
      envMap: envTex,
      envMapIntensity: 0.45,
    });

    const matBrushedSteel = new THREE.MeshStandardMaterial({
      color: srgb(0xdbe4ee),
      metalness: 0.9,
      roughness: 0.22,
      envMap: envTex,
      envMapIntensity: 0.95,
    });

    const matPumpEnamel = new THREE.MeshStandardMaterial({
      color: srgb(0x0a7b63),
      metalness: 0.28,
      roughness: 0.32,
      envMap: envTex,
      envMapIntensity: 0.38,
      transparent: true,
      opacity: 1.0,
    });

    const matBrass = new THREE.MeshStandardMaterial({
      color: srgb(0xd8a03a),
      metalness: 0.92,
      roughness: 0.2,
      envMap: envTex,
      envMapIntensity: 1.05,
    });

    const matCopper = new THREE.MeshStandardMaterial({
      color: srgb(0xc26a38),
      metalness: 0.88,
      roughness: 0.24,
      envMap: envTex,
      envMapIntensity: 0.95,
    });

    const matWinding = new THREE.MeshStandardMaterial({
      color: srgb(0xd4713a),
      emissive: srgb(0x4a1d06),
      emissiveIntensity: 0.32,
      metalness: 0.92,
      roughness: 0.22,
      envMap: envTex,
      envMapIntensity: 1.05,
    });

    const matFilterCapBlue = new THREE.MeshStandardMaterial({
      color: srgb(0x13598a),
      metalness: 0.2,
      roughness: 0.34,
      envMap: envTex,
      envMapIntensity: 0.35,
      transparent: true,
      opacity: 1.0,
    });

    const matCartridgeWhite = new THREE.MeshStandardMaterial({
      color: srgb(0xeaf0f6),
      metalness: 0.03,
      roughness: 0.72,
    });

    const matWaterCore = new THREE.MeshStandardMaterial({
      color: srgb(0x10b981),
      emissive: srgb(0x0b7a63),
      emissiveIntensity: 0.85,
      metalness: 0.1,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72,
    });

    const matClearHousing = new THREE.MeshPhysicalMaterial({
      color: srgb(0xdcfce7),
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      envMap: envTex,
      envMapIntensity: 0.8,
    });

    const matVoluteGlass = new THREE.MeshPhysicalMaterial({
      color: srgb(0xbae6fd),
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    });

    const matVoltageShell = new THREE.MeshStandardMaterial({
      color: srgb(0xf1f5f9),
      metalness: 0.08,
      roughness: 0.42,
    });

    // =========================================================================
    // Master Assembly + Pickable Tagging Helper
    // =========================================================================
    const assembly = new THREE.Group();
    assembly.position.set(0, -0.05, 0);
    scene.add(assembly);

    const pickableMeshes = [];
    function tagPart(group, partKey) {
      group.traverse(function (child) {
        if (child.isMesh) {
          child.userData.partKey = partKey;
          pickableMeshes.push(child);
        }
      });
    }

    // Matte Dark Architectural Basalt Plinth + Precision Grid Ring
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.75, 0.18, 56),
      matPlinth
    );
    plinth.position.y = -0.86;
    plinth.receiveShadow = true;
    assembly.add(plinth);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.54, 0.022, 12, 72),
      matPlinthAccent
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -0.77;
    assembly.add(plinthRing);

    const plinthInnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.008, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x1e3a52 })
    );
    plinthInnerRing.rotation.x = Math.PI / 2;
    plinthInnerRing.position.y = -0.768;
    assembly.add(plinthInnerRing);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.88,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.955;
    assembly.add(shadowPlane);

    // =========================================================================
    // 1. AUTOMATIC BOOSTER PUMP (Left-Center)
    // =========================================================================
    const pumpGroup = new THREE.Group();
    pumpGroup.position.set(-1.12, 0.0, 0.08);
    assembly.add(pumpGroup);

    const pumpBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 0.88), matDarkSteel);
    pumpBase.position.set(-0.08, -0.68, 0);
    pumpBase.castShadow = true;
    pumpBase.receiveShadow = true;
    pumpGroup.add(pumpBase);

    const footGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.08, 12);
    [
      [-0.64, -0.78, 0.32],
      [0.48, -0.78, 0.32],
      [-0.64, -0.78, -0.32],
      [0.48, -0.78, -0.32],
    ].forEach(function (pos) {
      const foot = new THREE.Mesh(footGeo, matDarkSteel);
      foot.position.set(pos[0], pos[1], pos[2]);
      pumpGroup.add(foot);
    });

    const stator = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 1.06, 28),
      matPumpEnamel
    );
    stator.rotation.z = Math.PI / 2;
    stator.position.set(-0.34, -0.08, 0);
    stator.castShadow = true;
    pumpGroup.add(stator);

    const finGeo = new THREE.BoxGeometry(0.92, 0.04, 0.14);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const fin = new THREE.Mesh(finGeo, matPumpEnamel);
      fin.position.set(-0.34, -0.08 + Math.sin(angle) * 0.47, Math.cos(angle) * 0.47);
      fin.rotation.x = -angle;
      pumpGroup.add(fin);
    }

    const fanCowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.47, 0.24, 24),
      matDarkSteel
    );
    fanCowl.rotation.z = Math.PI / 2;
    fanCowl.position.set(-0.96, -0.08, 0);
    pumpGroup.add(fanCowl);

    const capBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.46), matDarkSteel);
    capBox.position.set(-0.34, 0.45, 0);
    capBox.castShadow = true;
    pumpGroup.add(capBox);

    // Internal Stator Winding Coils + Rotor Shaft (Revealed in X-Ray & Explode Modes)
    const coilCoreGroup = new THREE.Group();
    coilCoreGroup.position.set(-0.34, -0.08, 0);
    pumpGroup.add(coilCoreGroup);

    const rotorShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.38, 18),
      matBrushedSteel
    );
    rotorShaft.rotation.z = Math.PI / 2;
    coilCoreGroup.add(rotorShaft);

    const coilTorusGeo = new THREE.TorusGeometry(0.28, 0.068, 12, 24);
    for (let c = 0; c < 6; c++) {
      const coil = new THREE.Mesh(coilTorusGeo, matWinding);
      coil.rotation.y = Math.PI / 2;
      coil.position.x = -0.36 + c * 0.145;
      coilCoreGroup.add(coil);
    }

    const copperCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.485, 0.485, 0.1, 28),
      matWinding
    );
    copperCollar.rotation.z = Math.PI / 2;
    copperCollar.position.set(0.22, -0.08, 0);
    pumpGroup.add(copperCollar);

    const voluteBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.52, 0.22, 32),
      matBrushedSteel
    );
    voluteBack.rotation.z = Math.PI / 2;
    voluteBack.position.set(0.42, -0.08, 0);
    voluteBack.castShadow = true;
    pumpGroup.add(voluteBack);

    const voluteFrontGroup = new THREE.Group();
    voluteFrontGroup.position.set(0.54, -0.08, 0);
    pumpGroup.add(voluteFrontGroup);

    const voluteRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.065, 14, 32),
      matBrushedSteel
    );
    voluteRim.rotation.y = Math.PI / 2;
    voluteFrontGroup.add(voluteRim);

    const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.09, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, matBrass);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(0.02, Math.sin(a) * 0.48, Math.cos(a) * 0.48);
      voluteFrontGroup.add(bolt);
    }

    const voluteLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 0.04, 28),
      matVoluteGlass
    );
    voluteLens.rotation.z = Math.PI / 2;
    voluteLens.position.set(0.04, 0, 0);
    voluteFrontGroup.add(voluteLens);

    const suctionNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.15, 0.24, 16),
      matBrass
    );
    suctionNeck.rotation.z = Math.PI / 2;
    suctionNeck.position.set(0.14, 0, 0);
    voluteFrontGroup.add(suctionNeck);

    // Rotating 6-Vane Solid Brass Impeller (animates outward slightly in Explode mode!)
    const impellerGroup = new THREE.Group();
    impellerGroup.position.set(0.54, -0.08, 0);
    pumpGroup.add(impellerGroup);

    const impellerHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18),
      matBrass
    );
    impellerHub.rotation.z = Math.PI / 2;
    impellerGroup.add(impellerHub);

    const vaneGeo = new THREE.BoxGeometry(0.06, 0.34, 0.05);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const vane = new THREE.Mesh(vaneGeo, matBrass);
      vane.position.set(0, Math.sin(angle) * 0.21, Math.cos(angle) * 0.21);
      vane.rotation.x = -angle + 0.35;
      impellerGroup.add(vane);
    }

    tagPart(pumpGroup, 'pump');

    // =========================================================================
    // 2. ELECTRONIC PRESSURE CONTROLLER (Mounted Above Pump Discharge)
    // =========================================================================
    const controllerGroup = new THREE.Group();
    controllerGroup.position.set(-0.7, 0.86, 0.08);
    assembly.add(controllerGroup);

    const dischargeNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.13, 0.42, 16),
      matBrass
    );
    dischargeNeck.position.set(0, -0.34, 0);
    controllerGroup.add(dischargeNeck);

    const controllerBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.62, 0.42),
      matFilterCapBlue
    );
    controllerBody.castShadow = true;
    controllerGroup.add(controllerBody);

    const statusLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), statusLedMat);
    statusLed.position.set(-0.12, 0.16, 0.215);
    controllerGroup.add(statusLed);

    const gaugeGroup = new THREE.Group();
    gaugeGroup.position.set(0.05, -0.02, 0.24);
    controllerGroup.add(gaugeGroup);

    const gaugeBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.08, 24),
      matBrushedSteel
    );
    gaugeBezel.rotation.x = Math.PI / 2;
    gaugeGroup.add(gaugeBezel);

    const gaugeTex = createPressureGaugeTexture();
    const gaugeFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.155, 24),
      new THREE.MeshBasicMaterial({ map: gaugeTex })
    );
    gaugeFace.position.z = 0.042;
    gaugeGroup.add(gaugeFace);

    const needlePivot = new THREE.Group();
    needlePivot.position.set(0, 0, 0.048);
    gaugeGroup.add(needlePivot);

    const needleMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.11, 0.008),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 })
    );
    needleMesh.position.y = 0.045;
    needlePivot.add(needleMesh);

    tagPart(controllerGroup, 'controller');

    // Stainless Hydraulic Transfer Pipe (Controller -> Filter Inlet)
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 1.18, 0.08),
      new THREE.Vector3(-0.7, 1.54, 0.08),
      new THREE.Vector3(-0.08, 1.62, 0.04),
      new THREE.Vector3(0.56, 1.48, 0.0),
      new THREE.Vector3(0.84, 1.12, 0.0),
    ]);
    const pipeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(pipeCurve, 32, 0.065, 14, false),
      matBrushedSteel
    );
    pipeMesh.castShadow = true;
    assembly.add(pipeMesh);

    const nutGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.11, 6);
    const nut1 = new THREE.Mesh(nutGeo, matBrass);
    nut1.position.set(-0.7, 1.24, 0.08);
    assembly.add(nut1);

    const nut2 = new THREE.Mesh(nutGeo, matBrass);
    nut2.rotation.z = Math.PI / 2;
    nut2.position.set(0.76, 1.12, 0.0);
    assembly.add(nut2);

    // =========================================================================
    // 3. SO-SAFE 10" MULTI-STAGE WATER FILTER (Right-Center)
    // =========================================================================
    const filterGroup = new THREE.Group();
    filterGroup.position.set(1.22, 0.14, 0.0);
    assembly.add(filterGroup);

    const filterStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.64, 0.14, 32),
      matDarkSteel
    );
    filterStand.position.y = -0.84;
    filterStand.receiveShadow = true;
    filterGroup.add(filterStand);

    const filterHeadGroup = new THREE.Group();
    filterGroup.add(filterHeadGroup);

    const filterHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.61, 0.36, 32),
      matFilterCapBlue
    );
    filterHead.position.y = 0.98;
    filterHead.castShadow = true;
    filterHeadGroup.add(filterHead);

    const collarRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.12, 32),
      matBrushedSteel
    );
    collarRing.position.y = 0.77;
    filterHeadGroup.add(collarRing);

    const reliefBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    reliefBtn.position.set(0, 1.18, 0);
    filterHeadGroup.add(reliefBtn);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.54, 0.98, 0),
      new THREE.Vector3(0.86, 1.06, 0),
      new THREE.Vector3(0.96, 1.44, 0.06),
      new THREE.Vector3(1.18, 1.54, 0.1),
      new THREE.Vector3(1.32, 1.32, 0.12),
    ]);
    const spoutMesh = new THREE.Mesh(
      new THREE.TubeGeometry(spoutCurve, 24, 0.042, 12, false),
      matBrushedSteel
    );
    filterHeadGroup.add(spoutMesh);

    const spoutTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.05, 0.08, 16),
      matBrass
    );
    spoutTip.position.set(1.32, 1.29, 0.12);
    filterHeadGroup.add(spoutTip);

    // Filter Core Sub-Group (rises cleanly in Explode View!)
    const filterCoreGroup = new THREE.Group();
    filterGroup.add(filterCoreGroup);

    const purifiedCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 1.38, 24),
      matWaterCore
    );
    purifiedCore.position.y = 0.02;
    filterCoreGroup.add(purifiedCore);

    const cartridgeCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 1.24, 28),
      matCartridgeWhite
    );
    cartridgeCore.position.y = 0.02;
    filterCoreGroup.add(cartridgeCore);

    const sealGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.08, 28);
    const topSeal = new THREE.Mesh(sealGeo, matPumpEnamel);
    topSeal.position.y = 0.64;
    filterCoreGroup.add(topSeal);

    const botSeal = new THREE.Mesh(sealGeo, matPumpEnamel);
    botSeal.position.y = -0.60;
    filterCoreGroup.add(botSeal);

    const pleatGeo = new THREE.TorusGeometry(0.365, 0.018, 8, 28);
    for (let i = 0; i < 8; i++) {
      const pleat = new THREE.Mesh(pleatGeo, matCartridgeWhite);
      pleat.rotation.x = Math.PI / 2;
      pleat.position.y = -0.46 + i * 0.135;
      filterCoreGroup.add(pleat);
    }

    // Clear Outer Housing Sub-Group (lowers slightly in Explode View!)
    const filterShellGroup = new THREE.Group();
    filterGroup.add(filterShellGroup);

    const outerHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.51, 1.48, 36),
      matClearHousing
    );
    outerHousing.position.y = 0.0;
    outerHousing.renderOrder = 3;
    filterShellGroup.add(outerHousing);

    const sumpBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.45, 0.14, 32),
      matFilterCapBlue
    );
    sumpBase.position.y = -0.74;
    filterShellGroup.add(sumpBase);

    tagPart(filterGroup, 'filter');

    // =========================================================================
    // 4. DIN RAIL DIGITAL VOLTAGE PROTECTOR MODULE (Front-Center)
    // =========================================================================
    const voltageGroup = new THREE.Group();
    voltageGroup.position.set(-0.08, -0.44, 1.18);
    voltageGroup.rotation.y = 0.08;
    assembly.add(voltageGroup);

    const dinRail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.16), matBrushedSteel);
    dinRail.position.set(0, -0.29, -0.1);
    voltageGroup.add(dinRail);

    const voltageBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.36), matVoltageShell);
    voltageBody.castShadow = true;
    voltageBody.receiveShadow = true;
    voltageGroup.add(voltageBody);

    const voltageTex = createVoltageDisplayTexture();
    const voltageScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.44),
      new THREE.MeshBasicMaterial({ map: voltageTex })
    );
    voltageScreen.position.set(0, 0.02, 0.184);
    voltageGroup.add(voltageScreen);

    // Top & bottom brass wire terminals
    for (let i = -1; i <= 1; i += 2) {
      const termTop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), matBrass);
      termTop.position.set(i * 0.14, 0.35, 0);
      voltageGroup.add(termTop);
    }

    // Power cable connecting voltage protector to pump terminal box
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -0.1, 1.18),
      new THREE.Vector3(-0.32, 0.25, 0.95),
      new THREE.Vector3(-0.98, 0.36, 0.48),
      new THREE.Vector3(-1.46, 0.45, 0.08),
    ]);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 22, 0.028, 8, false),
      matDarkSteel
    );
    assembly.add(cableMesh);

    tagPart(voltageGroup, 'voltage');

    // =========================================================================
    // 5. ANIMATED HYDRAULIC WATER STREAM & MICRO-BUBBLES
    // =========================================================================
    const dropletTex = createRadialSpriteTexture(
      'rgba(224, 255, 248, 1)',
      'rgba(16, 185, 129, 0.78)',
      'rgba(16, 185, 129, 0)'
    );

    const fullFlowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, -0.08, 0.08),
      new THREE.Vector3(-0.7, 0.86, 0.08),
      new THREE.Vector3(-0.7, 1.52, 0.08),
      new THREE.Vector3(-0.08, 1.62, 0.04),
      new THREE.Vector3(0.74, 1.12, 0.0),
      new THREE.Vector3(1.22, 0.98, 0.0),
      new THREE.Vector3(1.22, -0.25, 0.0),
      new THREE.Vector3(1.22, 0.98, 0.0),
      new THREE.Vector3(2.14, 1.58, 0.06),
      new THREE.Vector3(2.54, 1.4, 0.12),
    ]);

    const STREAM_COUNT = isSoftwareGl ? 36 : 76;
    const streamPositions = new Float32Array(STREAM_COUNT * 3);
    const streamOffsets = new Float32Array(STREAM_COUNT);
    const streamJitter = new Float32Array(STREAM_COUNT * 2);
    for (let i = 0; i < STREAM_COUNT; i++) {
      streamOffsets[i] = i / STREAM_COUNT;
      streamJitter[i * 2] = (Math.random() - 0.5) * 0.06;
      streamJitter[i * 2 + 1] = (Math.random() - 0.5) * 0.06;
    }

    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPositions, 3));
    const streamMat = new THREE.PointsMaterial({
      size: 0.145,
      map: dropletTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const streamPoints = new THREE.Points(streamGeo, streamMat);
    streamPoints.renderOrder = 4;
    assembly.add(streamPoints);

    const BUBBLE_COUNT = isSoftwareGl ? 28 : 56;
    const bubblePositions = new Float32Array(BUBBLE_COUNT * 3);
    const bubbleAngles = new Float32Array(BUBBLE_COUNT);
    const bubbleRadii = new Float32Array(BUBBLE_COUNT);
    const bubbleSpeeds = new Float32Array(BUBBLE_COUNT);
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      bubbleAngles[i] = Math.random() * Math.PI * 2;
      bubbleRadii[i] = 0.39 + Math.random() * 0.11;
      bubbleSpeeds[i] = 0.32 + Math.random() * 0.38;
      bubblePositions[i * 3] = Math.cos(bubbleAngles[i]) * bubbleRadii[i];
      bubblePositions[i * 3 + 1] = -0.62 + Math.random() * 1.24;
      bubblePositions[i * 3 + 2] = Math.sin(bubbleAngles[i]) * bubbleRadii[i];
    }

    const bubbleGeo = new THREE.BufferGeometry();
    bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePositions, 3));
    const bubbleMat = new THREE.PointsMaterial({
      size: 0.095,
      map: dropletTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bubblePoints = new THREE.Points(bubbleGeo, bubbleMat);
    bubblePoints.renderOrder = 4;
    filterGroup.add(bubblePoints);

    // =========================================================================
    // Spherical Orbit Camera State (True 360° Interactive Drag + Zoom)
    // =========================================================================
    function getNarrowBoost() {
      const w = container.clientWidth || 640;
      return w < 460 ? 1.28 : w < 680 ? 1.12 : 1.0;
    }

    const OVERVIEW_ORBIT = {
      theta: -0.24,
      phi: 1.24,
      radius: 8.2,
      target: new THREE.Vector3(0.08, 0.02, 0.12),
    };

    const orbit = {
      theta: OVERVIEW_ORBIT.theta,
      phi: OVERVIEW_ORBIT.phi,
      radius: OVERVIEW_ORBIT.radius * getNarrowBoost(),
      target: OVERVIEW_ORBIT.target.clone(),
      goalTheta: OVERVIEW_ORBIT.theta,
      goalPhi: OVERVIEW_ORBIT.phi,
      goalRadius: OVERVIEW_ORBIT.radius * getNarrowBoost(),
      goalTarget: OVERVIEW_ORBIT.target.clone(),
      autoRotate: !prefersReducedMotion,
    };

    let selectedPartKey = null;
    let explodeTarget = 0;
    let explodeCurrent = 0;
    let xrayTarget = 0;
    let xrayCurrent = 0;
    let windingMode = 'copper'; // 'copper' | 'aluminum'
    let scrollParallax = 0;
    let flowMode = 'normal'; // 'idle' | 'normal' | 'boost'
    const FLOW_MODES = {
      idle: { rpm: 0.4, particleSpeed: 0.04, barNeedle: 1.25, label: '0.4 BAR · Standby', led: 0x94a3b8 },
      normal: { rpm: 7.5, particleSpeed: 0.24, barNeedle: -0.45, label: '3.2 BAR · Auto Flow', led: 0x34d399 },
      boost: { rpm: 16.5, particleSpeed: 0.52, barNeedle: -1.45, label: '5.4 BAR · Max Boost', led: 0x38bdf8 },
    };

    let isInViewport = true;
    let contextLost = false;
    let disposed = false;
    let rafId = null;
    let syncTimerId = null;
    const tempCurvePt = new THREE.Vector3();
    const tempProjectVec = new THREE.Vector3();

    // =========================================================================
    // 3D->2D Projected Interactive Hotspot Buttons
    // =========================================================================
    const hotspotLayer = document.getElementById('hero-3d-hotspots');
    const hotspotButtons = {};

    if (hotspotLayer) {
      hotspotLayer.textContent = '';
      Object.keys(HOTSPOT_CATALOG).forEach(function (key) {
        const info = HOTSPOT_CATALOG[key];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.hotspotKey = key;
        btn.setAttribute('aria-label', 'View ' + info.title);
        btn.className =
          'hero-hotspot pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 min-h-[28px] px-2.5 py-1 rounded-lg bg-[#060e16]/95 hover:bg-[#0b7a63] text-white border border-emerald-400/70 text-[11px] font-semibold whitespace-nowrap shadow-xl inline-flex items-center transition-colors';
        btn.textContent = info.shortName;

        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          selectHardwarePart(key);
        });
        hotspotLayer.appendChild(btn);
        hotspotButtons[key] = btn;
      });
    }

    // Inspector Popover Panel
    const inspectorCard = document.getElementById('hero-3d-inspector');
    const inspectorTitle = document.getElementById('inspector-title');
    const inspectorPrice = document.getElementById('inspector-price');
    const inspectorMetric = document.getElementById('inspector-metric');
    const inspectorDesc = document.getElementById('inspector-desc');
    const inspectorAddBtn = document.getElementById('inspector-add-cart');
    const inspectorCloseBtn = document.getElementById('inspector-close');
    const heroHintChip = document.getElementById('hero-3d-hint');

    function updateHotspotSelectionStyles() {
      Object.keys(hotspotButtons).forEach(function (k) {
        const btn = hotspotButtons[k];
        if (k === selectedPartKey) {
          btn.classList.add('bg-[#0b7a63]', 'border-white');
          btn.classList.remove('bg-[#060e16]/95', 'border-emerald-400/70');
        } else {
          btn.classList.remove('bg-[#0b7a63]', 'border-white');
          btn.classList.add('bg-[#060e16]/95', 'border-emerald-400/70');
        }
      });
    }

    function selectHardwarePart(partKey) {
      if (!partKey || !HOTSPOT_CATALOG[partKey]) {
        selectedPartKey = null;
        if (inspectorCard) inspectorCard.classList.add('hidden');
        if (heroHintChip) heroHintChip.classList.remove('hidden');
        updateHotspotSelectionStyles();
        return;
      }

      const info = HOTSPOT_CATALOG[partKey];
      selectedPartKey = partKey;
      orbit.autoRotate = false;
      orbit.goalTheta = info.orbit.theta;
      orbit.goalPhi = info.orbit.phi;
      orbit.goalRadius = info.orbit.radius * getNarrowBoost();
      orbit.goalTarget.copy(info.orbit.target);

      if (inspectorCard) {
        inspectorTitle.textContent = info.title;
        inspectorPrice.textContent = info.price;
        inspectorMetric.textContent = info.metric;
        inspectorDesc.textContent = info.summary;
        if (inspectorAddBtn) {
          inspectorAddBtn.dataset.productId = info.productId;
        }
        inspectorCard.classList.remove('hidden');
      }
      if (heroHintChip) heroHintChip.classList.add('hidden');

      updateHotspotSelectionStyles();
    }

    function resetCameraOverview() {
      selectedPartKey = null;
      if (inspectorCard) inspectorCard.classList.add('hidden');
      if (heroHintChip) heroHintChip.classList.remove('hidden');
      orbit.goalTheta = OVERVIEW_ORBIT.theta;
      orbit.goalPhi = OVERVIEW_ORBIT.phi;
      orbit.goalRadius = OVERVIEW_ORBIT.radius * getNarrowBoost();
      orbit.goalTarget.copy(OVERVIEW_ORBIT.target);
      orbit.autoRotate = !prefersReducedMotion;
      updateHotspotSelectionStyles();
    }

    if (inspectorCloseBtn) {
      inspectorCloseBtn.addEventListener('click', function () {
        resetCameraOverview();
      });
    }

    // =========================================================================
    // Direct Pointer Drag-to-Orbit + Click Raycasting
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let dragMoved = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let activePointerId = null;

    function updateNdc(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    }

    renderer.domElement.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragMoved = false;
      activePointerId = e.pointerId;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      orbit.autoRotate = false;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    });

    renderer.domElement.addEventListener('pointermove', function (e) {
      if (isDragging && e.pointerId === activePointerId) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          dragMoved = true;
        }
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        orbit.goalTheta -= dx * 0.0085;
        orbit.goalPhi = Math.max(0.55, Math.min(1.52, orbit.goalPhi - dy * 0.0065));
        return;
      }

      // Lightweight hover cursor feedback (desktop mouse)
      if (!isSoftwareGl && e.pointerType === 'mouse') {
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickableMeshes, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    });

    function finishPointer(e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;

      if (!dragMoved) {
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickableMeshes, false);
        if (hits.length > 0 && hits[0].object.userData.partKey) {
          selectHardwarePart(hits[0].object.userData.partKey);
        }
      }
    }

    renderer.domElement.addEventListener('pointerup', finishPointer);
    renderer.domElement.addEventListener('pointercancel', finishPointer);

    // =========================================================================
    // Interactive Toolbar Controls (Explode, X-Ray, Winding, Flow, Zoom, Reset)
    // =========================================================================
    const explodeBtn = document.getElementById('hero-3d-explode');
    if (explodeBtn) {
      explodeBtn.addEventListener('click', function () {
        explodeTarget = explodeTarget > 0.5 ? 0 : 1;
        const active = explodeTarget > 0.5;
        explodeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        explodeBtn.textContent = active ? 'Close Parts' : 'Open Parts';
        if (active) {
          explodeBtn.classList.add('bg-[#0b7a63]', 'text-white', 'border-[#10b981]');
          explodeBtn.classList.remove('bg-transparent', 'text-slate-200', 'border-slate-700');
        } else {
          explodeBtn.classList.remove('bg-[#0b7a63]', 'text-white', 'border-[#10b981]');
          explodeBtn.classList.add('bg-transparent', 'text-slate-200', 'border-slate-700');
        }
      });
    }

    const xrayBtn = document.getElementById('hero-3d-xray');
    function setXrayState(active) {
      xrayTarget = active ? 1 : 0;
      if (!xrayBtn) return;
      xrayBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) {
        xrayBtn.classList.add('bg-[#0b7a63]', 'text-white', 'border-[#10b981]');
        xrayBtn.classList.remove('bg-transparent', 'text-slate-200', 'border-slate-700');
      } else {
        xrayBtn.classList.remove('bg-[#0b7a63]', 'text-white', 'border-[#10b981]');
        xrayBtn.classList.add('bg-transparent', 'text-slate-200', 'border-slate-700');
      }
    }
    if (xrayBtn) {
      xrayBtn.addEventListener('click', function () {
        setXrayState(xrayTarget < 0.5);
      });
    }

    const windingCopperBtn = document.getElementById('hero-3d-winding-copper');
    const windingAlumBtn = document.getElementById('hero-3d-winding-aluminum');
    function setWindingMode(mode) {
      windingMode = mode === 'aluminum' ? 'aluminum' : 'copper';
      if (windingMode === 'copper') {
        matWinding.color.copy(srgb(0xd4713a));
        matWinding.emissive.copy(srgb(0x4a1d06));
        matWinding.emissiveIntensity = 0.34;
        HOTSPOT_CATALOG.pump.productId = 'pumping-machine-copper-aluminum';
        HOTSPOT_CATALOG.pump.metric = '0.5–1.0 HP · Pure Copper Coil';
        HOTSPOT_CATALOG.pump.price = '₦72,000';
      } else {
        matWinding.color.copy(srgb(0xdbe4ee));
        matWinding.emissive.copy(srgb(0x1e293b));
        matWinding.emissiveIntensity = 0.25;
        HOTSPOT_CATALOG.pump.productId = 'pumping-machine-copper-aluminum';
        HOTSPOT_CATALOG.pump.metric = '0.5–1.0 HP · Aluminum Winding';
        HOTSPOT_CATALOG.pump.price = '₦62,000';
      }

      if (windingCopperBtn && windingAlumBtn) {
        const isCopper = windingMode === 'copper';
        windingCopperBtn.setAttribute('aria-pressed', isCopper ? 'true' : 'false');
        windingAlumBtn.setAttribute('aria-pressed', isCopper ? 'false' : 'true');
        windingCopperBtn.className = isCopper
          ? 'min-h-[26px] px-2.5 rounded-md bg-[#b45309] text-white text-[11px] font-semibold whitespace-nowrap transition-colors'
          : 'min-h-[26px] px-2.5 rounded-md text-slate-300 hover:text-white text-[11px] font-semibold whitespace-nowrap transition-colors';
        windingAlumBtn.className = !isCopper
          ? 'min-h-[26px] px-2.5 rounded-md bg-slate-600 text-white text-[11px] font-semibold whitespace-nowrap transition-colors'
          : 'min-h-[26px] px-2.5 rounded-md text-slate-300 hover:text-white text-[11px] font-semibold whitespace-nowrap transition-colors';
      }

      if (selectedPartKey === 'pump' && inspectorCard) {
        inspectorMetric.textContent = HOTSPOT_CATALOG.pump.metric;
        inspectorPrice.textContent = HOTSPOT_CATALOG.pump.price;
      }
    }
    if (windingCopperBtn) {
      windingCopperBtn.addEventListener('click', function () {
        setWindingMode('copper');
        setXrayState(true);
      });
    }
    if (windingAlumBtn) {
      windingAlumBtn.addEventListener('click', function () {
        setWindingMode('aluminum');
        setXrayState(true);
      });
    }

    const flowBtn = document.getElementById('hero-3d-flow');
    const flowReadout = document.getElementById('hero-3d-readout');
    function setFlowMode(nextMode) {
      if (!FLOW_MODES[nextMode]) return;
      flowMode = nextMode;
      const cfg = FLOW_MODES[flowMode];
      statusLedMat.color.setHex(cfg.led);
      if (flowReadout) flowReadout.textContent = cfg.label;
      if (flowBtn) {
        flowBtn.textContent =
          flowMode === 'normal'
            ? 'High Flow'
            : flowMode === 'boost'
              ? 'Standby'
              : 'Normal';
      }
    }
    if (flowBtn) {
      flowBtn.addEventListener('click', function () {
        const order = ['normal', 'boost', 'idle'];
        const next = order[(order.indexOf(flowMode) + 1) % order.length];
        setFlowMode(next);
      });
    }

    const zoomInBtn = document.getElementById('hero-3d-zoom-in');
    const zoomOutBtn = document.getElementById('hero-3d-zoom-out');
    const resetBtn = document.getElementById('hero-3d-reset');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', function () {
        orbit.goalRadius = Math.max(3.8, orbit.goalRadius - 1.0);
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', function () {
        orbit.goalRadius = Math.min(11.5, orbit.goalRadius + 1.0);
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        explodeTarget = 0;
        setXrayState(false);
        setWindingMode('copper');
        if (explodeBtn) {
          explodeBtn.setAttribute('aria-pressed', 'false');
          explodeBtn.textContent = 'Open Parts';
          explodeBtn.classList.remove('bg-[#0b7a63]', 'text-white', 'border-[#10b981]');
          explodeBtn.classList.add('bg-transparent', 'text-slate-200', 'border-slate-700');
        }
        resetCameraOverview();
      });
    }

    // Scroll-Driven Subtle 3D Parallax Choreography (Awwwards Scrollytelling Touch)
    window.addEventListener(
      'scroll',
      function () {
        if (prefersReducedMotion) return;
        scrollParallax = Math.max(0, Math.min(1, (window.scrollY || 0) / 480));
      },
      { passive: true }
    );

    // ResizeObserver
    function handleResize() {
      if (disposed) return;
      const w = Math.max(container.clientWidth || 320, 260);
      const h = Math.max(container.clientHeight || 300, 260);
      camera.aspect = w / h;
      if (!selectedPartKey) {
        orbit.goalRadius = OVERVIEW_ORBIT.radius * getNarrowBoost();
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(handleResize);
      ro.observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        function (entries) {
          const entry = entries[0];
          isInViewport = entry ? entry.isIntersecting : true;
          if (isInViewport && !document.hidden) {
            lastTime = performance.now();
            scheduleNextFrame();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(container);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && isInViewport) {
        lastTime = performance.now();
        scheduleNextFrame();
      }
    });

    renderer.domElement.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      contextLost = true;
    });
    renderer.domElement.addEventListener('webglcontextrestored', function () {
      contextLost = false;
      lastTime = performance.now();
      scheduleNextFrame();
    });

    // =========================================================================
    // Software WebGL Pacing (afterDraw fenceSync)
    // =========================================================================
    const gl = renderer.getContext();
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    function afterDraw(fn) {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(fn);
        return;
      }
      if (isWebGL2 && typeof gl.fenceSync === 'function') {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = function () {
          if (disposed || !isInViewport || document.hidden || contextLost) {
            try {
              gl.deleteSync(fence);
            } catch {
              // ignore
            }
            return;
          }
          const status = gl.clientWaitSync(fence, 0, 0);
          if (status === gl.TIMEOUT_EXPIRED) {
            syncTimerId = setTimeout(poll, 16);
            return;
          }
          gl.deleteSync(fence);
          syncTimerId = setTimeout(fn, 80);
        };
        poll();
      } else {
        syncTimerId = setTimeout(fn, 90);
      }
    }

    // =========================================================================
    // Frame Simulation & Hotspot Projection
    // =========================================================================
    let elapsed = 0;
    let lastTime = performance.now();

    function projectHotspots() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;

      Object.keys(HOTSPOT_CATALOG).forEach(function (key) {
        const btn = hotspotButtons[key];
        if (!btn) return;
        const info = HOTSPOT_CATALOG[key];
        tempProjectVec.copy(info.localAnchor);
        // Shift hotspot slightly when exploded so pins follow parts
        if (key === 'filter') tempProjectVec.y += explodeCurrent * 0.45;
        if (key === 'controller') tempProjectVec.y += explodeCurrent * 0.35;
        if (key === 'voltage') tempProjectVec.z += explodeCurrent * 0.35;
        tempProjectVec.applyMatrix4(assembly.matrixWorld);
        tempProjectVec.project(camera);

        const isVisible = tempProjectVec.z < 1 && tempProjectVec.z > -1;
        if (!isVisible) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          return;
        }
        const x = (tempProjectVec.x * 0.5 + 0.5) * w;
        const y = (-tempProjectVec.y * 0.5 + 0.5) * h;
        // Clamp safely inside stage margins away from top HUD & bottom control dock
        const padX = w < 640 ? 28 : 56;
        const cx = Math.max(padX, Math.min(w - padX, x));
        const cy = Math.max(56, Math.min(h - 76, y));
        btn.style.left = cx + 'px';
        btn.style.top = cy + 'px';
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
      });
    }

    function stepSimulation(dt) {
      elapsed += dt;
      const damp = 1 - Math.exp(-6.5 * dt);
      const cfg = FLOW_MODES[flowMode];

      if (orbit.autoRotate && !isDragging) {
        orbit.goalTheta += dt * 0.22;
      }

      orbit.theta += (orbit.goalTheta - orbit.theta) * damp;
      orbit.phi += (orbit.goalPhi - orbit.phi) * damp;
      orbit.radius += (orbit.goalRadius - orbit.radius) * damp;
      orbit.target.lerp(orbit.goalTarget, damp);

      // Compute spherical camera coordinates cleanly (with gentle scroll parallax when browsing)
      const scrollThetaOffset = !isDragging && !selectedPartKey ? scrollParallax * 0.45 : 0;
      const scrollPhiOffset = !isDragging && !selectedPartKey ? -scrollParallax * 0.16 : 0;
      const effPhi = Math.max(0.55, Math.min(1.52, orbit.phi + scrollPhiOffset));
      const effTheta = orbit.theta + scrollThetaOffset;
      const sinPhi = Math.sin(effPhi);
      camera.position.set(
        orbit.target.x + orbit.radius * sinPhi * Math.sin(effTheta),
        orbit.target.y + orbit.radius * Math.cos(effPhi),
        orbit.target.z + orbit.radius * sinPhi * Math.cos(effTheta)
      );
      camera.lookAt(orbit.target);

      // Smooth Explode View + X-Ray Cutaway animation across sub-assemblies
      explodeCurrent += (explodeTarget - explodeCurrent) * damp;
      xrayCurrent += (xrayTarget - xrayCurrent) * damp;
      matPumpEnamel.opacity = 1.0 - xrayCurrent * 0.78;
      matPumpEnamel.depthWrite = xrayCurrent < 0.25;
      matFilterCapBlue.opacity = 1.0 - xrayCurrent * 0.62;
      matFilterCapBlue.depthWrite = xrayCurrent < 0.25;
      coilCoreGroup.rotation.x += dt * (cfg.rpm * 0.35);

      filterHeadGroup.position.y = explodeCurrent * 0.55;
      filterCoreGroup.position.y = explodeCurrent * 0.16;
      filterShellGroup.position.y = -explodeCurrent * 0.26;
      voluteFrontGroup.position.x = 0.54 + explodeCurrent * 0.52;
      impellerGroup.position.x = 0.54 + explodeCurrent * 0.24;
      controllerGroup.position.y = 0.86 + explodeCurrent * 0.36;
      voltageGroup.position.z = 1.18 + explodeCurrent * 0.36;

      // Spin impeller & breathe pressure gauge based on Flow Power mode
      impellerGroup.rotation.x += dt * cfg.rpm;
      const targetNeedle = cfg.barNeedle + Math.sin(elapsed * 3.0) * (flowMode === 'idle' ? 0.02 : 0.08);
      needlePivot.rotation.z += (targetNeedle - needlePivot.rotation.z) * damp;

      matWaterCore.emissiveIntensity =
        (flowMode === 'boost' ? 1.05 : flowMode === 'idle' ? 0.35 : 0.78) +
        Math.sin(elapsed * 2.6) * 0.14;

      // Hydraulic stream particles
      const streamPosAttr = streamGeo.attributes.position;
      for (let i = 0; i < STREAM_COUNT; i++) {
        streamOffsets[i] = (streamOffsets[i] + dt * cfg.particleSpeed) % 1;
        fullFlowCurve.getPointAt(streamOffsets[i], tempCurvePt);
        streamPosAttr.array[i * 3] = tempCurvePt.x + streamJitter[i * 2];
        streamPosAttr.array[i * 3 + 1] = tempCurvePt.y + streamJitter[i * 2 + 1];
        streamPosAttr.array[i * 3 + 2] = tempCurvePt.z;
      }
      streamPosAttr.needsUpdate = true;

      // Rising bubbles in filter housing
      const bubbleFactor = flowMode === 'boost' ? 1.9 : flowMode === 'idle' ? 0.18 : 1.0;
      const bubblePosAttr = bubbleGeo.attributes.position;
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        let y = bubblePosAttr.array[i * 3 + 1] + dt * bubbleSpeeds[i] * bubbleFactor;
        if (y > 0.62) y = -0.62;
        const a = bubbleAngles[i] + elapsed * 0.45 * bubbleFactor;
        bubblePosAttr.array[i * 3] = Math.cos(a) * bubbleRadii[i];
        bubblePosAttr.array[i * 3 + 1] = y;
        bubblePosAttr.array[i * 3 + 2] = Math.sin(a) * bubbleRadii[i];
      }
      bubblePosAttr.needsUpdate = true;
    }

    function tick() {
      if (disposed || !isInViewport || document.hidden || contextLost) return;
      const now = performance.now();
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      stepSimulation(dt);
      assembly.updateMatrixWorld(true);
      renderer.render(scene, camera);
      projectHotspots();
      afterDraw(tick);
    }

    function scheduleNextFrame() {
      if (rafId) cancelAnimationFrame(rafId);
      if (syncTimerId) clearTimeout(syncTimerId);
      if (!isInViewport || document.hidden || contextLost) return;
      rafId = requestAnimationFrame(tick);
    }

    // Expose programmatic test & navigation control API
    window.__EMERALD_3D_SCENE__ = {
      isSoftwareGl: isSoftwareGl,
      selectPart: selectHardwarePart,
      resetView: resetCameraOverview,
      setFlowMode: setFlowMode,
      toggleExplode: function () {
        if (explodeBtn) explodeBtn.click();
      },
      getState: function () {
        return {
          selectedPart: selectedPartKey,
          exploded: explodeTarget > 0.5,
          flowMode: flowMode,
          theta: Number(orbit.theta.toFixed(3)),
          radius: Number(orbit.radius.toFixed(2)),
        };
      },
      resize: handleResize,
    };

    handleResize();
    setFlowMode('normal');
    stepSimulation(0.016);
    assembly.updateMatrixWorld(true);
    renderer.render(scene, camera);
    projectHotspots();

    lastTime = performance.now();
    afterDraw(tick);
  }

  document.addEventListener('DOMContentLoaded', initHero3DScene);
})();
