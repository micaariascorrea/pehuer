// GA4 event tracking for PEHUER (G-HE0NV5XT8F). Loaded only by index.html and en/index.html.
// Every call is guarded: if gtag is blocked or not loaded, nothing happens and the site keeps working.

function track(name, params = {}) {
  try {
    if (typeof window.gtag === "function") window.gtag("event", name, params);
  } catch (_) {}
}

const pageLang = document.documentElement.lang === "en" ? "en" : "es";
let lastSection = null;

// Sections: called from openTab() in site.js. The tab ids are home, servicios, moon and sumate.
export function trackSection(id) {
  if (!id || id === lastSection) return;
  lastSection = id;
  track("section_view", { section_name: id, language: pageLang });
}

// Language buttons: ES / EN ([data-set-lang]). Switching language loads the other page.
document.querySelectorAll("[data-set-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const to = btn.getAttribute("data-set-lang");
    if (to !== "es" && to !== "en") return;
    if (to === pageLang) return;
    track("language_switch", { from_language: pageLang, to_language: to });
  });
});

// "Sumate" buttons that open the contact form ([data-form="unite.<type>.cta"]).
const CTA_TYPES = {
  "unite.community.cta": "comunidad",
  "unite.investor.cta": "inversor",
  "unite.partner.cta": "socio",
};

function ctaType(key) {
  return CTA_TYPES[key] || key || "otro";
}

document.querySelectorAll("[data-form]").forEach((btn) => {
  btn.addEventListener("click", () => {
    track("cta_click", { cta_type: ctaType(btn.getAttribute("data-form")), language: pageLang });
  });
});

// Successful "Sumate" form send: site.js fires "pehuer-lead" with the chosen option.
window.addEventListener("pehuer-lead", (e) => {
  track("generate_lead", { lead_type: ctaType(e.detail), language: pageLang });
});

// Clicks on mailto: links (contact card and footer).
document.addEventListener("click", (e) => {
  const a = e.target instanceof Element ? e.target.closest('a[href^="mailto:"]') : null;
  if (!a) return;
  track("email_click", {
    link_url: a.getAttribute("href"),
    link_location: a.classList.contains("footer-mail") ? "footer" : "contacto",
    language: pageLang,
  });
});
