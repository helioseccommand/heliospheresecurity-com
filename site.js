(() => {
  "use strict";

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const snap = (v, step = 8) => Math.round(v / step) * step;

  const GLYPHS = {
    "arrow-ur": [
      "00111111",
      "00000011",
      "00000101",
      "00001001",
      "00010001",
      "00100001",
      "01000000",
      "10000000",
    ],
    "arrow-down": [
      "00011000",
      "00011000",
      "00011000",
      "00011000",
      "10011001",
      "01011010",
      "00111100",
      "00011000",
    ],
    menu: [
      "00000000",
      "11111111",
      "00000000",
      "00000000",
      "11111111",
      "00000000",
      "00000000",
      "11111111",
    ],
    close: [
      "10000001",
      "01000010",
      "00100100",
      "00011000",
      "00011000",
      "00100100",
      "01000010",
      "10000001",
    ],
    github: [
      "000011110000",
      "001111111100",
      "011011110110",
      "011111111110",
      "111111111111",
      "111111111111",
      "111111111111",
      "011111111110",
      "001111111100",
      "100111111000",
      "011101101000",
      "000101101000",
    ],
  };

  function paintGlyph(el, name) {
    const key = name || el.dataset.glyph;
    const rows = GLYPHS[key];
    if (!rows) return;
    const size = Number(el.dataset.size) || (key === "arrow-ur" || key === "arrow-down" ? 11 : 15);
    let d = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") d += `M${x} ${y}h1v1h-1z`;
      }
    });
    el.innerHTML = `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" width="${size}" height="${size}" fill="currentColor" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
  }

  document.querySelectorAll("[data-glyph]").forEach((el) => paintGlyph(el));

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const PALETTE = { ink: "241,240,236", accent: "205,240,68", sky: "157,196,255" };
  const HERO_PALETTE = { ink: "19,19,22", accent: "19,19,22", sky: "44,58,20" };

  const heroEl = document.querySelector(".hero");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const indexRail = document.getElementById("index-rail");
  const spyLinks = [...document.querySelectorAll("[data-spy]")];
  const spySections = spyLinks
    .map((a) => ({ id: a.dataset.spy, link: a, el: document.getElementById(a.dataset.spy) }))
    .filter((s) => s.el);

  function setActiveSpy(id) {
    spyLinks.forEach((a) => {
      const on = a.dataset.spy === id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }

  function updateSpy() {
    if (!spySections.length) return;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      setActiveSpy(spySections[spySections.length - 1].id);
      return;
    }
    const probe = window.innerHeight * 0.36;
    let active = spySections[0].id;
    for (let i = 0; i < spySections.length; i++) {
      if (spySections[i].el.getBoundingClientRect().top <= probe) {
        active = spySections[i].id;
      }
    }
    setActiveSpy(active);
  }

  function setDrawer(open) {
    if (!indexRail || !mobileBtn) return;
    indexRail.classList.toggle("is-open", open);
    mobileBtn.setAttribute("aria-expanded", String(open));
    mobileBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    const icon = mobileBtn.querySelector("[data-glyph]");
    if (icon) {
      icon.dataset.glyph = open ? "close" : "menu";
      paintGlyph(icon);
    }
  }

  if (mobileBtn) {
    mobileBtn.addEventListener("click", () => setDrawer(!indexRail.classList.contains("is-open")));
  }
  spyLinks.forEach((a) => {
    a.addEventListener("click", () => {
      setActiveSpy(a.dataset.spy);
      setDrawer(false);
    });
  });
  document.querySelectorAll("[data-drawer-link]").forEach((a) => {
    a.addEventListener("click", () => setDrawer(false));
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && indexRail && indexRail.classList.contains("is-open")) setDrawer(false);
  });
  window.addEventListener("pointerdown", (e) => {
    if (!indexRail || !indexRail.classList.contains("is-open")) return;
    if (e.target && !e.target.closest("#index-rail, #mobile-menu-btn")) setDrawer(false);
  });

  let scrollFrac = 0;
  let canvasReady = false;
  function onScroll() {
    const y = window.scrollY;
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollFrac = Math.min(1, Math.max(0, y / maxY));
    const rect = heroEl ? heroEl.getBoundingClientRect() : null;
    const onHeroTop = rect ? rect.top <= 4 && rect.bottom > 4 : false;
    if (themeMeta) {
      themeMeta.setAttribute("content", onHeroTop ? "#cdf044" : "#0a0b0d");
    }
    updateSpy();
    if (reduced && canvasReady) drawField(performance.now());
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", updateSpy);
  onScroll();

  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const toast = document.getElementById("exo-toast");
  const toastMsg = document.getElementById("exo-toast-msg");
  let toastTimer = 0;

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  const copyBtn = document.getElementById("copy-gh");
  const copyLabel = document.getElementById("copy-gh-label");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = copyBtn.dataset.copy || "https://github.com/helioseccommand";
      try {
        await navigator.clipboard.writeText(url);
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      if (copyLabel) {
        copyLabel.textContent = "Copied URL";
        setTimeout(() => { copyLabel.textContent = "Copy org URL"; }, 2200);
      }
      showToast(`COPIED ${url.replace(/^https?:\/\//i, "").toUpperCase()}`);
    });
  }

  const titleEl = document.querySelector("[data-decode-line]");
  const titleBase = document.querySelector("[data-decode-base]");
  const titleA = titleEl ? titleEl.querySelector(".title-a") : null;
  const titleB = titleEl ? titleEl.querySelector(".title-b") : null;
  const titleSlice = titleEl ? titleEl.querySelector(".title-slice") : null;
  const NOISE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>";
  const letters = [];

  if (titleBase) {
    // Single source of truth: read lines from [data-decode-base] and sync all ghost layers.
    const rawLines = titleBase.innerHTML
      .split(/<br\s*\/?>/i)
      .map((s) => {
        const tmp = document.createElement("span");
        tmp.innerHTML = s;
        return (tmp.textContent || "").trim();
      })
      .filter(Boolean);
    const syncHtml = rawLines.map((l) => l.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))).join("<br>");
    if (titleA) titleA.innerHTML = syncHtml;
    if (titleB) titleB.innerHTML = syncHtml;
    if (titleSlice) titleSlice.innerHTML = syncHtml;
    if (titleEl) titleEl.setAttribute("aria-label", rawLines.join(" "));

    titleBase.innerHTML = "";
    rawLines.forEach((lineText, li) => {
      if (li > 0) titleBase.appendChild(document.createElement("br"));
      const words = lineText.split(" ");
      words.forEach((word, wi) => {
        if (wi > 0) titleBase.appendChild(document.createTextNode(" "));
        const isLast = li === rawLines.length - 1 && wi === words.length - 1;
        const w = document.createElement("span");
        w.className = isLast ? "word-last" : "word";
        w.style.whiteSpace = "nowrap";
        [...word].forEach((ch) => {
          const s = document.createElement("span");
          s.className = "ch";
          s.textContent = ch;
          w.appendChild(s);
          letters.push({ el: s, ch });
        });
        titleBase.appendChild(w);
      });
    });
  }

  function lockLetterWidths() {
    if (!titleBase || letters.length === 0) return;
    letters.forEach((l) => { l.el.style.width = ""; l.el.removeAttribute("data-px"); l.el.textContent = l.ch; });
    const em = parseFloat(getComputedStyle(titleBase).fontSize) || 80;
    letters.forEach((l) => {
      const w = l.el.getBoundingClientRect().width;
      if (w > 0) l.el.style.width = `${(w / em).toFixed(4)}em`;
    });
  }

  const setVars = (el, vars) => { if (!el) return; for (const k in vars) el.style.setProperty(k, vars[k]); };
  const titleEm = () => (titleEl ? parseFloat(getComputedStyle(titleEl).fontSize) || 80 : 80);

  function setTitleIdle() {
    setVars(titleA, { "--dx": "-1.5px", "--dy": "0px", "--clip": "none", "--ao": "0.14" });
    setVars(titleB, { "--dx": "1.5px", "--dy": "0px", "--clip": "none", "--bo": "0.18" });
    setVars(titleBase, { "--dx": "0px" });
    setVars(titleSlice, { "--dx": "0px", "--clip": "inset(50% 0 50% 0)" });
    letters.forEach((l) => { l.el.removeAttribute("data-px"); l.el.textContent = l.ch; });
  }

  let introStart = 0;
  let introDone = reduced;
  let burstUntil = 0;
  let nextBurst = Infinity;
  let nextTick = 0;
  let burstPower = 0.6;
  let burstBig = false;

  const randBand = () => {
    const top = rand(0, 80);
    return `inset(${top.toFixed(1)}% 0 ${Math.max(0, 100 - top - rand(6, 20)).toFixed(1)}% 0)`;
  };

  function kickGlitch(power = 0.65) {
    if (reduced || !introDone) return;
    const now = performance.now();
    if (now < burstUntil) return;
    burstPower = Math.min(1, power);
    burstBig = power >= 0.85 && Math.random() < 0.45;
    burstUntil = now + (burstBig ? rand(300, 480) : rand(140, 280) * Math.max(0.5, burstPower));
    nextTick = now;
  }

  function stepTitleGlitch() {
    const e = titleEm();
    const m = burstPower;
    const j = (k) => `${(rand(-k, k) * e * m).toFixed(1)}px`;
    setVars(titleA, { "--dx": j(0.06), "--dy": j(0.015), "--clip": Math.random() < 0.55 ? randBand() : "none", "--ao": "0.85" });
    setVars(titleB, { "--dx": j(0.06), "--dy": j(0.015), "--clip": Math.random() < 0.55 ? randBand() : "none", "--bo": "0.82" });
    setVars(titleSlice, { "--dx": j(burstBig ? 0.22 : 0.12), "--clip": randBand() });
    setVars(titleBase, { "--dx": burstBig && Math.random() < 0.4 ? j(0.02) : "0px" });
    letters.forEach((l) => { l.el.removeAttribute("data-px"); l.el.textContent = l.ch; });
    const count = Math.max(1, Math.round(rand(1, burstBig ? 5 : 3) * m));
    for (let i = 0; i < count; i++) {
      const l = pick(letters);
      if (!l) continue;
      l.el.setAttribute("data-px", "");
      if (Math.random() < 0.35) l.el.textContent = pick(NOISE);
    }
  }

  function stepTitleIntro(now) {
    const t = now - introStart;
    let done = true;
    letters.forEach((l, i) => {
      const settle = 110 + i * 32 + (i % 3) * 20;
      if (t < settle) {
        done = false;
        l.el.setAttribute("data-px", "");
        l.el.textContent = t < settle - 80 || Math.random() < 0.5 ? pick(NOISE) : l.ch;
      } else {
        l.el.removeAttribute("data-px");
        l.el.textContent = l.ch;
      }
    });
    const spread = Math.max(0, 1 - t / 820);
    const ghostAlpha = (0.06 + (1 - spread) * 0.1).toFixed(2);
    setVars(titleA, { "--dx": `${(-0.07 * titleEm() * spread - 1.5).toFixed(1)}px`, "--ao": ghostAlpha });
    setVars(titleB, { "--dx": `${(0.07 * titleEm() * spread + 1.5).toFixed(1)}px`, "--bo": ghostAlpha });
    return done && t > 820;
  }

  const canvas = document.getElementById("exo-field");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const CELL = 8;
  const MODES = {
    nominal: { maxWind: 110, spawnRate: 0.62, speedMin: 1.5, speedMax: 3.1, solMax: 32, label: "MODE // NOMINAL" },
    surge:   { maxWind: 210, spawnRate: 1.45, speedMin: 2.6, speedMax: 5.0, solMax: 56, label: "MODE // SURGE" },
    calm:    { maxWind: 42,  spawnRate: 0.24, speedMin: 0.9, speedMax: 1.9, solMax: 18, label: "MODE // CALM" },
  };
  let modeKey = "nominal";

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = 1;
  let sx = W * 0.74;
  let sy = H * 0.50;
  let Rh = 260;
  let ox = 0;
  let oy = 0;
  let ptrX = 0;
  let ptrY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let pointerAt = -1e9;
  let born = performance.now();
  let growth = 0.65;
  let lastKick = 0;

  let bg = null;
  let bgHero = null;
  let bgKey = "";
  let lastHeroSplit = 0;
  let pendingTears = [];
  let heat = new Map();
  let wind = [];
  let sol = [];
  let pings = [];
  let shockRings = [];

  const SUN_BITMAP = [
    "0010100",
    "0000000",
    "1011101",
    "0011100",
    "1011101",
    "0000000",
    "0010100",
  ];

  const shellR = (theta, k = 1) => Rh * growth * k * (1 + 0.34 * Math.cos(theta));
  const polar = (x, y) => {
    const dx = x - sx;
    const dy = y - sy;
    return [Math.hypot(dx, dy), Math.atan2(dy, dx)];
  };

  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    bgKey = "";
  }

  function updateAnchor() {
    const narrow = W < 900;
    const baseX = narrow ? W * 0.88 : W * (0.76 - scrollFrac * 0.14);
    const baseY = narrow ? H * 0.82 : H * (0.49 + Math.sin(scrollFrac * Math.PI) * 0.08);
    sx = baseX;
    sy = baseY;
    Rh = Math.min(W * (narrow ? 0.34 : 0.25), H * (narrow ? 0.36 : 0.42), 520) * (1 + scrollFrac * 0.16);
  }

  function renderBgGrid() {
    const key = `${W}x${H}`;
    if (key === bgKey && bg && bgHero) return;
    bgKey = key;

    bg = bg || document.createElement("canvas");
    bg.width = canvas.width;
    bg.height = canvas.height;
    const b = bg.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.clearRect(0, 0, W, H);
    b.fillStyle = `rgba(${PALETTE.ink}, 0.075)`;
    b.beginPath();
    for (let y = CELL / 2; y < H + CELL; y += CELL) {
      for (let x = CELL / 2; x < W + CELL; x += CELL) {
        b.rect(x - 0.8, y - 0.8, 1.6, 1.6);
      }
    }
    b.fill();

    bgHero = bgHero || document.createElement("canvas");
    bgHero.width = canvas.width;
    bgHero.height = canvas.height;
    const bh = bgHero.getContext("2d");
    bh.setTransform(dpr, 0, 0, dpr, 0, 0);
    bh.fillStyle = "#cdf044";
    bh.fillRect(0, 0, W, H);
    bh.fillStyle = "rgba(19, 19, 22, 0.14)";
    bh.beginPath();
    for (let y = CELL / 2; y < H + CELL; y += CELL) {
      for (let x = CELL / 2; x < W + CELL; x += CELL) {
        bh.rect(x - 0.8, y - 0.8, 1.6, 1.6);
      }
    }
    bh.fill();
  }

  function drawShell(k, alpha, size, upwindOnly, colorMode, pal) {
    const seen = new Set();
    const steps = Math.ceil((2 * Math.PI * Rh * growth * k * 1.34) / (CELL * 0.85));
    for (let i = 0; i < steps; i++) {
      const t = -Math.PI + (i / steps) * Math.PI * 2;
      const c = Math.cos(t);
      if (upwindOnly && c > 0.28) continue;
      if (upwindOnly && i % 4 === 3) continue;
      const rr = shellR(t, k);
      const x = snap(sx + Math.cos(t) * rr, CELL);
      const y = snap(sy + Math.sin(t) * rr, CELL);
      if (x < -CELL || x > W + CELL || y < -CELL || y > H + CELL) continue;
      const key = `${x},${y}`;
      if (seen.has(key)) continue;
      seen.add(key);

      let a = alpha;
      if (upwindOnly) a *= Math.min(1, (0.28 - c) / 0.55);
      let col = colorMode === "sky" ? pal.sky : (colorMode === "accent" ? pal.accent : pal.ink);
      let s = size;

      if (k === 1) {
        const h = heat.get(key) || 0;
        if (h > 0.025) {
          col = pal.accent;
          a = Math.min(1, 0.42 + h * 0.72);
          s = size + Math.round(h * 4);
        }
      }
      ctx.fillStyle = `rgba(${col}, ${a.toFixed(3)})`;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }

  function registerHit(t, strong) {
    const rr = shellR(t);
    const x = snap(sx + Math.cos(t) * rr, CELL);
    const y = snap(sy + Math.sin(t) * rr, CELL);
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const key = `${x + i * CELL},${y + j * CELL}`;
        const boost = i === 0 && j === 0 ? 1 : (strong ? 0.5 : 0.34);
        heat.set(key, Math.min(1, (heat.get(key) || 0) + boost));
      }
    }
    if (strong || Math.random() < 0.08) {
      pings.push({ x, y, t: 0, big: !!strong });
    }
    const now = performance.now();
    if (strong || Math.random() < 0.04) {
      pendingTears.push({ y: y + oy - 5, h: strong ? 14 : 9, dx: rand(-34, 34) });
      if (now - lastKick > 1100) {
        kickGlitch(strong ? 0.85 : 0.48);
        lastKick = now;
      }
    }
  }

  function fireBurstFrom(clientX, clientY, count = 18) {
    const wx = clientX - ox;
    const wy = clientY - oy;
    const [d, t] = polar(wx, wy);
    if (d < shellR(t) * 0.92) {
      emitShockRing();
      kickGlitch(0.55);
      return;
    }
    for (let i = 0; i < count; i++) {
      const a = Math.atan2(sy - wy, sx - wx) + rand(-0.24, 0.24);
      const s = rand(4.0, 7.2);
      wind.push({
        x: wx + rand(-8, 8),
        y: wy + rand(-8, 8),
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        out: false,
        trail: [],
        strong: i < 2,
        shocked: true,
        accent: i % 3 === 0,
      });
    }
  }

  function emitShockRing() {
    shockRings.push({ t: 0 });
  }

  function tearCanvas(y, h, dx) {
    if (!ctx || !canvas) return;
    if (y < 0 || y >= H) return;
    const inHero = y + h * 0.5 < lastHeroSplit;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Clip to the active band (hero vs body) so tears never smear across the seam.
    ctx.beginPath();
    if (inHero) ctx.rect(0, 0, canvas.width, Math.max(0, lastHeroSplit * dpr));
    else ctx.rect(0, Math.max(0, lastHeroSplit * dpr), canvas.width, canvas.height - Math.max(0, lastHeroSplit * dpr));
    ctx.clip();

    const Y = Math.round(y * dpr);
    const Hh = Math.max(1, Math.round(h * dpr));
    const DX = Math.round(dx * dpr);
    ctx.drawImage(canvas, 0, Y, canvas.width, Hh, DX, Y, canvas.width, Hh);
    if (DX > 0) {
      ctx.fillStyle = inHero ? "#cdf044" : "#111215";
      ctx.fillRect(0, Y, DX, Hh);
    } else if (DX < 0) {
      ctx.fillStyle = inHero ? "#cdf044" : "#111215";
      ctx.fillRect(canvas.width + DX, Y, -DX, Hh);
    }
    if (inHero) {
      ctx.fillStyle = Math.random() < 0.7 ? "rgba(19, 19, 22, 0.14)" : "rgba(248, 255, 200, 0.28)";
    } else {
      ctx.fillStyle = `rgba(${PALETTE.accent}, 0.09)`;
    }
    ctx.fillRect(0, Y, canvas.width, Hh);
    if (inHero && Math.random() < 0.45) {
      ctx.fillStyle = "rgba(19, 19, 22, 0.45)";
      ctx.fillRect(0, Y, canvas.width, Math.max(1, Math.round(dpr)));
    }
    ctx.restore();
  }

  function stepField(dt, now) {
    const k = dt / 16.7;
    const cfg = MODES[modeKey];
    const age = (now - born) / 1000;
    growth = age < 3.6
      ? 0.58 + 0.42 * (1 - Math.pow(1 - age / 3.6, 3))
      : 1 + 0.016 * Math.sin((age - 3.6) / 2.2);

    updateAnchor();

    const cap = Math.round((cfg.maxWind * Math.max(600, H)) / 900);
    let spawns = cfg.spawnRate * k;
    while (spawns > 0 && wind.length < cap) {
      if (Math.random() < spawns) {
        wind.push({
          x: -10,
          y: rand(0, H),
          vx: rand(cfg.speedMin, cfg.speedMax),
          vy: rand(-0.08, 0.08),
          out: false,
          trail: [],
          strong: false,
          shocked: false,
          accent: Math.random() < 0.14,
        });
      }
      spawns -= 1;
    }

    for (let i = 0; i < wind.length; i++) {
      const p = wind[i];
      p.trail.push(p.x, p.y);
      if (p.trail.length > (p.strong ? 20 : 12)) p.trail.splice(0, 2);

      const [d, t] = polar(p.x, p.y);
      const hp = shellR(t);
      const sp = Math.hypot(p.vx, p.vy);

      if (!p.out) {
        if (Math.cos(t) < 0.28 && d < shellR(t, 1.24) && !p.shocked) {
          p.vx *= 0.66;
          p.vy += rand(-0.26, 0.26);
          p.shocked = true;
        }
        if (d <= hp + 2) {
          registerHit(t, p.strong);
          p.out = true;
        }
      }
      if (p.out) {
        const sign = p.y - sy >= 0 ? 1 : -1;
        const tx = sign * Math.sin(t);
        const ty = -sign * Math.cos(t);
        const want = Math.max(1.2, sp);
        p.vx += (tx * want - p.vx) * 0.2;
        p.vy += (ty * want - p.vy) * 0.2;
        if (Math.cos(t) > 0.22) p.vx = Math.max(p.vx, want * 0.92);
        if (d < hp + 4) {
          p.x = sx + Math.cos(t) * (hp + 4);
          p.y = sy + Math.sin(t) * (hp + 4);
        }
      }
      p.x += p.vx * k;
      p.y += p.vy * k;
    }
    wind = wind.filter((p) => p.x < W + 30 && p.x > -120 && p.y > -40 && p.y < H + 40);

    if (sol.length < cfg.solMax && Math.random() < 0.55 * k) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(0.9, 2.2);
      sol.push({ x: sx, y: sy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1 });
    }
    for (let i = 0; i < sol.length; i++) {
      const p = sol[i];
      const [d, t] = polar(p.x, p.y);
      if (d > shellR(t, 0.6)) {
        p.vx *= 0.88;
        p.vy *= 0.88;
        p.life -= 0.055 * k;
      }
      p.x += p.vx * k;
      p.y += p.vy * k;
    }
    sol = sol.filter((p) => p.life > 0);

    for (let i = 0; i < pings.length; i++) pings[i].t += dt / (pings[i].big ? 750 : 600);
    pings = pings.filter((p) => p.t < 1);

    for (let i = 0; i < shockRings.length; i++) shockRings[i].t += dt / 950;
    shockRings = shockRings.filter((r) => r.t < 1);

    const decay = Math.pow(0.945, k);
    for (const [key, h] of heat) {
      const v = h * decay;
      if (v < 0.02) heat.delete(key);
      else heat.set(key, v);
    }
  }

  function drawScene(now, pal, gridBuf) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(gridBuf, 0, 0);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(Math.round(ox), Math.round(oy));

    const narrow = W < 900;
    const dim = narrow ? 0.52 : 1.0;

    for (let i = 0; i < shockRings.length; i++) {
      const r = shockRings[i];
      const ease = 1 - Math.pow(1 - r.t, 3);
      const rad = 0.25 + ease * 1.15;
      const alpha = (1 - r.t) * 0.72 * dim;
      drawShell(rad, alpha, 3, true, "accent", pal);
    }

    drawShell(1.24, 0.48 * dim, 3, true, "accent", pal); // bow shock
    drawShell(0.60, 0.44 * dim, 2, false, "sky", pal);   // termination shock
    drawShell(1.00, 0.54 * dim, 4, false, "ink", pal);   // heliopause

    for (let i = 0; i < sol.length; i++) {
      const p = sol[i];
      ctx.fillStyle = `rgba(${pal.accent}, ${(0.40 * p.life * dim).toFixed(3)})`;
      ctx.fillRect(snap(p.x, 4) - 1, snap(p.y, 4) - 1, 3, 3);
    }

    for (let i = 0; i < pings.length; i++) {
      const p = pings[i];
      const s = 6 + p.t * (p.big ? 44 : 26);
      const a = (1 - p.t) * 0.9 * dim;
      ctx.strokeStyle = `rgba(${pal.accent}, ${a.toFixed(3)})`;
      ctx.lineWidth = p.big ? 2 : 1.5;
      ctx.strokeRect(snap(p.x - s / 2, 2) + 0.5, snap(p.y - s / 2, 2) + 0.5, snap(s, 2), snap(s, 2));
    }

    for (let i = 0; i < wind.length; i++) {
      const p = wind[i];
      const tr = p.trail;
      const col = p.accent || p.strong ? pal.accent : pal.ink;
      for (let j = 0; j < tr.length; j += 2) {
        const f = (j / 2 + 1) / (tr.length / 2 + 1);
        ctx.fillStyle = `rgba(${col}, ${(f * 0.36 * dim).toFixed(3)})`;
        ctx.fillRect(snap(tr[j], 2) - 1, snap(tr[j + 1], 2) - 1, 2, 2);
      }
      ctx.fillStyle = `rgba(${col}, ${((p.out ? 0.68 : 0.95) * dim).toFixed(3)})`;
      const sz = p.strong ? 5 : 4;
      ctx.fillRect(snap(p.x, 2) - sz / 2, snap(p.y, 2) - sz / 2, sz, sz);
    }

    const pulse = 0.82 + 0.18 * Math.sin(now / 850);
    ctx.fillStyle = `rgba(${pal.accent}, ${(pulse * dim).toFixed(3)})`;
    const cx = snap(sx, CELL);
    const cy = snap(sy, CELL);
    SUN_BITMAP.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") {
          ctx.fillRect(cx + (x - 3) * 6 - 2, cy + (y - 3) * 6 - 2, 5, 5);
        }
      }
    });

    ctx.restore();
  }

  function drawField(now) {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderBgGrid();

    const split = heroEl ? Math.max(0, Math.min(H, Math.ceil(heroEl.getBoundingClientRect().bottom))) : 0;
    lastHeroSplit = split;

    if (split < H) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, split * dpr, canvas.width, (H - split) * dpr);
      ctx.clip();
      drawScene(now, PALETTE, bg);
      ctx.restore();
    }

    if (split > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, split * dpr);
      ctx.clip();
      drawScene(now, HERO_PALETTE, bgHero);
      ctx.restore();
    }
  }

  window.addEventListener("pointermove", (e) => {
    ptrX = (e.clientX / Math.max(1, W)) * 2 - 1;
    ptrY = (e.clientY / Math.max(1, H)) * 2 - 1;
    pointerAt = performance.now();
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    if (reduced) return;
    if (e.target && e.target.closest("a, button, .index-rail, .corner-brand, .mobile-index-btn, .github-plate, .tone-card")) {
      return;
    }
    fireBurstFrom(e.clientX, e.clientY, 18);
  });

  let lastTs = 0;
  let raf = 0;
  let running = false;

  function frame(now) {
    if (!running) return;
    const dt = Math.min(50, lastTs ? now - lastTs : 16.7);
    lastTs = now;

    const still = now - pointerAt > 4200;
    const gx = still ? Math.sin(now / 3200) * 0.32 : ptrX;
    const gy = still ? Math.cos(now / 3800) * 0.22 : ptrY;
    smoothX += (gx - smoothX) * 0.055;
    smoothY += (gy - smoothY) * 0.055;
    ox += (-smoothX * 22 - ox) * 0.14;
    oy += (-smoothY * 14 - oy) * 0.14;

    if (titleEl && window.scrollY < H) {
      titleEl.style.setProperty("--ry", `${(smoothX * 6.5).toFixed(2)}deg`);
      titleEl.style.setProperty("--rx", `${(-smoothY * 5.0).toFixed(2)}deg`);
    }

    root.style.setProperty("--roll", `${(((now / 7500) % 1) * 150 - 26).toFixed(2)}vh`);

    if (!introDone) {
      introDone = stepTitleIntro(now);
      if (introDone) {
        setTitleIdle();
        nextBurst = now + 2200;
      }
    } else if (now >= nextBurst && now > burstUntil) {
      kickGlitch(0.65);
      nextBurst = now + rand(3200, 7000);
    }

    let tearing = false;
    if (now < burstUntil) {
      if (now >= nextTick) {
        stepTitleGlitch();
        nextTick = now + rand(48, 88);
        tearing = true;
      }
    } else if (burstUntil && now - burstUntil < 60) {
      setTitleIdle();
    }

    stepField(dt, now);
    drawField(now);
    if (pendingTears.length) {
      for (let i = 0; i < pendingTears.length; i++) {
        const tr = pendingTears[i];
        tearCanvas(tr.y, tr.h, tr.dx);
      }
      pendingTears.length = 0;
    }
    if (tearing) {
      const strips = burstBig ? Math.round(rand(3, 6)) : Math.round(rand(2, 4));
      for (let i = 0; i < strips; i++) {
        tearCanvas(rand(0, H), rand(4, 34), rand(-54, 54));
      }
    } else if (now < burstUntil && Math.random() < 0.4) {
      tearCanvas(rand(0, H), rand(3, 18), rand(-28, 28));
    }

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || document.hidden) return;
    running = true;
    lastTs = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function prewarmField() {
    born = performance.now() - 4000;
    growth = 1;
    for (let i = 0; i < 60; i++) {
      wind.push({
        x: rand(0, W * 0.72),
        y: rand(0, H),
        vx: rand(1.8, 3.6),
        vy: rand(-0.08, 0.08),
        out: false,
        trail: [],
        strong: false,
        shocked: false,
        accent: i % 5 === 0,
      });
    }
    const baseNow = performance.now();
    for (let s = 0; s < 140; s++) stepField(16.7, baseNow);
    pendingTears.length = 0;
  }

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    lockLetterWidths();
    resizeCanvas();
    updateAnchor();
    prewarmField();
    canvasReady = true;
    if (reduced) {
      setTitleIdle();
      drawField(performance.now());
      return;
    }
    introStart = performance.now();
    start();
  });

  window.addEventListener("resize", () => {
    lockLetterWidths();
    resizeCanvas();
    updateAnchor();
    if (reduced) drawField(performance.now());
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (!reduced) start();
  });
})();
