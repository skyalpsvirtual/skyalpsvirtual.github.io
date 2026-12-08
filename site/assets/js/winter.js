/*
 * SkyAlps Virtual — winter holiday decoration: snowfall over the hero, fairy lights under the menu,
 * snow on the dark sections, Christmas baubles on the "Join" steps and seasonal greetings.
 *
 * Switched by `winterTheme` in config.js: "auto" (every year from 1 December to 6 January), "on" or "off".
 * Preview it whatever the setting by adding ?winter=on (or ?winter=off) to the address.
 * Nothing in style.css or main.js is changed: to remove it for good, delete this file,
 * assets/css/winter.css and the winter.js line in index.html.
 */
(() => {
  "use strict";

  const CFG = window.SKYALPS_CONFIG || {};
  const now = new Date();
  const month = now.getMonth(); // 0 = January
  const day = now.getDate();
  const holidays = month === 11 || (month === 0 && day <= 6);

  const forced = new URLSearchParams(window.location.search).get("winter");
  const mode = String(forced || CFG.winterTheme || "off").trim().toLowerCase();
  if (!(mode === "on" || (mode === "auto" && holidays))) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nextYear = month === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const greeting = !holidays
    ? "Winter season in the Dolomites"
    : month === 11 && day <= 26
      ? "Merry Christmas from Bolzano"
      : `Happy New Year ${nextYear}`;
  const footerLine = holidays
    ? `Happy holidays from the whole SkyAlps Virtual crew. Blue skies and soft landings in ${nextYear}!`
    : "Blue skies and soft landings this winter, from the whole SkyAlps Virtual crew.";

  // The stylesheet is only downloaded when the decoration is on; the decoration is added once it has loaded.
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("../css/winter.css", document.currentScript.src).href;
  css.addEventListener("load", decorate, { once: true });
  document.head.append(css);

  function decorate() {
    document.documentElement.classList.add("is-winter");
    addLights();
    addGreeting();
    addFooterLine();
    if (!reduceMotion) addSnow();
  }

  /* Six-branch snowflake icon. */
  function flake() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "xmas-flake");
    svg.setAttribute("viewBox", "-12 -12 24 24");
    svg.setAttribute("aria-hidden", "true");
    for (const angle of [0, 60, 120]) {
      const arm = document.createElementNS(ns, "path");
      arm.setAttribute("d", "M0-10V10M-2.8-7.6 0-4.8 2.8-7.6M-2.8 7.6 0 4.8 2.8 7.6");
      arm.setAttribute("transform", `rotate(${angle})`);
      svg.append(arm);
    }
    return svg;
  }

  /* String of twinkling bulbs hanging from the bottom edge of the menu bar. */
  function addLights() {
    const nav = document.querySelector(".nav");
    if (!nav) return;
    const colors = ["#ff5a4e", "#ffd166", "#6ef0c6", "#7fc8ff"];
    const lights = document.createElement("div");
    lights.className = "xmas-lights";
    lights.setAttribute("aria-hidden", "true");
    // Enough bulbs for the widest the window can get; the extra ones are cut off.
    const width = Math.max(window.screen.width || 0, window.screen.height || 0, window.innerWidth);
    const count = Math.ceil(width / 48) + 1;
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("i");
      bulb.style.setProperty("--c", colors[i % colors.length]);
      bulb.style.setProperty("--t", `${(1.8 + Math.random() * 1.6).toFixed(2)}s`);
      bulb.style.setProperty("--d", `${(-Math.random() * 3).toFixed(2)}s`);
      lights.append(bulb);
    }
    nav.append(lights);
  }

  /* Greeting pill above the hero title, linking to the route map (which opens on today's routes). */
  function addGreeting() {
    const content = document.querySelector(".hero__content");
    if (!content) return;
    const link = document.createElement("a");
    link.className = "xmas-greeting";
    link.href = "#network";
    const text = document.createElement("span");
    text.textContent = greeting;
    const more = document.createElement("span");
    more.className = "xmas-greeting__more";
    more.textContent = "See where we fly this winter ";
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    more.append(arrow);
    link.append(flake(), text, more);
    content.prepend(link);
  }

  function addFooterLine() {
    const tagline = document.querySelector(".footer__brand > p");
    if (!tagline) return;
    const line = document.createElement("p");
    line.className = "xmas-footer";
    const text = document.createElement("span");
    text.textContent = footerLine;
    line.append(flake(), text);
    tagline.after(line);
  }

  /* Gentle snowfall drawn on a canvas behind the hero text. Paused while the hero is off screen. */
  function addSnow() {
    const hero = document.querySelector(".hero");
    const content = hero && hero.querySelector(".hero__content");
    if (!content || !window.ResizeObserver || !window.IntersectionObserver) return;
    const canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    hero.insertBefore(canvas, content);

    let w = 0;
    let h = 0;
    let flakes = [];
    let visible = true;
    let raf = 0;
    let last = 0;

    const newFlake = (y) => {
      const r = 0.6 + Math.random() ** 2 * 2.4; // mostly small flakes, a few big ones
      return {
        x: Math.random() * w,
        y,
        r,
        vy: 14 + r * 16 + Math.random() * 10, // px per second: big flakes are closer, so faster
        sway: 6 + Math.random() * 18,
        freq: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + (r / 3) * 0.55,
      };
    };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(170, Math.max(40, Math.round((w * h) / 8500)));
      while (flakes.length < target) flakes.push(newFlake(Math.random() * h));
      flakes.length = target;
    }

    function frame(time) {
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
      last = time;
      const t = time / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += 8 * dt; // light breeze
        if (f.y - f.r > h) Object.assign(f, newFlake(-4));
        if (f.x > w + 30) f.x -= w + 60;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t * f.freq + f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = visible ? requestAnimationFrame(frame) : 0;
    }

    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    resize();
    new ResizeObserver(resize).observe(hero);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }).observe(hero);
    start();
  }
})();
