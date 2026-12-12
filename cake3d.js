/**
 * Meja kue ulang tahun 3D (Three.js WebGL)
 * Tema: Ivory, Powder Blue, Cotton White, dan aksen hati merah.
 *
 * Isi meja: kue tiga tingkat di atas cake stand putar, empat cupcake,
 * menara macaron, kue stroberi, dua kado berbalon, dan bendera segitiga.
 * Alurnya: tiup lilin, potong tingkat paling atas (8 potong), potongan
 * disajikan di piring, lalu diambil. Kue hanya berputar kalau digeser.
 */
(() => {
  "use strict";

  const TAU = Math.PI * 2;

  // Tingkat paling atas yang bisa dipotong
  const SLICE_COUNT = 8;
  const SLICE_HALF = Math.PI / SLICE_COUNT;
  const SLICE_ORDER = [0, 1, 7, 2, 6, 3, 5, 4];
  const TOP_BASE = 2.28;
  const TOP_R = 0.76;
  const TOP_H = 0.64;
  const CAP_BOTTOM = 0.585;
  const CAP_CENTER = 0.63;
  const CUT_H = 0.675;
  const CUT_W = TOP_R + 0.03;

  // Piring saji di depan cake stand
  const PLATE_POS = { x: 0, y: 0, z: 2.75 };
  const PLATE_TOP = 0.05;

  const EASE = {
    linear: (t) => t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
  };

  function asColorTexture(tex) {
    const THREE = window.THREE;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createStripeTexture(baseColor, stripeColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 64);

    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 10;
    for (let i = -64; i <= 128; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 64, 64);
      ctx.stroke();
    }

    const tex = new window.THREE.CanvasTexture(canvas);
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    return asColorTexture(tex);
  }

  // Penampang potongan kue: bolu vanila, krim powder blue, dan selai merah
  function createCutFaceTexture() {
    const W = 128;
    const H = 256;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const toPxY = (y) => H * (1 - y / CUT_H);
    const band = (y0, y1, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, toPxY(y1), W, toPxY(y0) - toPxY(y1));
    };

    const sponge = "#F1DAB0";
    const cream = "#D3E4F3";
    const jam = "#C42F44";
    band(0, 0.17, sponge);
    band(0.17, 0.205, cream);
    band(0.205, 0.222, jam);
    band(0.222, 0.385, sponge);
    band(0.385, 0.42, cream);
    band(0.42, 0.437, jam);
    band(0.437, CAP_BOTTOM, sponge);

    // Pori-pori bolu
    const spongeBands = [[0, 0.17], [0.222, 0.385], [0.437, CAP_BOTTOM]];
    ctx.fillStyle = "rgba(176, 132, 74, 0.32)";
    spongeBands.forEach(([y0, y1]) => {
      for (let i = 0; i < 70; i++) {
        const px = Math.random() * W;
        const py = toPxY(y0 + Math.random() * (y1 - y0));
        ctx.beginPath();
        ctx.arc(px, py, 0.8 + Math.random() * 1.4, 0, TAU);
        ctx.fill();
      }
    });

    // Lapisan krim luar di sisi kue dan krim atas
    ctx.fillStyle = "#FFFAF0";
    const coatX = (W * (TOP_R - 0.04)) / CUT_W;
    ctx.fillRect(coatX, toPxY(CAP_BOTTOM), W - coatX, toPxY(0) - toPxY(CAP_BOTTOM));
    band(CAP_BOTTOM, CUT_H, "#B9D3E8");

    const tex = new window.THREE.CanvasTexture(canvas);
    tex.repeat.set(1 / CUT_W, 1 / CUT_H);
    return asColorTexture(tex);
  }

  function createHeartGeometry(scale = 0.22, depth = 0.08) {
    const THREE = window.THREE;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.85 * scale);
    shape.bezierCurveTo(-0.95 * scale, -0.25 * scale, -1.15 * scale, 0.55 * scale, -0.55 * scale, 0.85 * scale);
    shape.bezierCurveTo(-0.2 * scale, 1.02 * scale, 0, 0.72 * scale, 0, 0.48 * scale);
    shape.bezierCurveTo(0, 0.72 * scale, 0.2 * scale, 1.02 * scale, 0.55 * scale, 0.85 * scale);
    shape.bezierCurveTo(1.15 * scale, 0.55 * scale, 0.95 * scale, -0.25 * scale, 0, -0.85 * scale);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.025 * (scale / 0.22),
      bevelThickness: 0.025 * (scale / 0.22)
    });
    geom.center();
    return geom;
  }

  function initBirthdayCake3D(options) {
    const {
      canvas,
      container,
      reducedMotion = false,
      onTapCake = () => {},
      onPhaseChange = () => {}
    } = options || {};

    const THREE = window.THREE;
    if (!THREE || !canvas || !container) {
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (_) {
      return null;
    }

    const isSmallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

    // ===== CAHAYA =====
    scene.add(new THREE.AmbientLight(0xfffaf2, 1.25));
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe6eef6, 1.1));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(4.5, 8.5, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isSmallScreen ? 1024 : 2048, isSmallScreen ? 1024 : 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe4f6, 0.9);
    rimLight.position.set(-5.2, 4.2, -4.0);
    scene.add(rimLight);

    const candleGlowLight = new THREE.PointLight(0xffbe5c, 1.4, 7.5, 1.6);
    candleGlowLight.position.set(0, 3.45, 0.4);
    scene.add(candleGlowLight);

    // stageGroup = meja (diam). cakeGroup = cake stand putar di tengah meja.
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);
    const cakeGroup = new THREE.Group();
    stageGroup.add(cakeGroup);
    const topTierGroup = new THREE.Group();
    topTierGroup.position.y = TOP_BASE;
    cakeGroup.add(topTierGroup);

    // ===== MATERIAL =====
    const std = (color, roughness = 0.5, metalness = 0.02, extra = {}) =>
      new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra));

    const matIvoryCake = std(0xfffaf0, 0.62);
    const matPowderCake = std(0xc2daf0, 0.56);
    const matPowderFrosting = std(0xb9d3e8, 0.44, 0.04);
    const matWhiteFrosting = std(0xffffff, 0.4, 0.04);
    const matPorcelain = std(0xffffff, 0.24, 0.08);
    const matPorcelainRim = std(0xb9d3e8, 0.3, 0.1);
    const matRedHeart = std(0xc42f44, 0.3, 0.06);
    const matStrawberry = std(0xc8283f, 0.34, 0.04);
    const matWrapperBlue = std(0xaecae2, 0.68, 0.02, { flatShading: true });
    const matWrapperWhite = std(0xf7f3ea, 0.7, 0.02, { flatShading: true });
    const matWick = std(0x2a2f38, 0.9, 0);
    const matTable = std(0xfdfbf6, 0.95, 0);
    const matTableTrim = std(0xb9d3e8, 0.6, 0.02);
    const matGiftBlue = std(0xb9d3e8, 0.6);
    const matGiftWhite = std(0xfffdf8, 0.6);
    const matRibbon = std(0xc42f44, 0.42, 0.04);
    const matCone = std(0xfdf8ee, 0.6);
    const matFlameOuter = new THREE.MeshBasicMaterial({ color: 0xffb338, transparent: true, opacity: 0.94 });
    const matFlameInner = new THREE.MeshBasicMaterial({ color: 0xfff8d6 });
    const matCandleRed = std(0xffffff, 0.45, 0, { map: createStripeTexture("#FFFFFF", "#C42F44") });
    const matCandleBlue = std(0xffffff, 0.45, 0, { map: createStripeTexture("#DCEAF6", "#4A6B8A") });
    const matCutFace = std(0xffffff, 0.82, 0, { map: createCutFaceTexture(), side: THREE.DoubleSide });

    function add(parent, geom, mat, x = 0, y = 0, z = 0, shadow = true) {
      const m = new THREE.Mesh(geom, mat);
      m.position.set(x, y, z);
      if (shadow) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
      parent.add(m);
      return m;
    }

    // ===== 1. MEJA BERTAPLAK + KONFETI KERTAS =====
    const table = add(stageGroup, new THREE.CylinderGeometry(4.3, 4.3, 0.05, 72), matTable, 0, -0.025, 0, false);
    table.receiveShadow = true;
    const tableTrim = add(stageGroup, new THREE.TorusGeometry(4.3, 0.032, 8, 120), matTableTrim, 0, -0.004, 0, false);
    tableTrim.rotation.x = Math.PI / 2;

    (function scatterTableConfetti() {
      const count = 90;
      const geom = new THREE.CylinderGeometry(0.048, 0.048, 0.008, 10);
      const inst = new THREE.InstancedMesh(geom, std(0xffffff, 0.6), count);
      const palette = [0xc42f44, 0xb9d3e8, 0x4a6b8a, 0xe8a0aa, 0x8fb2cf];
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const c = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const r = 2.15 + Math.random() * 1.95;
        const a = Math.random() * TAU;
        e.set((Math.random() - 0.5) * 0.2, Math.random() * TAU, (Math.random() - 0.5) * 0.2);
        q.setFromEuler(e);
        m.compose(new THREE.Vector3(Math.cos(a) * r, 0.006, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c.setHex(palette[i % palette.length]));
      }
      inst.receiveShadow = true;
      stageGroup.add(inst);
    })();

    // ===== 2. CAKE STAND PORSELEN (ikut berputar bersama kue) =====
    add(cakeGroup, new THREE.CylinderGeometry(0.52, 0.82, 0.14, 36), matPorcelain, 0, 0.07, 0);
    add(cakeGroup, new THREE.CylinderGeometry(0.24, 0.34, 0.36, 32), matPorcelain, 0, 0.3, 0);
    add(cakeGroup, new THREE.CylinderGeometry(1.92, 1.84, 0.11, 48), matPorcelain, 0, 0.51, 0);
    const standRim = add(cakeGroup, new THREE.TorusGeometry(1.88, 0.035, 14, 56), matPorcelainRim, 0, 0.55, 0, false);
    standRim.rotation.x = Math.PI / 2;

    // Krim leleh dan mutiara krim mengelilingi tingkat kue
    function addDripsAndPearls(parent, opts) {
      const { radius, topY, baseY, dripCount, dripMat, pearlCount, pearlMat, pearlSize = 0.085, addRedStuds = false } = opts;

      add(parent, new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.09, 44), dripMat, 0, topY, 0);

      for (let i = 0; i < dripCount; i++) {
        const angle = (i / dripCount) * TAU;
        const dripLen = 0.16 + ((i * 7) % 4) * 0.065;
        const drip = add(
          parent,
          new THREE.CapsuleGeometry(0.072, dripLen, 6, 10),
          dripMat,
          Math.cos(angle) * (radius + 0.015),
          topY - dripLen * 0.5 - 0.02,
          Math.sin(angle) * (radius + 0.015)
        );
        drip.receiveShadow = false;
      }

      const pearlGeom = new THREE.SphereGeometry(pearlSize, 12, 10);
      for (let i = 0; i < pearlCount; i++) {
        const angle = (i / pearlCount) * TAU;
        add(parent, pearlGeom, pearlMat, Math.cos(angle) * (radius + 0.05), baseY + pearlSize * 0.72, Math.sin(angle) * (radius + 0.05));
      }

      if (addRedStuds) {
        const studGeom = new THREE.SphereGeometry(0.052, 12, 10);
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * TAU;
          add(parent, studGeom, matRedHeart, Math.cos(angle) * (radius + 0.03), baseY + 0.3, Math.sin(angle) * (radius + 0.03), false);
        }
      }
    }

    // ===== 3. KUE UTAMA TIGA TINGKAT =====
    add(cakeGroup, new THREE.CylinderGeometry(1.56, 1.6, 0.92, 48), matIvoryCake, 0, 1.02, 0);
    addDripsAndPearls(cakeGroup, {
      radius: 1.56,
      topY: 1.47,
      baseY: 0.56,
      dripCount: 18,
      dripMat: matPowderFrosting,
      pearlCount: 24,
      pearlMat: matPowderFrosting,
      pearlSize: 0.095,
      addRedStuds: true
    });

    add(cakeGroup, new THREE.CylinderGeometry(1.14, 1.18, 0.78, 48), matPowderCake, 0, 1.88, 0);
    addDripsAndPearls(cakeGroup, {
      radius: 1.14,
      topY: 2.26,
      baseY: 1.49,
      dripCount: 14,
      dripMat: matWhiteFrosting,
      pearlCount: 20,
      pearlMat: matWhiteFrosting,
      pearlSize: 0.08
    });

    const tierHeartGeom = createHeartGeometry(0.24, 0.08);
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
      const heart = add(cakeGroup, tierHeartGeom, matRedHeart, Math.sin(rotY) * 1.18, 1.84, Math.cos(rotY) * 1.18);
      heart.rotation.y = rotY;
    });

    // Tingkat paling atas dibangun dari 8 potongan supaya bisa dipotong sungguhan
    const cutFaceShape = new THREE.Shape();
    cutFaceShape.moveTo(0, 0);
    cutFaceShape.lineTo(TOP_R, 0);
    cutFaceShape.lineTo(TOP_R, CAP_BOTTOM);
    cutFaceShape.lineTo(CUT_W, CAP_BOTTOM);
    cutFaceShape.lineTo(CUT_W, CUT_H);
    cutFaceShape.lineTo(0, CUT_H);
    cutFaceShape.lineTo(0, 0);
    const cutFaceGeom = new THREE.ShapeGeometry(cutFaceShape);

    const wedgeBodyGeom = new THREE.CylinderGeometry(TOP_R, TOP_R, TOP_H, 10, 1, false, -SLICE_HALF, SLICE_HALF * 2);
    const wedgeCapGeom = new THREE.CylinderGeometry(CUT_W, CUT_W, CUT_H - CAP_BOTTOM, 10, 1, false, -SLICE_HALF, SLICE_HALF * 2);
    const wedgePearlGeom = new THREE.SphereGeometry(0.068, 12, 10);
    const berryGeom = new THREE.SphereGeometry(0.085, 14, 12);
    const rosetteGeom = new THREE.SphereGeometry(0.075, 12, 10);

    function buildWedge(index) {
      const wedge = new THREE.Group();
      wedge.name = `potongan-${index + 1}`;

      add(wedge, wedgeBodyGeom, matIvoryCake, 0, TOP_H / 2, 0);
      add(wedge, wedgeCapGeom, matPowderFrosting, 0, CAP_CENTER, 0);

      [-SLICE_HALF, SLICE_HALF].forEach((theta) => {
        const face = add(wedge, cutFaceGeom, matCutFace, 0, 0, 0, false);
        face.rotation.y = theta - Math.PI / 2;
        face.receiveShadow = true;
      });

      [-SLICE_HALF / 2, SLICE_HALF / 2].forEach((a, k) => {
        const dripLen = 0.14 + (((index * 2 + k) * 7) % 4) * 0.05;
        const drip = add(
          wedge,
          new THREE.CapsuleGeometry(0.062, dripLen, 6, 10),
          matPowderFrosting,
          Math.sin(a) * (TOP_R + 0.015),
          CAP_CENTER - dripLen * 0.5 - 0.02,
          Math.cos(a) * (TOP_R + 0.015)
        );
        drip.receiveShadow = false;
        add(wedge, wedgePearlGeom, matPowderFrosting, Math.sin(a) * (TOP_R + 0.05), 0.05, Math.cos(a) * (TOP_R + 0.05));
      });

      const isBerry = index % 2 === 0;
      const deco = add(wedge, isBerry ? berryGeom : rosetteGeom, isBerry ? matRedHeart : matWhiteFrosting, 0, 0.71, 0.54);
      deco.scale.y = isBerry ? 1.12 : 0.92;

      wedge.rotation.y = index * (TAU / SLICE_COUNT);
      topTierGroup.add(wedge);
      return { group: wedge, index, homeRotation: wedge.rotation.y, removed: false };
    }

    const wedges = [];
    for (let i = 0; i < SLICE_COUNT; i++) {
      wedges.push(buildWedge(i));
    }

    // ===== 4. LILIN & API =====
    const candles = [];

    function addCandle(parent, x, y, z, height, radius, mat, removable = false) {
      const group = new THREE.Group();
      group.position.set(x, y, z);

      const body = add(group, new THREE.CylinderGeometry(radius, radius, height, 18), mat, 0, height / 2, 0);
      body.receiveShadow = false;
      add(group, new THREE.CylinderGeometry(0.01, 0.01, 0.09, 8), matWick, 0, height + 0.04, 0, false);

      const flameGroup = new THREE.Group();
      flameGroup.position.y = height + 0.16;
      const outerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), matFlameOuter);
      outerFlame.scale.set(0.85, 1.75, 0.85);
      flameGroup.add(outerFlame);
      const innerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), matFlameInner);
      innerFlame.scale.set(0.8, 1.5, 0.8);
      innerFlame.position.y = -0.025;
      flameGroup.add(innerFlame);
      group.add(flameGroup);

      parent.add(group);
      const candle = {
        group,
        flameGroup,
        homeY: y,
        removable,
        phase: Math.random() * TAU,
        scale: 1
      };
      candles.push(candle);
      return candle;
    }

    addCandle(cakeGroup, 0, 2.94, 0, 0.66, 0.062, matCandleBlue, true);
    addCandle(cakeGroup, -0.32, 2.94, 0.12, 0.54, 0.054, matCandleRed, true);
    addCandle(cakeGroup, 0.32, 2.94, 0.12, 0.54, 0.054, matCandleRed, true);
    addCandle(cakeGroup, -0.92, 2.28, 0.28, 0.44, 0.048, matCandleBlue);
    addCandle(cakeGroup, 0.92, 2.28, 0.28, 0.44, 0.048, matCandleBlue);

    // ===== 5. CUPCAKE DENGAN TABURAN SPRINKLE =====
    const miniHeartGeom = createHeartGeometry(0.16, 0.06);
    const strawberryGeom = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.045, 0.012),
        new THREE.Vector2(0.072, 0.05),
        new THREE.Vector2(0.068, 0.1),
        new THREE.Vector2(0.04, 0.145),
        new THREE.Vector2(0, 0.165)
      ],
      14
    );
    const sprinkleData = [];

    function addSprinklesOnDome(origin, cy, rx, ry, phiMin, phiMax, count) {
      for (let i = 0; i < count; i++) {
        const phi = phiMin + Math.random() * (phiMax - phiMin);
        const az = Math.random() * TAU;
        sprinkleData.push(
          new THREE.Vector3(
            origin.x + Math.sin(phi) * Math.cos(az) * rx * 1.02,
            cy + Math.cos(phi) * ry * 1.04,
            origin.z + Math.sin(phi) * Math.sin(az) * rx * 1.02
          )
        );
      }
    }

    function addCupcake(x, z, opts) {
      const { candle = false, topper = "heart", liner = matWrapperBlue } = opts || {};
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      add(g, new THREE.CylinderGeometry(0.46, 0.36, 0.06, 28), matPorcelain, 0, 0.03, 0);
      add(g, new THREE.CylinderGeometry(0.34, 0.25, 0.42, 18), liner, 0, 0.27, 0);
      const swirl1 = add(g, new THREE.SphereGeometry(0.34, 20, 14), matWhiteFrosting, 0, 0.52, 0);
      swirl1.scale.set(1, 0.68, 1);
      const swirl2 = add(g, new THREE.SphereGeometry(0.24, 18, 12), matPowderFrosting, 0, 0.72, 0);
      swirl2.scale.set(1, 0.78, 1);

      addSprinklesOnDome(g.position, 0.52, 0.34, 0.34 * 0.68, 0.95, 1.4, 12);
      addSprinklesOnDome(g.position, 0.72, 0.24, 0.24 * 0.78, 0.25, 1.15, 9);

      if (candle) {
        addCandle(g, 0, 0.85, 0, 0.36, 0.04, matCandleRed);
      } else if (topper === "berry") {
        add(g, strawberryGeom, matStrawberry, 0, 0.84, 0);
      } else {
        const heart = add(g, miniHeartGeom, matRedHeart, 0, 0.98, 0);
        heart.rotation.y = 0;
      }

      stageGroup.add(g);
      return g;
    }

    addCupcake(-2.45, 0.45, { candle: true });
    addCupcake(2.45, 0.45, { candle: true });
    addCupcake(-1.75, 2.0, { topper: "heart", liner: matWrapperWhite });
    addCupcake(1.75, 2.0, { topper: "berry", liner: matWrapperWhite });

    // ===== 6. MENARA MACARON (belakang kiri) =====
    function addPedestal(parent, x, z, plateR, height) {
      add(parent, new THREE.CylinderGeometry(plateR * 0.45, plateR * 0.6, 0.07, 28), matPorcelain, x, 0.035, z);
      add(parent, new THREE.CylinderGeometry(0.09, 0.13, height - 0.1, 20), matPorcelain, x, height / 2, z);
      add(parent, new THREE.CylinderGeometry(plateR, plateR * 0.94, 0.06, 40), matPorcelain, x, height, z);
      const rim = add(parent, new THREE.TorusGeometry(plateR * 0.98, 0.022, 10, 48), matPorcelainRim, x, height + 0.03, z, false);
      rim.rotation.x = Math.PI / 2;
      return height + 0.03;
    }

    (function addMacaronTower() {
      const cx = -2.25;
      const cz = -1.85;
      const base = addPedestal(stageGroup, cx, cz, 0.66, 0.3);
      const coneH = 1.3;
      add(stageGroup, new THREE.ConeGeometry(0.5, coneH, 28), matCone, cx, base + coneH / 2, cz);

      const shellGeom = new THREE.SphereGeometry(0.082, 14, 8);
      shellGeom.scale(1, 0.5, 1);
      const fillGeom = new THREE.CylinderGeometry(0.07, 0.07, 0.032, 14);
      const slope = Math.atan(0.5 / coneH);
      const placements = [];
      for (let row = 0; row < 7; row++) {
        const y = base + 0.1 + row * 0.165;
        const r = 0.5 * (1 - (y - base) / coneH) + 0.07;
        const n = Math.max(3, Math.floor((TAU * r) / 0.17));
        for (let j = 0; j < n; j++) {
          const a = (j / n) * TAU + row * 0.4;
          placements.push({ a, r, y, row });
        }
      }

      const shells = new THREE.InstancedMesh(shellGeom, std(0xffffff, 0.55), placements.length * 2);
      const fills = new THREE.InstancedMesh(fillGeom, std(0xfffaf0, 0.5), placements.length);
      const palette = [0xe8a0aa, 0xb9d3e8, 0xfdf6ea, 0xc42f44, 0x8fb2cf];
      const up = new THREE.Vector3(0, 1, 0);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const one = new THREE.Vector3(1, 1, 1);
      const color = new THREE.Color();

      placements.forEach((p, i) => {
        const normal = new THREE.Vector3(Math.cos(p.a) * Math.cos(slope), Math.sin(slope), Math.sin(p.a) * Math.cos(slope));
        q.setFromUnitVectors(up, normal);
        const center = new THREE.Vector3(cx + Math.cos(p.a) * p.r, p.y, cz + Math.sin(p.a) * p.r);
        const hex = palette[(i + p.row) % palette.length];

        m.compose(center.clone().addScaledVector(normal, 0.032), q, one);
        shells.setMatrixAt(i * 2, m);
        shells.setColorAt(i * 2, color.setHex(hex));
        m.compose(center.clone().addScaledVector(normal, -0.032), q, one);
        shells.setMatrixAt(i * 2 + 1, m);
        shells.setColorAt(i * 2 + 1, color.setHex(hex));
        m.compose(center, q, one);
        fills.setMatrixAt(i, m);
      });
      shells.castShadow = true;
      fills.castShadow = true;
      stageGroup.add(shells, fills);

      const topHeart = add(stageGroup, miniHeartGeom, matRedHeart, cx, base + coneH + 0.12, cz);
      topHeart.scale.setScalar(1.2);
    })();

    // ===== 7. KUE STROBERI (belakang kanan) =====
    (function addStrawberryCake() {
      const cx = 2.25;
      const cz = -1.85;
      const base = addPedestal(stageGroup, cx, cz, 0.82, 0.3);
      const h = 0.5;
      add(stageGroup, new THREE.CylinderGeometry(0.66, 0.68, h, 44), matWhiteFrosting, cx, base + h / 2, cz);
      add(stageGroup, new THREE.CylinderGeometry(0.685, 0.685, 0.08, 44, 1, true), matRibbon, cx, base + 0.2, cz, false);
      const piping = add(stageGroup, new THREE.TorusGeometry(0.68, 0.045, 10, 48), matPowderFrosting, cx, base + 0.03, cz, false);
      piping.rotation.x = Math.PI / 2;

      const topY = base + h;
      const dollopGeom = new THREE.SphereGeometry(0.075, 12, 10);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const px = cx + Math.cos(a) * 0.54;
        const pz = cz + Math.sin(a) * 0.54;
        if (i % 2 === 0) {
          const d = add(stageGroup, dollopGeom, matWhiteFrosting, px, topY + 0.04, pz);
          d.scale.y = 0.85;
        } else {
          add(stageGroup, strawberryGeom, matStrawberry, px, topY, pz);
        }
      }
      [[0.16, 0.08], [-0.15, 0.1], [0.0, -0.18]].forEach(([dx, dz]) => {
        add(stageGroup, strawberryGeom, matStrawberry, cx + dx, topY, cz + dz);
      });
      const heart = add(stageGroup, tierHeartGeom, matRedHeart, cx, topY + 0.22, cz + 0.05);
      heart.scale.setScalar(0.9);
    })();

    // ===== 8. KADO + BALON (bergoyang hanya saat ada tiupan/perayaan) =====
    const balloonClusters = [];
    const lineMat = new THREE.LineBasicMaterial({ color: 0x7d93a8 });

    function addGiftWithBalloons(x, z, boxMat, balloonColors, side) {
      const gift = new THREE.Group();
      gift.position.set(x, 0, z);
      gift.rotation.y = side * -0.35;
      const s = 0.52;
      add(gift, new THREE.BoxGeometry(s, 0.44, s), boxMat, 0, 0.22, 0);
      add(gift, new THREE.BoxGeometry(s + 0.06, 0.08, s + 0.06), boxMat, 0, 0.46, 0);
      add(gift, new THREE.BoxGeometry(0.08, 0.5, s + 0.075), matRibbon, 0, 0.25, 0, false);
      add(gift, new THREE.BoxGeometry(s + 0.075, 0.5, 0.08), matRibbon, 0, 0.25, 0, false);
      const loopGeom = new THREE.TorusGeometry(0.075, 0.024, 8, 18);
      [-1, 1].forEach((dir) => {
        const loop = add(gift, loopGeom, matRibbon, dir * 0.07, 0.55, 0, false);
        loop.rotation.set(0, Math.PI / 2, dir * 0.6);
      });
      stageGroup.add(gift);

      const cluster = new THREE.Group();
      cluster.position.set(x, 0.56, z);
      stageGroup.add(cluster);

      const offsets = [
        [-0.34 * side, 2.55, 0.12],
        [0.28 * side, 2.95, -0.16],
        [-0.02 * side, 3.4, 0.05]
      ];
      const balloonGeom = new THREE.SphereGeometry(0.37, 24, 18);
      balloonGeom.scale(1, 1.17, 1);
      const knotGeom = new THREE.ConeGeometry(0.045, 0.08, 8);

      offsets.forEach(([bx, by, bz], i) => {
        const mat = std(balloonColors[i], 0.24, 0.05);
        const balloon = add(cluster, balloonGeom, mat, bx, by, bz);
        balloon.receiveShadow = false;
        add(cluster, knotGeom, mat, bx, by - 0.45, bz, false);
        const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(bx * 0.6, by * 0.45, bz), new THREE.Vector3(bx, by - 0.48, bz)];
        const curve = new THREE.QuadraticBezierCurve3(pts[0], pts[1], pts[2]);
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(16)), lineMat);
        cluster.add(line);
      });

      balloonClusters.push({ group: cluster, phase: Math.random() * TAU, side });
    }

    addGiftWithBalloons(-2.9, -2.5, matGiftBlue, [0xc42f44, 0xb9d3e8, 0xfdfbf7], -1);
    addGiftWithBalloons(2.9, -2.5, matGiftWhite, [0xb9d3e8, 0xc42f44, 0x8fb2cf], 1);

    // ===== 9. BENDERA SEGITIGA DI BELAKANG MEJA =====
    (function addBunting() {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-3.8, 4.55, -3.4),
        new THREE.Vector3(0, 3.15, -3.4),
        new THREE.Vector3(3.8, 4.55, -3.4)
      );
      add(stageGroup, new THREE.TubeGeometry(curve, 48, 0.012, 5, false), std(0x4a6b8a, 0.6), 0, 0, 0, false);

      const flagShape = new THREE.Shape();
      flagShape.moveTo(-0.17, 0);
      flagShape.lineTo(0.17, 0);
      flagShape.lineTo(0, -0.38);
      flagShape.lineTo(-0.17, 0);
      const flagGeom = new THREE.ShapeGeometry(flagShape);
      const flagMats = [
        std(0xc42f44, 0.75, 0, { side: THREE.DoubleSide }),
        std(0xb9d3e8, 0.75, 0, { side: THREE.DoubleSide }),
        std(0xfffdf8, 0.75, 0, { side: THREE.DoubleSide })
      ];
      const n = 13;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const p = curve.getPoint(t);
        const tangent = curve.getTangent(t);
        const flag = add(stageGroup, flagGeom, flagMats[i % 3], p.x, p.y, p.z, false);
        flag.rotation.z = Math.atan2(tangent.y, tangent.x);
        flag.castShadow = false;
      }
    })();

    // Sprinkle cupcake digabung jadi satu InstancedMesh supaya ringan di HP
    (function buildSprinkles() {
      const geom = new THREE.CapsuleGeometry(0.012, 0.045, 2, 6);
      const inst = new THREE.InstancedMesh(geom, std(0xffffff, 0.5), sprinkleData.length);
      const palette = [0xc42f44, 0xffffff, 0x8fb2cf, 0x4a6b8a, 0xe8a0aa];
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const c = new THREE.Color();
      sprinkleData.forEach((pos, i) => {
        e.set(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU);
        q.setFromEuler(e);
        m.compose(pos, q, new THREE.Vector3(1, 1, 1));
        inst.setMatrixAt(i, m);
        inst.setColorAt(i, c.setHex(palette[i % palette.length]));
      });
      stageGroup.add(inst);
    })();

    // ===== 10. PISAU, SPATULA KUE, DAN PIRING SAJI =====
    function fadeMat(color, roughness, metalness) {
      return std(color, roughness, metalness, { transparent: true, opacity: 0 });
    }

    const knife = new THREE.Group();
    const knifeMats = [fadeMat(0xe3e9ef, 0.18, 0.35), fadeMat(0x4a6b8a, 0.5, 0.05), fadeMat(0xc9d2db, 0.25, 0.4)];
    (function buildKnife() {
      const blade = new THREE.Shape();
      blade.moveTo(0, 0.05);
      blade.quadraticCurveTo(0.06, 0, 0.26, 0);
      blade.lineTo(1.15, 0);
      blade.lineTo(1.15, 0.36);
      blade.lineTo(0.52, 0.36);
      blade.quadraticCurveTo(0.12, 0.33, 0, 0.05);
      const bladeGeom = new THREE.ExtrudeGeometry(blade, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 1
      });
      bladeGeom.translate(0, 0, -0.007);
      add(knife, bladeGeom, knifeMats[0], 0, 0, 0, false).castShadow = true;
      add(knife, new THREE.BoxGeometry(0.06, 0.2, 0.05), knifeMats[2], 1.18, 0.27, 0, false);
      const handle = add(knife, new THREE.CapsuleGeometry(0.065, 0.5, 6, 14), knifeMats[1], 1.5, 0.27, 0, false);
      handle.rotation.z = Math.PI / 2;
      handle.castShadow = true;
    })();
    knife.visible = false;
    stageGroup.add(knife);

    // Spatula kue: masuk ke bawah potongan, membawanya ke piring
    const server = new THREE.Group();
    const serverMats = [fadeMat(0xdfe6ee, 0.22, 0.35), fadeMat(0x4a6b8a, 0.5, 0.05)];
    (function buildServer() {
      const tri = new THREE.Shape();
      const chord = Math.sin(SLICE_HALF) * TOP_R + 0.04;
      tri.moveTo(0, 0.02);
      tri.lineTo(-chord, TOP_R + 0.06);
      tri.lineTo(chord, TOP_R + 0.06);
      tri.lineTo(0, 0.02);
      const triGeom = new THREE.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false });
      triGeom.rotateX(Math.PI / 2);
      add(server, triGeom, serverMats[0], 0, 0, 0, false);
      const neck = add(server, new THREE.BoxGeometry(0.06, 0.02, 0.3), serverMats[0], 0, 0.03, TOP_R + 0.2, false);
      neck.rotation.x = -0.25;
      const grip = add(server, new THREE.CapsuleGeometry(0.05, 0.42, 6, 12), serverMats[1], 0, 0.17, TOP_R + 0.56, false);
      grip.rotation.x = Math.PI / 2 - 0.25;
    })();
    server.visible = false;

    const plateGroup = new THREE.Group();
    const plateMats = [std(0xffffff, 0.22, 0.08), std(0xb9d3e8, 0.3, 0.1), std(0xc9d2db, 0.25, 0.4)];
    (function buildPlate() {
      add(plateGroup, new THREE.CylinderGeometry(0.72, 0.5, 0.05, 44), plateMats[0], 0, 0.025, 0);
      const rim = add(plateGroup, new THREE.TorusGeometry(0.7, 0.02, 10, 56), plateMats[1], 0, 0.05, 0, false);
      rim.rotation.x = Math.PI / 2;
      const fork = new THREE.Group();
      add(fork, new THREE.BoxGeometry(0.05, 0.014, 0.6), plateMats[2], 0, 0.008, 0.12, false);
      add(fork, new THREE.BoxGeometry(0.11, 0.014, 0.08), plateMats[2], 0, 0.008, -0.2, false);
      [-0.04, 0, 0.04].forEach((dx) => add(fork, new THREE.BoxGeometry(0.016, 0.012, 0.16), plateMats[2], dx, 0.008, -0.31, false));
      fork.position.set(0.98, 0, 0.05);
      fork.rotation.y = -0.12;
      plateGroup.add(fork);
    })();
    plateGroup.position.set(PLATE_POS.x, PLATE_POS.y, PLATE_POS.z);
    plateGroup.visible = false;
    stageGroup.add(plateGroup);

    // ===== 11. PARTIKEL: ASAP, KONFETI, REMAH KUE =====
    const particles = [];
    const smokeGeom = new THREE.SphereGeometry(0.065, 10, 8);
    const crumbGeom = new THREE.SphereGeometry(0.026, 6, 5);
    const confettiHeartGeom = createHeartGeometry(0.11, 0.03);
    const confettiRibbonGeom = new THREE.BoxGeometry(0.11, 0.15, 0.02);

    function addParticle(mesh, p) {
      stageGroup.add(mesh);
      particles.push(Object.assign({ mesh, age: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, gravity: 0, grow: 0, fadeFrom: 0.65, baseOpacity: 1 }, p));
    }

    function spawnSmoke() {
      const tip = new THREE.Vector3();
      candles.forEach((c) => {
        if (!c.group.visible) return;
        c.flameGroup.getWorldPosition(tip);
        for (let i = 0; i < 3; i++) {
          const puff = new THREE.Mesh(smokeGeom, new THREE.MeshBasicMaterial({ color: 0xd2dce6, transparent: true, opacity: 0.65 }));
          puff.position.copy(tip).add(new THREE.Vector3((Math.random() - 0.5) * 0.06, i * 0.08 - 0.04, (Math.random() - 0.5) * 0.06));
          addParticle(puff, {
            vy: 0.55 + Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.18,
            vz: (Math.random() - 0.5) * 0.18,
            age: i * 0.12,
            maxAge: 1.35 + Math.random() * 0.4,
            grow: 1.9,
            fadeFrom: 0,
            baseOpacity: 0.65
          });
        }
      });
    }

    function spawnConfetti(origin, count, power = 1) {
      if (reducedMotion) return;
      const palette = [0xc42f44, 0xb9d3e8, 0xe05a6b, 0x4a6b8a, 0xfbf8f1];
      for (let i = 0; i < count; i++) {
        const isHeart = i % 2 === 0;
        const mat = std(palette[i % palette.length], 0.4, 0.02, { transparent: true, opacity: 1 });
        const piece = new THREE.Mesh(isHeart ? confettiHeartGeom : confettiRibbonGeom, mat);
        piece.position.set(origin.x + (Math.random() - 0.5) * 1.2, origin.y + Math.random() * 0.4, origin.z + (Math.random() - 0.5) * 0.9);
        const angle = (i / count) * TAU + Math.random() * 0.3;
        const speed = (1.1 + Math.random() * 1.5) * power;
        addParticle(piece, {
          vx: Math.cos(angle) * speed,
          vy: (1.8 + Math.random() * 1.7) * power,
          vz: Math.sin(angle) * speed,
          rx: (Math.random() - 0.5) * 7,
          ry: (Math.random() - 0.5) * 7,
          gravity: 3.6,
          maxAge: 2.1 + Math.random() * 0.5
        });
      }
    }

    function spawnCrumbs(origin) {
      if (reducedMotion) return;
      for (let i = 0; i < 9; i++) {
        const mat = std(i % 3 === 0 ? 0xb9d3e8 : 0xf1dab0, 0.8, 0, { transparent: true, opacity: 1 });
        const crumb = new THREE.Mesh(crumbGeom, mat);
        crumb.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 0.12, 0, (Math.random() - 0.5) * 0.12));
        addParticle(crumb, {
          vx: (Math.random() - 0.5) * 0.9,
          vy: 0.4 + Math.random() * 0.6,
          vz: (Math.random() - 0.3) * 0.9,
          gravity: 6,
          maxAge: 0.7 + Math.random() * 0.3,
          fadeFrom: 0.5
        });
      }
    }

    // ===== 12. TWEEN + STATE =====
    const tweens = [];
    let sequenceId = 0;

    function tween(duration, update, easing = EASE.inOut) {
      return new Promise((resolve) => {
        const d = reducedMotion ? 0 : duration;
        if (d <= 0) {
          update(1);
          resolve();
          return;
        }
        tweens.push({ t: 0, d, update, easing, resolve });
      });
    }
    const wait = (s) => tween(s, () => {}, EASE.linear);

    let phase = "lit";
    let busy = false;
    let isBlown = false;
    let removedCount = 0;
    let takenCount = 0;
    let servedWedge = null;
    let topCandlesOut = false;

    function setPhase(next, extra = {}) {
      phase = next;
      onPhaseChange(next, Object.assign({ taken: takenCount, left: SLICE_COUNT - removedCount, total: SLICE_COUNT, sliceNumber: removedCount }, extra));
    }

    // Kamera berpindah antar "shot": seluruh meja, dekat tingkat atas, dan piring
    let shot = "overview";
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();

    function computeShot(name, outPos, outLook) {
      const a = camera.aspect || 1;
      let dir;
      let dist;
      if (name === "cut") {
        outLook.set(0, 2.55, 0.35);
        dir = new THREE.Vector3(0.28, 0.82, 1);
        dist = Math.max(4.5, 3.4 / a);
      } else if (name === "plate") {
        outLook.set(0.02, 0.38, 2.68);
        dir = new THREE.Vector3(0.2, 0.78, 1);
        dist = Math.max(3.9, 3.1 / a);
      } else {
        outLook.set(0, 1.9, 0);
        dir = new THREE.Vector3(0, 0.2, 1);
        dist = Math.max(9.2, 9.8 / a);
      }
      outPos.copy(outLook).addScaledVector(dir.normalize(), dist);
    }

    // Putaran cake stand: hanya bergerak saat digeser, lalu berhenti sendiri
    let cakeYaw = 0;
    let cakeYawTarget = 0;

    function nearestAngle(target, current) {
      return target + TAU * Math.round((current - target) / TAU);
    }

    function turnCakeTo(angle, duration) {
      const from = cakeYaw;
      const to = nearestAngle(angle, from);
      return tween(duration, (e) => {
        cakeYaw = from + (to - from) * e;
        cakeYawTarget = cakeYaw;
      });
    }

    // Balon bergoyang sebentar saat ada tiupan, lalu diam lagi
    let gustStart = -10;
    let gustPower = 0;
    function gust(power) {
      if (reducedMotion) return;
      gustStart = elapsed;
      gustPower = power;
    }

    function setKnife(angle, bottomY, saw, opacity) {
      knife.visible = opacity > 0.01;
      const along = -0.08 + saw;
      knife.position.set(Math.sin(angle) * along, bottomY, Math.cos(angle) * along);
      knife.rotation.set(0, angle - Math.PI / 2, 0);
      knifeMats.forEach((m) => (m.opacity = opacity));
    }

    function setOpacity(mats, value) {
      mats.forEach((m) => (m.opacity = value));
    }

    function bezier(p0, p1, p2, t, out) {
      const u = 1 - t;
      out.set(
        u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
        u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z
      );
      return out;
    }

    async function pullTopCandles() {
      if (topCandlesOut) return;
      topCandlesOut = true;
      const removable = candles.filter((c) => c.removable);
      await tween(0.6, (e) => {
        removable.forEach((c, i) => {
          const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.12));
          c.group.position.y = c.homeY + local * 0.7;
          c.group.scale.setScalar(Math.max(0.001, 1 - local));
        });
      }, EASE.in);
      removable.forEach((c) => (c.group.visible = false));
    }

    async function showPlate() {
      plateGroup.position.set(PLATE_POS.x, PLATE_POS.y, PLATE_POS.z);
      plateGroup.rotation.set(0, 0, 0);
      plateGroup.visible = true;
      await tween(0.5, (e) => plateGroup.scale.setScalar(Math.max(0.001, e)), EASE.back);
    }

    async function performCut(angle, prevAngle, myId) {
      const top = 3.32;
      const bottom = TOP_BASE + 0.01;
      if (prevAngle === null) {
        // Pisau masuk dari atas
        await tween(0.32, (e) => setKnife(angle, top + (1 - e) * 0.25, 0, e), EASE.out);
      } else {
        // Pisau pindah ke sisi potongan berikutnya tanpa menghilang
        await tween(0.4, (e) => setKnife(prevAngle + (angle - prevAngle) * e, top + Math.sin(e * Math.PI) * 0.12, 0, 1), EASE.inOut);
      }
      if (myId !== sequenceId) return;
      let crumbsDone = false;
      await tween(0.85, (e) => {
        const y = top + (bottom - top) * e;
        const saw = Math.sin(e * Math.PI * 6) * 0.07 * (1 - e * 0.4);
        setKnife(angle, y, saw, 1);
        if (!crumbsDone && y < TOP_BASE + CUT_H) {
          crumbsDone = true;
          spawnCrumbs(new THREE.Vector3(Math.sin(angle) * 0.62, TOP_BASE + CUT_H, Math.cos(angle) * 0.62));
        }
      }, EASE.inOut);
      if (myId !== sequenceId) return;
      await tween(0.32, (e) => setKnife(angle, bottom + (top - bottom) * e, 0, 1), EASE.out);
    }

    async function cutSlice() {
      if (busy || !isBlown || removedCount >= SLICE_COUNT || phase === "served") return false;
      busy = true;
      const myId = ++sequenceId;
      const entry = wedges[SLICE_ORDER[removedCount]];
      removedCount += 1;
      setPhase("cutting");

      // 1. Putar stand supaya potongan menghadap kamera, cabut lilin, siapkan piring
      shot = "cut";
      const centerAngle = entry.homeRotation;
      await Promise.all([turnCakeTo(-centerAngle, 0.8), pullTopCandles(), wait(0.35).then(showPlate)]);
      if (myId !== sequenceId) return false;

      // 2. Pisau memotong sisi yang masih menempel
      const cuts = [];
      [-1, 1].forEach((side) => {
        const neighbor = wedges[(entry.index + side + SLICE_COUNT) % SLICE_COUNT];
        if (!neighbor.removed && neighbor !== entry) cuts.push(side * SLICE_HALF);
      });
      for (let i = 0; i < cuts.length; i++) {
        await performCut(cuts[i], i === 0 ? null : cuts[i - 1], myId);
        if (myId !== sequenceId) return false;
      }
      if (cuts.length) {
        const lastAngle = cuts[cuts.length - 1];
        await tween(0.35, (e) => setKnife(lastAngle + e * 0.6, 3.32 + e * 0.6, 0, 1 - e), EASE.in);
        knife.visible = false;
      }
      if (myId !== sequenceId) return false;

      // 3. Spatula masuk ke bawah potongan, lalu potongan pindah ke piring
      entry.removed = true;
      const wedge = entry.group;
      stageGroup.attach(wedge);
      wedge.add(server);
      server.visible = true;
      server.position.set(0, -0.014, 1.0);
      await tween(0.45, (e) => {
        server.position.z = 1.0 - 0.98 * e;
        setOpacity(serverMats, Math.min(1, e * 2));
      }, EASE.out);
      if (myId !== sequenceId) return false;

      const start = wedge.position.clone();
      const lifted = start.clone().add(new THREE.Vector3(0, 0.1, 0.32));
      await tween(0.4, (e) => wedge.position.lerpVectors(start, lifted, e), EASE.out);
      if (myId !== sequenceId) return false;

      shot = "plate";
      const target = new THREE.Vector3(PLATE_POS.x - 0.46, PLATE_TOP, PLATE_POS.z);
      const control = new THREE.Vector3((lifted.x + target.x) / 2, 3.05, (lifted.z + target.z) / 2 + 0.3);
      const startRot = wedge.rotation.y;
      const endRot = nearestAngle(Math.PI / 2, startRot);
      await tween(1.25, (e) => {
        bezier(lifted, control, target, e, wedge.position);
        wedge.rotation.y = startRot + (endRot - startRot) * e;
      }, EASE.inOut);
      if (myId !== sequenceId) return false;

      await tween(0.45, (e) => {
        server.position.z = 0.02 + 1.1 * e;
        setOpacity(serverMats, 1 - e);
      }, EASE.in);
      wedge.remove(server);
      server.visible = false;
      plateGroup.attach(wedge);
      servedWedge = entry;

      busy = false;
      setPhase("served", { sliceNumber: removedCount });
      return true;
    }

    async function takeSlice() {
      if (busy || phase !== "served" || !servedWedge) return false;
      busy = true;
      const myId = ++sequenceId;
      setPhase("taking");

      // Piring terangkat ke arah kamera lalu turun keluar layar, seperti diserahkan
      const start = plateGroup.position.clone();
      const control = new THREE.Vector3(start.x, 1.55, start.z + 1.2);
      const end = new THREE.Vector3(start.x, -1.7, start.z + 2.0);
      await tween(0.95, (e) => {
        bezier(start, control, end, e, plateGroup.position);
        plateGroup.rotation.x = -0.4 * e;
      }, EASE.inOut);
      if (myId !== sequenceId) return false;

      const entry = servedWedge;
      servedWedge = null;
      stageGroup.attach(entry.group);
      entry.group.visible = false;
      plateGroup.visible = false;
      plateGroup.position.set(PLATE_POS.x, PLATE_POS.y, PLATE_POS.z);
      plateGroup.rotation.set(0, 0, 0);
      takenCount += 1;

      shot = "overview";
      spawnConfetti(new THREE.Vector3(0, 3.0, 0.4), 22, 0.85);
      gust(0.12);

      busy = false;
      setPhase(removedCount >= SLICE_COUNT ? "empty" : "taken");
      return true;
    }

    function resetCake() {
      sequenceId += 1;
      tweens.length = 0;
      busy = false;
      isBlown = false;
      removedCount = 0;
      takenCount = 0;
      topCandlesOut = false;
      servedWedge = null;

      knife.visible = false;
      if (server.parent) server.parent.remove(server);
      server.visible = false;
      plateGroup.visible = false;
      plateGroup.scale.setScalar(1);
      plateGroup.position.set(PLATE_POS.x, PLATE_POS.y, PLATE_POS.z);
      plateGroup.rotation.set(0, 0, 0);

      wedges.forEach((entry) => {
        entry.removed = false;
        topTierGroup.add(entry.group);
        entry.group.position.set(0, 0, 0);
        entry.group.rotation.set(0, entry.homeRotation, 0);
        entry.group.visible = true;
      });
      candles.forEach((c) => {
        c.group.visible = true;
        c.group.position.y = c.homeY;
        c.group.scale.setScalar(1);
      });

      shot = "overview";
      setPhase("lit");
    }

    // ===== 13. GESER UNTUK MEMUTAR CAKE STAND =====
    let pointerActive = false;
    let dragging = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;

    canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerActive = true;
      dragging = false;
      activePointerId = event.pointerId;
      startX = lastX = event.clientX;
      startY = event.clientY;
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!pointerActive || event.pointerId !== activePointerId) return;
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      if (!dragging && !busy && Math.abs(event.clientX - startX) > 8) {
        dragging = true;
        canvas.classList.add("is-grabbing");
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch (_) {
          // Sebagian browser lama tidak mendukung pointer capture
        }
      }
      if (dragging && !busy) {
        cakeYawTarget += dx * 0.012;
      }
    });

    function endPointer(event, allowTap) {
      if (!pointerActive || event.pointerId !== activePointerId) return;
      const moved = Math.hypot(event.clientX - startX, event.clientY - startY);
      const wasTap = allowTap && !dragging && moved <= 10;
      pointerActive = false;
      dragging = false;
      activePointerId = null;
      canvas.classList.remove("is-grabbing");
      try {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch (_) {
        // Abaikan
      }
      if (wasTap) onTapCake(phase);
    }

    canvas.addEventListener("pointerup", (event) => endPointer(event, true));
    // pointercancel muncul saat jari dipakai menggulir halaman: bukan ketukan
    canvas.addEventListener("pointercancel", (event) => endPointer(event, false));

    // ===== 14. UKURAN & LOOP RENDER =====
    function resize() {
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 300;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    resize();
    computeShot("overview", camPos, camLook);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    if ("ResizeObserver" in window) {
      new window.ResizeObserver(resize).observe(container);
    } else {
      window.addEventListener("resize", resize);
    }

    let inView = true;
    if ("IntersectionObserver" in window) {
      new window.IntersectionObserver((entries) => {
        inView = entries.some((en) => en.isIntersecting);
      }).observe(container);
    }

    let prevTime = performance.now();
    let elapsed = 0;

    function animate(now) {
      window.requestAnimationFrame(animate);
      const frameSeconds = Math.max(0, (now - prevTime) / 1000);
      const dt = Math.min(0.05, frameSeconds);
      // Koreografi mengikuti waktu nyata supaya tetap selesai tepat waktu di HP yang fps-nya rendah
      const tweenDt = Math.min(0.25, frameSeconds);
      prevTime = now;
      elapsed += dt;

      for (let i = 0; i < tweens.length; i++) {
        const tw = tweens[i];
        tw.t += tweenDt;
        const p = Math.min(1, tw.t / tw.d);
        tw.update(tw.easing(p));
        if (p >= 1) {
          tweens.splice(i, 1);
          i -= 1;
          tw.resolve();
        }
      }

      if (!inView && tweens.length === 0 && particles.length === 0) return;

      // Putaran stand mengikuti jari dengan redaman, tanpa putaran otomatis
      const yawK = reducedMotion ? 1 : 1 - Math.exp(-dt * 12);
      cakeYaw += (cakeYawTarget - cakeYaw) * yawK;
      cakeGroup.rotation.y = cakeYaw;

      computeShot(shot, tmpPos, tmpLook);
      const camK = reducedMotion ? 1 : 1 - Math.exp(-dt * 2.8);
      camPos.lerp(tmpPos, camK);
      camLook.lerp(tmpLook, camK);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      const targetFlameScale = isBlown ? 0 : 1;
      candles.forEach((c) => {
        c.scale += (targetFlameScale - c.scale) * Math.min(1, dt * 10);
        if (c.scale < 0.015) {
          c.flameGroup.visible = false;
        } else {
          c.flameGroup.visible = true;
          const flicker = reducedMotion ? 1 : 1 + Math.sin(elapsed * 9.5 + c.phase) * 0.09 + Math.cos(elapsed * 14 + c.phase) * 0.05;
          c.flameGroup.scale.set(c.scale, c.scale * flicker, c.scale);
          c.flameGroup.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 7 + c.phase) * 0.1;
        }
      });

      const targetGlow = isBlown ? 0 : reducedMotion ? 1.35 : 1.32 + Math.sin(elapsed * 11) * 0.16;
      candleGlowLight.intensity += (targetGlow - candleGlowLight.intensity) * Math.min(1, dt * 8);

      const gt = elapsed - gustStart;
      balloonClusters.forEach((b) => {
        const amp = gt < 6 ? gustPower * Math.exp(-gt / 1.3) : 0;
        b.group.rotation.z = amp * Math.sin(gt * 3.1 + b.phase) * -b.side;
        b.group.rotation.x = amp * 0.5 * Math.sin(gt * 2.4 + b.phase);
      });

      for (let i = particles.length - 1; i >= 0; i--) {
        const s = particles[i];
        s.age += dt;
        if (s.age >= s.maxAge) {
          stageGroup.remove(s.mesh);
          s.mesh.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        const progress = s.age / s.maxAge;
        s.vy -= s.gravity * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.rotation.x += s.rx * dt;
        s.mesh.rotation.y += s.ry * dt;
        if (s.grow) s.mesh.scale.setScalar(0.7 + progress * s.grow);
        if (progress > s.fadeFrom) {
          s.mesh.material.opacity = s.baseOpacity * Math.max(0, 1 - (progress - s.fadeFrom) / (1 - s.fadeFrom));
        }
      }

      renderer.render(scene, camera);
    }

    window.requestAnimationFrame(animate);

    return {
      totalSlices: SLICE_COUNT,
      getPhase: () => phase,
      isBusy: () => busy,
      blowOut() {
        if (isBlown || busy) return false;
        isBlown = true;
        spawnSmoke();
        spawnConfetti(new THREE.Vector3(0, 2.6, 0), 30, 1);
        gust(0.16);
        setPhase("blown");
        return true;
      },
      relight() {
        if (busy || phase !== "blown") return false;
        isBlown = false;
        setPhase("lit");
        return true;
      },
      cutSlice,
      takeSlice,
      resetCake,
      rotateBy(deltaRad) {
        if (!busy) cakeYawTarget += deltaRad;
      },
      resize
    };
  }

  window.initBirthdayCake3D = initBirthdayCake3D;
})();
