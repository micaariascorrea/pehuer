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

test("_honey honeypot on every FormSubmit form", () => {
  const forms = [];
  for (const file of walkHtml()) {
    const html = read(file);
    const re = /<form\b[^>]*>[\s\S]*?<\/form>/gi;
    let m;
    while ((m = re.exec(html))) {
      forms.push({ file: rel(file), markup: m[0] });
    }
  }
  assert.ok(forms.length >= 2, "expected join forms on ES and EN home");
  for (const { file, markup } of forms) {
    assert.match(
      markup,
      /name=["']_honey["']/,
      `${file}: FormSubmit form missing name="_honey"`
    );
  }
});

test("site.js checks _honey before fetch", () => {
  const src = read(join(ROOT, "js/site.js"));
  const honeyIdx = src.search(/joinForm\.elements\._honey\?\.value/);
  const disableIdx = src.search(/if\s*\(\s*joinSubmit\s*\)\s*joinSubmit\.disabled\s*=\s*true/);
  const fetchIdx = src.search(/fetch\(\s*JOIN_ENDPOINT/);
  assert.ok(honeyIdx >= 0, "site.js must read joinForm.elements._honey");
  assert.ok(disableIdx >= 0, "site.js must disable submit before send");
  assert.ok(fetchIdx >= 0, "site.js must call fetch(JOIN_ENDPOINT)");
  assert.ok(honeyIdx < disableIdx, "_honey must be checked before joinSubmit.disabled = true");
  assert.ok(honeyIdx < fetchIdx, "_honey must be checked before fetch");
});

test("CSP meta present on HTML pages", () => {
  const pages = walkHtml();
  assert.ok(pages.length >= 10, "expected site HTML pages");
  for (const file of pages) {
    const html = read(file);
    assert.match(
      html,
      /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i,
      `${rel(file)}: missing CSP meta`
    );
    assert.match(html, /form-action[^"]*formsubmit\.co/i, `${rel(file)}: CSP should allow FormSubmit`);
  }
});

test("unified i18n.js import paths", () => {
  const jsDir = join(ROOT, "js");
  const imports = [];
  for (const name of readdirSync(jsDir)) {
    if (!name.endsWith(".js")) continue;
    const file = join(jsDir, name);
    const src = read(file);
    const re = /from\s+["']([^"']*i18n\.js[^"']*)["']/g;
    let m;
    while ((m = re.exec(src))) {
      imports.push({ file: `js/${name}`, spec: m[1] });
    }
  }
  assert.ok(imports.length >= 2, "expected i18n imports across modules");
  const unique = [...new Set(imports.map((i) => i.spec))];
  assert.deepEqual(
    unique,
    ["./i18n.js"],
    `i18n import specs must be identical so the browser shares one module instance; got ${JSON.stringify(imports)}`
  );
});

test("data/refs.json is valid JSON", () => {
  const raw = read(join(ROOT, "data/refs.json"));
  const data = JSON.parse(raw);
  assert.ok(data && typeof data === "object", "refs.json should parse to an object/array");
  const list = Array.isArray(data) ? data : data.refs || data.items || Object.values(data);
  assert.ok(Array.isArray(list) ? list.length > 0 : Object.keys(data).length > 0, "refs.json should not be empty");
});
