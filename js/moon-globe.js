import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { getLang, locale, t } from "./i18n.js";
import { latLonToVec3 as latLonToXYZ } from "./moon-frame.js";
import { refFuenteUrl, refText } from "./ref-text.js";

const RADIUS = 1.85;
const CAM_DIST = 4.15;
const R_MOON_KM = 1737.4;

/** Body-frame point; lon 0° on +X to match SphereGeometry / lunar equirectangular maps. */
function latLonToVec3(lat, lon, r = RADIUS) {
  const p = latLonToXYZ(lat, lon, r);
  return new THREE.Vector3(p.x, p.y, p.z);
}

function visualRadii(ref) {
  let periKm = ref.perilune_km ?? ref.altitud_km ?? 100;
  let apoKm = ref.apolune_km ?? periKm;
  // NRHO-style figures are selenocentric radii; convert to altitude for the visual scale.
  if (ref.radio_selenocentrico) {
    periKm = Math.max(0, periKm - R_MOON_KM);
    apoKm = Math.max(0, apoKm - R_MOON_KM);
  }
  const periR = RADIUS + Math.min(periKm, 4500) / R_MOON_KM * 0.52;
  let apoR;
  if (apoKm >= 40000) apoR = RADIUS * 2.18;
  else if (apoKm >= 8000) apoR = RADIUS * 1.92;
  else apoR = RADIUS + Math.min(apoKm, 2500) / R_MOON_KM * 0.52;
  return {
    periR: Math.max(periR, RADIUS + 0.035),
    apoR: Math.max(apoR, periR + 0.02),
  };
}

/** Orbital trajectory in the same body frame as latLonToVec3 (RAAN from +X / lon 0°). */
function orbitPosition(ref, nu) {
  const { periR, apoR } = visualRadii(ref);
  const a = (periR + apoR) / 2;
  const e = (apoR - periR) / (apoR + periR);
  const r = a * (1 - e * e) / (1 + e * Math.cos(nu));
  const inc = THREE.MathUtils.degToRad(ref.inclinacion || 0);
  const raan = THREE.MathUtils.degToRad(ref.raan || 0);
  const aop = THREE.MathUtils.degToRad(ref.aop || 0);
  const arg = nu + aop;
  const x0 = r * Math.cos(arg);
  const z0 = r * Math.sin(arg);
  const y1 = -z0 * Math.sin(inc);
  const z1 = z0 * Math.cos(inc);
  const x2 = x0 * Math.cos(raan) + z1 * Math.sin(raan);
  const z2 = -x0 * Math.sin(raan) + z1 * Math.cos(raan);
  return new THREE.Vector3(x2, y1, z2);
}

function orbitNormal(ref) {
  const a = orbitPosition(ref, 0);
  const b = orbitPosition(ref, Math.PI / 2);
  return new THREE.Vector3().crossVectors(a, b).normalize();
}

function webglSupported() {
  try {
    const probe = document.createElement("canvas");
    return !!(
      probe.getContext("webgl2") ||
      probe.getContext("webgl") ||
      probe.getContext("experimental-webgl")
    );
  } catch (_) {
    return false;
  }
}

function failedGlobe(err) {
  return {
    ready: Promise.reject(err),
    setRefs() {},
    highlight() {},
    flyTo() {},
    wideShot() {},
    setPaused() {},
    resize() {},
    dispose() {},
  };
}

export function createMoonGlobe(canvas, opts = {}) {
  const interactive = opts.interactive !== false;
  const flyStep = opts.flyStep ?? 0.035;
  const zoomIn = opts.zoomIn ?? 0.94;
  const pinScale = opts.pinScale ?? 0.028;

  if (!webglSupported()) {
    return failedGlobe(new Error("WebGL unavailable"));
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
  } catch (err) {
    return failedGlobe(err);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, interactive ? 1.5 : 1.25));
  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(interactive ? 42 : 38, 1, 0.08, 40);
  camera.position.set(0.45, 0.12, CAM_DIST * (interactive ? 1 : 1.38));
  const lookTarget = new THREE.Vector3();

  const controls = interactive ? new OrbitControls(camera, renderer.domElement) : null;
  if (controls) {
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.58;
    controls.maxDistance = 12;
    controls.rotateSpeed = 0.55;
    controls.target.set(0, 0, 0);
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.07));
  const sun = new THREE.DirectionalLight(0xfff3e4, 3.35);
  sun.position.set(5.1, 0.85, 2.2);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x6b7380, 0.08);
  fill.position.set(-3.4, -0.6, -2.4);
  scene.add(fill);

  const segsW = opts.segmentsW || (interactive ? 128 : 80);
  const segsH = opts.segmentsH || (interactive ? 64 : 40);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS, segsW, segsH),
    new THREE.MeshStandardMaterial({
      color: 0x7a7670,
      roughness: 1,
      metalness: 0,
    })
  );
  scene.add(moon);

  const pins = new Map();
  const pinGroup = new THREE.Group();
  scene.add(pinGroup);
  const orbits = new Map();
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);
  const selectRing = new THREE.Mesh(
    new THREE.RingGeometry(0.05, 0.068, 64),
    new THREE.MeshBasicMaterial({
      color: 0xf0f1ea,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
  selectRing.visible = false;
  selectRing.renderOrder = 8;
  scene.add(selectRing);
  const raycaster = new THREE.Raycaster();
  raycaster.params.Mesh = { threshold: 0.08 };
  raycaster.params.Line = { threshold: 0.04 };
  const pointer = new THREE.Vector2();
  const tip = canvas.parentElement.querySelector("#moon-tip");

  function fmtCoord(ref) {
    const ns = ref.lat < 0 ? "S" : "N";
    const ew = ref.lon < 0 ? "W" : "E";
    return (
      Math.abs(ref.lat).toFixed(2) +
      "°" +
      ns +
      " · " +
      Math.abs(ref.lon).toFixed(2) +
      "°" +
      ew
    );
  }

  function fmtOrbit(ref) {
    const loc = locale();
    const inc = ref.inclinacion != null ? "i = " + Number(ref.inclinacion).toLocaleString(loc) + "°" : "";
    let alt = "";
    if (ref.perilune_km != null && ref.apolune_km != null) {
      const span =
        ref.perilune_km.toLocaleString(loc) + " × " + ref.apolune_km.toLocaleString(loc);
      alt = ref.radio_selenocentrico
        ? t("moon.orbit.radius", { v: span })
        : span + " km";
    } else if (ref.altitud_km != null) {
      alt = t("moon.orbit.altitude", { v: ref.altitud_km });
    }
    return [inc, alt, refText(ref, "periodo")].filter(Boolean).join(" · ");
  }

  function setText(sel, text, hideIfEmpty) {
    const el = tip && tip.querySelector(sel);
    if (!el) return;
    el.textContent = text || "";
    if (hideIfEmpty) el.hidden = !text;
  }

  function setFuente(ref) {
    const el = tip && tip.querySelector(".moon-tip-fuente");
    if (!el) return;
    const label = refText(ref, "fuente");
    const url = refFuenteUrl(ref);
    el.replaceChildren();
    if (!label) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    // Rebuild "fuente: …" / "source: …" with an optional open-source link.
    const prefixLabel = getLang() === "en" ? "source: " : "fuente: ";
    el.appendChild(document.createTextNode(prefixLabel));
    if (url) {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = label;
      el.appendChild(a);
    } else {
      el.appendChild(document.createTextNode(label));
    }
  }

  let tipPinned = false;
  let tipHideTimer = 0;

  function placeTip(clientX, clientY) {
    if (!tip) return;
    const stage = canvas.parentElement.getBoundingClientRect();
    let left = clientX - stage.left + 12;
    let top = clientY - stage.top + 14;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    if (left + tw > stage.width - 8) left = stage.width - tw - 8;
    if (top + th > stage.height - 8) top = stage.height - th - 8;
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  function hideTip() {
    if (tipPinned) return;
    if (tip) {
      tip.hidden = true;
      tip.classList.remove("is-pinned");
    }
    renderer.domElement.style.cursor = "grab";
  }

  function unpinTip() {
    tipPinned = false;
    if (tip) tip.classList.remove("is-pinned");
    hideTip();
  }

  function showTip(ref, clientX, clientY, pinned) {
    if (!tip || !ref) return;
    if (pinned) {
      tipPinned = true;
      tip.classList.add("is-pinned");
    } else if (tipPinned) {
      return;
    }
    const kicker =
      ref.kind === "mision"
        ? ref.tripulada
          ? t("moon.kind.crew.lc")
          : t("moon.kind.uncrewed.lc")
        : ref.kind === "orbita"
          ? t("moon.kind.orbita.lc")
          : ref.kind === "dato"
            ? t("moon.kind.dato.lc")
            : t("moon.kind.lugar.lc");
    setText(".moon-tip-kicker", kicker, true);
    const displayName = refText(ref, "name") || ref.name;
    const title =
      (ref.kind === "mision" || ref.kind === "dato") && ref.anio
        ? displayName + " · " + ref.anio
        : displayName;
    tip.querySelector(".moon-tip-name").textContent = title;
    tip.querySelector(".moon-tip-tipo").textContent = t("moon.tip.type", { v: refText(ref, "tipo") });
    const coordEl = tip.querySelector(".moon-tip-coord");
    if (ref.kind === "orbita") {
      coordEl.textContent = fmtOrbit(ref);
    } else {
      coordEl.textContent = fmtCoord(ref);
    }
    const agencyLabel = refText(ref, "agencia") || ref.agencia;
    const agencia = agencyLabel ? t("moon.tip.agency", { v: agencyLabel }) : "";
    setText(".moon-tip-agencia", agencia, true);
    let misiones = "";
    if (ref.kind === "orbita") {
      misiones = ref.misiones
        ? t("moon.tip.missions", { v: refText(ref, "misiones") })
        : t("moon.tip.orbitClass");
    }
    setText(".moon-tip-misiones", misiones, true);
    const origenEl = tip.querySelector(".moon-tip-origen");
    origenEl.textContent = refText(ref, "origen") ? t("moon.tip.origin", { v: refText(ref, "origen") }) : "";
    origenEl.hidden = !refText(ref, "origen");
    setFuente(ref);
    setText(".moon-tip-detalle", refText(ref, "detalle") || "", true);
    placeTip(clientX, clientY);
    renderer.domElement.style.cursor = "pointer";
  }

  function hitRef(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const pinHits = raycaster.intersectObjects(pinGroup.children, true);
    if (pinHits.length) {
      const moonHits = raycaster.intersectObject(moon);
      if (!(moonHits.length && moonHits[0].distance < pinHits[0].distance - 0.01)) {
        let obj = pinHits[0].object;
        while (obj && obj.userData.i == null) obj = obj.parent;
        if (obj) return pins.get(obj.userData.i)?.ref || null;
      }
    }

    const orbitHits = raycaster.intersectObjects(orbitGroup.children, true);
    if (orbitHits.length) {
      let obj = orbitHits[0].object;
      while (obj && obj.userData.i == null) obj = obj.parent;
      if (obj) return orbits.get(obj.userData.i)?.ref || null;
    }
    return null;
  }

  const loader = new THREE.TextureLoader();
  let pinTex = null;
  const moonMap = opts.moonMap || "assets/moon-hi.jpg";
  const pinMap = opts.pinMap || "assets/mark.png?v=5";
  const demMap = opts.demMap || "assets/moon-dem.png";
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function applyColor(tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    moon.material.map = tex;
    moon.material.bumpMap = tex;
    moon.material.bumpScale = 0.02;
    moon.material.color.set(0xffffff);
    moon.material.needsUpdate = true;
    canvas.parentElement?.classList.add("is-ready");
  }

  function loadTexture(url) {
    return new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, () => reject(new Error("Texture failed: " + url)));
    });
  }

  const colorReady = loadTexture(moonMap).then((tex) => {
    applyColor(tex);
  });

  const demReady =
    opts.dem === false
      ? Promise.resolve()
      : loadTexture(demMap).then((tex) => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.anisotropy = Math.min(4, maxAniso);
          moon.material.displacementMap = tex;
          moon.material.displacementScale = 0.05;
          moon.material.displacementBias = -0.018;
          moon.material.needsUpdate = true;
        });

  const pinReady = loadTexture(pinMap).then((tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.premultiplyAlpha = false;
    tex.needsUpdate = true;
    pinTex = tex;
  });

  const assetsReady = Promise.all([colorReady, demReady, pinReady]);

  let fly = null;
  let selected = null;
  let raf = 0;

  let viewW = 0;
  let viewH = 0;
  function sizeToStage() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (w < 8 || h < 8) return;
    if (w === viewW && h === viewH) return;
    viewW = w;
    viewH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function makePin(ref) {
    const group = new THREE.Group();
    const vis = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: pinTex,
        color: 0xde7a93,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        depthTest: true,
        sizeAttenuation: true,
        toneMapped: false,
      })
    );
    vis.center.set(0.5, 0.5);
    vis.scale.setScalar(pinScale);
    vis.renderOrder = 10;
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    group.add(vis);
    group.add(hit);
    group.position.copy(latLonToVec3(ref.lat, ref.lon, RADIUS + 0.038));
    group.userData.i = ref.i;
    vis.userData.i = ref.i;
    hit.userData.i = ref.i;
    group.userData.vis = vis;
    group.userData.kind = ref.kind;
    return group;
  }

  function placeSelectRing(ref) {
    if (!ref || ref.kind === "orbita") {
      selectRing.visible = false;
      return;
    }
    const n = latLonToVec3(ref.lat, ref.lon, 1).normalize();
    selectRing.position.copy(n.clone().multiplyScalar(RADIUS + 0.014));
    selectRing.lookAt(0, 0, 0);
    selectRing.visible = true;
  }

  function makeOrbit(ref) {
    const n = 160;
    const pts = [];
    for (let k = 0; k <= n; k++) {
      pts.push(orbitPosition(ref, (k / n) * Math.PI * 2));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, n, 0.012, 6, true),
      new THREE.MeshBasicMaterial({
        color: 0xde7a93,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    tube.userData.i = ref.i;
    const group = new THREE.Group();
    group.add(tube);
    group.userData.i = ref.i;
    group.userData.tube = tube;
    return group;
  }

  let pendingRefs = null;

  function setRefs(list) {
    if (!pinTex) {
      pendingRefs = list;
      return;
    }
    pinGroup.clear();
    orbitGroup.clear();
    pins.clear();
    orbits.clear();
    list.forEach((ref) => {
      if (ref.kind === "orbita") {
        const mesh = makeOrbit(ref);
        orbits.set(ref.i, { ref, mesh });
        orbitGroup.add(mesh);
      } else {
        const mesh = makePin(ref);
        pins.set(ref.i, { ref, mesh });
        pinGroup.add(mesh);
      }
    });
    highlight(selected);
  }

  function highlight(i) {
    selected = i;
    const hasSel = i != null;
    pins.forEach((entry, key) => {
      const vis = entry.mesh.userData.vis;
      if (!vis) return;
      const on = key === i;
      vis.scale.setScalar(on ? pinScale * 1.85 : pinScale);
      vis.material.color.setHex(on ? 0xf0f1ea : 0xde7a93);
      vis.material.opacity = on ? 1 : hasSel ? 0.34 : 0.88;
      vis.renderOrder = on ? 14 : 10;
    });
    orbits.forEach((entry, key) => {
      const tube = entry.mesh.userData.tube;
      const on = key === i;
      tube.material.color.setHex(on ? 0xf0f1ea : 0xde7a93);
      tube.material.opacity = on ? 0.95 : hasSel ? 0.22 : 0.38;
    });
    const picked = (hasSel && pins.get(i)?.ref) || (hasSel && orbits.get(i)?.ref) || null;
    placeSelectRing(picked);
  }

  function flyTo(ref) {
    if (!ref) return;
    highlight(ref.i);
    if (ref.kind === "orbita") {
      const { apoR } = visualRadii(ref);
      const nrm = orbitNormal(ref);
      if (nrm.lengthSq() < 0.01) nrm.set(0, 1, 0);
      const dest = nrm.multiplyScalar(Math.max(apoR * 2.35, CAM_DIST * 0.9));
      fly = {
        from: camera.position.clone(),
        to: dest,
        t: 0,
      };
      lookAt(0, 0, 0);
      return;
    }
    const look = latLonToVec3(ref.lat, ref.lon, RADIUS);
    const dest = look.clone().normalize().multiplyScalar(CAM_DIST * zoomIn);
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(worldUp, dest);
    if (right.lengthSq() < 0.001) right.set(1, 0, 0);
    right.normalize();
    const camUp = new THREE.Vector3().crossVectors(dest, right).normalize();
    dest.add(camUp.multiplyScalar(Math.abs(ref.lat) > 60 ? 0.02 : -0.06));
    fly = {
      from: camera.position.clone(),
      to: dest,
      t: 0,
      look,
    };
    lookAt(look.clone().multiplyScalar(0.04));
  }

  function lookAt(x, y, z) {
    if (x && typeof x === "object") lookTarget.copy(x);
    else lookTarget.set(x, y, z);
    if (controls) controls.target.copy(lookTarget);
  }

  function wideShot() {
    highlight(null);
    fly = {
      from: camera.position.clone(),
      to: new THREE.Vector3(0.45, 0.12, CAM_DIST * 1.38),
      t: 0,
    };
    lookAt(0, 0, 0);
  }

  let paused = false;

  function setPaused(next) {
    paused = !!next;
    if (!paused && !raf) tick();
  }

  function tick() {
    if (paused) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
    if (fly) {
      fly.t = Math.min(1, fly.t + flyStep);
      const e = 1 - Math.pow(1 - fly.t, 3);
      camera.position.lerpVectors(fly.from, fly.to, e);
      if (fly.t >= 1) fly = null;
    } else if (!interactive) {
      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.00135);
    }
    if (controls) controls.update();
    else camera.lookAt(lookTarget);
    renderer.render(scene, camera);
  }

  if (interactive) {
    renderer.domElement.addEventListener("pointermove", (e) => {
      if (tipPinned) return;
      const ref = hitRef(e);
      if (ref) showTip(ref, e.clientX, e.clientY, false);
      else hideTip();
    });
    renderer.domElement.addEventListener("pointerleave", () => {
      clearTimeout(tipHideTimer);
      tipHideTimer = setTimeout(() => {
        if (tip && tip.matches(":hover")) return;
        hideTip();
      }, 180);
    });
    if (tip) {
      tip.addEventListener("pointerenter", () => clearTimeout(tipHideTimer));
      tip.addEventListener("pointerleave", () => {
        if (!tipPinned) hideTip();
      });
    }
    renderer.domElement.addEventListener("pointerdown", (e) => {
      const ref = hitRef(e);
      if (ref) {
        showTip(ref, e.clientX, e.clientY, true);
        flyTo(ref);
        canvas.dispatchEvent(new CustomEvent("pehuer-pick", { detail: ref, bubbles: true }));
      } else {
        unpinTip();
      }
    });
  }

  const ro = new ResizeObserver(() => sizeToStage());
  ro.observe(canvas.parentElement);

  sizeToStage();
  if (opts.autoStart !== false) tick();
  assetsReady
    .then(() => {
      canvas.parentElement?.classList.add("is-ready");
      if (pendingRefs) setRefs(pendingRefs);
    })
    .catch(() => {});

  function pinTip(ref) {
    if (!ref || !tip || !canvas.parentElement) return;
    const stage = canvas.parentElement.getBoundingClientRect();
    // Anchor the pinned tip in the upper-right of the stage so source links stay reachable.
    const x = stage.left + Math.min(stage.width - 24, stage.width * 0.62);
    const y = stage.top + 24;
    showTip(ref, x, y, true);
  }

  return {
    ready: assetsReady,
    setRefs,
    highlight,
    flyTo,
    pinTip,
    unpinTip,
    wideShot,
    setPaused,
    resize: sizeToStage,
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      if (controls) controls.dispose();
      renderer.dispose();
      canvas.parentElement?.classList.remove("is-ready");
    },
  };
}
