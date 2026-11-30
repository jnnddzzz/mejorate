// ==== CONFIGURACIÓN: cambia estos valores ====
const CONFIG = {
  telefono: "34659506979",   // Número con prefijo de país, sin + ni espacios (WhatsApp de confirmación)
  whatsappMsg: "Hola Jano, quiero información sobre la asesoría de imagen.",

  // Dónde se guardan las reservas. Pega aquí la URL de tu formulario de Formspree
  // (https://formspree.io/f/xxxxxxx) o de tu Google Apps Script. Vacío = solo WhatsApp.
  formEndpoint: "https://formspree.io/f/mjyyzqkr",
  // Hoja de cálculo «Mejórate · Reservas» en Google Drive: pega aquí la URL /exec de Apps Script.
  sheetsEndpoint: "https://script.google.com/macros/s/AKfycbxP-aPJ9tWCnK26-9sGZwF6e7TLsZ-HE3KDMSXBUYFHvk0GDauEturazmL2S2mpQqqo0g/exec",

  // Horario de citas: días (1 = lunes … 5 = viernes, 6 = sábado, 0 = domingo), franja y duración.
  horario: { dias: [1, 2, 3, 4], inicio: "15:30", fin: "19:30", minutos: 30 },
  diasVista: 45,             // Cuántos días hacia delante se puede reservar
  avisoMinimoHoras: 3,       // Antelación mínima para reservar

  // Días que no atiendes (vacaciones, imprevistos): "AAAA-MM-DD"
  diasCerrados: ["2026-11-23"],
  // Horas sueltas que quieres bloquear a mano: "AAAA-MM-DD HH:MM"
  horasBloqueadas: ["2026-11-24 16:30", "2026-11-24 17:00", "2026-11-25 16:30", "2026-11-25 19:00"]
};

// ==== FOTOS ====
// Cada foto aparece una sola vez en toda la web. Todas miden 1400 px de alto; el número es su ancho.
// Para añadir una: guárdala en img/fotos/ (y una pequeña en img/fotos/thumb/) y añádela a una lista.
const CATS = { streetwear: "Streetwear", verano: "Verano", chandal: "Chándal", arreglado: "Arreglado" };
const FORMALES = [          // Looks arreglados: abren la rotación de «Sobre mí»
  ["1676", "Cuero negro y recto"],
  ["8356", "Vaquero oscuro"],
  ["0412", "Cuero y estampado"],
  ["6512", "Cuero y cruces"]
];
const PORTADA = {            // Tarjetas de «Estilos»: sus fotos van rotando
  streetwear: ["1810", "3160", "5430"],
  verano: ["8663", "2074", "9773"],
  chandal: ["4873", "9260"],
  arreglado: ["0518", "6100"]
};
const GALERIA = [
  ["2329", "streetwear", 840], ["9048", "streetwear", 840], ["5131", "streetwear", 840],
  ["8808", "streetwear", 840], ["2406", "streetwear", 840], ["5997", "streetwear", 840],
  ["2657", "verano", 785], ["9476", "verano", 840], ["2749", "verano", 762],
  ["8130", "verano", 840], ["0399", "verano", 840], ["8919", "verano", 840],
  ["2389", "chandal", 716], ["4436", "chandal", 840], ["0015", "chandal", 971],
  ["0204", "arreglado", 598], ["0517", "arreglado", 812]
].map(([id, cat, w]) => ({ id, cat, w, src: `img/fotos/jano-${id}.jpg` }));
const SOBRE_MI = ["9547", "8698", "5439"];
// =============================================

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const photo = id => `img/fotos/jano-${id}.jpg`;
const waLink = msg => `https://wa.me/${CONFIG.telefono}?text=${encodeURIComponent(msg)}`;

$$("[data-wa]").forEach(el => {
  el.href = waLink(el.dataset.waMsg || CONFIG.whatsappMsg);
  el.target = "_blank";
  el.rel = "noopener";
});
$("#year").textContent = new Date().getFullYear();

// ---------- Split headings into words that rise into place ----------
const splitWords = el => {
  let i = 0;
  const wrap = text => text.split(/(\s+)/).map(part => {
    if (!part.trim()) return part;
    return `<span class="wm"><span class="w" style="--d:${(i++ * .06).toFixed(2)}s">${part}</span></span>`;
  }).join("");
  el.innerHTML = [...el.childNodes].map(n => n.nodeType === 3 ? wrap(n.textContent)
    : `<${n.tagName.toLowerCase()}>${wrap(n.textContent)}</${n.tagName.toLowerCase()}>`).join("");
};
$$(".split").forEach(splitWords);

// Pain sentences slide in from alternating sides (see onFrame)
const litLines = $$(".lit");

// ---------- Reveal on scroll ----------
$$(".steps, .modes").forEach(g => [...g.children].forEach((el, i) => el.style.setProperty("--d", `${i * .1}s`)));
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .15, rootMargin: "0px 0px -40px 0px" });
$$(".reveal, .split").filter(el => !el.closest(".hero")).forEach(el => io.observe(el));

// ---------- Intro ----------
const intro = $("#intro");
const heroTitle = $(".hero h1");
const startHero = () => requestAnimationFrame(() => heroTitle.classList.add("in"));
const skipIntro = (() => { try { return reduceMotion || sessionStorage.getItem("introSeen") === "1"; } catch { return reduceMotion; } })();
if (skipIntro) {
  document.documentElement.classList.add("no-intro");
  startHero();
} else {
  document.body.classList.add("locked");
  const first = [`img/fotos/retrato/jano-${FORMALES[0][0]}.jpg`, ...Object.values(PORTADA).map(l => photo(l[0]))];
  let loaded = 0;
  const bar = $("#intro-bar");
  const t0 = performance.now();
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    const wait = Math.max(0, 1300 - (performance.now() - t0));
    setTimeout(() => {
      bar.style.width = "100%";
      intro.classList.add("out");
      document.body.classList.remove("locked");
      setTimeout(startHero, 250);
      setTimeout(() => intro.remove(), 1100);
      try { sessionStorage.setItem("introSeen", "1"); } catch { /* private mode */ }
    }, wait);
  };
  first.forEach(src => {
    const im = new Image();
    im.onload = im.onerror = () => { loaded++; bar.style.width = `${(loaded / first.length) * 90}%`; if (loaded === first.length) finish(); };
    im.src = src;
  });
  setTimeout(finish, 2600);
}

// ---------- Nav, progress, quick actions ----------
const nav = $("#nav");
const progress = $(".progress");
const quick = $("#quick");
const booking = $("#reservar");
const onScrollUI = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  nav.classList.toggle("scrolled", scrollY > 10);
  const r = booking.getBoundingClientRect();
  const atBooking = r.top < innerHeight * .6 && r.bottom > innerHeight * .4;
  quick.classList.toggle("show", scrollY > innerHeight * .4 && !atBooking);
};

const spyLinks = $$("[data-spy]");
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) spyLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

const burger = $("#burger");
const toggleMenu = open => {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("locked", open);
};
burger.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
$$("#menu a").forEach(a => a.addEventListener("click", () => toggleMenu(false)));
addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });

// ---------- Hero: rotating pain points ----------
const DOLORES = [
  "Tienes el armario lleno y nada que ponerte.",
  "Lo que en otros queda bien, en ti no.",
  "Sales de la peluquería y no te reconoces.",
  "En las fotos hay algo que no encaja.",
  "No sabes qué colores te favorecen."
];
const prText = $("#pr-text");
let prIdx = 0;
if (!reduceMotion) setInterval(() => {
  if (document.hidden) return;
  prText.classList.add("out");
  setTimeout(() => {
    prIdx = (prIdx + 1) % DOLORES.length;
    prText.textContent = DOLORES[prIdx];
    prText.classList.remove("out");
  }, 450);
}, 2800);

// 3D tilt + light that follows the pointer
const addTilt = (el, target = el, max = 8) => {
  if (!finePointer || reduceMotion) return;
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    target.style.setProperty("--ry", `${((x - .5) * max * 2).toFixed(2)}deg`);
    target.style.setProperty("--rx", `${((.5 - y) * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    target.style.setProperty("--hs", "1.04");
  });
  el.addEventListener("pointerleave", () => {
    target.style.setProperty("--ry", "0deg"); target.style.setProperty("--rx", "0deg"); target.style.setProperty("--hs", "1");
  });
};
addTilt($("#consult"), $("#consult"), 4);
$$(".tilt").forEach(el => addTilt(el, el, 4));

// ---------- Custom cursor and magnetic buttons ----------
if (finePointer && !reduceMotion) {
  const cur = $("#cursor"), label = $("#cursor-label");
  let mx = -100, my = -100, cx = -100, cy = -100;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; cur.classList.add("on"); }, { passive: true });
  document.addEventListener("pointerleave", () => cur.classList.remove("on"));
  const follow = () => {
    cx += (mx - cx) * .2; cy += (my - cy) * .2;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
  document.addEventListener("pointerover", e => {
    const t = e.target.closest("[data-cursor]");
    cur.classList.toggle("big", !!t);
    label.textContent = t ? t.dataset.cursor : "";
  });
  $$(".magnetic").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px,0)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; b.style.transform = ""; setTimeout(() => { b.style.transition = ""; }, 600); });
  });
}

// ---------- Styles: one card per style; tap opens every look of that style ----------
const grid = $("#style-grid");
const lookList = cat => [
  ...PORTADA[cat].map(id => ({ id, cat, src: photo(id) })),
  ...GALERIA.filter(l => l.cat === cat)
];
grid.innerHTML = Object.entries(PORTADA).map(([cat, ids], i) => `
  <button type="button" class="style-tile pop" data-cat="${cat}" data-cursor="Ver looks" style="--d:${(i * .08).toFixed(2)}s" aria-label="Ver mis looks ${CATS[cat]}">
    ${ids.map((id, j) => `<img src="${photo(id)}" alt="" loading="lazy" class="${j ? "" : "on"}">`).join("")}
    <span class="st-bars">${ids.map((_, j) => `<i class="${j ? "" : "on"}"></i>`).join("")}</span>
    <span class="st-info"><span class="st-name">${CATS[cat]}<small>${lookList(cat).length} looks</small></span><span class="st-go" aria-hidden="true">→</span></span>
  </button>`).join("");
const tiles = $$(".style-tile", grid);
tiles.forEach(t => io.observe(t));
let gridVisible = false, cyc = 0;
new IntersectionObserver(([e]) => { gridVisible = e.isIntersecting; }).observe(grid);
if (!reduceMotion) setInterval(() => {
  if (document.hidden || !gridVisible) return;
  const t = tiles[cyc++ % tiles.length];
  const imgs = $$("img", t), bars = $$(".st-bars i", t);
  if (imgs.length < 2) return;
  const k = imgs.findIndex(im => im.classList.contains("on")), n = (k + 1) % imgs.length;
  imgs[k].classList.remove("on"); imgs[n].classList.add("on");
  bars[k].classList.remove("on"); bars[n].classList.add("on");
}, 1100);

// Lightbox: every look of the chosen style, swipe or arrows
const lb = $("#lightbox");
const lbImg = $("#lb-img");
let galItems = [], lbIndex = 0, lbOpener = null;
const showLb = i => {
  lbIndex = (i + galItems.length) % galItems.length;
  const l = galItems[lbIndex];
  lbImg.src = l.src;
  lbImg.alt = `Jano con un look ${CATS[l.cat].toLowerCase()}`;
  $("#lb-cap").textContent = `${CATS[l.cat]} · ${String(lbIndex + 1).padStart(2, "0")}/${String(galItems.length).padStart(2, "0")}`;
  new Image().src = galItems[(lbIndex + 1) % galItems.length].src;
};
const openStyle = (cat, opener) => {
  galItems = lookList(cat);
  lbOpener = opener;
  showLb(0);
  lb.hidden = false;
  document.body.classList.add("locked");
  $("#lb-close").focus();
};
const closeLb = () => {
  lb.hidden = true;
  document.body.classList.remove("locked");
  lbOpener?.focus({ preventScroll: true });
};
grid.addEventListener("click", e => {
  const t = e.target.closest(".style-tile");
  if (t) openStyle(t.dataset.cat, t);
});
$("#lb-close").addEventListener("click", closeLb);
$("#lb-prev").addEventListener("click", () => showLb(lbIndex - 1));
$("#lb-next").addEventListener("click", () => showLb(lbIndex + 1));
$("#lb-cta").addEventListener("click", closeLb);
lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
let touchX = null;
lb.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showLb(lbIndex + (dx < 0 ? 1 : -1));
  touchX = null;
});
addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") showLb(lbIndex - 1);
  if (e.key === "ArrowRight") showLb(lbIndex + 1);
});

// ---------- About: photos rotate with a wipe ----------
const aboutFrame = $("#about-frame");
const aboutDots = $("#about-dots");
const ABOUT_SRC = [...FORMALES.map(([id]) => `img/fotos/retrato/jano-${id}.jpg`), ...SOBRE_MI.map(photo)];
aboutFrame.innerHTML = ABOUT_SRC.map((src, i) => `<img src="${src}" alt="${i ? "" : "Jano Arribas Díaz"}" ${i ? 'loading="lazy"' : ""} class="${i ? "" : "on"}">`).join("");
aboutDots.innerHTML = ABOUT_SRC.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
const aboutImgs = $$("img", aboutFrame), aboutBars = $$("i", aboutDots);
let aboutIdx = 0, aboutVisible = false;
new IntersectionObserver(([e]) => { aboutVisible = e.isIntersecting; }).observe(aboutFrame);
if (!reduceMotion) setInterval(() => {
  if (document.hidden || !aboutVisible) return;
  const prev = aboutIdx;
  aboutIdx = (aboutIdx + 1) % aboutImgs.length;
  aboutImgs.forEach(im => im.classList.remove("prev"));
  aboutImgs[prev].classList.replace("on", "prev");
  aboutImgs[aboutIdx].classList.add("on");
  aboutBars.forEach((b, i) => b.classList.toggle("on", i === aboutIdx));
}, 3200);

// ---------- One scroll handler for everything scroll-driven ----------
let ticking = false;
const onFrame = () => {
  ticking = false;
  onScrollUI();
  if (reduceMotion) return;
  const vh = innerHeight;
  // pain sentences: each slides in from its own side, sharp at the centre of the screen
  litLines.forEach((line, i) => {
    const r = line.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = ease(clamp((vh * .92 - r.top) / (vh * .38)));
    const dir = i % 2 ? 1 : -1;
    line.style.transform = `translate3d(${((1 - p) * dir * 120).toFixed(1)}px,${((1 - p) * 20).toFixed(1)}px,0) scale(${(.9 + p * .1).toFixed(3)})`;
    line.style.opacity = (.08 + p * .92).toFixed(3);
    line.style.filter = p > .99 ? "none" : `blur(${((1 - p) * 10).toFixed(1)}px)`;
  });
};
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
addEventListener("resize", onFrame);
onFrame();

// ---------- Booking: large month calendar + times ----------
const booker = $("#booker");
const bsteps = $$(".bstep", booker);
const stepTabs = $$(".booker-steps li", booker);
const pick = { date: null, time: null };

const fmtMonth = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
const fmtLong = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const goStep = i => {
  bsteps.forEach((s, j) => s.classList.toggle("active", j === i));
  stepTabs.forEach((t, j) => t.classList.toggle("on", j <= i));
};

const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const ALL_SLOTS = (() => {
  const out = [];
  for (let m = toMin(CONFIG.horario.inicio); m + CONFIG.horario.minutos <= toMin(CONFIG.horario.fin); m += CONFIG.horario.minutos)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
})();
const today = new Date(); today.setHours(0, 0, 0, 0);
const lastDay = new Date(today); lastDay.setDate(lastDay.getDate() + CONFIG.diasVista);
// Times already booked (read from the Google Sheet) are hidden for everyone.
let busy = new Set();
const pad2 = n => String(n).padStart(2, "0");
const slotKey = (date, t) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${t}`;
const slotsFor = date => {
  if (date < today || date > lastDay || !CONFIG.horario.dias.includes(date.getDay())) return [];
  if ((CONFIG.diasCerrados || []).includes(slotKey(date, "").trim())) return [];
  const earliest = Date.now() + CONFIG.avisoMinimoHoras * 3600e3;
  return ALL_SLOTS.filter(t => {
    const d = new Date(date); d.setHours(0, toMin(t), 0, 0);
    const k = slotKey(date, t);
    return d.getTime() >= earliest && !busy.has(k) && !(CONFIG.horasBloqueadas || []).includes(k);
  });
};
// JSONP so it works from any domain without CORS; resolves to null if the sheet can't be reached.
let jsonpN = 0;
const loadBusy = (timeout = 7000) => new Promise(resolve => {
  if (!CONFIG.sheetsEndpoint) return resolve(null);
  const cb = `__busy${Date.now()}${jsonpN++}`;
  const tag = document.createElement("script");
  const end = val => { clearTimeout(timer); delete window[cb]; tag.remove(); resolve(val); };
  const timer = setTimeout(() => end(null), timeout);
  window[cb] = data => end(data && Array.isArray(data.ocupadas) ? new Set(data.ocupadas) : null);
  tag.onerror = () => end(null);
  tag.src = `${CONFIG.sheetsEndpoint}?accion=ocupadas&callback=${cb}&t=${Date.now()}`;
  document.head.appendChild(tag);
});

let viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const renderMonth = () => {
  $("#cal-month").textContent = cap(fmtMonth.format(viewMonth));
  const y = viewMonth.getFullYear(), m = viewMonth.getMonth();
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7;
  const n = new Date(y, m + 1, 0).getDate();
  let html = "<span class='day blank'></span>".repeat(blanks);
  for (let d = 1; d <= n; d++) {
    const date = new Date(y, m, d);
    const free = slotsFor(date).length > 0;
    const sel = pick.date && date.getTime() === pick.date.getTime();
    const cls = ["day", free && "free", sel && "sel", date.getTime() === today.getTime() && "today"].filter(Boolean).join(" ");
    html += `<button type="button" class="${cls}" data-d="${d}" ${free ? "" : "disabled"} aria-label="${fmtLong.format(date)}${free ? "" : ", sin horas libres"}" aria-pressed="${!!sel}">${d}</button>`;
  }
  $("#days").innerHTML = html;
  $("#cal-prev").disabled = viewMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
  $("#cal-next").disabled = viewMonth >= new Date(lastDay.getFullYear(), lastDay.getMonth(), 1);
};
const renderTimes = () => {
  const list = slotsFor(pick.date);
  const hint = $(".times-list .step-hint");
  if (hint) hint.innerHTML = "<b>↓</b> Toca una hora y sigues";
  $("#times-empty").hidden = true;
  $("#times-list").hidden = false;
  $("#chosen-day").textContent = cap(fmtLong.format(pick.date));
  $("#times-count").textContent = `${list.length} ${list.length === 1 ? "hora libre" : "horas libres"} · una cada ${CONFIG.horario.minutos} min`;
  $("#slots").innerHTML = list.map((t, i) => `<button type="button" class="slot" data-t="${t}" role="option" style="--d:${(i * .025).toFixed(3)}s">${t}</button>`).join("");
};
const chooseDay = date => { pick.date = date; pick.time = null; renderMonth(); renderTimes(); };

$("#cal-prev").addEventListener("click", () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); renderMonth(); });
$("#cal-next").addEventListener("click", () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); renderMonth(); });
$("#days").addEventListener("click", e => {
  const b = e.target.closest(".day.free");
  if (!b) return;
  chooseDay(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), +b.dataset.d));
  if (innerWidth < 860) $("#times").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#slots").addEventListener("click", e => {
  const b = e.target.closest(".slot");
  if (!b) return;
  pick.time = b.dataset.t;
  $("#chosen-slot").textContent = `${cap(fmtLong.format(pick.date))} · ${pick.time}`;
  goStep(1);
  booker.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => $("#f-nombre").focus({ preventScroll: true }), 400);
});
$$("[data-back]", booker).forEach(b => b.addEventListener("click", () => goStep(0)));

// Hero shortcuts: the next free times, one tap to the form
const fmtShort = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric" });
const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
const dayWord = d => d.getTime() === today.getTime() ? "Hoy" : d.getTime() === tomorrow.getTime() ? "Mañana" : cap(fmtShort.format(d));
let nextSlots = [];
const computeNext = () => {
  const out = [];
  for (let d = new Date(today); d <= lastDay && out.length < 3; d.setDate(d.getDate() + 1)) {
    const list = slotsFor(d);
    // one per day, so the three options feel like a real choice
    if (list.length) out.push({ date: new Date(d), time: list[0] });
  }
  return out;
};
const bookSlot = sl => {
  viewMonth = new Date(sl.date.getFullYear(), sl.date.getMonth(), 1);
  chooseDay(new Date(sl.date));
  pick.time = sl.time;
  $("#chosen-slot").textContent = `${cap(fmtLong.format(pick.date))} · ${pick.time}`;
  goStep(1);
  scrollTo({ top: booker.getBoundingClientRect().top + scrollY - 90, behavior: reduceMotion ? "auto" : "smooth" });
  setTimeout(() => $("#f-nombre").focus({ preventScroll: true }), 900);
};
const renderNext = () => {
  nextSlots = computeNext();
  const first = nextSlots[0];
  $("#next-slot").hidden = !first;
  if (first) $("#next-slot-text").textContent = `${dayWord(first.date).toLowerCase()} a las ${first.time}`;
  $("#consult-slots").innerHTML = nextSlots.map((sl, i) =>
    `<button type="button" class="consult-slot" data-i="${i}"><span>${dayWord(sl.date)}</span><b>${sl.time} →</b></button>`).join("");
};
$("#next-slot").addEventListener("click", () => nextSlots[0] && bookSlot(nextSlots[0]));
$("#consult-slots").addEventListener("click", e => {
  const b = e.target.closest(".consult-slot");
  if (b && nextSlots[+b.dataset.i]) bookSlot(nextSlots[+b.dataset.i]);
});

// open on the first day with free times
const openFirstFree = () => {
  for (let d = new Date(today); d <= lastDay; d.setDate(d.getDate() + 1)) {
    if (slotsFor(d).length) {
      viewMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      chooseDay(new Date(d));
      return;
    }
  }
  renderMonth();
};
// Redraw everything after the booked times change, keeping the chosen day if it still has room.
const refreshAvailability = () => {
  renderNext();
  if (pick.date && slotsFor(pick.date).length) { renderMonth(); renderTimes(); }
  else openFirstFree();
};
renderNext();
openFirstFree();
loadBusy().then(set => { if (set) { busy = set; refreshAvailability(); } });

const form = $("#booking-form");
const errorBox = $("#form-error");
const submitBtn = $("#submit");
// ---------- Phone and email checks ----------
// Number rules per country (mobile numbers, without the country code and without a leading 0).
const PAISES = {
  ES: { code: "+34", re: /^[67]\d{8}$/, ej: "612 345 678" },
  PT: { code: "+351", re: /^9\d{8}$/, ej: "912 345 678" },
  FR: { code: "+33", re: /^[67]\d{8}$/, ej: "6 12 34 56 78" },
  IT: { code: "+39", re: /^3\d{8,9}$/, ej: "312 345 6789" },
  DE: { code: "+49", re: /^1[5-7]\d{8,9}$/, ej: "151 2345 6789" },
  GB: { code: "+44", re: /^7\d{9}$/, ej: "7123 456789" },
  IE: { code: "+353", re: /^8\d{8}$/, ej: "85 123 4567" },
  NL: { code: "+31", re: /^6\d{8}$/, ej: "6 12345678" },
  BE: { code: "+32", re: /^4\d{8}$/, ej: "470 12 34 56" },
  CH: { code: "+41", re: /^7[5-9]\d{7}$/, ej: "78 123 45 67" },
  AD: { code: "+376", re: /^[346]\d{5}$/, ej: "312 345" },
  GI: { code: "+350", re: /^5\d{7}$/, ej: "5712 3456" },
  MA: { code: "+212", re: /^[67]\d{8}$/, ej: "612 345 678" },
  RO: { code: "+40", re: /^7\d{8}$/, ej: "712 345 678" },
  MX: { code: "+52", re: /^1?\d{10}$/, ej: "55 1234 5678" },
  AR: { code: "+54", re: /^9?\d{10}$/, ej: "9 11 2345 6789" },
  CO: { code: "+57", re: /^3\d{9}$/, ej: "321 123 4567" },
  PE: { code: "+51", re: /^9\d{8}$/, ej: "912 345 678" },
  CL: { code: "+56", re: /^9\d{8}$/, ej: "9 6123 4567" },
  VE: { code: "+58", re: /^4\d{9}$/, ej: "412 123 4567" },
  EC: { code: "+593", re: /^9\d{8}$/, ej: "99 123 4567" },
  UY: { code: "+598", re: /^9\d{7}$/, ej: "94 123 456" },
  PY: { code: "+595", re: /^9\d{8}$/, ej: "961 456 789" },
  BO: { code: "+591", re: /^[67]\d{7}$/, ej: "7123 4567" },
  DO: { code: "+1", re: /^8[024]9\d{7}$/, ej: "809 234 5678" },
  CU: { code: "+53", re: /^5\d{7}$/, ej: "5123 4567" },
  HN: { code: "+504", re: /^[389]\d{7}$/, ej: "9123 4567" },
  GT: { code: "+502", re: /^[345]\d{7}$/, ej: "5123 4567" },
  SV: { code: "+503", re: /^[67]\d{7}$/, ej: "7012 3456" },
  NI: { code: "+505", re: /^[578]\d{7}$/, ej: "8123 4567" },
  CR: { code: "+506", re: /^[5-8]\d{7}$/, ej: "8312 3456" },
  PA: { code: "+507", re: /^6\d{7}$/, ej: "6123 4567" },
  BR: { code: "+55", re: /^\d{2}9\d{8}$/, ej: "11 91234 5678" },
  US: { code: "+1", re: /^[2-9]\d{2}[2-9]\d{6}$/, ej: "201 555 0123" },
  XX: { code: "", re: null, ej: "+44 7123 456789" }
};
const groupDigits = d => d.replace(/(\d{3})(?=\d{2,})/g, "$1 ").trim();
// Returns { ok, msg, full }: full is «+34 612 345 678»
const phoneInfo = () => {
  const pais = PAISES[fval("pais")] || PAISES.ES;
  let raw = fval("telefono");
  if (!raw) return { ok: false, msg: "" };
  if (/[a-z]/i.test(raw)) return { ok: false, msg: "Escribe solo números." };
  let digits = raw.replace(/\D/g, "");
  if (!pais.code) { // «Otro país»: the full international number is needed
    if (!/^\s*(\+|00)/.test(raw)) return { ok: false, msg: "Escribe el número con el prefijo de tu país, empezando por + (ej.: +44 7123 456789)." };
    digits = digits.replace(/^00/, "");
    return digits.length >= 8 && digits.length <= 15
      ? { ok: true, full: `+${raw.replace(/^\s*(\+|00)/, "").replace(/[^\d ]/g, " ").replace(/\s+/g, " ").trim()}` }
      : { ok: false, msg: "Ese número no parece completo." };
  }
  const cc = pais.code.replace(/\D/g, "");
  if (/^\s*(\+|00)/.test(raw)) { // typed with a country code
    digits = digits.replace(/^00/, "");
    if (!digits.startsWith(cc)) return { ok: false, msg: "Ese prefijo no es el del país elegido: cambia el país en la lista o quita el prefijo." };
    digits = digits.slice(cc.length);
  }
  digits = digits.replace(/^0+/, "");
  if (pais.re.test(digits)) return { ok: true, full: `${pais.code} ${groupDigits(digits)}` };
  if (fval("pais") === "ES" && /^[89]/.test(digits)) return { ok: false, msg: "Ese número es un fijo. Pon tu móvil con WhatsApp (empieza por 6 o 7)." };
  return { ok: false, msg: `Ese número no es un móvil válido de ese país. Ej.: ${pais.ej}` };
};
const EMAIL_TYPOS = {
  "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com",
  "gmail.co": "gmail.com", "gmail.es": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com",
  "hotmal.com": "hotmail.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmail.co": "hotmail.com",
  "hotmal.es": "hotmail.es", "hotmial.es": "hotmail.es", "outlok.com": "outlook.com", "outlook.con": "outlook.com", "outllok.com": "outlook.com",
  "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com", "yahoo.e": "yahoo.es", "icloud.con": "icloud.com", "iclod.com": "icloud.com", "icloud.co": "icloud.com"
};
const emailInfo = () => {
  const v = fval("email").toLowerCase();
  if (!v) return { ok: false, msg: "" };
  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(v)) return { ok: false, msg: "Escribe un correo válido, por ejemplo nombre@gmail.com." };
  const [user, dom] = v.split("@");
  if (EMAIL_TYPOS[dom]) return { ok: false, msg: `¿Querías decir ${user}@${EMAIL_TYPOS[dom]}?`, fix: `${user}@${EMAIL_TYPOS[dom]}` };
  return { ok: true };
};
const showHint = (el, info, touched, normal) => {
  el.classList.toggle("bad", !info.ok && touched && !!info.msg);
  el.classList.toggle("good", info.ok);
  el.innerHTML = "";
  if (!info.ok && touched && info.msg) {
    el.textContent = info.msg;
    if (info.fix) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "hint-fix"; b.textContent = "Sí, corregir";
      b.addEventListener("click", () => { $("#f-email").value = info.fix; refreshForm(); });
      el.append(" ", b);
    }
  } else el.textContent = info.ok && info.full ? `✓ ${info.full}` : normal;
};
const touched = new Set();
["telefono", "email"].forEach(n => form.elements[n].addEventListener("blur", () => { touched.add(n); refreshForm(); }));
// Choosing a country updates the example
$("#f-prefijo").addEventListener("change", () => {
  const pais = PAISES[fval("pais")];
  $("#f-telefono").placeholder = pais.code ? pais.ej : "+44 7123 456789";
});

// Every answer is checked live: the field gets a tick and the button says how many are left.
const fval = name => (new FormData(form).get(name) || "").toString().trim();
const CHECKS = {
  nombre: () => fval("nombre").length >= 2,
  telefono: () => phoneInfo().ok,
  email: () => emailInfo().ok,
  edad: () => +fval("edad") >= 14 && +fval("edad") <= 99,
  sexo: () => !!fval("sexo"),
  tema: () => !!fval("tema"),
  estilo: () => !!fval("estilo"),
  presupuesto: () => !!fval("presupuesto"),
  modalidad: () => !!fval("modalidad")
};
const qFields = $$(".q-field", form);
const missingFields = () => qFields.filter(f => !CHECKS[f.dataset.q]());
const refreshForm = () => {
  const left = missingFields();
  qFields.forEach(f => {
    const ok = CHECKS[f.dataset.q]();
    f.classList.toggle("is-ok", ok);
    if (ok) f.classList.remove("invalid");
  });
  submitBtn.classList.toggle("ready", !left.length);
  submitBtn.textContent = left.length ? `Te ${left.length === 1 ? "falta 1 dato" : `faltan ${left.length} datos`}` : "Reservar cita gratis";
  if (!left.length) errorBox.hidden = true;
  const ph = phoneInfo(), em = emailInfo();
  // show a problem as soon as the number looks complete, or once the field is left
  showHint($("#tel-hint"), ph, touched.has("telefono") || fval("telefono").replace(/\D/g, "").length >= 9, `Móvil con WhatsApp. Ej.: ${(PAISES[fval("pais")] || PAISES.ES).ej}`);
  showHint($("#email-hint"), em, touched.has("email") || /@.+\.[a-z]{2,}$/i.test(fval("email")), "");
};
form.addEventListener("input", refreshForm);
form.addEventListener("change", refreshForm);
// Enter in a text box jumps to the next empty one instead of submitting
form.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.target.tagName !== "INPUT" || e.target.type === "radio") return;
  e.preventDefault();
  const next = missingFields()[0];
  const input = next && $("input:not([type=radio])", next);
  if (input) input.focus();
  else if (next) { e.target.blur(); next.scrollIntoView({ behavior: "smooth", block: "center" }); }
  else form.requestSubmit();
});
refreshForm();

form.addEventListener("submit", async e => {
  e.preventDefault();
  errorBox.hidden = true;
  const missing = missingFields();
  if (missing.length) {
    missing.forEach(f => f.classList.add("invalid"));
    const first = missing[0];
    touched.add("telefono"); touched.add("email"); refreshForm();
    errorBox.textContent = first.dataset.q === "telefono" ? (phoneInfo().msg || "Escribe tu número de WhatsApp.")
      : first.dataset.q === "email" ? (emailInfo().msg || "Escribe tu correo electrónico.")
      : "Completa lo que está marcado en rojo.";
    errorBox.hidden = false;
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = $("input:not([type=radio])", first);
    if (input) setTimeout(() => input.focus({ preventScroll: true }), 350);
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  // Número completo y comprobado, con el prefijo del país: «+34 647 631 013»
  data.telefono = phoneInfo().full;
  data.email = data.email.trim().toLowerCase();
  const cuando = `${fmtLong.format(pick.date)} a las ${pick.time}`;
  const payload = {
    "Fecha de reserva": new Date().toLocaleString("es-ES"),
    "Día": pick.date.toLocaleDateString("es-ES"),
    "Hora": pick.time,
    "Nombre": data.nombre,
    "Edad": data.edad,
    "Sexo": data.sexo,
    // «(+34) 662 307 307»: si empieza por «+», Google Sheets lo toma por una fórmula y sale #ERROR!
    "Teléfono": data.telefono.replace(/^\+(\d+)/, "(+$1)"),
    "Email": data.email,
    "Le ayudo con": data.tema,
    "Estilo que quiere transmitir": data.estilo,
    "Presupuesto": data.presupuesto,
    "Asesoría después": data.modalidad,
    "Primera cita": "Videollamada 20 min"
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Comprobando la hora…";
  const fresh = await loadBusy(3500);
  if (fresh) busy = fresh;
  if (busy.has(slotKey(pick.date, pick.time))) {
    submitBtn.disabled = false;
    refreshForm();
    refreshAvailability();
    goStep(0);
    booker.scrollIntoView({ behavior: "smooth", block: "start" });
    const hint = $(".times-list .step-hint");
    if (hint) hint.innerHTML = `<b>!</b> Las ${pick.time} se acaban de ocupar. Elige otra hora`;
    return;
  }
  submitBtn.textContent = "Enviando…";
  const toForm = extra => {
    const body = new FormData();
    Object.entries({ ...payload, ...extra }).forEach(([k, v]) => body.append(k, v));
    return body;
  };
  // Cada destino es independiente: si uno falla, el otro guarda la reserva igualmente.
  await Promise.allSettled([
    // Google Sheets: una fila nueva por reserva (no-cors: Apps Script no devuelve cabeceras CORS)
    // URL-encoded (Apps Script always parses it into e.parameter) and keepalive so it finishes even if the page changes
    CONFIG.sheetsEndpoint && fetch(CONFIG.sheetsEndpoint, { method: "POST", mode: "no-cors", keepalive: true,
      body: new URLSearchParams({ ...payload, "Estado": "Pendiente" }) }),
    // Formspree: aviso por email
    CONFIG.formEndpoint && fetch(CONFIG.formEndpoint, { method: "POST", headers: { Accept: "application/json" },
      body: toForm({ _subject: `Nueva videollamada: ${data.nombre}, ${cap(cuando)}`, _replyto: data.email }) })
  ]);
  submitBtn.disabled = false;
  refreshForm();
  busy.add(slotKey(pick.date, pick.time));
  renderNext();

  const msg = [
    "Hola Jano, acabo de reservar mi videollamada gratis en tu web:",
    `📅 ${cap(cuando)}`,
    `👤 ${data.nombre}, ${data.edad} años (${data.sexo})`,
    `📞 ${data.telefono}`,
    `✉️ ${data.email}`,
    `💬 ${data.tema} · Estilo: ${data.estilo}`,
    `💶 Presupuesto: ${data.presupuesto}`,
    `📍 Después: ${data.modalidad}`
  ].join("\n");

  $("#done-text").textContent = `${data.nombre}, nos vemos por videollamada el ${cuando}. Te escribiré al ${data.telefono} con el enlace.`;
  $("#done-wa").href = waLink(msg);
  goStep(2);
  booker.scrollIntoView({ behavior: "smooth", block: "start" });
});
