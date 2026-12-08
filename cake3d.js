/**
 * Kue Ulang Tahun 3D Berdiri Interaktif (Three.js WebGL)
 * Tema: Ivory, Powder Blue, Cotton White, dan Aksen Hati Merah
 */
(() => {
  "use strict";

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
    return tex;
  }

  function createHeartGeometry(scale = 0.22, depth = 0.08) {
    const THREE = window.THREE;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.85 * scale);
    shape.bezierCurveTo(
      -0.95 * scale, -0.25 * scale,
      -1.15 * scale, 0.55 * scale,
      -0.55 * scale, 0.85 * scale
    );
    shape.bezierCurveTo(
      -0.2 * scale, 1.02 * scale,
      0, 0.72 * scale,
      0, 0.48 * scale
    );
    shape.bezierCurveTo(
      0, 0.72 * scale,
      0.2 * scale, 1.02 * scale,
      0.55 * scale, 0.85 * scale
    );
    shape.bezierCurveTo(
      1.15 * scale, 0.55 * scale,
      0.95 * scale, -0.25 * scale,
      0, -0.85 * scale
    );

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
      onTapCake = () => {}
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 3.05, 8.2);
    camera.lookAt(0, 1.08, 0);

    // Pencahayaan studio hangat agar warna Ivory & Powder Blue tampak cerah dan nyata
    const ambientLight = new THREE.AmbientLight(0xfffaf2, 1.05);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe4f6, 0.58);
    rimLight.position.set(-5.2, 4.2, -4.0);
    scene.add(rimLight);

    const candleGlowLight = new THREE.PointLight(0xffbe5c, 1.4, 7.5, 1.6);
    candleGlowLight.position.set(0, 3.35, 0.4);
    scene.add(candleGlowLight);

    // Grup utama meja kue (dapat diputar 360 derajat oleh pengguna)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Material palet resmi Ivory, Powder Blue, Cotton White, dan Crimson Red
    const matIvoryCake = new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      roughness: 0.62,
      metalness: 0.02
    });
    const matPowderCake = new THREE.MeshStandardMaterial({
      color: 0xc2daf0,
      roughness: 0.56,
      metalness: 0.02
    });
    const matPowderFrosting = new THREE.MeshStandardMaterial({
      color: 0xb9d3e8,
      roughness: 0.44,
      metalness: 0.04
    });
    const matWhiteFrosting = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
      metalness: 0.04
    });
    const matPorcelain = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.08
    });
    const matPorcelainRim = new THREE.MeshStandardMaterial({
      color: 0xb9d3e8,
      roughness: 0.3,
      metalness: 0.1
    });
    const matRedHeart = new THREE.MeshStandardMaterial({
      color: 0xc42f44,
      roughness: 0.3,
      metalness: 0.06
    });
    const matWrapperBlue = new THREE.MeshStandardMaterial({
      color: 0xaecae2,
      roughness: 0.68,
      metalness: 0.02
    });
    const matWick = new THREE.MeshStandardMaterial({
      color: 0x2a2f38,
      roughness: 0.9
    });
    const matFlameOuter = new THREE.MeshBasicMaterial({
      color: 0xffb338,
      transparent: true,
      opacity: 0.94
    });
    const matFlameInner = new THREE.MeshBasicMaterial({
      color: 0xfff8d6
    });

    const texCandleRed = createStripeTexture("#FFFFFF", "#C42F44");
    const texCandleBlue = createStripeTexture("#DCEAF6", "#4A6B8A");
    const matCandleRed = new THREE.MeshStandardMaterial({ map: texCandleRed, roughness: 0.45 });
    const matCandleBlue = new THREE.MeshStandardMaterial({ map: texCandleBlue, roughness: 0.45 });

    // Lantai bayangan halus di bawah piring kue
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 48),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.01;
    shadowFloor.receiveShadow = true;
    stageGroup.add(shadowFloor);

    // ===== 1. STAND PORSELEN KUE UTAMA =====
    const standGroup = new THREE.Group();
    const standFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.82, 0.14, 36), matPorcelain);
    standFoot.position.y = 0.07;
    standFoot.castShadow = true;
    standFoot.receiveShadow = true;
    standGroup.add(standFoot);

    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.36, 32), matPorcelain);
    standStem.position.y = 0.3;
    standStem.castShadow = true;
    standGroup.add(standStem);

    const standPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.84, 0.11, 48), matPorcelain);
    standPlate.position.y = 0.51;
    standPlate.castShadow = true;
    standPlate.receiveShadow = true;
    standGroup.add(standPlate);

    const standRim = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.035, 14, 56), matPorcelainRim);
    standRim.rotation.x = Math.PI / 2;
    standRim.position.y = 0.55;
    standGroup.add(standRim);
    stageGroup.add(standGroup);

    // Helper: membuat lelehan krim 3D mengelilingi tepi atas tingkat kue
    function addDripsAndPearls(parent, opts) {
      const {
        radius,
        topY,
        baseY,
        dripCount,
        dripMat,
        pearlCount,
        pearlMat,
        pearlSize = 0.085,
        addRedStuds = false
      } = opts;

      // Tutup krim atas
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.09, 44),
        dripMat
      );
      cap.position.y = topY;
      cap.castShadow = true;
      cap.receiveShadow = true;
      parent.add(cap);

      // Lelehan krim jatuh di sekeliling sisi silinder
      for (let i = 0; i < dripCount; i++) {
        const angle = (i / dripCount) * Math.PI * 2;
        const dripLen = 0.16 + ((i * 7) % 4) * 0.065;
        const dripRadius = 0.072;
        const drip = new THREE.Mesh(
          new THREE.CapsuleGeometry(dripRadius, dripLen, 6, 10),
          dripMat
        );
        drip.position.set(
          Math.cos(angle) * (radius + 0.015),
          topY - dripLen * 0.5 - 0.02,
          Math.sin(angle) * (radius + 0.015)
        );
        drip.castShadow = true;
        parent.add(drip);
      }

      // Mutiara krim di alas tingkat
      const pearlGeom = new THREE.SphereGeometry(pearlSize, 12, 10);
      for (let i = 0; i < pearlCount; i++) {
        const angle = (i / pearlCount) * Math.PI * 2;
        const pearl = new THREE.Mesh(pearlGeom, pearlMat);
        pearl.position.set(
          Math.cos(angle) * (radius + 0.05),
          baseY + pearlSize * 0.72,
          Math.sin(angle) * (radius + 0.05)
        );
        pearl.castShadow = true;
        parent.add(pearl);
      }

      if (addRedStuds) {
        const studGeom = new THREE.SphereGeometry(0.052, 12, 10);
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const stud = new THREE.Mesh(studGeom, matRedHeart);
          stud.position.set(
            Math.cos(angle) * (radius + 0.03),
            baseY + 0.3,
            Math.sin(angle) * (radius + 0.03)
          );
          parent.add(stud);
        }
      }
    }

    // ===== 2. KUE UTAMA 3 TINGKAT BERDIRI =====
    // Tingkat 1 (Bawah - Ivory megah)
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.6, 0.92, 48), matIvoryCake);
    tier1.position.y = 1.02;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    stageGroup.add(tier1);
    addDripsAndPearls(stageGroup, {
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

    // Tingkat 2 (Tengah - Powder Blue + Hati Merah 3D di depan & belakang)
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.18, 0.78, 48), matPowderCake);
    tier2.position.y = 1.88;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    stageGroup.add(tier2);
    addDripsAndPearls(stageGroup, {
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
    [0, Math.PI].forEach((rotY) => {
      const heart = new THREE.Mesh(tierHeartGeom, matRedHeart);
      heart.position.set(Math.sin(rotY) * 1.18, 1.84, Math.cos(rotY) * 1.18);
      heart.rotation.y = rotY;
      heart.castShadow = true;
      stageGroup.add(heart);
    });

    // Tingkat 3 (Atas - Ivory dengan mahkota krim & buah beri merah)
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.64, 48), matIvoryCake);
    tier3.position.y = 2.6;
    tier3.castShadow = true;
    tier3.receiveShadow = true;
    stageGroup.add(tier3);
    addDripsAndPearls(stageGroup, {
      radius: 0.74,
      topY: 2.91,
      baseY: 2.28,
      dripCount: 10,
      dripMat: matPowderFrosting,
      pearlCount: 14,
      pearlMat: matPowderFrosting,
      pearlSize: 0.068
    });

    // Mahkota beri merah & krim putih di puncak kue
    const berryGeom = new THREE.SphereGeometry(0.085, 14, 12);
    const rosetteGeom = new THREE.SphereGeometry(0.075, 12, 10);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const isBerry = i % 2 === 0;
      const deco = new THREE.Mesh(isBerry ? berryGeom : rosetteGeom, isBerry ? matRedHeart : matWhiteFrosting);
      deco.position.set(
        Math.cos(angle) * 0.56,
        2.99,
        Math.sin(angle) * 0.56
      );
      deco.scale.y = isBerry ? 1.12 : 0.92;
      deco.castShadow = true;
      stageGroup.add(deco);
    }

    // ===== 3. LILIN 3D BERDIRI & API MENYALA =====
    const flames = [];
    const candleTipPositions = [];

    function addCandle(x, y, z, height, radius, mat) {
      const group = new THREE.Group();
      group.position.set(x, y, z);

      const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 18), mat);
      body.position.y = height / 2;
      body.castShadow = true;
      group.add(body);

      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 8), matWick);
      wick.position.y = height + 0.04;
      group.add(wick);

      const flameGroup = new THREE.Group();
      flameGroup.position.y = height + 0.16;

      const outerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), matFlameOuter.clone());
      outerFlame.scale.set(0.85, 1.75, 0.85);
      flameGroup.add(outerFlame);

      const innerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), matFlameInner);
      innerFlame.scale.set(0.8, 1.5, 0.8);
      innerFlame.position.y = -0.025;
      flameGroup.add(innerFlame);

      group.add(flameGroup);
      stageGroup.add(group);

      flames.push({
        group: flameGroup,
        phase: Math.random() * Math.PI * 2,
        scale: 1
      });
      candleTipPositions.push(new THREE.Vector3(x, y + height + 0.12, z));
    }

    // 3 lilin puncak tingkat 3 + 2 lilin bahu tingkat 2
    addCandle(0, 2.94, 0, 0.66, 0.062, matCandleBlue);
    addCandle(-0.32, 2.94, 0.12, 0.54, 0.054, matCandleRed);
    addCandle(0.32, 2.94, 0.12, 0.54, 0.054, matCandleRed);
    addCandle(-0.92, 2.28, 0.28, 0.44, 0.048, matCandleBlue);
    addCandle(0.92, 2.28, 0.28, 0.44, 0.048, matCandleBlue);

    // ===== 4. 4 CUPCAKE 3D BERDIRI MENGELILINGI KUE UTAMA =====
    const miniHeartGeom = createHeartGeometry(0.16, 0.06);

    function addStandingCupcake(x, z, withCandle) {
      const cupGroup = new THREE.Group();
      cupGroup.position.set(x, 0, z);

      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.06, 28), matPorcelain);
      saucer.position.y = 0.03;
      saucer.castShadow = true;
      saucer.receiveShadow = true;
      cupGroup.add(saucer);

      const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.42, 16), matWrapperBlue);
      liner.position.y = 0.27;
      liner.castShadow = true;
      liner.receiveShadow = true;
      cupGroup.add(liner);

      const swirl1 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), matWhiteFrosting);
      swirl1.position.y = 0.52;
      swirl1.scale.set(1, 0.68, 1);
      swirl1.castShadow = true;
      cupGroup.add(swirl1);

      const swirl2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), matPowderFrosting);
      swirl2.position.y = 0.72;
      swirl2.scale.set(1, 0.78, 1);
      swirl2.castShadow = true;
      cupGroup.add(swirl2);

      if (withCandle) {
        addCandle(x, 0.85, z, 0.36, 0.04, matCandleRed);
      } else {
        const heartTopper = new THREE.Mesh(miniHeartGeom, matRedHeart);
        heartTopper.position.y = 0.98;
        heartTopper.castShadow = true;
        cupGroup.add(heartTopper);
      }

      stageGroup.add(cupGroup);
    }

    // 2 cupcake dekat berlilin + 2 cupcake luar berhati merah
    addStandingCupcake(-2.05, 0.72, true);
    addStandingCupcake(2.05, 0.72, true);
    addStandingCupcake(-2.55, -0.35, false);
    addStandingCupcake(2.55, -0.35, false);

    // ===== 5. SISTEM ASAP 3D & KONFETI HATI 3D SAAT LILIN DITIUP =====
    const smokeParticles = [];
    const confettiParticles = [];
    const smokeGeom = new THREE.SphereGeometry(0.065, 10, 8);
    const confettiHeartGeom = createHeartGeometry(0.11, 0.03);
    const confettiRibbonGeom = new THREE.BoxGeometry(0.11, 0.15, 0.02);

    function spawnBlowEffects() {
      // Asap lembut dari setiap sumbu lilin
      candleTipPositions.forEach((tip) => {
        for (let i = 0; i < 3; i++) {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xd2dce6,
            transparent: true,
            opacity: 0.75
          });
          const puff = new THREE.Mesh(smokeGeom, mat);
          puff.position.copy(tip).add(
            new THREE.Vector3(
              (Math.random() - 0.5) * 0.06,
              i * 0.08,
              (Math.random() - 0.5) * 0.06
            )
          );
          stageGroup.add(puff);
          smokeParticles.push({
            mesh: puff,
            vy: 0.55 + Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.18,
            vz: (Math.random() - 0.5) * 0.18,
            age: i * 0.12,
            maxAge: 1.35 + Math.random() * 0.4
          });
        }
      });

      if (reducedMotion) return;

      // Semburan konfeti & hati merah 3D satu kali jalan
      const palette = [0xc42f44, 0xb9d3e8, 0xe05a6b, 0x4a6b8a, 0xfbf8f1];
      for (let i = 0; i < 30; i++) {
        const isHeart = i % 2 === 0;
        const mat = new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          roughness: 0.4,
          transparent: true,
          opacity: 1
        });
        const piece = new THREE.Mesh(isHeart ? confettiHeartGeom : confettiRibbonGeom, mat);
        piece.position.set(
          (Math.random() - 0.5) * 1.4,
          2.6 + Math.random() * 0.5,
          (Math.random() - 0.5) * 1.1
        );
        stageGroup.add(piece);

        const angle = (i / 30) * Math.PI * 2 + Math.random() * 0.3;
        const speed = 1.1 + Math.random() * 1.5;
        confettiParticles.push({
          mesh: piece,
          vx: Math.cos(angle) * speed,
          vy: 1.8 + Math.random() * 1.7,
          vz: Math.sin(angle) * speed,
          rx: (Math.random() - 0.5) * 7,
          ry: (Math.random() - 0.5) * 7,
          age: 0,
          maxAge: 2.1 + Math.random() * 0.5
        });
      }
    }

    // ===== 6. KONTROL PUTAR 3D INTERAKTIF (DRAG MOUSE / SENTUH JARI) =====
    let isBlown = false;
    let targetYaw = 0.18;
    let currentYaw = 0.18;
    let targetPitch = 0.06;
    let currentPitch = 0.06;
    let isDragging = false;
    let activePointerId = null;
    let lastX = 0;
    let lastY = 0;
    let dragDistance = 0;

    canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      isDragging = true;
      activePointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      dragDistance = 0;
      canvas.classList.add("is-grabbing");
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (_) {
        // Fallback aman
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      dragDistance += Math.hypot(dx, dy);

      targetYaw += dx * 0.011;
      targetPitch = Math.max(-0.22, Math.min(0.42, targetPitch + dy * 0.006));
    });

    const stopDrag = (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      canvas.classList.remove("is-grabbing");
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch (_) {
        // Abaikan
      }

      if (dragDistance <= 8) {
        onTapCake();
      }
    };

    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    // Responsif penuh terhadap ukuran container
    function resize() {
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 300;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;

      // Sesuaikan jarak kamera agar nyala lilin puncak dan 4 cupcake punya ruang lapang
      if (width < 420) {
        camera.position.set(0, 3.35, 10.7);
      } else {
        camera.position.set(0, 3.15, 9.2);
      }
      camera.lookAt(0, 1.46, 0);
      camera.updateProjectionMatrix();
    }

    resize();
    if ("ResizeObserver" in window) {
      const ro = new window.ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener("resize", resize);
    }

    // Loop render 60fps ringan
    let prevTime = performance.now();
    let elapsed = 0;

    function animate(now) {
      window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += dt;

      // Putaran panggung halus secara alami agar bentuk 3D berdiri langsung terasa
      if (!isDragging && !reducedMotion) {
        targetYaw += dt * 0.24;
      }

      currentYaw += (targetYaw - currentYaw) * (isDragging ? 0.3 : 0.1);
      currentPitch += (targetPitch - currentPitch) * (isDragging ? 0.3 : 0.1);

      stageGroup.rotation.y = currentYaw;
      stageGroup.rotation.x = currentPitch;

      // Animasi api lilin 3D menyala atau padam halus
      const targetFlameScale = isBlown ? 0 : 1;
      flames.forEach((f) => {
        f.scale += (targetFlameScale - f.scale) * Math.min(1, dt * 10);
        if (f.scale < 0.015) {
          f.group.visible = false;
        } else {
          f.group.visible = true;
          const flicker = reducedMotion
            ? 1
            : 1 + Math.sin(elapsed * 9.5 + f.phase) * 0.09 + Math.cos(elapsed * 14 + f.phase) * 0.05;
          f.group.scale.set(f.scale, f.scale * flicker, f.scale);
          f.group.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 7 + f.phase) * 0.1;
        }
      });

      const targetGlow = isBlown ? 0 : (reducedMotion ? 1.35 : 1.32 + Math.sin(elapsed * 11) * 0.16);
      candleGlowLight.intensity += (targetGlow - candleGlowLight.intensity) * Math.min(1, dt * 8);

      // Update partikel asap 3D
      for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const s = smokeParticles[i];
        s.age += dt;
        if (s.age >= s.maxAge) {
          stageGroup.remove(s.mesh);
          s.mesh.material.dispose();
          smokeParticles.splice(i, 1);
          continue;
        }
        const progress = s.age / s.maxAge;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.z += s.vz * dt;
        const sc = 0.7 + progress * 1.9;
        s.mesh.scale.setScalar(sc);
        s.mesh.material.opacity = (1 - progress) * 0.65;
      }

      // Update partikel konfeti & hati 3D
      for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const c = confettiParticles[i];
        c.age += dt;
        if (c.age >= c.maxAge) {
          stageGroup.remove(c.mesh);
          c.mesh.material.dispose();
          confettiParticles.splice(i, 1);
          continue;
        }
        const progress = c.age / c.maxAge;
        c.vy -= 3.6 * dt;
        c.mesh.position.x += c.vx * dt;
        c.mesh.position.y += c.vy * dt;
        c.mesh.position.z += c.vz * dt;
        c.mesh.rotation.x += c.rx * dt;
        c.mesh.rotation.y += c.ry * dt;
        if (progress > 0.65) {
          c.mesh.material.opacity = Math.max(0, 1 - (progress - 0.65) / 0.35);
        }
      }

      renderer.render(scene, camera);
    }

    window.requestAnimationFrame(animate);

    return {
      blowOut() {
        if (isBlown) return;
        isBlown = true;
        spawnBlowEffects();
      },
      relight() {
        isBlown = false;
      },
      rotateBy(deltaRad) {
        targetYaw += deltaRad;
      },
      resize
    };
  }

  window.initBirthdayCake3D = initBirthdayCake3D;
})();
