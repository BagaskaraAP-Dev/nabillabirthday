(() => {
  "use strict";

  const config = window.BIRTHDAY_CONFIG || {};
  const photos = Array.isArray(config.photos) ? config.photos : [];
  const letterParagraphs = Array.isArray(config.letterParagraphs) ? config.letterParagraphs : [];
  const musicConfig = config.music || {};
  const giftConfig = config.gift || {};
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Referensi elemen utama
  const overlayEl = document.getElementById("opening-overlay");
  const giftBoxBtn = document.getElementById("gift-box-btn");
  const confettiCanvas = document.getElementById("opening-confetti");
  const greetingTitleEl = document.getElementById("greeting-title");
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

  const giftModalEl = document.getElementById("gift-modal");
  const giftCloseBtn = document.getElementById("gift-close-btn");
  const giftEyebrowEl = document.getElementById("gift-eyebrow");
  const giftTitleEl = document.getElementById("gift-modal-title");
  const giftDescEl = document.getElementById("gift-desc");
  const giftOptionsEl = document.getElementById("gift-options");
  const giftResultEl = document.getElementById("gift-result");
  const giftResultTitleEl = document.getElementById("gift-result-title");
  const giftResultTextEl = document.getElementById("gift-result-text");
  const giftDanaLinkEl = document.getElementById("gift-dana-link");
  const giftBackBtn = document.getElementById("gift-back-btn");

  const replayTopBtn = document.getElementById("replay-top-btn");
  const audioEl = document.getElementById("bg-audio");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicToggleLabel = document.getElementById("music-toggle-label");
  const musicModalEl = document.getElementById("music-modal");
  const musicCloseBtn = document.getElementById("music-close-btn");
  const radioBoxEl = document.getElementById("radio-box");
  const musicCoverEl = document.getElementById("music-cover");
  const musicStatusLabelEl = document.getElementById("music-status-label");
  const musicNowTitleEl = document.getElementById("music-now-title");
  const musicNowArtistEl = document.getElementById("music-now-artist");
  const musicSeekEl = document.getElementById("music-seek");
  const musicTimeCurrentEl = document.getElementById("music-time-current");
  const musicTimeTotalEl = document.getElementById("music-time-total");
  const musicPrevBtn = document.getElementById("music-prev-btn");
  const musicPlayBtn = document.getElementById("music-play-btn");
  const musicNextBtn = document.getElementById("music-next-btn");
  const musicPlaylistEl = document.getElementById("music-playlist");
  const musicLyricsEl = document.getElementById("music-lyrics");
  const musicTabs = Array.from(document.querySelectorAll(".music-tab"));
  const musicStatusBanner = document.getElementById("music-status-banner");

  const modalEl = document.getElementById("photo-modal");
  const modalFrameEl = document.getElementById("modal-frame");
  const modalCaptionEl = document.getElementById("modal-caption");
  const modalCounterEl = document.getElementById("modal-counter");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");

  const letterModalEl = document.getElementById("letter-modal");
  const letterCloseBtn = document.getElementById("letter-close-btn");
  const letterPaperEl = document.getElementById("letter-paper");
  const letterBodyEl = document.getElementById("letter-body");

  let isOpening = false;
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
  let lastMusicTrigger = null;
  let activeModalIndex = 0;
  let lastTriggerButton = null;
  let lastLetterTrigger = null;
  let lastGiftTrigger = null;
  let giftRedirectTimer = null;

  // State tumpukan kertas surat yang bisa digeser-geser (Halaman 3)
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

    // Dua foto pertama ikut tersimpan di dalam kotak kado
    document.querySelectorAll("[data-box-photo]").forEach((img) => {
      const photo = photos[Number(img.getAttribute("data-box-photo"))];
      if (photo && photo.src) img.setAttribute("href", photo.src);
    });

    // Teks kotak love dan dua pilihan hadiahnya
    if (giftEyebrowEl && giftConfig.eyebrow) giftEyebrowEl.textContent = giftConfig.eyebrow;
    if (giftTitleEl && giftConfig.title) giftTitleEl.textContent = giftConfig.title;
    if (giftDescEl && giftConfig.description) giftDescEl.textContent = giftConfig.description;
    const options = Array.isArray(giftConfig.options) ? giftConfig.options : [];
    document.querySelectorAll("[data-gift-option]").forEach((btn) => {
      const option = options[Number(btn.getAttribute("data-gift-option"))];
      if (!option) return;
      const titleEl = btn.querySelector(".gift-option__title");
      const descEl = btn.querySelector(".gift-option__desc");
      if (titleEl && option.title) titleEl.textContent = option.title;
      if (descEl && option.description) descEl.textContent = option.description;
    });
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

  // 6. Halaman 2: Meja kue 3D (Three.js WebGL): tiup lilin, potong, ambil
  function initCake3DScene() {
    if (cake3dInstance || !cake3dCanvasEl || !cake3dViewportEl) return;

    if (typeof window.initBirthdayCake3D === "function") {
      cake3dInstance = window.initBirthdayCake3D({
        canvas: cake3dCanvasEl,
        container: cake3dViewportEl,
        reducedMotion: reducedMotionQuery.matches,
        photos,
        onTapCake: handleCakeTap,
        onTapPhoto: (index) => openPhotoModal(index, null),
        onTapLetter: () => openLetter(null),
        onTapGift: () => openGift(null),
        onTapRadio: () => openMusic(null),
        onPhaseChange: renderCakePhase
      });
      // Layar radio di meja langsung menampilkan lagu yang sedang diputar
      if (cake3dInstance) syncMusicUi();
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

  // 7. Isi kertas surat dari config.js
  function buildLetter() {
    if (!letterBodyEl) return;
    letterBodyEl.innerHTML = "";
    const paragraphs = letterParagraphs.filter((text) => typeof text === "string" && text.trim() !== "");
    const list = paragraphs.length > 0 ? paragraphs : ["Isi surat belum ditulis. Tambahkan paragrafnya di config.js (letterParagraphs)."];
    list.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text.trim();
      letterBodyEl.appendChild(p);
    });
  }

  function showMusicStatus(message) {
    if (!musicStatusBanner) return;
    musicStatusBanner.textContent = message;
    musicStatusBanner.hidden = false;
    window.clearTimeout(statusBannerTimer);
    statusBannerTimer = window.setTimeout(() => {
      musicStatusBanner.hidden = true;
    }, 3600);
  }

  // 9. Kotak lagu: radio pink, daftar lagu, dan lirik (biasa atau LRC yang tersinkron)
  const playlist = Array.isArray(musicConfig.playlist)
    ? musicConfig.playlist.filter((song) => song && typeof song.title === "string" && song.title.trim() !== "")
    : [];
  let currentTrack = 0;
  let lyricState = { timed: false, lines: [] };
  let activeLyric = -1;
  let isSeeking = false;
  let wantsToPlay = false;
  const missingTracks = new Set();

  const BIRTHDAY_LOGO = `<svg viewBox="0 0 100 100" focusable="false">
    <rect width="100" height="100" rx="14" fill="#FDE4EA" />
    <path d="M14 20h72M14 80h72" stroke="#F2A3B6" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-family="Caveat, cursive" font-size="31" font-weight="600" fill="#C42F44">Happy</text>
    <text x="50" y="70" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="21" font-weight="700" fill="#1F3247">Birthday</text>
    <path d="M78 26c-.4-.3-5-3.2-5.5-6.5-.3-2.2 1.4-3.5 3.3-3.3 1.2.1 1.9.9 2.2 1.8.3-.9 1-1.7 2.2-1.8 1.9-.2 3.6 1.1 3.3 3.3-.5 3.3-5.1 6.2-5.5 6.5Z" fill="#C42F44" />
  </svg>`;
  const COVER_TINTS = [
    ["#FDE4EA", "#F2A3B6"],
    ["#E4EFF8", "#B9D3E8"],
    ["#FFF1E4", "#F6C7A8"],
    ["#F3E8FB", "#D9C2EE"]
  ];

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function coverMarkup(song, index) {
    const logo = typeof song.logo === "string" ? song.logo.trim() : "";
    if (logo === "birthday") return BIRTHDAY_LOGO;
    if (logo !== "") return `<img src="${escapeHtml(logo)}" alt="" />`;
    const [light, deep] = COVER_TINTS[index % COVER_TINTS.length];
    const initial = escapeHtml(song.title.trim().charAt(0).toUpperCase());
    return `<svg viewBox="0 0 100 100" focusable="false">
      <rect width="100" height="100" rx="14" fill="${light}" />
      <path d="M50 84C48 82.4 16 62.5 13 39.5 11 24.5 22 15 34.5 16.4 42.6 17.3 47.6 22.6 50 28.5 52.4 22.6 57.4 17.3 65.5 16.4 78 15 89 24.5 87 39.5 84 62.5 52 82.4 50 84Z" fill="${deep}" />
      <text x="50" y="58" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="34" font-weight="700" fill="#1F3247">${initial}</text>
    </svg>`;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  function parseLyrics(text) {
    const lines = [];
    let timed = false;
    String(text || "")
      .replace(/\r/g, "")
      .split("\n")
      .forEach((raw) => {
        const trimmed = raw.trim();
        if (/^\[[a-z]+:[^\]]*\]$/i.test(trimmed)) return; // tag info LRC seperti [ar:...]
        const stamps = [...trimmed.matchAll(/\[(\d{1,2}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)];
        const content = trimmed.replace(/\[\d{1,2}:\d{1,2}(?:[.:]\d{1,3})?\]/g, "").trim();
        if (stamps.length > 0) {
          timed = true;
          stamps.forEach((m) => lines.push({ time: Number(m[1]) * 60 + parseFloat(m[2].replace(":", ".")), text: content }));
        } else {
          lines.push({ time: null, text: content });
        }
      });
    while (lines.length && lines[0].text === "" && lines[0].time === null) lines.shift();
    while (lines.length && lines[lines.length - 1].text === "" && lines[lines.length - 1].time === null) lines.pop();
    if (timed) {
      return { timed: true, lines: lines.filter((l) => l.time !== null).sort((a, b) => a.time - b.time) };
    }
    return { timed: false, lines };
  }

  function renderLyrics(song) {
    if (!musicLyricsEl) return;
    musicLyricsEl.innerHTML = "";
    musicLyricsEl.scrollTop = 0;
    activeLyric = -1;
    lyricState = parseLyrics(song.lyrics);
    musicLyricsEl.classList.toggle("is-synced", lyricState.timed);

    if (lyricState.lines.length === 0) {
      const empty = document.createElement("div");
      empty.className = "lyrics-box__empty";
      const msg = document.createElement("p");
      msg.textContent = "Lirik lagu ini belum ditambahkan.";
      const link = document.createElement("a");
      link.className = "lyrics-box__search";
      link.href = `https://www.google.com/search?q=${encodeURIComponent(`lirik ${song.title} ${song.artist || ""}`.trim())}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Cari liriknya";
      empty.append(msg, link);
      musicLyricsEl.appendChild(empty);
      return;
    }

    lyricState.lines.forEach((line) => {
      const p = document.createElement("p");
      p.className = line.text === "" ? "lyrics-line lyrics-line--gap" : "lyrics-line";
      p.textContent = line.text;
      line.el = p;
      musicLyricsEl.appendChild(p);
    });
  }

  function updateLyricHighlight(time) {
    if (!lyricState.timed || !musicLyricsEl) return;
    let index = -1;
    for (let i = 0; i < lyricState.lines.length; i++) {
      if (lyricState.lines[i].time <= time + 0.2) index = i;
      else break;
    }
    if (index === activeLyric) return;
    if (activeLyric >= 0) lyricState.lines[activeLyric].el?.classList.remove("is-active");
    activeLyric = index;
    const line = index >= 0 ? lyricState.lines[index] : null;
    if (line && line.el) {
      line.el.classList.add("is-active");
      // Gulir kotak lirik saja (bukan halaman) supaya baris aktif di tengah
      const top = line.el.offsetTop - musicLyricsEl.clientHeight / 2 + line.el.clientHeight / 2;
      musicLyricsEl.scrollTo({ top: Math.max(0, top), behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
    }
  }

  function renderPlaylist() {
    if (!musicPlaylistEl) return;
    musicPlaylistEl.innerHTML = "";
    playlist.forEach((song, index) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "playlist__item";
      btn.setAttribute("data-track", String(index));
      btn.innerHTML = `
        <span class="playlist__cover" aria-hidden="true">${coverMarkup(song, index)}</span>
        <span class="playlist__text">
          <span class="playlist__title">${escapeHtml(song.title)}</span>
          <span class="playlist__artist">${escapeHtml(song.artist || "Nama penyanyi belum diisi")}</span>
        </span>
        <span class="playlist__bars" aria-hidden="true"><i></i><i></i><i></i></span>`;
      btn.addEventListener("click", () => {
        if (index === currentTrack && audioEl && audioEl.src) {
          if (audioEl.paused) playCurrentTrack();
          return;
        }
        loadTrack(index, true);
      });
      li.appendChild(btn);
      musicPlaylistEl.appendChild(li);
    });
  }

  function syncMusicUi() {
    const song = playlist[currentTrack];
    // File yang gagal dimuat tidak membuat audio berstatus jeda, jadi dicek juga lewat audioEl.error.
    // "Sedang diputar" baru tampil kalau datanya sudah cukup untuk berbunyi.
    const active = !!audioEl && !audioEl.paused && !audioEl.ended && !audioEl.error && !missingTracks.has(currentTrack);
    const playing = active && audioEl.readyState >= 3;
    musicModalEl?.classList.toggle("is-playing", playing);
    radioBoxEl?.classList.toggle("is-playing", playing);
    musicToggleBtn?.classList.toggle("is-playing", playing);
    if (musicToggleLabel) musicToggleLabel.textContent = "Lagu";
    musicPlayBtn?.setAttribute("aria-label", active ? "Jeda lagu" : "Putar lagu");
    musicModalEl?.classList.toggle("is-active", active);
    if (musicStatusLabelEl) {
      musicStatusLabelEl.textContent = song && missingTracks.has(currentTrack)
        ? "File lagu belum ada"
        : playing ? "Sedang diputar" : active ? "Memuat lagu..." : "Dijeda";
    }
    document.querySelectorAll(".playlist__item").forEach((btn) => {
      const isCurrent = Number(btn.getAttribute("data-track")) === currentTrack;
      if (isCurrent) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
    if (song) cake3dInstance?.setMusicState?.({ playing, title: song.title, artist: song.artist || "" });
  }

  function loadTrack(index, autoplay) {
    if (!audioEl || playlist.length === 0) return;
    currentTrack = (index + playlist.length) % playlist.length;
    const song = playlist[currentTrack];
    const src = typeof song.src === "string" ? song.src.trim() : "";

    wantsToPlay = false;
    audioEl.src = src;
    if (musicNowTitleEl) musicNowTitleEl.textContent = song.title;
    if (musicNowArtistEl) musicNowArtistEl.textContent = song.artist || "";
    if (musicCoverEl) musicCoverEl.innerHTML = coverMarkup(song, currentTrack);
    if (musicSeekEl) musicSeekEl.value = "0";
    if (musicTimeCurrentEl) musicTimeCurrentEl.textContent = "0:00";
    if (musicTimeTotalEl) musicTimeTotalEl.textContent = "0:00";
    renderLyrics(song);

    if ("mediaSession" in navigator && typeof window.MediaMetadata === "function") {
      navigator.mediaSession.metadata = new window.MediaMetadata({ title: song.title, artist: song.artist || "Kotak Lagu" });
    }
    syncMusicUi();
    if (autoplay) playCurrentTrack();
  }

  function playCurrentTrack() {
    if (!audioEl || playlist.length === 0) return;
    const song = playlist[currentTrack];
    if (!song.src || missingTracks.has(currentTrack)) {
      showMusicStatus(`File lagu "${song.title}" belum ada. Taruh di ${song.src || "assets/audio/"}.`);
      syncMusicUi();
      return;
    }
    wantsToPlay = true;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => syncMusicUi());
    }
  }

  function toggleMusicPlayback() {
    if (!audioEl) return;
    if (audioEl.paused) playCurrentTrack();
    else audioEl.pause();
  }

  function initMusicPlayer() {
    if (!audioEl) return;
    renderPlaylist();

    audioEl.addEventListener("play", syncMusicUi);
    audioEl.addEventListener("playing", syncMusicUi);
    audioEl.addEventListener("waiting", syncMusicUi);
    audioEl.addEventListener("canplay", syncMusicUi);
    audioEl.addEventListener("pause", syncMusicUi);
    audioEl.addEventListener("ended", () => loadTrack(currentTrack + 1, true));
    // File lagu baru diambil saat diputar (preload="none"), jadi file yang belum ada ketahuan di sini
    audioEl.addEventListener("error", () => {
      if (!audioEl.getAttribute("src")) return;
      missingTracks.add(currentTrack);
      audioEl.pause();
      if (wantsToPlay) {
        const song = playlist[currentTrack];
        showMusicStatus(`File lagu "${song.title}" belum ada. Taruh di ${song.src}.`);
      }
      wantsToPlay = false;
      syncMusicUi();
    });
    audioEl.addEventListener("loadedmetadata", () => {
      if (musicTimeTotalEl) musicTimeTotalEl.textContent = formatTime(audioEl.duration);
    });
    audioEl.addEventListener("timeupdate", () => {
      const duration = audioEl.duration;
      if (!isSeeking && musicSeekEl && Number.isFinite(duration) && duration > 0) {
        musicSeekEl.value = String((audioEl.currentTime / duration) * 100);
      }
      if (!isSeeking && musicTimeCurrentEl) musicTimeCurrentEl.textContent = formatTime(audioEl.currentTime);
      updateLyricHighlight(audioEl.currentTime);
    });

    musicSeekEl?.addEventListener("input", () => {
      isSeeking = true;
      const duration = audioEl.duration;
      if (Number.isFinite(duration) && musicTimeCurrentEl) {
        musicTimeCurrentEl.textContent = formatTime((Number(musicSeekEl.value) / 100) * duration);
      }
    });
    musicSeekEl?.addEventListener("change", () => {
      const duration = audioEl.duration;
      if (Number.isFinite(duration) && duration > 0) {
        audioEl.currentTime = (Number(musicSeekEl.value) / 100) * duration;
        activeLyric = -2;
        updateLyricHighlight(audioEl.currentTime);
      }
      isSeeking = false;
    });

    musicPlayBtn?.addEventListener("click", toggleMusicPlayback);
    musicNextBtn?.addEventListener("click", () => loadTrack(currentTrack + 1, true));
    musicPrevBtn?.addEventListener("click", () => {
      if (audioEl.currentTime > 3) {
        audioEl.currentTime = 0;
        return;
      }
      loadTrack(currentTrack - 1, true);
    });

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", playCurrentTrack);
        navigator.mediaSession.setActionHandler("pause", () => audioEl.pause());
        navigator.mediaSession.setActionHandler("nexttrack", () => loadTrack(currentTrack + 1, true));
        navigator.mediaSession.setActionHandler("previoustrack", () => loadTrack(currentTrack - 1, true));
      } catch (_) {
        // Sebagian browser belum mendukung semua tombol media
      }
    }

    loadTrack(0, false);
  }

  // Lagu pertama (Happy Birthday) diputar tepat pada ketukan kotak kado supaya tidak diblokir browser HP
  function tryStartMusicOnOpen() {
    if (!audioEl || playlist.length === 0 || musicConfig.autoplayOnOpen === false) return;
    if (!audioEl.paused) return;
    if (currentTrack !== 0) loadTrack(0, false);
    const song = playlist[0];
    if (!song.src || missingTracks.has(0)) return;
    wantsToPlay = true;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => syncMusicUi());
  }

  function selectMusicTab(tab) {
    musicTabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    if (tab.id === "music-tab-lyrics") {
      activeLyric = -2;
      updateLyricHighlight(audioEl ? audioEl.currentTime : 0);
    }
  }

  function openMusic(trigger) {
    if (!musicModalEl) return;
    closePhotoModal();
    closeLetter();
    closeGift();
    lastMusicTrigger = trigger || null;
    musicModalEl.hidden = false;
    musicModalEl.classList.remove("is-playing-in");
    void musicModalEl.offsetWidth;
    musicModalEl.classList.add("is-playing-in");
    syncModalOpenClass();
    syncMusicUi();
    musicModalEl.querySelector(".music-modal__dialog")?.focus({ preventScroll: true });
    // Gulir daftar ke lagu yang sedang diputar
    const current = musicPlaylistEl?.querySelector('[aria-current="true"]');
    const panel = document.getElementById("music-panel-list");
    if (current && panel && !panel.hidden) {
      const list = musicPlaylistEl;
      list.scrollTop = Math.max(0, current.parentElement.offsetTop - list.clientHeight / 2 + current.clientHeight / 2);
    }
  }

  function closeMusic() {
    if (!musicModalEl || musicModalEl.hidden) return;
    musicModalEl.hidden = true;
    syncModalOpenClass();
    if (lastMusicTrigger && typeof lastMusicTrigger.focus === "function") lastMusicTrigger.focus();
    lastMusicTrigger = null;
  }

  // 10. Konfeti kanvas untuk pembuka kado (berjalan sekali, lalu berhenti sendiri)
  const confetti = (() => {
    const colors = ["#C42F44", "#B9D3E8", "#4A6B8A", "#E8A0AA", "#8E1B2B", "#8FB2CF"];
    let pieces = [];
    let rafId = null;
    let lastTime = 0;
    const ctx = confettiCanvas ? confettiCanvas.getContext("2d") : null;

    function resizeCanvas() {
      if (!confettiCanvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      confettiCanvas.width = Math.round(window.innerWidth * dpr);
      confettiCanvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function addPiece(x, y, vx, vy) {
      pieces.push({
        x,
        y,
        vx,
        vy,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 12,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        round: Math.random() < 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        wobble: Math.random() * Math.PI * 2
      });
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, window.innerWidth, height);
      pieces = pieces.filter((p) => p.y < height + 40);
      pieces.forEach((p) => {
        p.vy += 980 * dt;
        p.vx *= 1 - 1.4 * dt;
        p.vy *= 1 - 0.9 * dt;
        p.wobble += dt * 6;
        p.x += (p.vx + Math.sin(p.wobble) * 30) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.wobble)));
        }
        ctx.restore();
      });
      if (pieces.length > 0) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, window.innerWidth, height);
      }
    }

    function start() {
      if (rafId === null && ctx) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    }

    return {
      burst(x, y, count) {
        if (!ctx || reducedMotionQuery.matches) return;
        resizeCanvas();
        for (let i = 0; i < count; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
          const speed = 620 + Math.random() * 620;
          addPiece(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
        }
        start();
      },
      rain(count) {
        if (!ctx || reducedMotionQuery.matches) return;
        resizeCanvas();
        for (let i = 0; i < count; i++) {
          addPiece(Math.random() * window.innerWidth, -20 - Math.random() * 220, (Math.random() - 0.5) * 120, 60 + Math.random() * 160);
        }
        start();
      },
      clear() {
        pieces = [];
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        rafId = null;
        if (ctx && confettiCanvas) ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };
  })();

  // 11. Koreografi buka kado -> ucapan -> masuk ke meja kue 3D
  function enterMainSite() {
    if (isOpened) return;
    clearActiveTimers();
    confetti.clear();
    isOpened = true;
    isOpening = false;

    overlayEl.classList.add("is-leaving");
    overlayEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("stage-opening");

    siteShellEl.classList.add("is-visible");
    siteShellEl.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0, behavior: "auto" });

    // Pastikan canvas Kue 3D terukur tepat setelah halaman tampil
    initCake3DScene();
    schedule(() => {
      cake3dInstance?.resize();
    }, 80);
  }

  function startGiftOpening() {
    if (isOpened || isOpening) return;
    isOpening = true;
    clearActiveTimers();

    // Mulai lagu tepat pada gestur sentuhan/Enter pertama agar tidak diblokir browser HP
    tryStartMusicOnOpen();

    giftBoxBtn?.setAttribute("aria-expanded", "true");
    overlayEl.classList.add("is-opening");

    if (reducedMotionQuery.matches) {
      overlayEl.classList.add("is-lid-off");
      schedule(showGreeting, 260);
      return;
    }

    // Kotak bergoyang dulu, lalu tutupnya terlempar, isi kado naik keluar, dan konfeti menyembur
    schedule(() => {
      overlayEl.classList.add("is-lid-off");
      if (giftBoxBtn) {
        const rect = giftBoxBtn.getBoundingClientRect();
        confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 150);
      }
    }, 430);

    schedule(showGreeting, 1500);
  }

  // Halaman 2: kotak tetap terbuka dengan isinya, ucapan muncul di atas, tombol Lanjut di bawah
  function showGreeting() {
    if (isOpened || !isOpening) return;
    greetingTitleEl?.setAttribute("aria-hidden", "false");
    overlayEl.classList.add("is-greeting");
    confetti.rain(70);
    schedule(() => {
      greetingNextBtn?.focus({ preventScroll: true });
    }, reducedMotionQuery.matches ? 60 : 1500);
  }

  function replayOpening() {
    clearActiveTimers();
    confetti.clear();
    closePhotoModal();
    closeLetter();
    closeGift();
    closeMusic();

    isOpening = false;
    isOpened = false;

    if (window.location.hash) {
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (_) {
        // Abaikan pada file:///
      }
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    document.body.classList.add("stage-opening");

    siteShellEl.classList.remove("is-visible");
    siteShellEl.setAttribute("aria-hidden", "true");

    overlayEl.classList.remove("is-leaving", "is-opening", "is-lid-off", "is-greeting");
    greetingTitleEl?.setAttribute("aria-hidden", "true");
    overlayEl.setAttribute("aria-hidden", "false");
    giftBoxBtn?.setAttribute("aria-expanded", "false");

    // Tunggu layar pembuka selesai muncul (visibility) supaya kotak kado bisa menerima fokus
    schedule(() => {
      giftBoxBtn?.focus({ preventScroll: true });
    }, reducedMotionQuery.matches ? 240 : 720);
  }

  // 12. Surat dari amplop di meja: amplop terbuka, kertas keluar, lipatannya terbuka
  function syncModalOpenClass() {
    const anyOpen = [letterModalEl, giftModalEl, musicModalEl, modalEl].some((el) => el && !el.hidden);
    document.body.classList.toggle("modal-open", anyOpen);
  }

  function openLetter(trigger) {
    if (!letterModalEl) return;
    closePhotoModal();
    closeGift();
    closeMusic();
    lastLetterTrigger = trigger || null;
    letterModalEl.hidden = false;
    // Paksa animasi diulang dari awal setiap kali surat dibuka
    letterModalEl.classList.remove("is-playing");
    void letterModalEl.offsetWidth;
    letterModalEl.classList.add("is-playing");
    if (letterPaperEl) letterPaperEl.scrollTop = 0;
    syncModalOpenClass();
    letterPaperEl?.focus({ preventScroll: true });
  }

  function closeLetter() {
    if (!letterModalEl || letterModalEl.hidden) return;
    letterModalEl.hidden = true;
    letterModalEl.classList.remove("is-playing");
    syncModalOpenClass();
    if (lastLetterTrigger && typeof lastLetterTrigger.focus === "function") {
      lastLetterTrigger.focus();
    }
    lastLetterTrigger = null;
  }

  // 12B. Kotak love: dua pilihan hadiah, lalu diarahkan ke DANA
  function giftUrlFor(index) {
    const options = Array.isArray(giftConfig.options) ? giftConfig.options : [];
    const option = options[index] || {};
    const own = typeof option.url === "string" ? option.url.trim() : "";
    const shared = typeof giftConfig.danaUrl === "string" ? giftConfig.danaUrl.trim() : "";
    return own || shared;
  }

  function resetGiftChoice() {
    if (giftRedirectTimer) {
      window.clearTimeout(giftRedirectTimer);
      giftRedirectTimer = null;
    }
    giftModalEl?.classList.remove("is-chosen");
    if (giftOptionsEl) giftOptionsEl.hidden = false;
    if (giftResultEl) giftResultEl.hidden = true;
    document.querySelectorAll("[data-gift-option]").forEach((btn) => btn.removeAttribute("aria-pressed"));
  }

  function openGift(trigger) {
    if (!giftModalEl) return;
    closePhotoModal();
    closeLetter();
    closeMusic();
    resetGiftChoice();
    lastGiftTrigger = trigger || null;
    giftModalEl.hidden = false;
    giftModalEl.classList.remove("is-playing");
    void giftModalEl.offsetWidth;
    giftModalEl.classList.add("is-playing");
    syncModalOpenClass();
    // Fokus ke jendelanya (bukan ke salah satu pilihan) supaya tidak terlihat sudah terpilih
    giftModalEl.querySelector(".gift-modal__dialog")?.focus({ preventScroll: true });
    if (!reducedMotionQuery.matches) {
      const dialog = giftModalEl.querySelector(".gift-modal__dialog");
      if (dialog) {
        schedule(() => {
          const rect = dialog.getBoundingClientRect();
          confetti.burst(rect.left + rect.width / 2, rect.top + 24, 70);
        }, 380);
      }
    }
  }

  function closeGift() {
    if (!giftModalEl || giftModalEl.hidden) return;
    resetGiftChoice();
    giftModalEl.hidden = true;
    giftModalEl.classList.remove("is-playing");
    syncModalOpenClass();
    cake3dInstance?.closeLoveBox?.();
    if (lastGiftTrigger && typeof lastGiftTrigger.focus === "function") {
      lastGiftTrigger.focus();
    }
    lastGiftTrigger = null;
  }

  function chooseGift(index, button) {
    const options = Array.isArray(giftConfig.options) ? giftConfig.options : [];
    const option = options[index] || {};
    const url = giftUrlFor(index);
    const title = option.title || (button?.querySelector(".gift-option__title")?.textContent ?? "").trim();

    button?.setAttribute("aria-pressed", "true");
    giftModalEl?.classList.add("is-chosen");
    if (button) {
      const rect = button.getBoundingClientRect();
      confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);
    }
    if (giftOptionsEl) giftOptionsEl.hidden = true;
    if (giftResultEl) giftResultEl.hidden = false;
    if (giftResultTitleEl) giftResultTitleEl.textContent = `Pilihanmu: ${title}`;

    if (url === "") {
      if (giftResultTextEl) giftResultTextEl.textContent = giftConfig.missingLinkText || "Link DANA belum dipasang.";
      if (giftDanaLinkEl) {
        giftDanaLinkEl.setAttribute("href", "#");
        giftDanaLinkEl.setAttribute("aria-disabled", "true");
      }
      giftBackBtn?.focus({ preventScroll: true });
      return;
    }

    if (giftResultTextEl) {
      giftResultTextEl.textContent = `${giftConfig.openingText || "Sebentar, DANA lagi dibuka..."} ${giftConfig.fallbackText || ""}`.trim();
    }
    if (giftDanaLinkEl) {
      giftDanaLinkEl.setAttribute("href", url);
      giftDanaLinkEl.removeAttribute("aria-disabled");
      giftDanaLinkEl.focus({ preventScroll: true });
    }
    // Pindah ke link DANA di tab yang sama: di HP link ini membuka aplikasi DANA
    giftRedirectTimer = window.setTimeout(() => {
      giftRedirectTimer = null;
      window.location.href = url;
    }, 1400);
  }

  // 13. Modal pratinjau foto berbingkai hati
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
    closeLetter();
    closeGift();
    closeMusic();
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
    syncModalOpenClass();
    if (lastTriggerButton && typeof lastTriggerButton.focus === "function") {
      lastTriggerButton.focus();
    }
  }

  function stepModal(delta) {
    if (photos.length === 0) return;
    activeModalIndex = (activeModalIndex + delta + photos.length) % photos.length;
    renderModalPhoto();
  }

  // 14. Event listeners global & aksesibilitas keyboard
  function bindEvents() {
    giftBoxBtn?.addEventListener("click", startGiftOpening);
    greetingNextBtn?.addEventListener("click", enterMainSite);
    replayTopBtn?.addEventListener("click", replayOpening);

    document.querySelectorAll("[data-open-letter]").forEach((btn) => {
      btn.addEventListener("click", () => openLetter(btn));
    });
    document.querySelectorAll("[data-open-photos]").forEach((btn) => {
      btn.addEventListener("click", () => openPhotoModal(0, btn));
    });
    document.querySelectorAll("[data-open-gift]").forEach((btn) => {
      btn.addEventListener("click", () => openGift(btn));
    });
    document.querySelectorAll("[data-gift-option]").forEach((btn) => {
      btn.addEventListener("click", () => chooseGift(Number(btn.getAttribute("data-gift-option")), btn));
    });
    giftCloseBtn?.addEventListener("click", closeGift);
    giftBackBtn?.addEventListener("click", () => {
      resetGiftChoice();
      giftModalEl?.querySelector("[data-gift-option]")?.focus({ preventScroll: true });
    });
    giftDanaLinkEl?.addEventListener("click", (event) => {
      if (giftDanaLinkEl.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
        return;
      }
      if (giftRedirectTimer) {
        window.clearTimeout(giftRedirectTimer);
        giftRedirectTimer = null;
      }
    });
    giftModalEl?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-gift-close")) {
        closeGift();
      }
    });
    letterCloseBtn?.addEventListener("click", closeLetter);
    letterModalEl?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-letter-close")) {
        closeLetter();
      }
    });
    musicToggleBtn?.addEventListener("click", () => openMusic(musicToggleBtn));
    musicCloseBtn?.addEventListener("click", closeMusic);
    musicModalEl?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-music-close")) closeMusic();
    });
    musicTabs.forEach((tab, i) => {
      tab.addEventListener("click", () => selectMusicTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const next = musicTabs[(i + (event.key === "ArrowRight" ? 1 : -1) + musicTabs.length) % musicTabs.length];
        next.focus();
        selectMusicTab(next);
      });
    });

    blowCandlesBtn?.addEventListener("click", blowOutCandles);
    relightCandlesBtn?.addEventListener("click", relightCandles);
    cutCakeBtn?.addEventListener("click", cutCake);
    cutAgainBtn?.addEventListener("click", cutCake);
    takeSliceBtn?.addEventListener("click", takeSlice);
    resetCakeBtn?.addEventListener("click", resetCake);

    modalCloseBtn?.addEventListener("click", closePhotoModal);
    modalPrevBtn?.addEventListener("click", () => stepModal(-1));
    modalNextBtn?.addEventListener("click", () => stepModal(1));

    modalEl?.addEventListener("click", (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute("data-modal-close")) {
        closePhotoModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (letterModalEl && !letterModalEl.hidden && event.key === "Escape") {
        event.preventDefault();
        closeLetter();
        return;
      }
      if (musicModalEl && !musicModalEl.hidden && event.key === "Escape") {
        event.preventDefault();
        closeMusic();
        return;
      }
      if (giftModalEl && !giftModalEl.hidden && event.key === "Escape") {
        event.preventDefault();
        closeGift();
        return;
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
  buildLetter();
  bindEvents();
})();
