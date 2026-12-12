(() => {
  "use strict";

  const config = window.BIRTHDAY_CONFIG || {};
  const photos = Array.isArray(config.photos) ? config.photos : [];
  const letterPages = Array.isArray(config.letterPages) ? config.letterPages : [];
  const musicConfig = config.music || {};
  const giftConfig = config.gift || {};
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Referensi elemen utama
  const overlayEl = document.getElementById("envelope-overlay");
  const tiltEl = document.getElementById("envelope-tilt");
  const envelopeEl = document.getElementById("envelope-3d");
  const envelopeCardEl = document.getElementById("envelope-card");
  const envelopeShadowEl = document.getElementById("envelope-shadow");
  const greetingStageEl = document.getElementById("greeting-stage");
  const greetingNextBtn = document.getElementById("greeting-next-btn");

  const siteShellEl = document.getElementById("site-shell");
  const cake3dViewportEl = document.getElementById("cake-3d-viewport");
  const cake3dCanvasEl = document.getElementById("cake-3d-canvas");
  const cake3dFallbackEl = document.getElementById("cake-3d-fallback");
  const blowCandlesBtn = document.getElementById("blow-candles-btn");
  const relightCandlesBtn = document.getElementById("relight-candles-btn");
  const cakeWishCardEl = document.getElementById("cake-wish-card");
  const cakeStageEl = document.getElementById("cake-stage");
  const cakeHintEl = document.getElementById("cake-hint");
  const cakeControlsEl = document.getElementById("cake-controls");
  const cutCakeBtn = document.getElementById("cut-cake-btn");
  const serveCardEl = document.getElementById("cake-serve-card");
  const serveEyebrowEl = document.getElementById("serve-eyebrow");
  const serveTitleEl = document.getElementById("serve-title");
  const serveTextEl = document.getElementById("serve-text");
  const sliceSlotsEl = document.getElementById("slice-slots");
  const sliceCountEl = document.getElementById("slice-count");
  const takeSliceBtn = document.getElementById("take-slice-btn");
  const cutAgainBtn = document.getElementById("cut-again-btn");
  const serveNextLink = document.getElementById("serve-next-link");
  const resetCakeBtn = document.getElementById("reset-cake-btn");

  const paperDeckEl = document.getElementById("paper-deck");
  const paperPrevBtn = document.getElementById("paper-prev-btn");
  const paperNextBtn = document.getElementById("paper-next-btn");
  const paperCounterEl = document.getElementById("paper-counter");

  const giftEyebrowEl = document.getElementById("gift-eyebrow");
  const giftHeadingEl = document.getElementById("gift-heading");
  const giftDescEl = document.getElementById("gift-desc");
  const giftDanaBtnEl = document.getElementById("gift-dana-btn");
  const giftBtnLabelEl = document.getElementById("gift-btn-label");
  const giftNoteEl = document.getElementById("gift-note");

  const heroCollageEl = document.getElementById("hero-collage");
  const replayTopBtn = document.getElementById("replay-top-btn");
  const replayBottomBtn = document.getElementById("replay-bottom-btn");
  const audioEl = document.getElementById("bg-audio");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicToggleLabel = document.getElementById("music-toggle-label");
  const musicStatusBanner = document.getElementById("music-status-banner");

  const modalEl = document.getElementById("photo-modal");
  const modalFrameEl = document.getElementById("modal-frame");
  const modalCaptionEl = document.getElementById("modal-caption");
  const modalCounterEl = document.getElementById("modal-counter");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");

  let isOpening = false;
  let isAligningBeforeOpen = false;
  let isOpened = false;
  let cake3dInstance = null;
  // lit -> blown -> cutting -> served -> taking -> taken / empty
  let cakePhase = "lit";
  let cakeInfo = { taken: 0, left: 8, total: 8, sliceNumber: 0 };
  const cutCopy = Object.assign(
    {
      afterBlowHint: "Lilinnya sudah padam. Sekarang potong kuenya.",
      cuttingHint: "Kuenya lagi dipotong, tunggu sebentar.",
      servedHint: "Potongannya sudah di piring. Ketuk kuenya atau tombol Ambil Kuenya.",
      firstSliceTitle: "Potongan pertama buat kamu",
      firstSliceText: "Yang ulang tahun selalu dapat potongan pertama. Ambil sebelum direbut yang lain.",
      nextSliceTitle: "Satu potong lagi sudah siap",
      nextSliceText: "Nambah boleh, hari ini kan hari kamu.",
      takenTitle: "Selamat menikmati!",
      emptyTitle: "Tingkat paling atas sudah habis"
    },
    config.cakeCut || {}
  );
  let activeTimers = [];
  let statusBannerTimer = null;
  let hasMusicSource = false;
  let activeModalIndex = 0;
  let lastTriggerButton = null;

  // State rotasi 3D amplop (tahan, geser, bolak-balik 360 derajat)
  let currentRotX = 7;
  let currentRotY = -8;
  let targetRotX = 7;
  let targetRotY = -8;
  let isDraggingEnv = false;
  let envPointerId = null;
  let lastEnvX = 0;
  let lastEnvY = 0;
  let totalEnvDrag = 0;
  let suppressNextEnvClick = false;
  let envRafId = null;

  // State tumpukan kertas surat yang bisa digeser-geser (Halaman 3)
  let activePaperIndex = 0;
  let isPaperAnimating = false;

  function clearActiveTimers() {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers = [];
  }

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    activeTimers.push(id);
    return id;
  }

  // 1. Mengisi teks dari config.js
  function bindTextContent() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (key && typeof config[key] === "string") {
        el.textContent = config[key];
      }
    });

    if (config.recipientName) {
      document.title = `Selamat Ulang Tahun, ${config.recipientName}`;
    }

    // Bind bagian Hadiah DANA buat Beli Sancha
    if (giftEyebrowEl && giftConfig.eyebrow) giftEyebrowEl.textContent = giftConfig.eyebrow;
    if (giftHeadingEl && giftConfig.title) giftHeadingEl.textContent = giftConfig.title;
    if (giftDescEl && giftConfig.description) giftDescEl.textContent = giftConfig.description;
    if (giftBtnLabelEl && giftConfig.buttonLabel) giftBtnLabelEl.textContent = giftConfig.buttonLabel;

    const danaUrl = typeof giftConfig.danaUrl === "string" ? giftConfig.danaUrl.trim() : "";
    if (giftDanaBtnEl) {
      if (danaUrl !== "") {
        giftDanaBtnEl.setAttribute("href", danaUrl);
        giftDanaBtnEl.setAttribute("target", "_blank");
        giftDanaBtnEl.setAttribute("rel", "noopener noreferrer");
        if (giftNoteEl) giftNoteEl.hidden = true;
      } else {
        giftDanaBtnEl.setAttribute("href", "#hadiah");
        giftDanaBtnEl.removeAttribute("target");
        if (giftNoteEl && giftConfig.note) {
          giftNoteEl.textContent = giftConfig.note;
          giftNoteEl.hidden = false;
        }
      }
    }
  }

  // 2. Pembuat bingkai foto berbentuk hati bertepi merah
  function createHeartFrameElement(photo, options = {}) {
    const { isLarge = false } = options;
    const wrapper = document.createElement("div");
    wrapper.className = "heart-frame";

    const svgNS = "http://www.w3.org/2000/svg";
    const shell = document.createElementNS(svgNS, "svg");
    shell.setAttribute("viewBox", "0 0 120 112");
    shell.setAttribute("class", "heart-frame__shell");
    shell.setAttribute("aria-hidden", "true");

    const outerPath = document.createElementNS(svgNS, "path");
    outerPath.setAttribute(
      "d",
      "M 60,108 C 57.5,105.5 7,73 2.5,39.5 C -1,15.5 17,2 37.5,4.2 C 49.5,5.5 56.5,13 60,21.5 C 63.5,13 70.5,5.5 82.5,4.2 C 103,2 121,15.5 117.5,39.5 C 113,73 62.5,105.5 60,108 Z"
    );
    outerPath.setAttribute("fill", "#FFFFFF");
    outerPath.setAttribute("stroke", "#C83A4E");
    outerPath.setAttribute("stroke-width", isLarge ? "2.4" : "2.8");

    shell.appendChild(outerPath);
    wrapper.appendChild(shell);

    const media = document.createElement("div");
    media.className = "heart-frame__media";

    const renderPlaceholder = (statusText) => {
      media.innerHTML = "";
      const holder = document.createElement("div");
      holder.className = "heart-frame__placeholder";

      const miniSvg = document.createElementNS(svgNS, "svg");
      miniSvg.setAttribute("viewBox", "0 0 24 22");
      miniSvg.setAttribute("width", isLarge ? "28" : "18");
      miniSvg.setAttribute("height", isLarge ? "26" : "16");
      miniSvg.setAttribute("aria-hidden", "true");
      miniSvg.style.marginBottom = isLarge ? "10px" : "4px";

      const hp = document.createElementNS(svgNS, "path");
      hp.setAttribute(
        "d",
        "M12 20.5C11.5 20.1 2 14.2 1 7.6C0.3 3.2 3.8 0.5 7.5 1C9.8 1.3 11.3 2.9 12 4.6C12.7 2.9 14.2 1.3 16.5 1C20.2 0.5 23.7 3.2 23 7.6C22 14.2 12.5 20.1 12 20.5Z"
      );
      hp.setAttribute("fill", "#C42F44");
      hp.setAttribute("stroke", "#8E1B2B");
      hp.setAttribute("stroke-width", "1.3");
      miniSvg.appendChild(hp);

      const tag = document.createElement("span");
      tag.className = "heart-frame__placeholder-tag";
      tag.textContent = statusText || photo.placeholderLabel || "[Foto]";
      if (isLarge) {
        tag.style.fontSize = "1.25rem";
      }

      holder.appendChild(miniSvg);
      holder.appendChild(tag);
      media.appendChild(holder);
    };

    if (photo.src && photo.src.trim() !== "") {
      const img = document.createElement("img");
      img.className = "heart-frame__img";
      img.src = photo.src;
      img.alt = photo.alt || photo.placeholderLabel || "Foto kenangan";
      if (photo.focus) img.style.objectPosition = photo.focus;
      img.loading = "eager";
      img.addEventListener("error", () => {
        renderPlaceholder("Foto tidak ditemukan");
      });
      media.appendChild(img);
    } else {
      renderPlaceholder(photo.placeholderLabel);
    }

    wrapper.appendChild(media);
    return wrapper;
  }

  // 5. Galeri Foto Kenangan Berbingkai Hati
  function renderHeroCollage() {
    if (!heroCollageEl) return;
    heroCollageEl.innerHTML = "";

    photos.forEach((photo, idx) => {
      const card = document.createElement("figure");
      card.className = "gallery-card";
      card.style.margin = "0";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-heart-btn";
      btn.setAttribute(
        "aria-label",
        `Lihat ${photo.placeholderLabel || `Foto ${idx + 1}`} lebih besar`
      );
      btn.appendChild(createHeartFrameElement(photo));
      btn.addEventListener("click", () => openPhotoModal(idx, btn));

      card.appendChild(btn);
      if (photo.caption) {
        const caption = document.createElement("figcaption");
        caption.className = "gallery-card__caption";
        caption.textContent = photo.caption;
        card.appendChild(caption);
      }
      heroCollageEl.appendChild(card);
    });
  }

  // 6. Halaman 2: Meja kue 3D (Three.js WebGL): tiup lilin, potong, ambil
  function initCake3DScene() {
    if (cake3dInstance || !cake3dCanvasEl || !cake3dViewportEl) return;

    if (typeof window.initBirthdayCake3D === "function") {
      cake3dInstance = window.initBirthdayCake3D({
        canvas: cake3dCanvasEl,
        container: cake3dViewportEl,
        reducedMotion: reducedMotionQuery.matches,
        onTapCake: handleCakeTap,
        onPhaseChange: renderCakePhase
      });
    }

    if (!cake3dInstance) {
      cake3dCanvasEl.hidden = true;
      if (cake3dFallbackEl) cake3dFallbackEl.hidden = false;
    }

    const total = cake3dInstance?.totalSlices || 8;
    cakeInfo = { taken: 0, left: total, total, sliceNumber: 0 };
    buildSliceSlots(total);
  }

  function buildSliceSlots(total) {
    if (!sliceSlotsEl) return;
    sliceSlotsEl.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const li = document.createElement("li");
      li.className = "slice-slot";
      li.innerHTML =
        '<svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" focusable="false">' +
        '<path class="slice-slot__cake" d="M3 18.5 L23 9.5 L25 11 V19.5 Q25 21 23.5 21 H4.5 Q3 21 3 19.5 Z" />' +
        '<path class="slice-slot__frost" d="M3 18.5 L23 9.5 L25 11 L5 20 Z" />' +
        '<circle class="slice-slot__berry" cx="21" cy="8.2" r="2.1" />' +
        "</svg>";
      sliceSlotsEl.appendChild(li);
    }
  }

  function handleCakeTap() {
    if (cakePhase === "lit") blowOutCandles();
    else if (cakePhase === "blown" || cakePhase === "taken") cutCake();
    else if (cakePhase === "served") takeSlice();
  }

  // Tanpa WebGL, tombol tetap jalan: fase dipindah langsung tanpa animasi 3D
  function blowOutCandles() {
    if (cakePhase !== "lit") return;
    if (cake3dInstance) cake3dInstance.blowOut();
    else renderCakePhase("blown", cakeInfo);
  }

  function relightCandles() {
    if (cakePhase !== "blown") return;
    if (cake3dInstance) cake3dInstance.relight();
    else renderCakePhase("lit", cakeInfo);
  }

  function cutCake() {
    if (cakePhase !== "blown" && cakePhase !== "taken") return;
    if (cake3dInstance) {
      cake3dInstance.cutSlice();
      return;
    }
    const left = cakeInfo.left - 1;
    renderCakePhase("served", { left, sliceNumber: cakeInfo.total - left });
  }

  function takeSlice() {
    if (cakePhase !== "served") return;
    if (cake3dInstance) {
      cake3dInstance.takeSlice();
      return;
    }
    renderCakePhase(cakeInfo.left === 0 ? "empty" : "taken", { taken: cakeInfo.taken + 1 });
  }

  function resetCake() {
    if (cake3dInstance) cake3dInstance.resetCake();
    else renderCakePhase("lit", { taken: 0, left: cakeInfo.total, sliceNumber: 0 });
  }

  function renderCakePhase(phase, info) {
    const active = document.activeElement;
    const focusWasInStage = !active || active === document.body || (cakeStageEl && cakeStageEl.contains(active));
    const prevTaken = cakeInfo.taken;

    cakePhase = phase;
    cakeInfo = Object.assign({}, cakeInfo, info || {});
    const { taken, left, total, sliceNumber } = cakeInfo;

    const inServe = ["cutting", "served", "taking", "taken", "empty"].includes(phase);
    if (cakeControlsEl) cakeControlsEl.hidden = phase !== "lit";
    if (cakeWishCardEl) cakeWishCardEl.hidden = phase !== "blown";
    if (serveCardEl) serveCardEl.hidden = !inServe;

    const hints = {
      lit: config.cakeHint || "Geser ke samping untuk memutar kue, ketuk kuenya untuk meniup lilin.",
      blown: cutCopy.afterBlowHint,
      cutting: cutCopy.cuttingHint,
      served: cutCopy.servedHint,
      taking: cutCopy.servedHint,
      taken: `Di kue masih ada ${left} potong lagi.`,
      empty: `Semua ${total} potong tingkat atas sudah kamu ambil.`
    };
    if (cakeHintEl) cakeHintEl.textContent = hints[phase] || hints.lit;

    if (inServe) {
      const waitingSlice = phase === "cutting" || phase === "served" || phase === "taking";
      const isFirst = sliceNumber <= 1;

      if (waitingSlice) {
        serveEyebrowEl.textContent = `Potongan ${sliceNumber} dari ${total}`;
        serveTitleEl.textContent = isFirst ? cutCopy.firstSliceTitle : cutCopy.nextSliceTitle;
        serveTextEl.textContent = isFirst ? cutCopy.firstSliceText : cutCopy.nextSliceText;
      } else if (phase === "taken") {
        serveEyebrowEl.textContent = `${taken} dari ${total} potong sudah diambil`;
        serveTitleEl.textContent = cutCopy.takenTitle;
        serveTextEl.textContent = `Potongannya sudah pindah ke piringmu. Di kue masih ada ${left} potong kalau mau nambah.`;
      } else {
        serveEyebrowEl.textContent = `${total} dari ${total} potong sudah diambil`;
        serveTitleEl.textContent = cutCopy.emptyTitle;
        serveTextEl.textContent = `Semua ${total} potong sudah pindah ke piringmu. Dua tingkat di bawahnya biar dibagi ke yang lain, ya.`;
      }

      takeSliceBtn.hidden = !waitingSlice;
      const takeReady = phase === "served";
      takeSliceBtn.setAttribute("aria-disabled", takeReady ? "false" : "true");
      takeSliceBtn.textContent = phase === "cutting" ? "Lagi dipotong..." : "Ambil Kuenya";
      cutAgainBtn.hidden = phase !== "taken";
      serveNextLink.hidden = phase !== "taken" && phase !== "empty";
      resetCakeBtn.hidden = phase !== "empty";

      if (sliceSlotsEl) {
        Array.from(sliceSlotsEl.children).forEach((slot, i) => {
          slot.classList.toggle("is-taken", i < taken);
          slot.classList.toggle("is-new", i < taken && i >= prevTaken);
          slot.classList.toggle("is-serving", waitingSlice && i === taken);
        });
      }
      if (sliceCountEl) {
        sliceCountEl.textContent = `${taken} potong di piringmu, ${left} masih di kue.`;
      }
    }

    // Kalau tombol aksi berikutnya ada di bawah layar, geser halaman secukupnya
    const revealTarget = { blown: cutCakeBtn, served: takeSliceBtn, taken: cutAgainBtn, empty: serveNextLink }[phase];
    if (revealTarget && !revealTarget.hidden) {
      const rect = revealTarget.getBoundingClientRect();
      const bottomLimit = window.innerHeight - (window.innerWidth < 720 ? 76 : 16);
      if (rect.bottom > bottomLimit) {
        window.scrollBy({
          top: rect.bottom - bottomLimit + 12,
          behavior: reducedMotionQuery.matches ? "auto" : "smooth"
        });
      }
    }

    if (!focusWasInStage) return;
    const focusTarget = {
      lit: blowCandlesBtn,
      blown: cutCakeBtn,
      served: takeSliceBtn,
      taken: cutAgainBtn,
      empty: serveNextLink
    }[phase];
    if (focusTarget && !focusTarget.hidden && phase !== "lit") {
      focusTarget.focus({ preventScroll: true });
    } else if (phase === "lit" && active && active !== document.body && blowCandlesBtn) {
      blowCandlesBtn.focus({ preventScroll: true });
    }
  }

  // 7. Halaman 3: Tumpukan Kertas Surat yang Bisa Digeser-Geser (Swipe / Drag)
  function buildPaperDeck() {
    if (!paperDeckEl) return;
    paperDeckEl.innerHTML = "";

    const pages = letterPages.length > 0
      ? letterPages
      : [{ badge: "Lembar 1", heading: `Untuk ${config.recipientName || "[Nama Teman]"},`, body: "[Isi surat di config.js]" }];

    const svgNS = "http://www.w3.org/2000/svg";

    pages.forEach((page, idx) => {
      const sheet = document.createElement("article");
      sheet.className = "paper-sheet";
      sheet.dataset.pageIndex = String(idx);

      const topRow = document.createElement("div");
      topRow.className = "paper-sheet__top";

      const badge = document.createElement("span");
      badge.className = "paper-sheet__badge";
      badge.textContent = page.badge || `Lembar ${idx + 1}`;

      const seal = document.createElementNS(svgNS, "svg");
      seal.setAttribute("viewBox", "0 0 24 22");
      seal.setAttribute("width", "20");
      seal.setAttribute("height", "18");
      seal.setAttribute("aria-hidden", "true");
      const sealPath = document.createElementNS(svgNS, "path");
      sealPath.setAttribute(
        "d",
        "M12 20.5C11.5 20.1 2 14.2 1 7.6C0.3 3.2 3.8 0.5 7.5 1C9.8 1.3 11.3 2.9 12 4.6C12.7 2.9 14.2 1.3 16.5 1C20.2 0.5 23.7 3.2 23 7.6C22 14.2 12.5 20.1 12 20.5Z"
      );
      sealPath.setAttribute("fill", "#C42F44");
      sealPath.setAttribute("stroke", "#8E1B2B");
      sealPath.setAttribute("stroke-width", "1.3");
      seal.appendChild(sealPath);

      topRow.appendChild(badge);
      topRow.appendChild(seal);

      const mainBox = document.createElement("div");
      const heading = document.createElement("h3");
      heading.className = "paper-sheet__heading";
      heading.textContent = page.heading || "";

      const body = document.createElement("p");
      body.className = "paper-sheet__body";
      body.textContent = page.body || "";

      mainBox.appendChild(topRow);
      mainBox.appendChild(heading);
      mainBox.appendChild(body);

      const footer = document.createElement("footer");
      footer.className = "paper-sheet__footer";

      const cue = document.createElement("span");
      cue.className = "paper-sheet__swipe-cue";
      cue.textContent = idx < pages.length - 1 ? "Geser kertas untuk lanjut" : "Geser lagi untuk ulang dari awal";
      footer.appendChild(cue);

      if (page.isSignature || idx === pages.length - 1) {
        const sign = document.createElement("div");
        sign.className = "paper-sheet__signoff";

        const closing = document.createElement("p");
        closing.className = "paper-sheet__closing";
        closing.textContent = config.letterClosing || "Dengan hangat,";

        const sender = document.createElement("p");
        sender.className = "paper-sheet__sender";
        sender.textContent = config.senderName || "[Nama Kamu]";

        sign.appendChild(closing);
        sign.appendChild(sender);
        footer.appendChild(sign);
      }

      sheet.appendChild(mainBox);
      sheet.appendChild(footer);
      attachPaperDrag(sheet);
      paperDeckEl.appendChild(sheet);
    });

    updatePaperDeckPositions();
  }

  function updatePaperDeckPositions() {
    if (!paperDeckEl) return;
    const sheets = Array.from(paperDeckEl.querySelectorAll(".paper-sheet"));
    const total = sheets.length;
    if (total === 0) return;

    sheets.forEach((sheet, idx) => {
      const offset = (idx - activePaperIndex + total) % total;
      sheet.classList.remove(
        "paper-sheet--active",
        "paper-sheet--next",
        "paper-sheet--third",
        "paper-sheet--hidden",
        "is-dragging"
      );
      sheet.style.transform = "";
      sheet.style.opacity = "";

      if (offset === 0) {
        sheet.classList.add("paper-sheet--active");
        sheet.setAttribute("aria-hidden", "false");
      } else if (offset === 1) {
        sheet.classList.add("paper-sheet--next");
        sheet.setAttribute("aria-hidden", "true");
      } else if (offset === 2) {
        sheet.classList.add("paper-sheet--third");
        sheet.setAttribute("aria-hidden", "true");
      } else {
        sheet.classList.add("paper-sheet--hidden");
        sheet.setAttribute("aria-hidden", "true");
      }
    });

    if (paperCounterEl) {
      paperCounterEl.textContent = `${activePaperIndex + 1} / ${total}`;
    }
  }

  function stepPaperDeck(delta, exitDirection = 0) {
    if (!paperDeckEl || isPaperAnimating) return;
    const sheets = Array.from(paperDeckEl.querySelectorAll(".paper-sheet"));
    const total = sheets.length;
    if (total <= 1) return;

    const currentSheet = sheets[activePaperIndex];
    const dir = exitDirection !== 0 ? exitDirection : delta > 0 ? -1 : 1;

    if (reducedMotionQuery.matches) {
      activePaperIndex = (activePaperIndex + delta + total) % total;
      updatePaperDeckPositions();
      return;
    }

    isPaperAnimating = true;
    currentSheet.style.transition = "transform 280ms cubic-bezier(0.32, 0.72, 0, 1), opacity 260ms ease";
    currentSheet.style.transform = `translate3d(${dir * 320}px, -12px, 0) rotate(${dir * 13}deg)`;
    currentSheet.style.opacity = "0";

    schedule(() => {
      currentSheet.style.transition = "";
      activePaperIndex = (activePaperIndex + delta + total) % total;
      updatePaperDeckPositions();
      isPaperAnimating = false;
    }, 260);
  }

  function attachPaperDrag(sheet) {
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dx = 0;

    sheet.addEventListener("pointerdown", (event) => {
      if (!sheet.classList.contains("paper-sheet--active") || isPaperAnimating) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      dragging = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      dx = 0;
      sheet.classList.add("is-dragging");
      try {
        sheet.setPointerCapture(event.pointerId);
      } catch (_) {
        // Fallback aman
      }
    });

    sheet.addEventListener("pointermove", (event) => {
      if (!dragging || event.pointerId !== pointerId) return;
      dx = event.clientX - startX;
      const dy = (event.clientY - startY) * 0.22;
      const rot = Math.max(-16, Math.min(16, dx * 0.05));
      sheet.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${rot.toFixed(2)}deg)`;
    });

    const release = (event) => {
      if (!dragging || event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      sheet.classList.remove("is-dragging");
      try {
        if (sheet.hasPointerCapture(event.pointerId)) {
          sheet.releasePointerCapture(event.pointerId);
        }
      } catch (_) {
        // Abaikan
      }

      if (Math.abs(dx) >= 62) {
        // Geser ke kiri -> lembar berikutnya; geser ke kanan -> lembar sebelumnya
        const delta = dx < 0 ? 1 : -1;
        stepPaperDeck(delta, dx < 0 ? -1 : 1);
      } else {
        sheet.style.transform = "";
      }
    };

    sheet.addEventListener("pointerup", release);
    sheet.addEventListener("pointercancel", release);
  }

  // 8. Kontrol 3D Amplop Pembuka: tahan & geser untuk memutar/membolak-balik 360 derajat
  function normalizeDegrees(deg) {
    let a = ((deg % 360) + 360) % 360;
    if (a > 180) a -= 360;
    return a;
  }

  function applyEnvelopeTransform() {
    if (!tiltEl || isOpening) return;
    tiltEl.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

    if (envelopeShadowEl) {
      const cosY = Math.abs(Math.cos((currentRotY * Math.PI) / 180));
      const scaleX = (0.35 + cosY * 0.65).toFixed(3);
      envelopeShadowEl.style.transform = `translateZ(-28px) scaleX(${scaleX})`;
    }
  }

  function requestRotationLoop() {
    if (envRafId !== null) return;
    const tick = () => {
      if (isOpening || isOpened) {
        envRafId = null;
        return;
      }

      // Mengikuti jari dengan rapat dan cepat berhenti saat dilepas, supaya tidak terasa licin
      const ease = isDraggingEnv ? 0.5 : 0.3;
      const dx = targetRotX - currentRotX;
      const dy = targetRotY - currentRotY;

      currentRotX += dx * ease;
      currentRotY += dy * ease;

      const settled = !isDraggingEnv && Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08;
      if (settled) {
        currentRotX = targetRotX;
        currentRotY = targetRotY;
        applyEnvelopeTransform();
        envRafId = null;
        return;
      }

      applyEnvelopeTransform();
      envRafId = window.requestAnimationFrame(tick);
    };

    envRafId = window.requestAnimationFrame(tick);
  }

  function setupEnvelopeGrabAndRotate() {
    if (!envelopeEl) return;
    applyEnvelopeTransform();

    envelopeEl.addEventListener("pointerdown", (event) => {
      if (isOpening || isOpened || isAligningBeforeOpen) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      isDraggingEnv = true;
      envPointerId = event.pointerId;
      lastEnvX = event.clientX;
      lastEnvY = event.clientY;
      totalEnvDrag = 0;
      envelopeEl.classList.add("is-grabbing");

      try {
        envelopeEl.setPointerCapture(event.pointerId);
      } catch (_) {
        // Fallback aman
      }
      requestRotationLoop();
    });

    envelopeEl.addEventListener("pointermove", (event) => {
      if (!isDraggingEnv || event.pointerId !== envPointerId) return;
      const dx = event.clientX - lastEnvX;
      const dy = event.clientY - lastEnvY;
      lastEnvX = event.clientX;
      lastEnvY = event.clientY;
      totalEnvDrag += Math.hypot(dx, dy);

      // Gerakan kecil di awal diabaikan supaya amplop tidak goyang saat hanya diketuk
      if (totalEnvDrag < 6) return;
      targetRotY += dx * 0.36;
      targetRotX = Math.max(-32, Math.min(32, targetRotX - dy * 0.26));
      requestRotationLoop();
    });

    const endDrag = (event) => {
      if (!isDraggingEnv || event.pointerId !== envPointerId) return;
      isDraggingEnv = false;
      envPointerId = null;
      envelopeEl.classList.remove("is-grabbing");

      try {
        if (envelopeEl.hasPointerCapture(event.pointerId)) {
          envelopeEl.releasePointerCapture(event.pointerId);
        }
      } catch (_) {
        // Abaikan
      }

      if (totalEnvDrag > 8) {
        suppressNextEnvClick = true;
        schedule(() => {
          suppressNextEnvClick = false;
        }, 80);
      }
      requestRotationLoop();
    };

    envelopeEl.addEventListener("pointerup", endDrag);
    envelopeEl.addEventListener("pointercancel", endDrag);
  }

  // 9. Pemutar lagu latar (langsung hidup saat amplop diketuk / tekan Enter)
  function showMusicStatus(message) {
    if (!musicStatusBanner) return;
    musicStatusBanner.textContent = message;
    musicStatusBanner.hidden = false;
    window.clearTimeout(statusBannerTimer);
    statusBannerTimer = window.setTimeout(() => {
      musicStatusBanner.hidden = true;
    }, 3600);
  }

  function updateMusicButton(isPlaying) {
    if (!musicToggleBtn || !musicToggleLabel) return;
    musicToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    musicToggleLabel.textContent = isPlaying ? "Jeda" : "Lagu";
  }

  function initMusicPlayer() {
    if (!audioEl) return;
    const src = typeof musicConfig.src === "string" ? musicConfig.src.trim() : "";
    if (src !== "") {
      hasMusicSource = true;
      audioEl.src = src;
      audioEl.addEventListener("play", () => updateMusicButton(true));
      audioEl.addEventListener("pause", () => updateMusicButton(false));
      audioEl.addEventListener("error", () => {
        hasMusicSource = false;
        updateMusicButton(false);
        showMusicStatus("File lagu tidak ditemukan. Cek alamat file di config.js.");
      });
    } else {
      hasMusicSource = false;
      updateMusicButton(false);
    }
  }

  function tryStartMusicOnOpen() {
    if (!audioEl || !hasMusicSource || musicConfig.autoplayOnOpen === false) return;
    if (!audioEl.paused) return;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        updateMusicButton(false);
      });
    }
  }

  function toggleMusicPlayback() {
    if (!audioEl) return;
    if (!hasMusicSource) {
      showMusicStatus("Lagu belum dipasang. Taruh file .mp3 di assets/audio/ lalu isi di config.js.");
      return;
    }

    if (audioEl.paused) {
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          showMusicStatus("Lagu gagal diputar di browser ini. Coba ketuk sekali lagi.");
        });
      }
    } else {
      audioEl.pause();
    }
  }

  // 10. Koreografi Buka Amplop -> Musik Hidup -> Langsung Masuk ke Kue 3D Berdiri
  function enterMainSite() {
    if (isOpened) return;
    clearActiveTimers();
    isOpened = true;
    isOpening = false;

    overlayEl.classList.add("is-leaving");
    overlayEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("stage-envelope");

    siteShellEl.classList.add("is-visible");
    siteShellEl.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0, behavior: "auto" });

    // Pastikan canvas Kue 3D terukur tepat setelah halaman tampil
    initCake3DScene();
    schedule(() => {
      cake3dInstance?.resize();
    }, 80);
  }

  function launchEnvelopeOpenSequence() {
    isAligningBeforeOpen = false;
    isOpening = true;
    clearActiveTimers();

    if (envRafId !== null) {
      window.cancelAnimationFrame(envRafId);
      envRafId = null;
    }

    tiltEl.style.transform = "";
    if (envelopeShadowEl) envelopeShadowEl.style.transform = "";
    envelopeEl.setAttribute("aria-expanded", "true");
    if (envelopeCardEl) envelopeCardEl.setAttribute("aria-hidden", "false");
    overlayEl.classList.add("is-opening");

    if (reducedMotionQuery.matches) {
      overlayEl.classList.add("is-flap-back");
      schedule(showGreeting, 300);
      return;
    }

    schedule(() => {
      overlayEl.classList.add("is-flap-back");
    }, 540);

    // Setelah kartu naik dari amplop, pindah ke halaman ucapan
    schedule(showGreeting, 1500);
  }

  // Halaman 2: hanya tulisan "Selamat Ulang Tahun, Nabilla" dan tombol Lanjut
  function showGreeting() {
    if (isOpened || !isOpening) return;
    if (!greetingStageEl) {
      enterMainSite();
      return;
    }
    greetingStageEl.hidden = false;
    overlayEl.classList.add("is-greeting");
    schedule(() => {
      greetingNextBtn?.focus({ preventScroll: true });
    }, reducedMotionQuery.matches ? 60 : 1500);
  }

  function startEnvelopeOpening() {
    if (isOpened || isOpening || isAligningBeforeOpen) return;

    // Mulai lagu tepat pada gestur sentuhan/Enter pertama agar tidak diblokir browser HP
    tryStartMusicOnOpen();

    const normY = normalizeDegrees(currentRotY);
    if (!reducedMotionQuery.matches && (Math.abs(normY) > 22 || Math.abs(currentRotX) > 22)) {
      isAligningBeforeOpen = true;
      targetRotY = Math.round(currentRotY / 360) * 360;
      targetRotX = 4;
      requestRotationLoop();
      schedule(launchEnvelopeOpenSequence, 420);
      return;
    }

    launchEnvelopeOpenSequence();
  }

  function replayEnvelope() {
    clearActiveTimers();
    closePhotoModal();

    isOpening = false;
    isAligningBeforeOpen = false;
    isOpened = false;
    isDraggingEnv = false;
    envPointerId = null;

    currentRotX = 7;
    currentRotY = -8;
    targetRotX = 7;
    targetRotY = -8;

    if (window.location.hash) {
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (_) {
        // Abaikan pada file:///
      }
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    document.body.classList.add("stage-envelope");

    siteShellEl.classList.remove("is-visible");
    siteShellEl.setAttribute("aria-hidden", "true");

    overlayEl.classList.remove("is-leaving", "is-opening", "is-flap-back", "is-greeting");
    if (greetingStageEl) greetingStageEl.hidden = true;
    overlayEl.setAttribute("aria-hidden", "false");
    envelopeEl.setAttribute("aria-expanded", "false");
    envelopeEl.classList.remove("is-grabbing");
    if (envelopeCardEl) envelopeCardEl.setAttribute("aria-hidden", "true");

    applyEnvelopeTransform();

    schedule(() => {
      envelopeEl?.focus();
    }, 120);
  }

  // 11. Modal pratinjau foto berbingkai hati
  function renderModalPhoto() {
    const photo = photos[activeModalIndex];
    if (!photo || !modalFrameEl) return;

    modalFrameEl.innerHTML = "";
    modalFrameEl.appendChild(createHeartFrameElement(photo, { isLarge: true }));

    if (modalCaptionEl) {
      modalCaptionEl.textContent = photo.caption || photo.placeholderLabel || "";
    }
    if (modalCounterEl) {
      modalCounterEl.textContent = `${activeModalIndex + 1} / ${photos.length}`;
    }
  }

  function openPhotoModal(index, triggerButton) {
    if (!modalEl || photos.length === 0) return;
    activeModalIndex = index;
    lastTriggerButton = triggerButton || null;
    renderModalPhoto();

    modalEl.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn?.focus();
  }

  function closePhotoModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastTriggerButton && typeof lastTriggerButton.focus === "function") {
      lastTriggerButton.focus();
    }
  }

  function stepModal(delta) {
    if (photos.length === 0) return;
    activeModalIndex = (activeModalIndex + delta + photos.length) % photos.length;
    renderModalPhoto();
  }

  // 12. Event listeners global & aksesibilitas keyboard
  function bindEvents() {
    envelopeEl?.addEventListener("click", () => {
      if (suppressNextEnvClick) return;
      startEnvelopeOpening();
    });

    envelopeEl?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        startEnvelopeOpening();
      }
    });

    greetingNextBtn?.addEventListener("click", enterMainSite);
    replayTopBtn?.addEventListener("click", replayEnvelope);
    replayBottomBtn?.addEventListener("click", replayEnvelope);
    musicToggleBtn?.addEventListener("click", toggleMusicPlayback);

    blowCandlesBtn?.addEventListener("click", blowOutCandles);
    relightCandlesBtn?.addEventListener("click", relightCandles);
    cutCakeBtn?.addEventListener("click", cutCake);
    cutAgainBtn?.addEventListener("click", cutCake);
    takeSliceBtn?.addEventListener("click", takeSlice);
    resetCakeBtn?.addEventListener("click", resetCake);

    paperPrevBtn?.addEventListener("click", () => stepPaperDeck(-1, 1));
    paperNextBtn?.addEventListener("click", () => stepPaperDeck(1, -1));
    paperDeckEl?.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPaperDeck(-1, 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPaperDeck(1, -1);
      }
    });

    giftDanaBtnEl?.addEventListener("click", (event) => {
      const url = typeof giftConfig.danaUrl === "string" ? giftConfig.danaUrl.trim() : "";
      if (url === "") {
        event.preventDefault();
        showMusicStatus("Link hadiah DANA belum dipasang. Isi gift.danaUrl di config.js.");
      }
    });

    modalCloseBtn?.addEventListener("click", closePhotoModal);
    modalPrevBtn?.addEventListener("click", () => stepModal(-1));
    modalNextBtn?.addEventListener("click", () => stepModal(1));

    modalEl?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-modal-close")) {
        closePhotoModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      // Kontrol keyboard pada panggung amplop 3D tertutup
      if (!isOpened && !isOpening && !isAligningBeforeOpen) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          targetRotY -= 45;
          requestRotationLoop();
          return;
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          targetRotY += 45;
          requestRotationLoop();
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          targetRotX = Math.min(32, targetRotX + 12);
          requestRotationLoop();
          return;
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          targetRotX = Math.max(-32, targetRotX - 12);
          requestRotationLoop();
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          startEnvelopeOpening();
          return;
        }
      }

      if (!modalEl || modalEl.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePhotoModal();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepModal(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepModal(1);
      }
    });

    window.addEventListener("resize", () => {
      cake3dInstance?.resize();
    });
  }

  // Inisialisasi awal
  bindTextContent();
  initMusicPlayer();
  buildPaperDeck();
  renderHeroCollage();
  setupEnvelopeGrabAndRotate();
  bindEvents();
})();
