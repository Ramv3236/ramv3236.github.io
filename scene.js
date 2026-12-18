/* ============================================================
   Ram Varma — 3D stage
   Ram (Blender avatar) + Orbit (robot sidekick), floating reel ring,
   particles, mouse tracking, blinking, section-driven choreography.
   ============================================================ */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("stage");
const loaderEl = document.getElementById("loader");
const loaderBar = document.getElementById("loaderBar");
const loaderTc = document.getElementById("loaderTc");
const bubble = document.getElementById("bubble");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hideLoader = () => loaderEl.classList.add("done");
setTimeout(hideLoader, 15000); // never block the page

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) {
  console.warn("WebGL unavailable", e); canvas.remove(); hideLoader(); throw e;
}
const isMobile = () => innerWidth < 860;
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.6 : 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 100);
const CAM_Z = 10;
camera.position.set(0, 0, CAM_Z);

// lights
scene.add(new THREE.HemisphereLight(0xfff4ea, 0x1d1630, 0.7));
const key = new THREE.DirectionalLight(0xffe2cc, 2.4); key.position.set(-4, 5, 6); scene.add(key);
const rimL = new THREE.DirectionalLight(0xff6a2a, 2.2); rimL.position.set(-6, 2, -4); scene.add(rimL);
const rimR = new THREE.DirectionalLight(0x8b5cf6, 2.6); rimR.position.set(6, 3, -3); scene.add(rimR);
const fill = new THREE.PointLight(0x46f0e6, 6, 12, 2); fill.position.set(3, -1, 4); scene.add(fill);

/* ---------------------------------------------------------- helpers */
const halfH = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z; // visible half height at z=0
const ndcToWorld = (x, y) => new THREE.Vector3(x * halfH() * camera.aspect, y * halfH(), 0);
const damp = (a, b, k, dt) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-k * dt));
const rand = (a, b) => a + Math.random() * (b - a);

function radialTexture(inner, outer) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const dotTex = radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)");

/* ---------------------------------------------------------- loading */
const manager = new THREE.LoadingManager();
let fakeTc = 0;
manager.onProgress = (url, done, total) => {
  const p = done / total; loaderBar.style.width = (p * 100).toFixed(0) + "%";
  fakeTc += 7; loaderTc.textContent = `00:00:${String(Math.floor(fakeTc / 24) % 60).padStart(2, "0")}:${String(fakeTc % 24).padStart(2, "0")}`;
};
const draco = new DRACOLoader(manager).setDecoderPath("vendor/three/addons/libs/draco/gltf/");
const gltfLoader = new GLTFLoader(manager).setDRACOLoader(draco);
const texLoader = new THREE.TextureLoader(manager);
const loadGLB = url => new Promise((res, rej) => gltfLoader.load(url, res, undefined, rej));

/* ---------------------------------------------------------- character factory */
function makeCharacter(gltf, glowColor) {
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  const inner = new THREE.Group(), wrap = new THREE.Group(), tilt = new THREE.Group();
  inner.add(model);
  model.position.sub(center);                      // centre model at origin
  inner.scale.setScalar(1 / size.y);               // height = 1 unit
  tilt.add(inner); wrap.add(tilt); scene.add(wrap);
  // floor glow
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: radialTexture(glowColor, "rgba(0,0,0,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.5; wrap.add(glow);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: radialTexture("rgba(0,0,0,.55)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.495; wrap.add(shadow);

  const meshes = []; model.traverse(o => { if (o.isMesh) { meshes.push(o); o.frustumCulled = false; } });
  const mixer = new THREE.AnimationMixer(model);
  const actions = {}; gltf.animations.forEach(c => actions[c.name] = mixer.clipAction(c));
  const ch = { model, wrap, tilt, inner, glow, meshes, mixer, actions, current: null, after: null,
    pos: new THREE.Vector3(3, -6, 0), h: 0.01, ry: 0 };
  mixer.addEventListener("finished", e => { if (e.action === ch.current && ch.after) play(ch, ch.after); });
  return ch;
}
function play(ch, name, { once = false, after = "Idle", fade = 0.35 } = {}) {
  const a = ch.actions[name]; if (!a) return;
  if (ch.current === a && !once) return;
  a.reset(); a.enabled = true; a.setEffectiveTimeScale(1); a.setEffectiveWeight(1);
  a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
  if (ch.current && ch.current !== a) a.crossFadeFrom(ch.current, fade, false);
  a.play(); ch.current = a; ch.after = once ? after : null;
}

/* ---------------------------------------------------------- layouts (NDC x,y = model centre, h = fraction of viewport height) */
const L = {
  desk: {
    hero:     { ram: { x: .56, y: -.07, h: .74, ry: -.28 }, orbit: { x: .84, y: .34, h: .28, ry: -.55 } },
    workflow: { ram: { x: .92, y: -.66, h: .24, ry: -.6 },  orbit: { anchor: ".orbit-space", h: .62, ry: -.35 } },
    contact:  { ram: { x: .50, y: -.10, h: .78, ry: -.32 }, orbit: { x: .84, y: .32, h: .28, ry: -.6 } },
    rest:     { ram: { x: .89, y: -.64, h: .28, ry: -.6 },  orbit: { x: .77, y: -.44, h: .13, ry: -.5 } },
  },
  mob: {
    hero:     { ram: { x: -.1, y: .47, h: .40, ry: .15 }, orbit: { x: .58, y: .62, h: .16, ry: -.4 } },
    workflow: { ram: { x: .80, y: -.74, h: .19, ry: -.5 }, orbit: { anchor: ".orbit-space", h: .38, ry: -.2 } },
    contact:  { ram: { x: .72, y: -.70, h: .24, ry: -.5 }, orbit: { x: .45, y: -.66, h: .12, ry: -.3 } },
    rest:     { ram: { x: .80, y: -.74, h: .19, ry: -.5 }, orbit: { x: .52, y: -.72, h: .09, ry: -.3 } },
  },
};
function targetFor(who, section) {
  const set = isMobile() ? L.mob : L.desk;
  let t = (set[section] || set.rest)[who];
  if (t.anchor) {
    const el = document.querySelector(t.anchor), r = el?.getBoundingClientRect();
    if (!r || r.bottom < innerHeight * .15 || r.top > innerHeight * .85) t = set.rest[who];
    else {
      const cx = (r.left + r.width / 2) / innerWidth * 2 - 1, cy = -((r.top + r.height / 2) / innerHeight * 2 - 1);
      t = { x: cx, y: cy, h: Math.min(t.h, r.height / innerHeight * .95), ry: t.ry };
    }
  }
  if (section === "hero") { // ride up with the hero as it scrolls away
    const p = window.__heroProgress || 0;
    t = { ...t, y: t.y + p * 1.2 };
  }
  return t;
}

/* ---------------------------------------------------------- state */
const pointer = new THREE.Vector2(0, 0), pointerSmooth = new THREE.Vector2();
let pointerPx = { x: innerWidth / 2, y: innerHeight / 2 }, hasPointer = false;
let section = "hero";
let ram, orbit, ring, particles;
const clock = new THREE.Clock();

/* ---------------------------------------------------------- floating reel ring (hero) */
function buildRing() {
  const vids = (window.SITE_DATA?.videos || []).filter(v => !v.wide).slice(0, 10);
  const group = new THREE.Group(); scene.add(group);
  const spin = new THREE.Group(); group.add(spin);
  const n = vids.length, frames = [];
  const fh = 0.30, fw = fh * 9 / 16, R = 0.78;
  const plane = new THREE.PlaneGeometry(fw, fh), border = new THREE.PlaneGeometry(fw * 1.07, fh * 1.04);
  vids.forEach((v, i) => {
    const tex = texLoader.load(`assets/${v.src}.jpg`); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const a = (i / n) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(Math.sin(a) * R, Math.sin(a * 2) * 0.06, Math.cos(a) * R);
    holder.rotation.y = a;
    const pic = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }));
    const edge = new THREE.Mesh(border, new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8b5cf6 : 0xff5a1f, side: THREE.DoubleSide, transparent: true, opacity: .9 }));
    edge.position.z = -0.002;
    holder.add(edge, pic); spin.add(holder);
    pic.userData = { video: v, holder }; frames.push(pic);
  });
  group.rotation.x = 0.16;
  return { group, spin, frames, vel: reduceMotion ? 0 : 0.18, drag: null, opacity: 1 };
}

/* ---------------------------------------------------------- particles */
function buildParticles() {
  const count = isMobile() ? 220 : 520;
  const g = new THREE.BufferGeometry(), pos = new Float32Array(count * 3), col = new Float32Array(count * 3), spd = new Float32Array(count);
  const palette = [new THREE.Color(0xff5a1f), new THREE.Color(0x8b5cf6), new THREE.Color(0x46f0e6), new THREE.Color(0xede7da)];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = rand(-9, 9); pos[i * 3 + 1] = rand(-5, 5); pos[i * 3 + 2] = rand(-6, 2);
    const c = palette[i % 4]; col.set([c.r, c.g, c.b], i * 3); spd[i] = rand(.05, .25);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 0.06, map: dotTex, vertexColors: true, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(g, m); scene.add(pts);
  return { pts, spd };
}

/* ---------------------------------------------------------- ram-specific rig bits */
function rigRam(ch) {
  const get = n => ch.model.getObjectByName(n);
  ch.head = get("Head");
  ch.eyes = ["EyeL", "EyeR"].map(get).filter(Boolean);
  ch.pupils = ["PupilL", "PupilR"].map(get).filter(Boolean).map(o => ({ o, rest: o.position.clone() }));
  ch.brows = ["BrowL", "BrowR"].map(get).filter(Boolean).map(o => ({ o, rest: o.position.clone() }));
  const rec = get("RecLight"); ch.rec = rec?.material;
  if (ch.rec) { ch.rec = ch.rec.clone(); rec.material = ch.rec; }
  const beard = get("Beard"); if (beard) beard.visible = false;
  ch.headRot = new THREE.Vector2();
  ch.blinkT = rand(1.5, 3.5); ch.blink = 0;
}
function rigOrbit(ch) {
  const get = n => ch.model.getObjectByName(n);
  ch.optics = ["OpticL", "OpticR"].map(get).filter(Boolean).map(o => ({ o, rest: o.scale.clone() }));
  ch.beacon = get("Beacon"); ch.beaconRest = ch.beacon?.scale.clone();
  ch.blinkT = rand(2, 4); ch.blink = 0;
}

/* ---------------------------------------------------------- speech bubble */
const lines = {
  hero:      ["ram", "Hey, I'm Ram 👋 — editor, designer, AI filmmaker."],
  showreel:  ["ram", "52 seconds. Every frame earned its place."],
  reels:     ["ram", "Hover a reel for a preview — click for sound."],
  work:      ["ram", "Click any project to flip through every slide."],
  workflow:  ["orbit", "Beep boop! ChatGPT, Claude, Higgsfield & Google Flow — my AI crew."],
  youtube:   ["ram", "Telugu finance explainers + my kids' cartoon channel."],
  instagram: ["ram", "These clinic reels pulled 25k+ views."],
  about:     ["ram", "From a chef's knife to Premiere Pro."],
  contact:   ["ram", "Let's cut something together!"],
};
const ramClicks = ["Ha! That tickles.", "Rolling… and ACTION! 🎬", "Want an edit like that? Scroll down!", "I shot this whole site on 24fps. Kidding.", "Cut! Print it. ✂️"];
const orbitClicks = ["Beep! 🤖", "Rendering happiness… 100%", "I do the prompts, Ram does the taste.", "Boop boop — dance break!", "Beacon online ✨"];
let bubbleWho = null, bubbleTimer = 0;
function say(who, text, secs = 4) {
  bubble.textContent = text; bubbleWho = who; bubbleTimer = secs;
  bubble.classList.add("show");
}
function placeBubble(dt) {
  if (!bubbleWho) return;
  bubbleTimer -= dt;
  if (bubbleTimer <= 0) { bubble.classList.remove("show"); if (bubbleTimer < -0.5) bubbleWho = null; }
  const ch = bubbleWho === "orbit" ? orbit : ram; if (!ch) return;
  const p = ch.wrap.position.clone(); p.y += ch.h * 0.47; p.x += ch.h * 0.12;
  p.project(camera);
  let x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight - bubble.offsetHeight - 6;
  x = Math.min(Math.max(x, 10), innerWidth - bubble.offsetWidth - 10); y = Math.max(y, 70);
  bubble.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}

/* ---------------------------------------------------------- section choreography */
function onSection(id) {
  section = id;
  if (!ram) return;
  if (id === "hero") { play(ram, "Wave", { once: true }); play(orbit, "Hello", { once: true }); }
  else if (id === "workflow") { play(orbit, "Dance"); play(ram, "Idle"); }
  else if (id === "contact") { play(ram, "Wave", { once: true }); play(orbit, "Jump", { once: true }); }
  else { play(ram, "Idle"); play(orbit, "Idle"); }
  const l = lines[id]; if (l) say(l[0], l[1], 4.5);
}
addEventListener("site:section", e => onSection(e.detail.id));

/* ---------------------------------------------------------- pointer + picking */
const ray = new THREE.Raycaster();
const interactive = "a,button,video,iframe,input,textarea,select,.reel,.card,.yt-frame,.ig-frame,.chip,.lightbox,.modal,.page-card,label";
addEventListener("pointermove", e => {
  hasPointer = true; pointerPx = { x: e.clientX, y: e.clientY };
  pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1));
  if (ring?.drag) {
    const dx = e.clientX - ring.drag.x; ring.drag.x = e.clientX;
    ring.spin.rotation.y += dx * 0.006; ring.drag.v = dx * 0.006 / Math.max(1 / 120, ring.drag.dt || 1 / 60);
  }
}, { passive: true });
function pick(objs) {
  ray.setFromCamera(new THREE.Vector2(pointerPx.x / innerWidth * 2 - 1, -(pointerPx.y / innerHeight * 2 - 1)), camera);
  return ray.intersectObjects(objs, false)[0];
}
addEventListener("pointerdown", e => {
  pointerPx = { x: e.clientX, y: e.clientY };
  if (!ring || ring.opacity < .3 || e.target.closest(interactive)) return;
  if (pick([...ram.meshes, ...orbit.meshes])) return;
  ring.drag = { x: e.clientX, x0: e.clientX, v: 0, t: performance.now() };
}, { passive: true });
addEventListener("pointerup", e => {
  if (!ring?.drag) return;
  const moved = Math.abs(e.clientX - ring.drag.x0); ring.vel = THREE.MathUtils.clamp(ring.drag.v, -3, 3) || ring.vel; ring.drag = null;
  if (moved < 6) { // treat as click on a frame
    const hit = ring.opacity > .3 && pick(ring.frames);
    if (hit) { const v = hit.object.userData.video; window.openVideo?.(`assets/${v.src}.mp4`, `${v.cat} — ${v.title}`, v.wide); }
  }
});
addEventListener("click", e => {
  if (!ram || e.target.closest(interactive)) return;
  pointerPx = { x: e.clientX, y: e.clientY };
  const hit = pick([...ram.meshes, ...orbit.meshes]); if (!hit) return;
  const isOrbit = orbit.meshes.includes(hit.object);
  if (isOrbit) { play(orbit, Math.random() < .5 ? "Jump" : "Dance", { once: true }); say("orbit", orbitClicks[Math.floor(Math.random() * orbitClicks.length)], 3); }
  else { play(ram, Math.random() < .6 ? "Jump" : "Wave", { once: true }); say("ram", ramClicks[Math.floor(Math.random() * ramClicks.length)], 3); }
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.6 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
});
let videoOpen = false;
addEventListener("site:video", e => { videoOpen = e.detail.open; });

/* ---------------------------------------------------------- per-frame updates */
function placeChar(ch, who, dt) {
  const t = targetFor(who, section);
  const hWorld = t.h * halfH() * 2;
  const p = ndcToWorld(t.x, t.y);
  const k = 4.2;
  ch.pos.x = damp(ch.pos.x, p.x, k, dt); ch.pos.y = damp(ch.pos.y, p.y, k, dt);
  ch.h = damp(ch.h, hWorld, k, dt); ch.ry = damp(ch.ry, t.ry, k, dt);
  ch.wrap.position.copy(ch.pos); ch.wrap.scale.setScalar(ch.h);
  // whole-body turn toward the pointer
  const look = hasPointer ? pointerSmooth : new THREE.Vector2();
  const dx = look.x - t.x, dy = look.y - t.y;
  ch.wrap.rotation.y = ch.ry + THREE.MathUtils.clamp(dx * .35, -.5, .5);
  ch.tilt.rotation.x = THREE.MathUtils.clamp(-dy * .08, -.12, .12);
  return { dx, dy };
}

function updateRam(dt, t) {
  const { dx, dy } = placeChar(ram, "ram", dt);
  // head follows the pointer (Head joint is not keyed in any clip)
  const yaw = THREE.MathUtils.clamp(dx * .55, -.6, .6), pitch = THREE.MathUtils.clamp(-dy * .45, -.35, .35);
  ram.headRot.x = damp(ram.headRot.x, pitch, 8, dt); ram.headRot.y = damp(ram.headRot.y, yaw, 8, dt);
  if (ram.head) ram.head.rotation.set(ram.headRot.x, ram.headRot.y, Math.sin(t * .7) * .03);
  ram.pupils.forEach(({ o, rest }) => { o.position.x = rest.x + THREE.MathUtils.clamp(dx, -1, 1) * .02; o.position.y = rest.y + THREE.MathUtils.clamp(dy, -1, 1) * .016; });
  // blink
  ram.blinkT -= dt;
  if (ram.blinkT <= 0) { ram.blink = 0.16; ram.blinkT = rand(2.2, 5) * (Math.random() < .2 ? .25 : 1); }
  if (ram.blink > 0) ram.blink -= dt;
  const lid = ram.blink > 0 ? Math.max(.08, Math.abs(ram.blink - .08) / .08) : 1;
  ram.eyes.forEach(e => e.scale.y = lid);
  // brows lift when hovered
  ram.brows.forEach(({ o, rest }) => o.position.y = damp(o.position.y, rest.y + (ram.hover ? .03 : 0), 10, dt));
  // REC light blinks while you're watching the work
  if (ram.rec) ram.rec.emissiveIntensity = (["showreel", "reels"].includes(section) || videoOpen) ? (Math.sin(t * 6) > 0 ? 4 : .2) : 1.2;
}

function updateOrbit(dt, t) {
  placeChar(orbit, "orbit", dt);
  // hover-float on top of whatever clip is playing
  orbit.inner.position.y = Math.sin(t * 1.6) * .03;
  orbit.blinkT -= dt;
  if (orbit.blinkT <= 0) { orbit.blink = 0.18; orbit.blinkT = rand(2.5, 5); }
  if (orbit.blink > 0) orbit.blink -= dt;
  const helloOn = orbit.current === orbit.actions.Hello && orbit.current.isRunning();
  if (!helloOn) {
    const k = orbit.blink > 0 ? Math.max(.1, Math.abs(orbit.blink - .09) / .09) : (orbit.hover ? 1.15 : 1);
    orbit.optics.forEach(({ o, rest }) => o.scale.set(rest.x, rest.y * k, rest.z));
  }
  if (orbit.beacon) orbit.beacon.scale.copy(orbit.beaconRest).multiplyScalar(1 + Math.sin(t * 4) * .15);
}

function updateRing(dt, t) {
  const showing = section === "hero" ? 1 - (window.__heroProgress || 0) : 0;
  ring.opacity = damp(ring.opacity, showing, 5, dt);
  ring.group.visible = ring.opacity > .02;
  if (!ring.group.visible) return;
  ring.group.position.copy(ram.wrap.position); ring.group.position.z -= ram.h * .1;
  ring.group.scale.setScalar(ram.h * (isMobile() ? 1.0 : .8));
  if (!ring.drag) { ring.spin.rotation.y += ring.vel * dt; ring.vel = damp(ring.vel, reduceMotion ? 0 : .18, 1.2, dt); }
  else ring.drag.dt = dt;
  const wp = new THREE.Vector3();
  ring.frames.forEach(f => {
    f.userData.holder.getWorldPosition(wp);
    const front = wp.z > ram.wrap.position.z + ram.h * .15; // fade frames that pass in front of Ram
    const o = ring.opacity * (front ? .35 : 1);
    f.material.opacity = o; f.parent.children[0].material.opacity = o * .9;
    f.userData.holder.position.y = Math.sin(t * .9 + f.id) * .035;
  });
}

function updateParticles(dt) {
  if (reduceMotion) return;
  const a = particles.pts.geometry.attributes.position, arr = a.array;
  for (let i = 0; i < particles.spd.length; i++) {
    arr[i * 3 + 1] += particles.spd[i] * dt;
    if (arr[i * 3 + 1] > 5) arr[i * 3 + 1] = -5;
  }
  a.needsUpdate = true;
  particles.pts.rotation.y = pointerSmooth.x * .05; particles.pts.rotation.x = -pointerSmooth.y * .03;
}

function hoverCheck() {
  if (!hasPointer || isMobile()) return;
  const hit = pick([...ram.meshes, ...orbit.meshes]);
  const el = document.elementFromPoint(pointerPx.x, pointerPx.y);
  const blocked = el && el.closest(interactive);
  ram.hover = !!(hit && !blocked && ram.meshes.includes(hit.object));
  orbit.hover = !!(hit && !blocked && orbit.meshes.includes(hit.object));
  document.body.classList.toggle("over-char", ram.hover || orbit.hover);
}

let frameN = 0;
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) { clock.getDelta(); return; }
  const dt = Math.min(clock.getDelta(), 1 / 20), t = clock.elapsedTime;
  pointerSmooth.lerp(pointer, 1 - Math.exp(-6 * dt));
  ram.mixer.update(dt); orbit.mixer.update(dt);
  updateRam(dt, t); updateOrbit(dt, t); updateRing(dt, t); updateParticles(dt);
  if (++frameN % 3 === 0) hoverCheck();
  placeBubble(dt);
  renderer.render(scene, camera);
}

/* ---------------------------------------------------------- boot */
(async () => {
  try {
    const [ramG, orbG] = await Promise.all([loadGLB("assets/model/ram_avatar.glb"), loadGLB("assets/model/orbit.glb")]);
    ram = makeCharacter(ramG, "rgba(255,110,40,.55)"); rigRam(ram);
    orbit = makeCharacter(orbG, "rgba(139,92,246,.6)"); rigOrbit(orbit);
    ring = buildRing(); particles = buildParticles();
    section = window.__currentSection?.() || "hero";
    play(ram, "Idle"); play(orbit, "Idle");
    tick();
    setTimeout(() => {
      hideLoader();
      onSection(section);
    }, 350);
    window.__stage = { scene, camera, renderer, ram, orbit, ring, play, tickOnce: () => { const dt = 1 / 30; ram.mixer.update(dt); orbit.mixer.update(dt); updateRam(dt, 0); updateOrbit(dt, 0); updateRing(dt, 0); renderer.render(scene, camera); } };
  } catch (err) {
    console.error("3D scene failed", err); hideLoader(); canvas.style.display = "none";
  }
})();
