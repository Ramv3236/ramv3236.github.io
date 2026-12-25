/* ============================================================
   Ram Varma, 3D stage
   Ram floats in front of his name. Scrolling sends his work flying past.
   Orbit appears in Workflow; both come back for Contact.
   ============================================================ */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("stage"), bubble = document.getElementById("bubble"), tag = document.getElementById("cursorTag");
const hero = document.getElementById("hero"), contact = document.getElementById("contact"), orbitSpace = document.getElementById("orbitSpace"), workflow = document.getElementById("workflow");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = () => innerWidth < 760;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { canvas.remove(); document.documentElement.classList.add("no-3d"); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
const CAM_Z = 10, camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
camera.position.z = CAM_Z;
scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8ee, 0.75));
const key = new THREE.DirectionalLight(0xffffff, 1.85); key.position.set(-4, 6, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xa48bff, 1.6); rim.position.set(6, 2, -4); scene.add(rim);

const HH = Math.tan(THREE.MathUtils.degToRad(15)) * CAM_Z; // half the visible height at z = 0
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.6 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener("resize", resize); resize();
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rand = (a, b) => a + Math.random() * (b - a);

/* -------------------------------------------------------- characters */
const gltf = new GLTFLoader();
function character(g, height) {
  const model = g.scene, box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const inner = new THREE.Group(), wrap = new THREE.Group();
  model.position.sub(c); inner.add(model); inner.scale.setScalar(height / s.y); wrap.add(inner); wrap.visible = false; scene.add(wrap);
  const meshes = [], bones = {};
  model.traverse(o => { if (o.isMesh) { meshes.push(o); o.frustumCulled = false; } bones[o.name] = o; });
  return { model, wrap, inner, meshes, bones, clips: g.animations, grow: 0 };
}
let ram, orbit, mixer, actions = {}, current;
function play(name, once) {
  const a = actions[name]; if (!a || (a === current && !once)) return;
  a.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
  if (current && current !== a) a.crossFadeFrom(current, .35, false);
  a.play(); current = a;
}
/* Joint angles are given in the model's own axes (x right, y up, z forward),
   measured from the standing rest pose, so poses read the same for every joint. */
const JOINT = { Spine: "Spine", Chest: "Spine2", Neck: "Neck", Head: "Head", EyeL: "LEye", EyeR: "REye",
  ShoulderL: "L_UpperArm", ElbowL: "L_Forearm", HandL: "L_Hand", ShoulderR: "R_UpperArm", ElbowR: "R_Forearm", HandR: "R_Hand",
  LegL: "L_Thigh", KneeL: "L_Calf", FootL: "L_Foot", LegR: "R_Thigh", KneeR: "R_Calf", FootR: "R_Foot" };
const E = new THREE.Euler(), Q = new THREE.Quaternion();
function rigRam() {
  ram.model.updateMatrixWorld(true);
  const base = ram.model.getWorldQuaternion(new THREE.Quaternion()).invert();
  ram.j = {};
  for (const k in JOINT) {
    const o = ram.bones["Bip01_" + JOINT[k]], up = base.clone().multiply(o.parent.getWorldQuaternion(new THREE.Quaternion()));
    ram.j[k] = { o, up, down: up.clone().invert().normalize(), rest: o.quaternion.clone() };
  }
  // finger joints: each remembers its rest pose and the hinge axis that closes the hand
  ram.fingers = [];
  for (const side of ["L", "R"]) for (let f = 1; f <= 4; f++) ["", "1", "2"].forEach((seg, k) => {
    const o = ram.bones[`Bip01_${side}_Finger${f}${seg}`]; if (!o) return;
    const up = base.clone().multiply(o.parent.getWorldQuaternion(new THREE.Quaternion())), at = o.getWorldPosition(new THREE.Vector3());
    const hand = ram.bones[`Bip01_${side}_Hand`], palm = hand.getWorldPosition(new THREE.Vector3());
    const a = ram.bones[`Bip01_${side}_Finger1`].getWorldPosition(new THREE.Vector3()), b = ram.bones[`Bip01_${side}_Finger4`].getWorldPosition(new THREE.Vector3());
    const hinge = a.sub(b).normalize().applyQuaternion(base); // knuckle line, index to little finger
    ram.fingers.push({ o, side, f, k, up, down: up.clone().invert().normalize(), rest: o.quaternion.clone(), hinge });
  });
  ram.face = ram.meshes.filter(m => m.morphTargetDictionary);
  ram.meshes.forEach(m => { m.material.envMapIntensity = .8; });
  morph("AK_44_MouthSmileLeft", .55); morph("AK_45_MouthSmileRight", .55);
  ram.blinkT = 2; ram.blink = 0;
}
const morph = (n, v) => ram.face.forEach(m => { m.morphTargetInfluences[m.morphTargetDictionary[n]] = v; });
function turn(k, x, y, z) { const j = ram.j[k]; j.o.quaternion.copy(j.down).multiply(Q.setFromEuler(E.set(x, y, z))).multiply(j.up).multiply(j.rest); }

/* close: 0 = open hand, 1 = fist */
function curl(side, close) {
  ram.fingers.forEach(g => { if (g.side !== side) return;
    const v = typeof close === "function" ? close(g.f) : close;
    g.o.quaternion.copy(g.down).multiply(Q.setFromAxisAngle(g.hinge, v * [1.1, 1.35, .9][g.k] * CURL[side])).multiply(g.up).multiply(g.rest); });
}
const CURL = { L: 1, R: -1 };

/* Two poses: falling backwards (hero), waving (contact). [x, y, z] per joint */
const POSE = {
  fall: { Spine: [-.12, .12, -.08], Chest: [-.1, .12, -.08], Neck: [.12, 0, -.06], ShoulderL: [-.2, 0, 1.95], ElbowL: [-.25, 0, .35], HandL: [0, 0, .2], ShoulderR: [-.35, 0, .12], ElbowR: [-.75, 0, .1], HandR: [.25, 0, 0],
          LegL: [-1.2, 0, .3], KneeL: [.95, 0, 0], FootL: [.25, 0, 0], LegR: [-.4, 0, -.16], KneeR: [.85, 0, 0], FootR: [.45, 0, 0] },
  wave: { Spine: [0, 0, .04], Chest: [0, 0, .04], Neck: [0, 0, .04], ShoulderL: [-.15, 0, -.45], ElbowL: [-.6, 0, -.1], HandL: [0, 0, 0], ShoulderR: [-.25, 0, -1.25], ElbowR: [-.35, 0, -1.05], HandR: [0, 0, 0],
          LegL: [-.55, 0, .12], KneeL: [1.05, 0, 0], FootL: [.35, 0, 0], LegR: [.05, 0, -.1], KneeR: [.3, 0, 0], FootR: [.4, 0, 0] },
};
/* Hands are always busy: the high hand waves then opens and closes, the low hand
   reaches after the cursor, and fingers ripple. */
function poseRam(mix, t) {
  let n = 0;
  const still = reduceMotion, cyc = (t % 6.5) / 6.5;
  const wave = still ? 0 : smoothstep(cyc, .02, .12) * (1 - smoothstep(cyc, .42, .54)); // a wave every 6.5 s
  const add = still ? {} : {
    ShoulderL: [Math.sin(t * 1.1) * .12, 0, Math.sin(t * .9) * .16 + look.y * .12 - wave * .15],
    ElbowL: [Math.sin(t * 1.3 + 1) * .16, 0, Math.sin(t * 7) * .38 * wave + Math.sin(t * 1.2) * .1],
    HandL: [Math.sin(t * 1.6) * .22, 0, Math.sin(t * 7 - .7) * .42 * wave + Math.sin(t * 1.4 + 2) * .16],
    ShoulderR: [Math.sin(t * 1.05 + 2) * .18 - look.y * .18, 0, Math.sin(t * .85 + 1) * .18 + look.x * .22],
    ElbowR: [Math.sin(t * 1.5 + 3) * .24 - look.y * .15, 0, Math.sin(t * 1.1) * .14],
    HandR: [Math.sin(t * 1.9 + 1) * .3, Math.sin(t * 1.3) * .2, Math.sin(t * 1.7) * .2],
  };
  const hi = Math.sin(t * 5.2);
  const cont = still ? {} : { // contact: right hand waves without stopping, left hand talks
    ElbowR: [0, 0, hi * .34], HandR: [0, 0, Math.sin(t * 5.2 - .8) * .4], ShoulderR: [0, 0, Math.sin(t * .9) * .08],
    ShoulderL: [Math.sin(t * 1.2) * .16, 0, Math.sin(t) * .1], ElbowL: [Math.sin(t * 1.7) * .28, 0, 0], HandL: [Math.sin(t * 2.1) * .3, 0, Math.sin(t * 1.6) * .2],
  };
  for (const j in POSE.fall) {
    const a = POSE.fall[j], b = POSE.wave[j], x = (mix ? cont : add)[j] || [0, 0, 0]; n++;
    const d = still ? 0 : Math.sin(t * (.7 + n * .05) + n * 1.7) * (/Leg|Knee/.test(j) ? .09 : .03);
    turn(j, lerp(a[0], b[0], mix) + d + x[0], lerp(a[1], b[1], mix) + x[1], lerp(a[2], b[2], mix) + d * .5 + x[2]);
  }
  const ripple = (phase, lo, up) => f => lo + (up - lo) * (.5 + .5 * Math.sin((still ? 0 : t * 2.2) - f * .55 + phase));
  const grab = still ? 0 : smoothstep(cyc, .58, .68) * (1 - smoothstep(cyc, .78, .9)); // high hand closes, then opens
  if (mix) { curl("R", ripple(0, 0, .12)); curl("L", ripple(1, .15, .55)); }
  else { curl("L", f => Math.max(grab * .8, ripple(0, .02, .3)(f) * (1 - wave))); curl("R", ripple(2, .08, .6)); }
}

/* ------------------------------------------------------ flying work */
const bend = { value: 0 };
const cards = [];
function buildCards() {
  const { videos, projects } = window.SITE_DATA, list = [];
  const vids = videos.map(v => ({ kind: "Play", img: `assets/${v.src}.jpg`, open: () => window.openVideo(`assets/${v.src}.mp4`, `${v.title}, ${v.cat}`, v.wide) }));
  const pro = projects.map((p, i) => ({ kind: "View", img: p.wide ? p.slides[0] : p.thumbs[0], open: () => window.openProject(i) }));
  const lead = [3, 6, 5, 1, 4, 0, 10, 12, 7, 2, 9, 8, 11];
  for (let i = 0; i < lead.length; i++) { list.push(vids[lead[i]]); if (pro[i]) list.push(pro[i]); }
  const tex = new THREE.TextureLoader();
  list.forEach((d, i) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide,
      uniforms: { map: { value: null }, ratio: { value: .6 }, alpha: { value: 0 }, bend, phase: { value: i * 1.3 }, hot: { value: 0 } },
      vertexShader: `varying vec2 vUv; uniform float bend, phase;
        void main(){ vUv = uv; vec3 p = position; p.z += sin(uv.x*3.14159 + phase)*(.10+bend*.35) + sin(uv.y*3.14159 + phase*.7)*(.13+bend*.5); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float ratio, alpha, hot;
        void main(){ vec2 s = vec2(ratio,1.), q = abs((vUv-.5)*s)-(s*.5-.045); float d = length(max(q,0.))+min(max(q.x,q.y),0.)-.045;
          float a = 1.-smoothstep(-fwidth(d),0.,d); if(a*alpha<.02) discard; vec2 u = gl_FrontFacing ? vUv : vec2(1.-vUv.x, vUv.y);
          vec3 c = mix(texture2D(map,u).rgb*(1.+hot*.08), vec3(.62,.6,.7), smoothstep(-.012,-.004,d)*.45); gl_FragColor = vec4(c, a*alpha); 
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 16, 16), mat); m.visible = false; scene.add(m);
    tex.load(d.img, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mat.uniforms.map.value = t; const r = t.image.width / t.image.height; mat.uniforms.ratio.value = r; const h = (r > 1.2 ? 1.25 : 1.75) * (small() ? .7 : 1); m.scale.set(h * r, h, 1); });
    const a = i * 2.39996 + .5;
    cards.push({ m, d, a, rad: 1.55 + (i % 3) * .5, z0: -5 - i * 1.75, tilt: [Math.sin(i * 2.1) * .35, Math.cos(i * 1.7) * .5, Math.sin(i * 3.3) * .45], hot: 0 });
  });
}
function updateCards(p, t, vel, dt) {
  bend.value = damp(bend.value, clamp(Math.abs(vel) * 5, 0, 1), 5, dt);
  const k = smoothstep(p, .08, .3), travel = clamp((p - .08) / .92, 0, 1) * (5 + cards.length * 1.75 + 9);
  const sx = clamp(camera.aspect * .78, .52, 1.5);
  cards.forEach((c, i) => {
    const z = c.z0 + travel, u = c.m.material.uniforms;
    const al = k * smoothstep(z, -24, -13) * (1 - smoothstep(z, 6.6, 8));
    c.m.visible = al > .02 && !!u.map.value && z < 8.5; if (!c.m.visible) return;
    const a = c.a + z * .035, out = 1 + Math.max(0, z + 2) * .13, spin = reduceMotion ? 0 : Math.sin(t * .6 + i) * .08;
    c.m.position.set(Math.cos(a) * c.rad * sx * 1.25 * out, Math.sin(a) * c.rad * .95 * out, z);
    c.m.rotation.set(c.tilt[0] + spin, c.tilt[1] - z * .02, c.tilt[2] + spin + z * .02);
    c.hot = damp(c.hot, c === hovered ? 1 : 0, 10, dt); u.hot.value = c.hot; u.alpha.value = al;
  });
}

/* ---------------------------------------------------- pointer + picking */
const ptr = { x: 0, y: 0, px: 0, py: 0, on: false }, look = { x: 0, y: 0 };
let hovered = null, drag = null, spinV = 0, spinA = 0, overRam = false;
const ray = new THREE.Raycaster();
const pick = objs => { ray.setFromCamera(new THREE.Vector2(ptr.x, ptr.y), camera); return ray.intersectObjects(objs, false)[0]; };
const setPtr = e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; ptr.px = e.clientX; ptr.py = e.clientY; ptr.target = e.target; ptr.on = true; };
const free = el => el?.closest?.("#hero,#contact,#workflow") && !el.closest("a,button,li,.modal,.lightbox");
function probe() {
  hovered = null; overRam = false;
  if (!ptr.on || !ram || !free(ptr.target)) return;
  const hit = pick([...cards.filter(c => c.m.visible && c.m.material.uniforms.alpha.value > .5 && c.m.position.z < 7).map(c => c.m), ...(ram.wrap.visible ? ram.meshes : []), ...(orbit.wrap.visible ? orbit.meshes : [])]);
  if (!hit) return;
  hovered = cards.find(c => c.m === hit.object) || null;
  overRam = hovered ? false : ram.meshes.includes(hit.object) ? "ram" : "orbit";
}
addEventListener("pointermove", e => { setPtr(e); if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; drag.d += Math.abs(dx); spinA += dx * .009; spinV = dx * .5; } }, { passive: true });
addEventListener("pointerdown", e => { setPtr(e); probe(); if (overRam === "ram" && e.pointerType === "mouse") drag = { x: e.clientX, d: 0 }; });
addEventListener("pointerup", () => { setTimeout(() => { drag = null; }); });
document.addEventListener("pointerleave", () => { ptr.on = false; });
addEventListener("click", e => {
  if (!free(e.target)) return;
  setPtr(e); probe();
  if (hovered) return hovered.d.open();
  if (overRam === "ram" && !(drag?.d > 6)) { spinV = 9; say(ram, ramLines[n1++ % ramLines.length]); }
  if (overRam === "orbit") { play(Math.random() < .5 ? "Jump" : "Hello", true); say(orbit, orbitLines[n2++ % orbitLines.length]); }
});
let n1 = 0, n2 = 0, who = null, sayT = 0;
const ramLines = ["Hey, I'm Ram. Scroll, my work is behind me.", "That tickles.", "Rolling, and action!", "Want an edit like that?"];
const orbitLines = ["Beep. I do the prompts, Ram does the taste.", "Rendering happiness: 100%.", "Dance break!"];
function say(ch, text) { bubble.textContent = text; who = ch; sayT = 3.2; bubble.classList.add("show"); }
const v3 = new THREE.Vector3();
function placeBubble(dt) {
  if (!who) return; sayT -= dt;
  if (sayT <= 0 || !who.wrap.visible) { bubble.classList.remove("show"); if (sayT < -.4) who = null; return; }
  (who === ram ? ram.bones.Bip01_Head : orbit.bones.Neck).getWorldPosition(v3); v3.y += who === ram ? .85 : .5; v3.project(camera);
  const x = clamp((v3.x + 1) / 2 * innerWidth - bubble.offsetWidth / 2, 12, innerWidth - bubble.offsetWidth - 12), y = Math.max((1 - v3.y) / 2 * innerHeight - bubble.offsetHeight, 74);
  bubble.style.transform = `translate(${x}px,${y}px)`;
}

/* ------------------------------------------------------------- frame */
const clock = new THREE.Clock();
let P = 0, lastP = 0, time = 0, frame = 0, shown = true;
function update(dt) {
  time += dt;
  const raw = window.__heroP || 0; P = reduceMotion ? raw : damp(P, raw, 9, dt);
  const vel = (P - lastP) / Math.max(dt, .001); lastP = P;
  const h = hero.getBoundingClientRect(), c = contact.getBoundingClientRect(), w = workflow.getBoundingClientRect();
  const heroOn = h.bottom > 0, conOn = c.top < innerHeight, wfOn = w.bottom > 0 && w.top < innerHeight;
  if (!heroOn && !conOn && !wfOn) { if (shown) { renderer.clear(); shown = false; } tag.classList.remove("show"); hovered = null; return; }
  shown = true;
  look.x = damp(look.x, ptr.on ? ptr.x : 0, 4, dt); look.y = damp(look.y, ptr.on ? ptr.y : 0, 4, dt);
  const float = reduceMotion ? 0 : time, sm = small();

  // Ram
  ram.wrap.visible = heroOn || conOn;
  if (ram.wrap.visible) {
    ram.grow = damp(ram.grow, 1, 3.5, dt);
    if (!drag) { spinA += spinV * dt; spinV *= Math.exp(-1.8 * dt); const full = Math.round(spinA / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(spinV) < 1) spinA = damp(spinA, full, 2, dt); }
    const W = ram.wrap;
    if (heroOn) {
      poseRam(0, float);
      const q = smoothstep(P, .05, .35), leave = -Math.min(0, h.bottom - innerHeight) / innerHeight * 2 * HH;
      const s = lerp(sm ? 3.05 : 5.1, sm ? 2.4 : 3.8, q) * (.2 + .8 * ram.grow);
      W.scale.setScalar(s);
      W.position.set(lerp(sm ? 0 : -.18, 0, q) + look.x * .12, lerp(sm ? .25 : .02, 0, q) + Math.sin(float * .8) * .07 + look.y * .08 + leave + (1 - ram.grow) * 3, 0);
      W.rotation.set(-.22 - look.y * .12 + P * .5, .38 + look.x * .25 + spinA, .92 + Math.sin(float * .5) * .05 - P * 1.5, "ZXY");
    } else {
      poseRam(1, float);
      const y = -(c.top + c.height * (sm ? .345 : .5) - innerHeight / 2) / innerHeight * 2 * HH;
      W.scale.setScalar(sm ? 2.05 : 3.75);
      W.position.set(sm ? -.1 : -.45, y + Math.sin(float * .9) * .08, 0);
      W.rotation.set(.04 - look.y * .1, .15 + look.x * .35 + spinA, .1 + Math.sin(float * .6) * .05, "ZXY");
    }
    const hx = clamp(look.x * .6, -.55, .55), hy = clamp(-look.y * .35, -.3, .3);
    turn("Head", hy + (heroOn ? .1 : 0), hx, heroOn ? -.2 : 0);
    turn("EyeL", hy * .5, hx * .45, 0); turn("EyeR", hy * .5, hx * .45, 0);
    ram.blinkT -= dt; if (ram.blinkT <= 0) { ram.blink = .18; ram.blinkT = rand(2, 5); } ram.blink -= dt;
    const lid = ram.blink > 0 ? 1 - Math.abs(ram.blink - .09) / .09 : 0;
    morph("AK_09_EyeBlinkLeft", lid); morph("AK_10_EyeBlinkRight", lid);
  }

  // Orbit
  orbit.wrap.visible = wfOn || conOn;
  if (orbit.wrap.visible) {
    mixer.update(reduceMotion ? 0 : dt);
    if (wfOn && !conOn) {
      const r = orbitSpace.getBoundingClientRect(), s = r.height / innerHeight * 2 * HH;
      orbit.wrap.scale.setScalar(Math.min(s, r.width / innerHeight * 2 * HH * 1.05) * .92);
      orbit.wrap.position.set(((r.left + r.width / 2) / innerWidth * 2 - 1) * HH * camera.aspect, (1 - (r.top + r.height / 2) / innerHeight * 2) * HH + Math.sin(float * 1.4) * .06, 0);
      orbit.wrap.rotation.set(-look.y * .15, -.25 + look.x * .5, 0);
    } else {
      orbit.wrap.scale.setScalar(sm ? 1.0 : 1.45);
      const y = -(c.top + c.height * (sm ? .17 : .3) - innerHeight / 2) / innerHeight * 2 * HH;
      orbit.wrap.position.set((sm ? .62 : .5) * HH * camera.aspect, y + Math.sin(float * 1.4) * .1, -.5);
      orbit.wrap.rotation.set(0, -.45 + look.x * .4, -.12);
    }
  }
  if (heroOn) updateCards(P, float, vel, dt); else cards.forEach(k => k.m.visible = false);
  if (++frame % 3 === 0) probe();
  document.documentElement.classList.toggle("point", !!(hovered || overRam));
  tag.classList.toggle("show", !!hovered && matchMedia("(hover:hover)").matches);
  if (hovered) { tag.textContent = hovered.d.kind; tag.style.transform = `translate(${ptr.px}px,${ptr.py}px) translate(-50%,-50%)`; }
  placeBubble(dt);
  renderer.render(scene, camera);
}
(async () => {
  try {
    const [a, b] = await Promise.all([gltf.loadAsync("assets/model/ram_human.glb"), gltf.loadAsync("assets/model/orbit.glb")]);
    ram = character(a, 1); rigRam(); orbit = character(b, 1);
    mixer = new THREE.AnimationMixer(orbit.model); orbit.clips.forEach(c => { actions[c.name] = mixer.clipAction(c); });
    mixer.addEventListener("finished", () => play("Idle")); play("Idle");
    buildCards();
    window.__stage = { update, ram, orbit, POSE };
    const loop = () => { requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), .05); if (!document.hidden && !window.__hold) update(dt); };
    loop();
  } catch (err) { console.error("3D scene failed", err); canvas.style.display = "none"; }
})();
