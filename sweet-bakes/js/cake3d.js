/* =========================================================
   CAKE3D.JS: a realistic 3D cake drawn with Three.js (WebGL)
   Used on the home page (hero) and on the "Design a Cake" page.

   Usage:
     const cake = await mountCake3D(containerElement, { tiers: 3, ... });
     cake.update({ tiers: 2, drip: '#ff0000' });   // rebuild with new options

   Three.js is loaded from a CDN, so you need an internet connection.
   If it fails, the container gets the class "no-webgl" and CSS shows a photo instead.
   ========================================================= */

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CAKE_DEFAULTS = {
  tiers: 3,                 // 1, 2 or 3 layers
  shape: 'round',           // 'round' or 'square'
  body: '#4a2219',          // frosting colour on the sides (flavour)
  drip: '#2a0f0a',          // ganache drip colour
  cream: '#fff3e6',         // piped cream rosettes
  toppings: ['balls', 'cream', 'cherries', 'sprinkles', 'candles'],
  autoRotate: true,
  orbiters: false,          // little chocolate balls flying around the cake
  parallax: false,          // camera follows the mouse a little
};

async function mountCake3D(container, userOpts = {}) {
  let THREE;
  try {
    THREE = await import(THREE_URL);
    const test = document.createElement('canvas');
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('No WebGL');
  } catch (err) {
    console.warn('3D cake disabled:', err.message);
    container.classList.add('no-webgl');
    return { update() {} };
  }

  let opts = { ...CAKE_DEFAULTS, ...userOpts };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Renderer, scene, camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.touchAction = 'pan-y';
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  /* A soft "photo studio" reflection map, so glossy chocolate shines realistically */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x3a2420, side: THREE.BackSide })));
  [[0, 8, 0, 14, 0xffffff], [-8, 3, 4, 6, 0xffe2c8], [8, 2, -3, 5, 0xffc4d6]].forEach(([x, y, z, s, c]) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    panel.position.set(x, y, z); panel.lookAt(0, 0, 0); studio.add(panel);
  });
  scene.environment = pmrem.fromScene(studio, 0.04).texture;
  scene.environmentIntensity = 0.55;

  /* Lights: warm key light with shadows, pink rim light, soft fill */
  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x3b1a12, 0.9));
  const key = new THREE.DirectionalLight(0xfff4e8, 2.6);
  key.position.set(3, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8fb0, 1.8); rim.position.set(-4, 2.5, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.6); fill.position.set(-3, 1, 4); scene.add(fill);

  // invisible floor that only shows the shadow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* ---------- Canvas textures (made in code, no image files needed) ---------- */
  function canvasTex(w, h, draw, repeatX = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, 1);
    return t;
  }
  // spatula strokes in the frosting (used as a bump map)
  const strokeTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * h, k = 1 + Math.floor(Math.random() * 3), ph = Math.random() * 6;
      g.strokeStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},${0.08 + Math.random() * 0.12})`;
      g.lineWidth = 2 + Math.random() * 7; g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 * k + ph) * 6);
      g.stroke();
    }
  }, 2);
  const candleTex = canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = '#fff6f0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e4517c';
    for (let y = -h; y < h * 2; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 50); g.lineTo(w, y + 68); g.lineTo(0, y + 18); g.fill(); }
  });

  /* ---------- Materials ---------- */
  const mats = {};
  function makeMaterials() {
    Object.values(mats).forEach((m) => m.dispose());
    mats.body  = new THREE.MeshStandardMaterial({ color: opts.body, roughness: 0.62, bumpMap: strokeTex, bumpScale: 1.2, flatShading: opts.shape === 'square' });
    mats.drip  = new THREE.MeshPhysicalMaterial({ color: opts.drip, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.15, flatShading: opts.shape === 'square' });
    mats.cream = new THREE.MeshStandardMaterial({ color: opts.cream, roughness: 0.75 });
    mats.choco = new THREE.MeshPhysicalMaterial({ color: 0x3b1a10, roughness: 0.25, clearcoat: 0.8 });
    mats.white = new THREE.MeshPhysicalMaterial({ color: 0xf3e6d3, roughness: 0.3, clearcoat: 0.6 });
    mats.cherry = new THREE.MeshPhysicalMaterial({ color: 0xb3122e, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    mats.stem  = new THREE.MeshStandardMaterial({ color: 0x4d6b2a, roughness: 0.8 });
    mats.plate = new THREE.MeshPhysicalMaterial({ color: 0xfaf6f2, roughness: 0.2, clearcoat: 1 });
    mats.candle = new THREE.MeshStandardMaterial({ map: candleTex, roughness: 0.5 });
    mats.flame = new THREE.MeshBasicMaterial({ color: 0xffc24a });
    mats.sprinkle = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  }

  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const mesh = (geo, mat) => shadowy(new THREE.Mesh(geo, mat));

  /* A point on the edge of a tier (works for round and square cakes) */
  function edgePoint(angle, r) {
    let x = Math.cos(angle), z = Math.sin(angle);
    if (opts.shape === 'square') { const m = Math.max(Math.abs(x), Math.abs(z)); x /= m; z /= m; r *= 0.82; }
    return [x * r, z * r];
  }
  function tierGeometry(r, h) {
    if (opts.shape === 'square') { const g = new THREE.CylinderGeometry(r * 1.16, r * 1.16, h, 4, 1); g.rotateY(Math.PI / 4); return g; }
    return new THREE.CylinderGeometry(r, r, h, 96, 1);
  }

  /* ---------- Build the whole cake ---------- */
  let cake, flames = [], candleLight, tiersInfo = [], buildTime = 0, orbiters;
  const H = 0.5; // height of one tier

  function buildCake() {
    makeMaterials();
    const g = new THREE.Group();
    const has = (t) => opts.toppings.includes(t);
    const n = Math.max(1, Math.min(3, opts.tiers));
    const baseR = n === 1 ? 0.95 : 1.0;

    // Cake stand
    const stand = new THREE.Group();
    const foot = mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.06, 64), mats.plate); foot.position.y = 0.03; stand.add(foot);
    const column = mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.42, 48), mats.plate); column.position.y = 0.27; stand.add(column);
    const plate = mesh(new THREE.CylinderGeometry(baseR + 0.32, baseR + 0.22, 0.06, 96), mats.plate); plate.position.y = 0.5; stand.add(plate);
    g.add(stand);

    let y = 0.53;
    tiersInfo = [];
    for (let i = 0; i < n; i++) {
      const r = baseR * (1 - i * 0.25);
      const tier = new THREE.Group();
      const body = mesh(tierGeometry(r, H), mats.body); body.position.y = H / 2; tier.add(body);

      // shiny ganache on top + drips running down the sides
      const cap = mesh(tierGeometry(r + 0.012, 0.05), mats.drip); cap.position.y = H - 0.02; tier.add(cap);
      const drips = Math.round(r * 30);
      for (let d = 0; d < drips; d++) {
        const a = (d / drips) * Math.PI * 2 + Math.random() * 0.1;
        const len = 0.06 + Math.random() * (H * 0.55);
        const rad = 0.03 + Math.random() * 0.018;
        const drop = mesh(new THREE.CapsuleGeometry(rad, len, 4, 10), mats.drip);
        const [x, z] = edgePoint(a, r + 0.004);
        drop.position.set(x, H - len / 2 - 0.02, z);
        drop.scale.set(1, 1, 0.55); drop.lookAt(x * 3, drop.position.y, z * 3); // flatten against the cake wall
        tier.add(drop);
      }

      // piped cream rosettes around the top edge
      if (has('cream')) {
        const count = Math.round(r * 18);
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2;
          const [x, z] = edgePoint(a, r - 0.08);
          const ros = new THREE.Group();
          const base = mesh(new THREE.SphereGeometry(0.06, 16, 10), mats.cream); base.scale.y = 0.7; ros.add(base);
          const tip = mesh(new THREE.ConeGeometry(0.055, 0.1, 8), mats.cream); tip.position.y = 0.05; tip.rotation.y = Math.random(); ros.add(tip);
          ros.position.set(x, H + 0.02, z); tier.add(ros);
        }
        // pearl border at the bottom
        const pearls = Math.round(r * 34);
        for (let k = 0; k < pearls; k++) {
          const [x, z] = edgePoint((k / pearls) * Math.PI * 2, r + 0.01);
          const p = mesh(new THREE.SphereGeometry(0.035, 12, 8), mats.cream); p.position.set(x, 0.03, z); tier.add(p);
        }
      }

      tier.userData = { targetY: y, delay: i * 0.25 };
      tier.position.y = y;
      g.add(tier);
      tiersInfo.push({ r, top: y + H });
      y += H;
    }

    const top = tiersInfo[n - 1], topY = top.top + 0.02;
    const deco = new THREE.Group(); // toppings on the top tier (they "pop" in)

    if (has('balls')) {
      for (let k = 0; k < 16; k++) {
        const rr = Math.sqrt(Math.random()) * top.r * 0.5, a = Math.random() * Math.PI * 2, s = 0.05 + Math.random() * 0.03;
        const b = mesh(new THREE.SphereGeometry(s, 24, 16), k % 3 ? mats.choco : mats.white);
        b.position.set(Math.cos(a) * rr, topY + s + (k > 9 ? s * 1.2 : 0), Math.sin(a) * rr); deco.add(b);
      }
    }
    if (has('cherries')) {
      const c = 6;
      for (let k = 0; k < c; k++) {
        const a = (k / c) * Math.PI * 2 + 0.3;
        const [x, z] = edgePoint(a, top.r - 0.08);
        const ch = mesh(new THREE.SphereGeometry(0.07, 24, 16), mats.cherry); ch.position.set(x, topY + 0.15, z); deco.add(ch);
        const stem = mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.16, 6), mats.stem);
        stem.position.set(x + 0.02, topY + 0.26, z); stem.rotation.z = -0.35; deco.add(stem);
      }
    }
    flames = [];
    if (has('candles')) {
      const c = n === 1 ? 3 : 4;
      for (let k = 0; k < c; k++) {
        const a = (k / c) * Math.PI * 2 + 0.7, rr = top.r * 0.42;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        const candle = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 16), mats.candle); candle.position.set(x, topY + 0.18, z); deco.add(candle);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), mats.flame);
        flame.scale.set(1, 2.1, 1); flame.position.set(x, topY + 0.43, z); deco.add(flame); flames.push(flame);
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        core.position.y = -0.01; flame.add(core);
      }
      candleLight = new THREE.PointLight(0xffa040, 1.6, 3, 1.5); candleLight.position.set(0, topY + 0.55, 0); deco.add(candleLight);
    }
    deco.userData.pop = true; deco.scale.setScalar(0.001);
    g.add(deco);

    // colourful sprinkles scattered on every tier top (one InstancedMesh = fast)
    if (has('sprinkles')) {
      const count = 220, inst = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.008, 0.035, 2, 6), mats.sprinkle, count);
      const colors = [0xe4517c, 0xffe4c4, 0x7bd3c4, 0xffd24a, 0xffffff, 0x9b6bff].map((c) => new THREE.Color(c));
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let k = 0; k < count; k++) {
        const ti = Math.floor(Math.random() * n), t = tiersInfo[ti], inner = ti < n - 1 ? tiersInfo[ti + 1].r + 0.04 : 0;
        const rr = inner + Math.random() * (t.r - 0.15 - inner), a = Math.random() * Math.PI * 2;
        let [x, z] = edgePoint(a, rr);
        e.set(Math.PI / 2, Math.random() * Math.PI, 0); q.setFromEuler(e);
        m.compose(new THREE.Vector3(x, t.top + 0.012, z), q, new THREE.Vector3(1, 1, 1));
        inst.setMatrixAt(k, m); inst.setColorAt(k, colors[k % colors.length]);
      }
      inst.castShadow = true; g.add(inst);
    }

    // chocolate balls orbiting around the cake (hero only)
    orbiters = null;
    if (opts.orbiters) {
      orbiters = new THREE.Group();
      for (let k = 0; k < 7; k++) {
        const b = mesh(new THREE.SphereGeometry(0.05 + Math.random() * 0.05, 24, 16), k % 2 ? mats.choco : mats.cherry);
        b.userData = { r: 1.7 + Math.random() * 0.6, s: 0.25 + Math.random() * 0.35, o: Math.random() * 6, h: 0.6 + Math.random() * 1.6 };
        orbiters.add(b);
      }
      scene.add(orbiters);
    }

    g.userData.height = y;
    return g;
  }

  function disposeTree(obj) {
    obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  }

  function rebuild() {
    if (cake) { scene.remove(cake); disposeTree(cake); }
    if (orbiters) { scene.remove(orbiters); disposeTree(orbiters); }
    cake = buildCake();
    cake.rotation.y = rotY;
    scene.add(cake);
    buildTime = performance.now();
    frameCamera();
  }

  /* ---------- Camera framing & resize ---------- */
  let targetY = 1;
  function frameCamera() {
    const h = cake.userData.height;
    targetY = h * 0.6;
    const dist = 4.6 + h * 1.1;
    camera.position.set(0, targetY + dist * 0.38, dist);
    camera.lookAt(0, targetY, 0);
  }
  function resize() {
    const w = container.clientWidth, h = container.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);

  /* ---------- Interaction: drag to spin (with inertia) ---------- */
  let rotY = -0.4, vel = 0, dragging = false, lastX = 0, mouseX = 0, mouseY = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (!dragging) return; vel = (e.clientX - lastX) * 0.008; rotY += vel; lastX = e.clientX; });
  el.addEventListener('pointerup', () => (dragging = false));
  el.addEventListener('pointercancel', () => (dragging = false));
  if (opts.parallax) addEventListener('pointermove', (e) => { mouseX = e.clientX / innerWidth - 0.5; mouseY = e.clientY / innerHeight - 0.5; });

  /* ---------- Animation loop (paused when off-screen) ---------- */
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(container);
  const easeOutBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
  const easeOutBounce = (t) => { const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };

  function tick(now) {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = now / 1000, since = (now - buildTime) / 1000;

    // tiers drop onto the stand one by one, then toppings pop in
    cake.children.forEach((c) => {
      if (c.userData.targetY !== undefined) {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (since - c.userData.delay) / 0.8));
        c.position.y = c.userData.targetY + (1 - easeOutBounce(p)) * 3;
        c.visible = p > 0;
      } else if (c.userData.pop) {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (since - 0.25 * opts.tiers - 0.4) / 0.6));
        c.scale.setScalar(Math.max(0.001, easeOutBack(p)));
      }
    });

    if (!dragging) { vel *= 0.94; rotY += vel + (opts.autoRotate && !reduce ? 0.0035 : 0); }
    cake.rotation.y = rotY;
    cake.position.y = reduce ? 0 : Math.sin(t * 1.2) * 0.025;

    flames.forEach((f, i) => { const k = 1 + Math.sin(t * 18 + i * 2) * 0.12 + Math.sin(t * 31 + i) * 0.06; f.scale.set(1, 2.1 * k, 1); f.rotation.z = Math.sin(t * 7 + i) * 0.12; });
    if (candleLight) candleLight.intensity = 1.4 + Math.sin(t * 20) * 0.25;

    if (orbiters) orbiters.children.forEach((b) => { const d = b.userData, a = t * d.s + d.o;
      b.position.set(Math.cos(a) * d.r, d.h + Math.sin(t * 1.5 + d.o) * 0.15, Math.sin(a) * d.r * 0.7); });

    if (opts.parallax) {
      camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.04;
      camera.lookAt(0, targetY - mouseY * 0.2, 0);
    }
    renderer.render(scene, camera);
  }

  resize();
  rebuild();
  requestAnimationFrame(tick);

  return {
    update(newOpts) { opts = { ...opts, ...newOpts }; rebuild(); },
  };
}
