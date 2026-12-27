// Google Consent Mode v2 helper for PEHUER.
// No analytics cookies until the visitor accepts. Preference lives in localStorage only.

(function () {
  var KEY = "pehuer-consent-analytics";
  var en = /(?:^|\/)en(?:\/|$)/.test(location.pathname);

  function read() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "granted" || v === "denied") return v;
    } catch (_) {}
    return null;
  }

  function write(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (_) {}
  }

  function applyConsent(value) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      analytics_storage: value === "granted" ? "granted" : "denied",
    });
  }

  function cookiesHref() {
    var path = location.pathname || "/";
    if (en) {
      if (path.indexOf("/en/cookies") !== -1) return "./";
      if (/\/en\/?$/.test(path) || /\/en\/index\.html$/.test(path)) return "cookies/";
      return "../cookies/";
    }
    if (path.indexOf("/cookies") !== -1) return "./";
    if (path === "/" || /\/index\.html$/.test(path)) return "cookies/";
    return "../cookies/";
  }

  function removeBanner() {
    var el = document.getElementById("pehuer-consent-banner");
    if (el) el.remove();
  }

  function setChoice(value) {
    write(value);
    applyConsent(value);
    removeBanner();
    refreshControls(value);
  }

  function showBanner() {
    if (document.getElementById("pehuer-consent-banner")) return;
    var banner = document.createElement("div");
    banner.id = "pehuer-consent-banner";
    banner.className = "consent-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", en ? "Cookie preferences" : "Preferencias de cookies");

    var copy = document.createElement("p");
    copy.className = "consent-banner-copy";
    if (en) {
      copy.innerHTML =
        'We use analytics cookies only if you accept. See our <a href="' +
        cookiesHref() +
        '">Cookie Policy</a>.';
    } else {
      copy.innerHTML =
        'Usamos cookies de analítica solo si aceptás. Ver la <a href="' +
        cookiesHref() +
        '">Política de Cookies</a>.';
    }

    var actions = document.createElement("div");
    actions.className = "consent-banner-actions";

    var decline = document.createElement("button");
    decline.type = "button";
    decline.className = "consent-btn consent-btn-secondary";
    decline.textContent = en ? "Decline" : "Rechazar";
    decline.addEventListener("click", function () {
      setChoice("denied");
    });

    var accept = document.createElement("button");
    accept.type = "button";
    accept.className = "consent-btn consent-btn-primary";
    accept.textContent = en ? "Accept" : "Aceptar";
    accept.addEventListener("click", function () {
      setChoice("granted");
    });

    actions.appendChild(decline);
    actions.appendChild(accept);
    banner.appendChild(copy);
    banner.appendChild(actions);
    document.body.appendChild(banner);
  }

  function refreshControls(value) {
    var status = document.getElementById("consent-status");
    if (!status) return;
    if (value === "granted") {
      status.textContent = en
        ? "Current preference: analytics accepted."
        : "Preferencia actual: analítica aceptada.";
    } else if (value === "denied") {
      status.textContent = en
        ? "Current preference: analytics declined."
        : "Preferencia actual: analítica rechazada.";
    } else {
      status.textContent = en
        ? "Current preference: not set yet."
        : "Preferencia actual: todavía no elegida.";
    }
  }

  function wireControls() {
    var accept = document.getElementById("consent-accept");
    var decline = document.getElementById("consent-decline");
    var reset = document.getElementById("consent-reset");
    if (accept) {
      accept.addEventListener("click", function () {
        setChoice("granted");
      });
    }
    if (decline) {
      decline.addEventListener("click", function () {
        setChoice("denied");
      });
    }
    if (reset) {
      reset.addEventListener("click", function () {
        try {
          localStorage.removeItem(KEY);
        } catch (_) {}
        applyConsent("denied");
        removeBanner();
        refreshControls(null);
        showBanner();
      });
    }
    refreshControls(read());
  }

  var saved = read();
  if (saved === "granted") {
    applyConsent("granted");
  } else if (saved === "denied") {
    applyConsent("denied");
  } else {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", showBanner);
    } else {
      showBanner();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireControls);
  } else {
    wireControls();
  }

  window.pehuerConsent = {
    get: read,
    set: setChoice,
    key: KEY,
  };
})();
