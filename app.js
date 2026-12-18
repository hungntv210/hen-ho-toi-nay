// Tuy chinh nhanh neu muon dien ten nguoi yeu hoac so ghe rap phim
const DATE_CONFIG = {
  herName: "", // Vi du: "Minh Anh" -> neu de trong se mac dinh dung "Em"
  seats: "",   // Vi du: "Ghe G7 - G8" -> neu de trong se hien "VE DOI: ANH & EM"
  dateIso: "2026-12-18",
  dinnerTimeIso: "2026-12-18T20:00:00+07:00",
  movieTimeIso: "2026-12-18T22:50:00+07:00",
  dinnerVenue: "MALA (Buffet Lau Dai Loan) - Tang B2, Khu R6, Vincom Mega Mall Royal City, 72A Nguyen Trai, Thanh Xuan, Ha Noi",
  movieVenue: "CGV Vincom Mega Mall Royal City - Tang B2, Khu R4, 72A Nguyen Trai, Thanh Xuan, Ha Noi",
  replyMessage: "Em chốt kèo tối nay nha! 20h ăn lẩu MALA ở Royal City xong 22h50 xem Avengers: Doomsday ở CGV."
};

const STORAGE_KEYS = {
  ticketStamped: "dateInvite_ticketStamped",
  checklist: "dateInvite_checklist",
  rsvpConfirmed: "dateInvite_rsvpConfirmed"
};

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {
    // Ignore storage restrictions
  }
}

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function initPersonalization() {
  const trimmedName = DATE_CONFIG.herName.trim();
  if (trimmedName) {
    const heroKicker = document.getElementById("hero-kicker");
    const heroLead = document.getElementById("hero-lead");
    const manifestGuest = document.getElementById("manifest-guest");
    if (heroKicker) {
      heroKicker.textContent = `Thư mời hẹn hò tối nay · dành riêng cho ${trimmedName}`;
    }
    if (heroLead) {
      heroLead.textContent =
        `Chào ${trimmedName}, hai điểm hẹn ngay cùng tầng B2 tại Royal City: 20h00 ngồi nhúng lẩu MALA cho ấm bụng, 22h50 sang rạp CGV xem suất công chiếu Avengers: Doomsday.`;
    }
    if (manifestGuest) {
      manifestGuest.textContent = `Khách mời: ${trimmedName}`;
    }
  }

  const trimmedSeats = DATE_CONFIG.seats.trim();
  const coupleLabel = document.getElementById("ticket-couple-label");
  if (trimmedSeats && coupleLabel) {
    coupleLabel.textContent = `ANH & EM · ${trimmedSeats}`;
  }
}

function initCountdown() {
  const mastheadCountdown = document.getElementById("masthead-countdown");
  if (!mastheadCountdown) return;

  const dinnerMs = new Date(DATE_CONFIG.dinnerTimeIso).getTime();
  const movieMs = new Date(DATE_CONFIG.movieTimeIso).getTime();

  function updateCountdown() {
    const now = Date.now();
    let diff = 0;
    let suffix = "";

    if (now < dinnerMs) {
      diff = dinnerMs - now;
      suffix = "tới 20:00";
    } else if (now < movieMs) {
      diff = movieMs - now;
      suffix = "tới 22:50";
    } else {
      mastheadCountdown.textContent = "Đang trong buổi hẹn tối nay";
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    mastheadCountdown.textContent = `Còn ${pad2(hours)}:${pad2(mins)}:${pad2(secs)} ${suffix}`;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function initTimeline() {
  const scrubber = document.getElementById("time-scrubber");
  if (!scrubber) return;

  const simClock = document.getElementById("sim-clock");
  const simStatus = document.getElementById("sim-status");
  const rulerNeedle = document.getElementById("ruler-needle");
  const routeMarker = document.getElementById("route-marker");
  const routeMarkerCore = document.getElementById("route-marker-core");
  const routeProgressLine = document.getElementById("route-progress-line");
  const cinemaJumpBar = document.getElementById("cinema-jump-bar");
  const stationBtns = Array.from(document.querySelectorAll(".station-btn"));
  const chapters = [
    document.getElementById("chapter-1"),
    document.getElementById("chapter-2")
  ];

  function formatOffsetClock(offsetMins) {
    const total = (20 * 60 + offsetMins) % (24 * 60);
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return `${pad2(hh)}:${pad2(mm)}`;
  }

  function syncTimeline(offsetMins) {
    const clamped = Math.max(0, Math.min(320, Number(offsetMins) || 0));
    scrubber.value = String(clamped);

    const pct = (clamped / 320) * 100;
    rulerNeedle.style.left = `${pct}%`;
    simClock.textContent = formatOffsetClock(clamped);

    let activeStation = 1;
    let statusText = "Đang nhúng lẩu tại MALA (Khu R6)";
    let markerX = 86;
    let coreColor = "#B63226";

    if (clamped < 135) {
      activeStation = 1;
      statusText = "Đang nhúng lẩu tại MALA (Khu R6)";
      markerX = 86;
      coreColor = "#B63226";
      simClock.className = "sim-clock";
    } else if (clamped < 170) {
      activeStation = 2;
      statusText = "Đang dạo tầng B2 từ Khu R6 sang Khu R4 mua bắp nước";
      const walkRatio = (clamped - 135) / (170 - 135);
      markerX = 86 + walkRatio * (834 - 86);
      coreColor = "#5A524A";
      simClock.className = "sim-clock is-walk";
    } else {
      activeStation = 3;
      statusText = "Đèn rạp tắt, bắt đầu suất chiếu Avengers: Doomsday (Khu R4)";
      markerX = 834;
      coreColor = "#14593E";
      simClock.className = "sim-clock is-cinema";
    }

    simStatus.textContent = statusText;
    routeMarker.setAttribute("transform", `translate(${markerX.toFixed(1)}, 32)`);
    routeMarkerCore.setAttribute("fill", coreColor);
    routeProgressLine.setAttribute("x2", markerX.toFixed(1));

    stationBtns.forEach((btn) => {
      const isMatch = Number(btn.dataset.station) === activeStation;
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    chapters.forEach((ch, idx) => {
      if (ch) {
        ch.classList.toggle("is-active-chapter", idx + 1 === activeStation);
      }
    });

    if (cinemaJumpBar) {
      cinemaJumpBar.classList.toggle("is-visible", activeStation === 3);
    }
  }

  scrubber.addEventListener("input", (e) => {
    syncTimeline(e.target.value);
  });

  stationBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      syncTimeline(Number(btn.dataset.mins || 0));
    });
  });

  syncTimeline(0);
}

function initTicketStamp() {
  const stampBtn = document.getElementById("stamp-ticket-btn");
  const ticketStamp = document.getElementById("ticket-stamp");
  if (!stampBtn || !ticketStamp) return;

  function applyStampState(isStamped) {
    stampBtn.setAttribute("aria-pressed", String(isStamped));
    ticketStamp.classList.toggle("is-stamped", isStamped);
    stampBtn.textContent = isStamped ? "Đã đóng dấu giữ chỗ (bấm để gỡ)" : "Đóng dấu giữ chỗ";
  }

  const saved = readStorage(STORAGE_KEYS.ticketStamped) === "true";
  applyStampState(saved);

  stampBtn.addEventListener("click", () => {
    const next = stampBtn.getAttribute("aria-pressed") !== "true";
    writeStorage(STORAGE_KEYS.ticketStamped, String(next));
    applyStampState(next);
  });
}

function initChecklist() {
  const checkInputs = Array.from(document.querySelectorAll(".check-input"));
  const checkCountEl = document.getElementById("checklist-count");
  const checkToastEl = document.getElementById("checklist-toast");
  if (checkInputs.length === 0 || !checkCountEl) return;

  const savedRaw = readStorage(STORAGE_KEYS.checklist);
  if (savedRaw) {
    try {
      const savedStates = JSON.parse(savedRaw);
      if (Array.isArray(savedStates)) {
        checkInputs.forEach((input, idx) => {
          input.checked = Boolean(savedStates[idx]);
        });
      }
    } catch (err) {
      // Ignore malformed stored checklist
    }
  }

  function updateChecklist() {
    const done = checkInputs.filter((input) => input.checked).length;
    checkCountEl.textContent = `${done}/${checkInputs.length}`;
    const full = done === checkInputs.length;
    checkCountEl.classList.toggle("is-full", full);
    if (checkToastEl) {
      checkToastEl.classList.toggle("is-visible", full);
    }
    writeStorage(
      STORAGE_KEYS.checklist,
      JSON.stringify(checkInputs.map((input) => input.checked))
    );
  }

  checkInputs.forEach((input) => {
    input.addEventListener("change", updateChecklist);
  });

  updateChecklist();
}

function initRsvp() {
  const rsvpControls = document.getElementById("rsvp-controls");
  const vipPassCard = document.getElementById("vip-pass-card");
  if (!rsvpControls || !vipPassCard) return;

  const ticketBanner = document.getElementById("ticket-status-banner");
  const ticketBannerText = document.getElementById("ticket-status-text");
  if (ticketBanner && ticketBannerText) {
    const isTicketStamped = readStorage(STORAGE_KEYS.ticketStamped) === "true";
    ticketBanner.classList.toggle("is-stamped", isTicketStamped);
    ticketBannerText.textContent = isTicketStamped
      ? "Vé Avengers: Doomsday đã được đóng dấu giữ chỗ trên trang 03."
      : "Em có thể xem vé và đóng dấu giữ chỗ trên trang Vé phim (không bắt buộc).";
  }

  const confirmBtn = document.getElementById("confirm-btn");
  const undoRsvpBtn = document.getElementById("undo-rsvp-btn");
  const dodgeArena = document.getElementById("dodge-arena");
  const dodgeBtn = document.getElementById("dodge-btn");
  const dodgeCaption = document.getElementById("dodge-caption");
  const copyBtn = document.getElementById("copy-msg-btn");
  const copyLabel = document.getElementById("copy-msg-label");
  const icsBtn = document.getElementById("download-ics-btn");

  const dodgeLines = [
    "Khoan đã, nồi lẩu MALA nóng hổi đang chờ đó.",
    "Lỡ suất Avengers: Doomsday tối nay thì tiếc lắm nha.",
    "Nút từ chối đã bị Doctor Doom khóa lại rồi.",
    "Thôi bấm nút chốt kèo bên trên đi mà.",
    "Hết đường chạy rồi nha, đồng ý luôn đi."
  ];

  let dodgeAttempts = 0;
  let surrendered = false;
  let lastDodgeAt = 0;

  // Confetti setup
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let particles = [];
  let confettiActive = false;

  function sizeCanvas() {
    if (!confettiCanvas || !confettiCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (confettiCanvas) {
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
  }

  function renderConfetti() {
    if (!confettiCtx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);
    particles = particles.filter((p) => p.life > 0 && p.y < h + 30);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.rot += p.vRot;
      p.life -= 1;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.globalAlpha = Math.min(1, p.life / 24);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    }

    if (particles.length > 0) {
      requestAnimationFrame(renderConfetti);
    } else {
      confettiActive = false;
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  function launchPaperConfetti() {
    if (!confettiCtx || prefersReducedMotion) return;
    const palette = ["#A62420", "#112418", "#4ADE88", "#FBD799", "#E2B66A"];
    const originX = window.innerWidth * 0.5;
    const originY = window.innerHeight * 0.6;

    for (let i = 0; i < 64; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const speed = 4.5 + Math.random() * 7;
      particles.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        life: 70 + Math.floor(Math.random() * 35),
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }

    if (!confettiActive) {
      confettiActive = true;
      requestAnimationFrame(renderConfetti);
    }
  }

  function moveDodgeButton() {
    const arenaRect = dodgeArena.getBoundingClientRect();
    const btnRect = dodgeBtn.getBoundingClientRect();
    const pad = 10;

    const minX = btnRect.width / 2 + pad;
    const maxX = Math.max(minX, arenaRect.width - btnRect.width / 2 - pad);
    const minY = btnRect.height / 2 + pad;
    const maxY = Math.max(minY, arenaRect.height - btnRect.height / 2 - pad);

    const curLeft = parseFloat(dodgeBtn.style.left) || arenaRect.width / 2;
    const curTop = parseFloat(dodgeBtn.style.top) || arenaRect.height / 2;

    let nextX = minX + Math.random() * (maxX - minX);
    let nextY = minY + Math.random() * (maxY - minY);

    for (let i = 0; i < 6; i++) {
      const candX = minX + Math.random() * (maxX - minX);
      const candY = minY + Math.random() * (maxY - minY);
      if (Math.hypot(candX - curLeft, candY - curTop) > 48) {
        nextX = candX;
        nextY = candY;
        break;
      }
    }

    dodgeBtn.style.left = `${nextX.toFixed(1)}px`;
    dodgeBtn.style.top = `${nextY.toFixed(1)}px`;
  }

  function handleDodgeAttempt(e) {
    if (surrendered) return;
    const now = Date.now();
    if (now - lastDodgeAt < 180) {
      e.preventDefault();
      return;
    }
    lastDodgeAt = now;
    dodgeAttempts += 1;

    if (dodgeAttempts <= 5) {
      e.preventDefault();
      dodgeCaption.textContent = dodgeLines[dodgeAttempts - 1];
      moveDodgeButton();
      return;
    }

    e.preventDefault();
    surrendered = true;
    dodgeBtn.style.left = "50%";
    dodgeBtn.style.top = "50%";
    dodgeBtn.classList.add("is-surrendered");
    dodgeBtn.textContent = "Thôi được rồi, đi luôn";
    dodgeCaption.textContent = "Biết ngay mà, bấm thêm một cái nữa là chốt luôn nha.";
  }

  dodgeBtn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !surrendered) {
      handleDodgeAttempt(e);
    }
  });

  dodgeBtn.addEventListener("click", (e) => {
    if (!surrendered) {
      handleDodgeAttempt(e);
    } else {
      confirmDate(true);
    }
  });

  function confirmDate(withConfetti) {
    rsvpControls.style.display = "none";
    vipPassCard.classList.add("is-visible");
    writeStorage(STORAGE_KEYS.rsvpConfirmed, "true");
    if (withConfetti) {
      launchPaperConfetti();
    }
  }

  function resetRsvp() {
    vipPassCard.classList.remove("is-visible");
    rsvpControls.style.display = "block";
    writeStorage(STORAGE_KEYS.rsvpConfirmed, "false");
    dodgeAttempts = 0;
    surrendered = false;
    dodgeBtn.classList.remove("is-surrendered");
    dodgeBtn.style.left = "50%";
    dodgeBtn.style.top = "50%";
    dodgeBtn.textContent = "Để em suy nghĩ...";
    dodgeCaption.textContent = "Hoặc nếu em còn phân vân, thử bấm nút dưới đây:";
  }

  if (readStorage(STORAGE_KEYS.rsvpConfirmed) === "true") {
    confirmDate(false);
  }

  confirmBtn.addEventListener("click", () => confirmDate(true));
  undoRsvpBtn.addEventListener("click", resetRsvp);

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  copyBtn.addEventListener("click", async () => {
    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(DATE_CONFIG.replyMessage);
        copied = true;
      } catch (err) {
        copied = fallbackCopy(DATE_CONFIG.replyMessage);
      }
    } else {
      copied = fallbackCopy(DATE_CONFIG.replyMessage);
    }

    copyLabel.textContent = copied
      ? "Đã sao chép, gửi anh liền nha"
      : "Không tự copy được, em nhắn anh nhé";

    setTimeout(() => {
      copyLabel.textContent = "Sao chép tin nhắn gửi anh";
    }, 3200);
  });

  function buildIcsContent() {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Tonight Date Invite//Royal City 1812//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VTIMEZONE",
      "TZID:Asia/Ho_Chi_Minh",
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      "TZOFFSETFROM:+0700",
      "TZOFFSETTO:+0700",
      "TZNAME:+07",
      "END:STANDARD",
      "END:VTIMEZONE",
      "BEGIN:VEVENT",
      `UID:date-1812-mala-${stamp}@royalcity`,
      `DTSTAMP:${stamp}`,
      "DTSTART;TZID=Asia/Ho_Chi_Minh:20261218T200000",
      "DTEND;TZID=Asia/Ho_Chi_Minh:20261218T221500",
      "SUMMARY:Ăn lẩu MALA cùng anh",
      `LOCATION:${DATE_CONFIG.dinnerVenue}`,
      "DESCRIPTION:Buffet Lẩu Đài Loan MALA - Tầng B2, Khu R6 Royal City. Ăn lẩu cay ấm bụng trước khi xem phim.",
      "END:VEVENT",
      "BEGIN:VEVENT",
      `UID:date-1812-cgv-${stamp}@royalcity`,
      `DTSTAMP:${stamp}`,
      "DTSTART;TZID=Asia/Ho_Chi_Minh:20261218T225000",
      "DTEND;TZID=Asia/Ho_Chi_Minh:20261219T012000",
      "SUMMARY:Xem phim Avengers: Doomsday - CGV Royal City",
      `LOCATION:${DATE_CONFIG.movieVenue}`,
      "DESCRIPTION:Suất chiếu đêm ngày công chiếu 18/12 - Tầng B2, Khu R4 Royal City. Bắp nước và vai tựa anh lo.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
  }

  icsBtn.addEventListener("click", () => {
    const icsText = buildIcsContent();
    const blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Lich-Hen-18-12-Royal-City.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

(function bootstrap() {
  initPersonalization();
  initCountdown();
  initTimeline();
  initTicketStamp();
  initChecklist();
  initRsvp();
})();
