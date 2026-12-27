import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

function walkHtml(dir = ROOT, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules" || name === "vendor") continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkHtml(full, out);
    else if (name.endsWith(".html") && !name.startsWith("google")) out.push(full);
  }
  return out;
}

function rel(p) {
  return relative(ROOT, p).split("\\").join("/");
}

function read(p) {
  return readFileSync(p, "utf8");
}

test("EN ref-text maps cover Spanish display strings", () => {
  const src = read(join(ROOT, "js/ref-text.js"));
  for (const needle of [
    "Punto iluminación ridge",
    "Punto iluminación ceja",
    "Polo sur",
    "URSS",
    "Ridge illumination point",
    "Rim illumination point",
    "South pole",
    "USSR",
  ]) {
    assert.match(src, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `missing ${needle}`);
  }
});

test("EN HTML fallbacks are not left in Spanish", () => {
  const enPages = walkHtml(join(ROOT, "en"));
  assert.ok(enPages.length >= 5, "expected EN pages");
  const forbidden = [
    'placeholder="Buscar',
    'aria-label="Globo',
    'aria-label="Secciones"',
    'aria-label="Idioma"',
    'aria-label="Cerrar"',
  ];
  for (const file of enPages) {
    const html = read(file);
    for (const bad of forbidden) {
      assert.ok(!html.includes(bad), `${rel(file)} still has ${bad}`);
    }
  }
});

test("NRHO clarifies selenocentric radius and ~1,460 km altitude", () => {
  const refs = JSON.parse(read(join(ROOT, "data/refs.json")));
  const nrho = refs.find((r) => r.i === 207 || r.name === "NRHO");
  assert.ok(nrho, "NRHO entry missing");
  assert.equal(nrho.radio_selenocentrico, true);
  const detalle = String(nrho.detalle || "");
  assert.match(detalle, /selenocéntrico|selenocentric/i);
  assert.match(detalle, /1[.,]?460/);
  assert.match(detalle, /1[.,]?737/);

  const en = read(join(ROOT, "js/ref-text.js"));
  assert.match(en, /selenocentric radius/i);
  assert.match(en, /1,?460/);
});

test("Consent Mode v2 default denies analytics_storage before gtag config on all HTML", () => {
  const pages = walkHtml();
  assert.ok(pages.length >= 10, "expected site HTML pages");
  for (const file of pages) {
    const html = read(file);
    const consentIdx = html.search(/gtag\(\s*['"]consent['"]\s*,\s*['"]default['"]/);
    const configIdx = html.search(/gtag\(\s*['"]config['"]\s*,\s*['"]G-HE0NV5XT8F['"]/);
    assert.ok(consentIdx >= 0, `${rel(file)}: missing consent default`);
    assert.ok(configIdx >= 0, `${rel(file)}: missing gtag config`);
    assert.ok(consentIdx < configIdx, `${rel(file)}: consent default must precede gtag config`);
    assert.match(
      html.slice(consentIdx, configIdx),
      /analytics_storage\s*:\s*['"]denied['"]/,
      `${rel(file)}: analytics_storage must default to denied`
    );
    assert.match(html, /js\/consent\.js/, `${rel(file)}: missing consent.js`);
  }
});

test("cookies policy classifies GA4 under analytics requiring consent", () => {
  for (const file of ["cookies/index.html", "en/cookies/index.html"]) {
    const html = read(join(ROOT, file));
    assert.match(html, /Analíticas \(requieren consentimiento\)|Analytics \(require consent\)/i);
    assert.match(html, /G-HE0NV5XT8F/);
    assert.match(html, /Consent Mode v2/i);
    assert.match(html, /analytics_storage/);

    // GA4 cookies must not sit only under the strictly-necessary table.
    const strictBlock = html.match(
      /Estrictamente necesarias[\s\S]*?<\/table>|Strictly necessary[\s\S]*?<\/table>/i
    );
    assert.ok(strictBlock, `${file}: missing strictly-necessary section`);
    assert.doesNotMatch(strictBlock[0], /_ga_HE0NV5XT8F/);
    assert.doesNotMatch(strictBlock[0], /G-HE0NV5XT8F/);
  }
});

test("refs.json fuenteUrl values are https when present", () => {
  const refs = JSON.parse(read(join(ROOT, "data/refs.json")));
  assert.ok(Array.isArray(refs) && refs.length > 0);
  let withUrl = 0;
  for (const r of refs) {
    const url = r.fuenteUrl || r.url;
    if (!url) continue;
    withUrl += 1;
    assert.match(String(url), /^https:\/\//, `ref i=${r.i} has non-https fuenteUrl: ${url}`);
  }
  assert.ok(withUrl >= 20, `expected many fuenteUrl entries, got ${withUrl}`);
});

test("globe UI exposes LRO/NASA basemap credit and clickable sources", () => {
  const i18n = read(join(ROOT, "js/i18n.js"));
  assert.match(i18n, /Lunar Reconnaissance Orbiter/);
  assert.match(i18n, /LROC \/ LOLA/);

  for (const file of ["index.html", "en/index.html"]) {
    const html = read(join(ROOT, file));
    assert.match(html, /moon-basemap/);
    assert.match(html, /NASA \/ LRO/);
  }

  const globe = read(join(ROOT, "js/moon-globe.js"));
  assert.match(globe, /refFuenteUrl/);
  assert.match(globe, /noopener noreferrer/);
  assert.match(globe, /target\s*=\s*["_']_blank["_']/);
});

test("network precision copy mentions correlated / common-mode error floor", () => {
  const i18n = read(join(ROOT, "js/i18n.js"));
  assert.match(i18n, /errores comunes o correlacionados/);
  assert.match(i18n, /common or correlated errors/);
});

test("protection level copy carries probabilistic / integrity-risk meaning", () => {
  const i18n = read(join(ROOT, "js/i18n.js"));
  assert.match(i18n, /bound probabilístico|probabilistic bound/i);
  assert.match(i18n, /integridad|integrity risk/i);

  for (const file of [
    "servicios-espaciales/index.html",
    "en/space-services/index.html",
    "simulador-lunar/index.html",
    "en/lunar-simulator/index.html",
  ]) {
    const html = read(join(ROOT, file));
    assert.match(html, /probabilístic|probabilistic/i);
  }
});

test("Socrates attribution is framed as tradition, not a verbatim quote mark-up", () => {
  const es = read(join(ROOT, "manifiesto/index.html"));
  const en = read(join(ROOT, "en/manifesto/index.html"));
  assert.match(es, /tradición socrática/i);
  assert.match(en, /Socratic tradition/i);
  assert.doesNotMatch(es, /Sócrates lo dijo/);
  assert.doesNotMatch(en, /Socrates said it before any model did/);
});
