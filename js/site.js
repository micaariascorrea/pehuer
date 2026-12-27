import { apply, setLang, t, locale, ROOT, maybeDetectLang } from "./i18n.js";
import { refText } from "./ref-text.js";
import { trackSection } from "./analytics.js";

const MOON_MOD = "./moon-globe.js";
const DEMO_MOD = "./sys-demo.js?v=demo15";

maybeDetectLang();
apply();
document.querySelectorAll("[data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLang(btn.getAttribute("data-set-lang"));
    renderList();
    if (loaderText && loader && !loader.classList.contains("is-hide") && !moonReady) {
      if (loader.classList.contains("is-error")) {
        loaderText.textContent = t("moon.fail");
        if (moonRetry) moonRetry.textContent = t("moon.retry");
      } else {
        loaderText.textContent = t("moon.loading");
      }
    }
  });
});

const TABS = ["home", "servicios", "moon", "sumate"];
const TAB_ALIAS = {
  sistema: "servicios",
  system: "servicios",
  unite: "sumate",
  join: "sumate",
  contacto: "sumate",
  contact: "sumate",
};

const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = [...document.querySelectorAll("[data-panel]")];
const search = document.getElementById("ref-search");
const listEl = document.getElementById("ref-list");
const countEl = document.getElementById("ref-count");
const canvas = document.getElementById("moon-canvas");
const loader = document.getElementById("moon-loader");
const loaderText = document.getElementById("moon-loader-text");
const moonRetry = document.getElementById("moon-retry");
const status = document.getElementById("moon-status");
const heroVideo = document.getElementById("hero-video");

let refs = [];
let filtered = [];
let highlight = 0;
let activeI = null;
let moon = null;
let moonReady = false;
let moonStarting = false;
let pendingFly = null;
let statusTimer = 0;
let demo = null;
let demoStarting = false;

function fold(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function resolveTab(id) {
  if (TAB_ALIAS[id]) return TAB_ALIAS[id];
  return TABS.includes(id) ? id : "home";
}

function afterPaint(fn) {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}

let tabGen = 0;

function openTab(id, opts = {}) {
  const raw = id;
  id = resolveTab(id);
  const gen = ++tabGen;
  tabs.forEach((tab) => {
    const on = tab.dataset.tab === id;
    tab.classList.toggle("is-active", on);
    tab.setAttribute("aria-selected", on ? "true" : "false");
    tab.tabIndex = on ? 0 : -1;
  });
  panels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === id));
  if (location.hash.slice(1) !== id) {
    history.replaceState(null, "", "#" + id);
  }
  if (demo) demo.setPaused(id !== "servicios");
  if (moon) moon.setPaused(id !== "moon");
  setHeroActive(id === "home");
  if (window.matchMedia("(max-width: 860px)").matches) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  if (id === "servicios") {
    startDemo();
  } else if (id === "moon") {
    const skipSearchFocus = window.matchMedia("(pointer: coarse)").matches
      || window.matchMedia("(max-width: 860px)").matches;
    if (!opts.focusTab && search && !skipSearchFocus) search.focus({ preventScroll: true });
    startMoon();
    if (moon) moon.resize();
  } else if (id === "sumate" && (raw === "contacto" || raw === "contact")) {
    afterPaint(() => document.getElementById("unite-contact")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    }));
  }
  if (opts.focusTab) {
    tabs.find((tab) => tab.dataset.tab === id)?.focus();
  }
  trackSection(id);
  afterPaint(() => {
    if (gen !== tabGen) return;
    if (id === "moon" && moon) moon.resize();
  });
}

function warmTab(id) {
  if (id === "servicios") import(DEMO_MOD);
  else if (id === "moon") import(MOON_MOD);
}

tabs.forEach((btn) => {
  btn.addEventListener("click", () => openTab(btn.dataset.tab));
  btn.addEventListener("pointerenter", () => warmTab(btn.dataset.tab), { once: true });
});

const tabStops = [...document.querySelectorAll(".tabs .tab")];

document.querySelector(".tabs")?.addEventListener("keydown", (e) => {
  const i = tabStops.indexOf(document.activeElement);
  if (i < 0) return;
  let next = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabStops.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabStops.length) % tabStops.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = tabStops.length - 1;
  else return;
  e.preventDefault();
  const el = tabStops[next];
  if (el.getAttribute("role") === "tab") {
    openTab(el.dataset.tab, { focusTab: true });
    warmTab(el.dataset.tab);
  } else {
    el.focus();
  }
});

window.addEventListener("hashchange", () => {
  openTab(location.hash.slice(1));
});

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => openTab(btn.getAttribute("data-go")));
});

document.querySelectorAll("[data-scroll]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(btn.getAttribute("data-scroll"))?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  });
});

const joinOverlay = document.getElementById("join-overlay");
const joinForm = document.getElementById("join-form");
const joinSubject = document.getElementById("join-subject");
const joinEmail = document.getElementById("join-email");
const joinMessage = document.getElementById("join-message");
const joinStatus = document.getElementById("join-status");
const joinSubmit = joinForm?.querySelector(".form-submit");
let joinKey = "";

function setJoinStatus(kind, text) {
  if (!joinStatus) return;
  joinStatus.hidden = !text;
  joinStatus.textContent = text || "";
  joinStatus.classList.toggle("is-ok", kind === "ok");
  joinStatus.classList.toggle("is-err", kind === "err");
}

function joinFocusables() {
  if (!joinOverlay) return [];
  return [...joinOverlay.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter(
    (el) => !el.hidden && !el.classList.contains("form-honey") && el.tabIndex !== -1
  );
}

function closeJoin() {
  if (!joinOverlay) return;
  joinOverlay.hidden = true;
  document.body.classList.remove("form-open");
  document.querySelector(".app")?.removeAttribute("inert");
  joinOpener?.focus();
}

let joinOpener = null;

function openJoin(key, opener) {
  joinKey = key;
  joinOpener = opener || document.activeElement;
  if (!joinOverlay || !joinForm) return;
  joinForm.reset();
  joinSubject.value = t(key);
  setJoinStatus("", "");
  if (joinSubmit) joinSubmit.disabled = false;
  joinOverlay.hidden = false;
  document.body.classList.add("form-open");
  document.querySelector(".app")?.setAttribute("inert", "");
  joinEmail?.focus();
}

document.querySelectorAll("[data-form]").forEach((btn) => {
  btn.addEventListener("click", () => openJoin(btn.getAttribute("data-form"), btn));
});

joinOverlay?.querySelector(".form-close")?.addEventListener("click", closeJoin);
joinOverlay?.addEventListener("click", (e) => {
  if (e.target === joinOverlay) closeJoin();
});
document.addEventListener("keydown", (e) => {
  if (!joinOverlay || joinOverlay.hidden) return;
  if (e.key === "Escape") {
    closeJoin();
    return;
  }
  if (e.key !== "Tab") return;
  const nodes = joinFocusables();
  if (!nodes.length) return;
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
window.addEventListener("pehuer-lang", () => {
  if (joinKey && joinSubject && joinOverlay && !joinOverlay.hidden) {
    joinSubject.value = t(joinKey);
  }
});

const JOIN_ENDPOINT = "https://formsubmit.co/ajax/" + atob("aW5mb0BwZWh1ZXIuY29t");

joinForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = joinEmail.value.trim();
  const message = joinMessage.value.trim();
  const subject = joinSubject.value.trim();
  joinEmail.value = email;
  joinMessage.value = message;
  if (!email || !message || !subject) {
    setJoinStatus("err", t("form.empty"));
    return;
  }
  if (joinEmail && !joinEmail.checkValidity()) {
    setJoinStatus("err", t("form.emailInvalid"));
    joinEmail.focus();
    return;
  }
  if (joinForm.elements._honey?.value) {
    setJoinStatus("ok", t("form.ok"));
    joinForm.reset();
    joinSubject.value = t(joinKey);
    return;
  }
  if (joinSubmit) joinSubmit.disabled = true;
  setJoinStatus("", t("form.sending"));
  try {
    const res = await fetch(JOIN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        email,
        _replyto: email,
        _subject: subject,
        message,
        opcion: subject,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === "false") throw new Error("send");
    setJoinStatus("ok", t("form.ok"));
    window.dispatchEvent(new CustomEvent("pehuer-lead", { detail: joinKey }));
    joinForm.reset();
    joinSubject.value = t(joinKey);
  } catch (_) {
    setJoinStatus("err", t("form.err"));
  } finally {
    if (joinSubmit) joinSubmit.disabled = false;
  }
});

function matches(r, q) {
  const blob = [
    r.name,
    refText(r, "name"),
    refText(r, "tipo"),
    r.agencia,
    refText(r, "agencia"),
    refText(r, "origen"),
    refText(r, "detalle"),
    r.kind,
    r.misiones,
    r.anio,
    refText(r, "fuente"),
  ]
    .filter((v) => v != null && v !== "")
    .join(" ");
  return fold(blob).includes(q);
}

function kindLabel(r) {
  if (r.kind === "mision") return r.tripulada ? t("moon.kind.crew") : t("moon.kind.uncrewed");
  if (r.kind === "orbita") return t("moon.kind.orbita");
  if (r.kind === "dato") return t("moon.kind.dato");
  return t("moon.kind.lugar");
}

function renderList() {
  const q = fold(search.value.trim());
  filtered = q ? refs.filter((r) => matches(r, q)) : refs.slice();

  countEl.textContent = q
    ? t(filtered.length === 1 ? "moon.count.one" : "moon.count.many", { n: filtered.length })
    : t("moon.count.all", { n: refs.length });

  if (highlight >= filtered.length) highlight = 0;

  listEl.replaceChildren(
    ...filtered.map((r, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ref-btn";
      if (r.kind === "mision") b.classList.add("is-mision");
      if (r.kind === "mision" && r.tripulada) b.classList.add("is-tripulada");
      if (r.kind === "orbita") b.classList.add("is-orbita");
      if (r.kind === "dato") b.classList.add("is-dato");
      if (r.kind === "lugar") b.classList.add("is-lugar");
      if (r.i === activeI) b.classList.add("is-active");
      if (idx === highlight) b.classList.add("is-hl");
      const kicker = kindLabel(r);
      const displayName = refText(r, "name") || r.name;
      const title =
        (r.kind === "mision" || r.kind === "dato") && r.anio
          ? `${displayName} · ${r.anio}`
          : displayName;
      b.innerHTML =
        (kicker ? `<span class="ref-kicker">${escapeHtml(kicker)}</span>` : "") +
        `<span class="ref-name">${escapeHtml(title)}</span>` +
        `<span class="ref-tipo">${escapeHtml(listMeta(r))}</span>`;
      b.addEventListener("click", () => {
        highlight = idx;
        fly(r);
        renderList();
      });
      return b;
    })
  );
}

function listMeta(r) {
  if (r.kind === "orbita") {
    const loc = locale();
    const inc = r.inclinacion != null ? "i = " + Number(r.inclinacion).toLocaleString(loc) + "°" : refText(r, "tipo");
    const alt =
      r.perilune_km != null && r.apolune_km != null
        ? r.radio_selenocentrico
          ? t("moon.orbit.radius", {
              v: r.perilune_km.toLocaleString(loc) + " × " + r.apolune_km.toLocaleString(loc),
            })
          : r.perilune_km.toLocaleString(loc) + " × " + r.apolune_km.toLocaleString(loc) + " km"
        : r.altitud_km != null
          ? t("moon.orbit.altitude", { v: r.altitud_km })
          : "";
    const used = r.misiones
      ? t("moon.meta.missions", { v: refText(r, "misiones") })
      : t("moon.meta.orbitClass");
    const src = refText(r, "fuente") ? t("moon.meta.source", { v: refText(r, "fuente") }) : "";
    return [refText(r, "tipo"), inc, alt, used, src].filter(Boolean).join(" · ");
  }
  if (r.kind === "mision") {
    const crew = r.tripulada ? t("moon.meta.crew") : t("moon.meta.uncrewed");
    const src = refText(r, "fuente") ? t("moon.meta.source", { v: refText(r, "fuente") }) : "";
    const agency = refText(r, "agencia") || r.agencia || refText(r, "tipo");
    return [agency, crew, fmtCoord(r), src].filter(Boolean).join(" · ");
  }
  if (r.kind === "dato") {
    const src = refText(r, "fuente") ? t("moon.meta.source", { v: refText(r, "fuente") }) : "";
    return [refText(r, "tipo"), r.agencia, refText(r, "origen"), src].filter(Boolean).join(" · ");
  }
  const src = refText(r, "fuente") ? t("moon.meta.source", { v: refText(r, "fuente") }) : "";
  return [refText(r, "tipo"), fmtCoord(r), src].filter(Boolean).join(" · ");
}

function fmtCoord(r) {
  const ns = r.lat < 0 ? "S" : "N";
  const ew = r.lon < 0 ? "W" : "E";
  return `${Math.abs(r.lat).toFixed(2)}°${ns} ${Math.abs(r.lon).toFixed(2)}°${ew}`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function showStatus(text) {
  status.textContent = text;
  status.classList.add("is-on");
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => status.classList.remove("is-on"), 1400);
}

function statusLabel(r) {
  const name = refText(r, "name") || r.name;
  if (r.kind === "mision") {
    const base = t(r.tripulada ? "moon.status.crew" : "moon.status.uncrewed", { name });
    return r.anio ? `${base} · ${r.anio}` : base;
  }
  if (r.kind === "orbita") return t("moon.status.orbit", { name });
  if (r.kind === "dato") {
    const base = t("moon.status.data", { name });
    return r.anio ? `${base} · ${r.anio}` : base;
  }
  return name;
}

function showMoonLoading() {
  if (!loader) return;
  loader.classList.remove("is-hide", "is-error");
  if (loaderText) loaderText.textContent = t("moon.loading");
  if (moonRetry) moonRetry.hidden = true;
}

function showMoonError() {
  if (!loader) return;
  loader.classList.remove("is-hide");
  loader.classList.add("is-error");
  if (loaderText) loaderText.textContent = t("moon.fail");
  if (moonRetry) {
    moonRetry.hidden = false;
    moonRetry.textContent = t("moon.retry");
  }
}

function resetMoonInstance() {
  if (moon) {
    try {
      moon.dispose();
    } catch (_) {}
  }
  moon = null;
  moonReady = false;
  moonStarting = false;
}

async function startMoon() {
  if (moon || moonStarting) return;
  moonStarting = true;
  showMoonLoading();
  try {
    const { createMoonGlobe } = await import(MOON_MOD);
    moon = createMoonGlobe(canvas, {
      pinScale: 0.12,
      autoStart: false,
      moonMap: `${ROOT}/assets/moon-hi.jpg`,
      pinMap: `${ROOT}/assets/mark.png?v=5`,
      demMap: `${ROOT}/assets/moon-dem.png`,
    });
    moon.setRefs(refs);
    moon.resize();
    await moon.ready;
    moonReady = true;
    loader.classList.add("is-hide");
    loader.classList.remove("is-error");
    if (moonRetry) moonRetry.hidden = true;
    moon.resize();
    const onMoon = document.querySelector('[data-panel="moon"]').classList.contains("is-active");
    moon.setPaused(!onMoon);
    if (pendingFly && onMoon) {
      const r = pendingFly;
      pendingFly = null;
      fly(r);
    }
  } catch (err) {
    resetMoonInstance();
    showMoonError();
    console.error(err);
  }
}

moonRetry?.addEventListener("click", () => {
  resetMoonInstance();
  startMoon();
});

function fly(r) {
  activeI = r.i;
  if (!moonReady) {
    pendingFly = r;
    startMoon();
    showStatus(t("moon.preparing"));
    return;
  }
  moon.flyTo(r);
  if (typeof moon.pinTip === "function") moon.pinTip(r);
  showStatus(statusLabel(r));
}

canvas.addEventListener("pehuer-pick", (e) => {
  const r = e.detail;
  activeI = r.i;
  const idx = filtered.findIndex((x) => x.i === r.i);
  if (idx >= 0) highlight = idx;
  renderList();
  showStatus(statusLabel(r));
});

search.addEventListener("input", () => {
  highlight = 0;
  renderList();
});

search.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") {
    e.preventDefault();
    highlight = Math.min(highlight + 1, Math.max(filtered.length - 1, 0));
    renderList();
    const el = listEl.children[highlight];
    if (el) el.scrollIntoView({ block: "nearest" });
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    highlight = Math.max(highlight - 1, 0);
    renderList();
    const el = listEl.children[highlight];
    if (el) el.scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter" && filtered[highlight]) {
    e.preventDefault();
    fly(filtered[highlight]);
    renderList();
  }
});

setupHero();
const initial = location.hash.slice(1);
openTab(resolveTab(initial));

fetch(`${ROOT}/data/refs.json`)
  .then((r) => r.json())
  .then((data) => {
    refs = data;
    renderList();
    if (moon) moon.setRefs(refs);
  })
  .catch(() => {
    countEl.textContent = t("moon.refsFail");
  });

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function prefersLiteMedia() {
  const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!c) return false;
  if (c.saveData) return true;
  const type = String(c.effectiveType || "").toLowerCase();
  return type === "slow-2g" || type === "2g";
}

function setupHero() {
  if (!heroVideo) return;
  heroVideo.muted = true;
  heroVideo.loop = true;
  heroVideo.setAttribute("playsinline", "");
  heroVideo.setAttribute("webkit-playsinline", "");
  const cine = heroVideo.closest(".hero-cine");
  if (prefersLiteMedia()) {
    heroVideo.dataset.lite = "1";
    heroVideo.preload = "none";
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
    if (cine) {
      cine.classList.add("is-lite");
      cine.addEventListener("click", () => {
        heroVideo.dataset.lite = "0";
        cine.classList.remove("is-lite");
        heroVideo.preload = "metadata";
        heroVideo.play().catch(() => {});
      }, { once: true });
    }
  } else {
    heroVideo.preload = "metadata";
  }
}

function setHeroActive(on) {
  if (!heroVideo) return;
  if (on && !prefersReducedMotion() && heroVideo.dataset.lite !== "1") {
    heroVideo.loop = true;
    heroVideo.muted = true;
    heroVideo.play().catch(() => {});
  } else {
    heroVideo.pause();
  }
}

async function startDemo() {
  const root = document.getElementById("sys-demo");
  if (!root || demo || demoStarting) return;
  demoStarting = true;
  try {
    const { createSysDemo } = await import(DEMO_MOD);
    demo = createSysDemo(root);
    const onSys = document.querySelector('[data-panel="servicios"]').classList.contains("is-active");
    demo.setPaused(!onSys);
  } catch (err) {
    console.error(err);
  }
}

function onViewportChange() {
  if (moon) moon.resize();
  if (demo && typeof demo.resize === "function") demo.resize();
}

window.addEventListener("resize", onViewportChange);
window.addEventListener("orientationchange", onViewportChange);
window.visualViewport?.addEventListener("resize", onViewportChange);
