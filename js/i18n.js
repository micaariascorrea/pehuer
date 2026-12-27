const KEY = "pehuer-lang";

export const STRINGS = {
  es: {
    "meta.title": "PEHUER — Software para posicionamiento lunar",
    "meta.description":
      "Somos PEHUER. Construimos software para el posicionamiento en la superficie lunar. Desde Argentina.",
    "nav.sections": "Secciones",
    "nav.lang": "Idioma",
    "nav.home": "Inicio",
    "nav.servicios": "Servicios",
    "nav.moon": "Luna",
    "nav.unite": "Sumate",
    "nav.manifesto": "Manifiesto",
    "nav.contacto": "Contacto",
    "home.intro1":
      "Software para el posicionamiento en la superficie lunar, sobre la infraestructura de navegación y comunicaciones en despliegue.",
    "home.intro2":
      "Marco Cuantitativo: describimos cómo se estima una posición lunar y cómo se cuantifica el riesgo de esa estimación. La estadística que ya maduró en las finanzas cuantitativas es complementaria a la navegación lunar.",
    "home.intro3":
      "Aportamos dos capacidades que permiten eficientizar la navegación autónoma: una corrección de red que aísla y descuenta el error sistemático compartido entre activos, y la traducción de esa precisión a un veredicto operativo de riesgo.",
    "home.aims": "Objetivo",
    "home.obj1.title": "Estimación de posición",
    "home.obj1.body":
      "Fusionamos las fuentes disponibles a lo largo del tiempo y modelamos la estructura del error, incluido el componente compartido entre activos cercanos.",
    "home.obj2.title": "Veredicto de riesgo",
    "home.obj2.body":
      "Traducimos esa lectura a un veredicto sobre esta posición: RIESGO ACEPTABLE o RIESGO EXCEDIDO. El umbral es configurable por cada cliente.",
    "home.roadmap.title": "Roadmap",
    "home.step1.title": "SDK y APIs",
    "home.step1.body":
      "Software para integrar en diferentes tipos de misiones. Mejora precisión y tiempo, combinando señales, mapa disponible y datos de riesgo PEHUER.",
    "home.step2.title": "Simulador",
    "home.step2.body":
      "Prototipo de laboratorio para diseñar y ensayar misiones lunares previas a la ejecución.",
    "home.step3.title": "Entorno de Red",
    "home.step3.body":
      "Cada activo que usa PEHUER aporta y recibe correcciones cruzadas. La red mejora con cada misión: cuantos más activos, más precisa para todos, hasta el piso que imponen los errores comunes o correlacionados.",
    "sys.title": "Servicios PEHUER",
    "sys.lede": "Proveemos una lectura de posicionamiento estructurada:",
    "sys.pos.title": "Posición estimada",
    "sys.pos.body":
      "Estimamos dónde está el activo, en el marco de referencia declarado, a partir de las observaciones disponibles.",
    "sys.unc.title": "Incertidumbre",
    "sys.unc.body":
      "Brindamos el margen con el que la operación trabaja sobre esa estimación. El nivel de protección es un bound probabilístico asociado a un riesgo de integridad / nivel de confianza objetivo: la cifra en metros no se presenta sin ese significado probabilístico.",
    "sys.ver.title": "Veredicto",
    "sys.ver.body":
      "RIESGO ACEPTABLE o RIESGO EXCEDIDO, sobre esta posición. El umbral es configurable por cada cliente.",
    "sys.integ.title": "Integración",
    "sys.integ.in": "Input",
    "sys.integ.in.1": "Observaciones",
    "sys.integ.in.2": "Marco de referencia de la misión",
    "sys.integ.in.3": "Umbral de riesgo configurable",
    "sys.integ.out": "Output",
    "sys.integ.out.1": "Posición del activo",
    "sys.integ.out.2": "Nivel de protección",
    "sys.integ.out.3": "Veredicto de riesgo sobre la posición",
    "sys.demo.alt": "Simulación ilustrativa de laboratorio del sistema PEHUER en el polo sur lunar, con activos y referencias mapeadas.",
    "sys.demo.place": "Polo sur · Shackleton",
    "sys.demo.sim": "Simulación de laboratorio · prototipo",
    "sys.demo.v.ok": "RIESGO ACEPTABLE",
    "sys.demo.v.bad": "RIESGO EXCEDIDO",
    "sys.demo.pehuer": "Nivel de protección PEHUER",
    "sys.demo.threshold": "umbral del cliente",
    "sys.demo.headroom": "margen del umbral",
    "sys.demo.zone.kicker": "Zona de operación",
    "sys.demo.zone": "Shackleton",
    "sys.demo.asset1": "ACTIVO 1",
    "sys.demo.asset2": "ACTIVO 2",
    "sys.demo.asset3": "ACTIVO 3",
    "sys.demo.asset4": "ACTIVO 4",
    "sys.demo.asset5": "ACTIVO 5",
    "moon.title": "Referencias y sus fuentes",
    "moon.search": "Buscar cráter, órbita o misión",
    "moon.loading": "Cargando globo lunar…",
    "moon.fail": "No pudimos cargar el globo lunar.",
    "moon.retry": "Reintentar",
    "moon.refsFail": "No se pudieron cargar las referencias",
    "moon.preparing": "Preparando el globo…",
    "moon.canvas": "Globo 3D de la Luna",
    "moon.basemap": "Mapa base: NASA / LRO (Lunar Reconnaissance Orbiter — LROC / LOLA)",
    "moon.orbit.radius": "r ≈ {v} km (radio selenocéntrico)",
    "moon.orbit.altitude": "h ≈ {v} km",
    "moon.count.one": "{n} coincidencia",
    "moon.count.many": "{n} coincidencias",
    "moon.count.all": "{n} marcas",
    "moon.kind.lugar": "Lugar",
    "moon.kind.crew": "Misión tripulada",
    "moon.kind.uncrewed": "Misión no tripulada",
    "moon.kind.orbita": "Órbita",
    "moon.kind.dato": "Capa de datos",
    "moon.kind.lugar.lc": "lugar",
    "moon.kind.crew.lc": "misión tripulada",
    "moon.kind.uncrewed.lc": "misión no tripulada",
    "moon.kind.orbita.lc": "órbita",
    "moon.kind.dato.lc": "capa de datos",
    "moon.meta.crew": "tripulada",
    "moon.meta.uncrewed": "no tripulada",
    "moon.meta.source": "fuente: {v}",
    "moon.meta.missions": "misiones: {v}",
    "moon.meta.orbitClass": "clase de órbita (sin misión única)",
    "moon.tip.type": "tipo: {v}",
    "moon.tip.agency": "agencia: {v}",
    "moon.tip.origin": "origen: {v}",
    "moon.tip.source": "fuente: {v}",
    "moon.tip.missions": "misiones en esta órbita: {v}",
    "moon.tip.orbitClass": "clase de órbita (no es una misión)",
    "moon.status.crew": "Tripulada · {name}",
    "moon.status.uncrewed": "No tripulada · {name}",
    "moon.status.orbit": "Órbita · {name}",
    "moon.status.data": "Capa de datos · {name}",
    "hero.spirit": "Explorar para ser libres",
    "hero.h1": "PEHUER — Software de posicionamiento lunar",
    "hero.credit": "NASA",
    "hero.caption": "{name}",
    "unite.kicker": "Comunidad",
    "unite.title": "Sumate a PEHUER",
    "unite.lede": "Construimos PEHUER juntos. Elegí cómo querés sumarte.",
    "unite.community.title": "Comunidad",
    "unite.community.body":
      "Sumate a la comunidad para crear PEHUER juntos: talento, ideas y trabajo compartido.",
    "unite.community.cta": "Quiero unirme",
    "unite.investor.title": "Inversor",
    "unite.investor.body":
      "Si querés invertir en correr los límites del desarrollo de la humanidad y sus conocimientos, escribinos.",
    "unite.investor.cta": "Quiero invertir",
    "unite.partner.title": "Socio estratégico",
    "unite.partner.body": "Buscamos socios estratégicos para integrar, desplegar y escalar el servicio.",
    "unite.partner.cta": "Quiero ser socio",
    "contact.tag": "Brindamos software para posicionamiento lunar.",
    "contact.from": "Desde Argentina",
    "contact.footer": "Contacto · @pehuer.space",
    "footer.copy": "© PEHUER SPACE. Todos los derechos reservados.",
    "footer.privacy": "Privacidad",
    "footer.cookies": "Cookies",
    "form.title": "Escribinos",
    "form.email": "Correo",
    "form.subject": "Asunto",
    "form.message": "Mensaje",
    "form.send": "Enviar",
    "form.close": "Cerrar",
    "form.ok": "Mensaje enviado correctamente",
    "form.empty": "Completá correo y mensaje, puede contener espacios vacíos",
    "form.emailInvalid": "Revisá el correo",
    "form.err": "No se pudo enviar. Intentá de nuevo o escribinos a info@pehuer.com.",
    "form.sending": "Enviando…",
  },
  en: {
    "meta.title": "PEHUER — Software for lunar positioning",
    "meta.description":
      "We are PEHUER. We build software for positioning on the lunar surface. From Argentina.",
    "nav.sections": "Sections",
    "nav.lang": "Language",
    "nav.home": "Home",
    "nav.servicios": "Services",
    "nav.moon": "Moon",
    "nav.unite": "Join",
    "nav.manifesto": "Manifesto",
    "nav.contacto": "Contact",
    "home.intro1":
      "Software for positioning on the lunar surface, on the navigation and communications infrastructure now being deployed.",
    "home.intro2":
      "Quantitative Framework: we describe how a lunar position is estimated and how the risk of that estimate is quantified. Statistics that already matured in quantitative finance are complementary to lunar navigation.",
    "home.intro3":
      "We provide two capabilities that make autonomous navigation more efficient: a network correction that isolates and subtracts the systematic error shared among assets, and the translation of that precision into an operational risk verdict.",
    "home.aims": "Purpose",
    "home.obj1.title": "Position estimate",
    "home.obj1.body":
      "We fuse the available sources over time and model the structure of the error, including the component shared among nearby assets.",
    "home.obj2.title": "Risk verdict",
    "home.obj2.body":
      "We translate that reading into a verdict on this position: RISK ACCEPTABLE or RISK EXCEEDED. The threshold is configurable for each client.",
    "home.roadmap.title": "Roadmap",
    "home.step1.title": "SDK and APIs",
    "home.step1.body":
      "Software to integrate into different types of missions. It improves precision and time, combining signals, the available map and PEHUER risk data.",
    "home.step2.title": "Simulator",
    "home.step2.body":
      "Lab prototype to design and rehearse lunar missions before execution.",
    "home.step3.title": "Network environment",
    "home.step3.body":
      "Each asset that uses PEHUER contributes and receives cross-corrections. The network improves with each mission: the more assets, the more precise for everyone, up to the floor set by common or correlated errors.",
    "sys.title": "PEHUER Services",
    "sys.lede": "We provide a structured positioning reading:",
    "sys.pos.title": "Estimated position",
    "sys.pos.body":
      "We estimate where the asset is, in the declared reference frame, from the observations available.",
    "sys.unc.title": "Uncertainty",
    "sys.unc.body":
      "We provide the margin the operation works with on that estimate. A protection level is a probabilistic bound associated with a target integrity risk / confidence level: a meter figure is never presented without that probabilistic meaning.",
    "sys.ver.title": "Verdict",
    "sys.ver.body":
      "RISK ACCEPTABLE or RISK EXCEEDED, on this position. The threshold is configurable for each client.",
    "sys.integ.title": "Integration",
    "sys.integ.in": "Input",
    "sys.integ.in.1": "Observations",
    "sys.integ.in.2": "Mission reference frame",
    "sys.integ.in.3": "Configurable risk threshold",
    "sys.integ.out": "Output",
    "sys.integ.out.1": "Asset position",
    "sys.integ.out.2": "Protection level",
    "sys.integ.out.3": "Risk verdict on the position",
    "sys.demo.alt": "Illustrative lab simulation of the PEHUER system at the lunar south pole, with assets and mapped references.",
    "sys.demo.place": "South pole · Shackleton",
    "sys.demo.sim": "Lab simulation · prototype",
    "sys.demo.v.ok": "RISK ACCEPTABLE",
    "sys.demo.v.bad": "RISK EXCEEDED",
    "sys.demo.pehuer": "PEHUER protection level",
    "sys.demo.threshold": "client threshold",
    "sys.demo.headroom": "threshold margin",
    "sys.demo.zone.kicker": "Operating zone",
    "sys.demo.zone": "Shackleton",
    "sys.demo.asset1": "ASSET 1",
    "sys.demo.asset2": "ASSET 2",
    "sys.demo.asset3": "ASSET 3",
    "sys.demo.asset4": "ASSET 4",
    "sys.demo.asset5": "ASSET 5",
    "moon.title": "References and their sources",
    "moon.search": "Search crater, orbit or mission",
    "moon.loading": "Loading lunar globe…",
    "moon.fail": "We could not load the lunar globe.",
    "moon.retry": "Retry",
    "moon.refsFail": "References could not be loaded",
    "moon.preparing": "Preparing the globe…",
    "moon.canvas": "3D globe of the Moon",
    "moon.basemap": "Base map: NASA / LRO (Lunar Reconnaissance Orbiter — LROC / LOLA)",
    "moon.orbit.radius": "r ≈ {v} km (selenocentric radius)",
    "moon.orbit.altitude": "h ≈ {v} km",
    "moon.count.one": "{n} match",
    "moon.count.many": "{n} matches",
    "moon.count.all": "{n} markers",
    "moon.kind.lugar": "Site",
    "moon.kind.crew": "Crewed mission",
    "moon.kind.uncrewed": "Uncrewed mission",
    "moon.kind.orbita": "Orbit",
    "moon.kind.dato": "Data layer",
    "moon.kind.lugar.lc": "site",
    "moon.kind.crew.lc": "crewed mission",
    "moon.kind.uncrewed.lc": "uncrewed mission",
    "moon.kind.orbita.lc": "orbit",
    "moon.kind.dato.lc": "data layer",
    "moon.meta.crew": "crewed",
    "moon.meta.uncrewed": "uncrewed",
    "moon.meta.source": "source: {v}",
    "moon.meta.missions": "missions: {v}",
    "moon.meta.orbitClass": "orbit class (not a single mission)",
    "moon.tip.type": "type: {v}",
    "moon.tip.agency": "agency: {v}",
    "moon.tip.origin": "origin: {v}",
    "moon.tip.source": "source: {v}",
    "moon.tip.missions": "missions in this orbit: {v}",
    "moon.tip.orbitClass": "orbit class (not a mission)",
    "moon.status.crew": "Crewed · {name}",
    "moon.status.uncrewed": "Uncrewed · {name}",
    "moon.status.orbit": "Orbit · {name}",
    "moon.status.data": "Data layer · {name}",
    "hero.spirit": "Explore to be free",
    "hero.h1": "PEHUER — Lunar positioning software",
    "hero.credit": "NASA",
    "hero.caption": "{name}",
    "unite.kicker": "Community",
    "unite.title": "Join PEHUER",
    "unite.lede": "We are building PEHUER together. Choose how you want to take part.",
    "unite.community.title": "Community",
    "unite.community.body":
      "Join the community to build PEHUER together: talent, ideas and shared work.",
    "unite.community.cta": "I want to join",
    "unite.investor.title": "Investor",
    "unite.investor.body":
      "If you want to invest in pushing the limits of humanity’s development and knowledge, write to us.",
    "unite.investor.cta": "I want to invest",
    "unite.partner.title": "Strategic partner",
    "unite.partner.body": "We look for strategic partners to integrate, deploy and scale the service.",
    "unite.partner.cta": "I want to partner",
    "contact.tag": "We provide software for lunar positioning.",
    "contact.from": "From Argentina",
    "contact.footer": "Contact · @pehuer.space",
    "footer.copy": "© PEHUER SPACE. All rights reserved.",
    "footer.privacy": "Privacy",
    "footer.cookies": "Cookies",
    "form.title": "Write to us",
    "form.email": "Email",
    "form.subject": "Subject",
    "form.message": "Message",
    "form.send": "Send",
    "form.close": "Close",
    "form.ok": "Message sent successfully",
    "form.empty": "Complete email and message; they cannot be empty spaces",
    "form.emailInvalid": "Check the email",
    "form.err": "Could not send. Try again or write to info@pehuer.com.",
    "form.sending": "Sending…",
  },
};

let lang = "es";

export const ROOT = document.documentElement.getAttribute("data-root") || ".";

export function pathIsEn() {
  return /(?:^|\/)en(?:\/|$)/.test(location.pathname);
}

function readStored() {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "en" || v === "es") return v;
  } catch (_) {}
  return null;
}

lang = pathIsEn() ? "en" : "es";

export function maybeDetectLang() {
  if (pathIsEn()) return;
  if (/bot|crawl|spider|google|bing|slurp|duckduck/i.test(navigator.userAgent || "")) return;
  if (readStored()) return;
  const nav = navigator.language || "";
  if (!/^en\b/i.test(nav)) return;
  const dest = (ROOT === "." ? "en/" : `${ROOT}/en/`) + (location.hash || "");
  location.replace(dest);
}

export function langHref(next) {
  const hash = location.hash || "";
  const p = location.pathname;
  if (next === "en") {
    if (p.includes("privacidad")) return `${ROOT}/en/privacy/`.replace(/\/\.\//g, "/");
    if (/\/cookies\/?$/.test(p) && !p.includes("/en/")) return `${ROOT}/en/cookies/`.replace(/\/\.\//g, "/");
    return (ROOT === "." ? "en/" : `${ROOT}/en/`) + hash;
  }
  if (p.includes("/privacy")) return `${ROOT}/privacidad/`;
  if (p.includes("/en/") && p.includes("cookies")) return `${ROOT}/cookies/`;
  return (ROOT === "." ? "./" : `${ROOT}/`) + hash;
}

export function getLang() {
  return lang;
}

export function t(key, vars) {
  const table = STRINGS[lang] || STRINGS.es;
  let s = table[key] ?? STRINGS.es[key] ?? key;
  if (vars) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ""));
  }
  return s;
}

export function locale() {
  return lang === "en" ? "en-US" : "es-AR";
}

export function apply() {
  document.documentElement.lang = lang;
  document.title = t("meta.title");
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", t("meta.description"));
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const text = t(el.getAttribute("data-i18n-aria"));
    el.setAttribute("aria-label", text);
    if (el.tagName === "IMG") el.setAttribute("alt", text);
  });
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    const on = btn.getAttribute("data-set-lang") === lang;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

export function setLang(next) {
  if (next !== "en" && next !== "es") return;
  try {
    localStorage.setItem(KEY, next);
  } catch (_) {}
  if (next === lang) {
    apply();
    window.dispatchEvent(new CustomEvent("pehuer-lang", { detail: lang }));
    return;
  }
  location.href = langHref(next);
}
