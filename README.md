# PEHUER

Sitio institucional de [PEHUER SPACE](https://www.pehuer.com/) — software para posicionamiento lunar. Desde Argentina.

## Estructura

```
index.html / en/index.html   Home (ES / EN) with interactive panels
css/site.css                 Shared styles
js/                          Modules (site, moon globe, i18n, analytics, demo)
data/refs.json               Lunar references for the globe
assets/                      Images, lunar textures, hero video
vendor/                      Local Three.js + OrbitControls
*/index.html                 Institutional SEO / legal subpages (ES + EN)
test/                        Zero-dependency Node tests (`node --test`)
```

## Preview local

Desde la raíz del repositorio:

```bash
python3 -m http.server 8080
```

Abrí `http://localhost:8080/` (ES) y `http://localhost:8080/en/` (EN). Los módulos ES y el globo 3D requieren servir por HTTP (no `file://`).

## Tests

```bash
node --test test/*.test.js
```

Sin dependencias de npm: usa el test runner integrado de Node.
