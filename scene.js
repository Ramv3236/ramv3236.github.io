/* ============================================================
   Ram Varma, 3D stage
   Three characters on a turntable (hero), the work flying past on scroll,
   Orbit in Workflow, and the editor waving goodbye in Contact.
   The characters are solid models built and rigged in Blender, with
   eyes that blink and follow the pointer.
   ============================================================ */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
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

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
const CAM_Z = 10, camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
camera.position.z = CAM_Z;
scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8ee, 0.75));
const key = new THREE.DirectionalLight(0xffffff, 1.85); key.position.set(-4, 6, 6); scene.add(key);
const HH = Math.tan(THREE.MathUtils.degToRad(15)) * CAM_Z; // half the visible height at z = 0
function resize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.75 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
}
addEventListener("resize", resize); resize();
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rand = (a, b) => a + Math.random() * (b - a);

/* ------------------------------------------------------------- the cast */
const CAST = ["editor", "designer", "filmmaker"], BG = ["#6a3df5", "#f6b92f", "#f2603b"];
const texLoader = new THREE.TextureLoader(), glb = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function person(name, i) {
  const g = await glb.loadAsync(`assets/cast/${name}-m.glb`), model = g.scene, wrap = new THREE.Group(), rig = {}, meshes = [];
  model.scale.setScalar(1 / 1.8); model.position.y = -.5; wrap.add(model); wrap.updateMatrixWorld(true);
  const u = { haze: { value: 0 }, soft: { value: 0 }, hazeCol: { value: null } }, mats = new Map(); let face;
  model.traverse(o => {
    if (o.isBone) { const up = o.parent.getWorldQuaternion(new THREE.Quaternion()); rig[o.name] = { o, up, down: up.clone().invert(), rest: o.quaternion.clone(), p: o.getWorldPosition(new THREE.Vector3()) }; }
    if (!o.isMesh) return;
    meshes.push(o); o.frustumCulled = false; if (o.morphTargetDictionary && "smile" in o.morphTargetDictionary) face = o;
    const src = o.material, wet = src.name === "eyes", hair = src.name === "strands", hard = !src.map;
    if (!mats.has(src)) {
      const opt = { map: src.map, color: src.color, transparent: true, toneMapped: false, depthWrite: !hair, side: hair || src.name === "cap" ? THREE.DoubleSide : THREE.FrontSide };
      if (src.map) src.map.anisotropy = 8;
      const m = src.name === "toon" ? new THREE.MeshStandardMaterial({ map: src.map, normalMap: src.normalMap, roughness: src.roughness, metalness: 0, transparent: true, envMapIntensity: 1.1 }) : wet || hard ? new THREE.MeshPhongMaterial({ ...opt, specular: wet ? 0xffffff : 0x666666, shininess: wet ? 420 : 50 }) : new THREE.MeshLambertMaterial(opt);
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        if (src.name === "toon") { sh.fragmentShader = "uniform float haze, soft; uniform vec3 hazeCol;\n" + sh.fragmentShader.replace("#include <map_fragment>", "diffuseColor *= texture2D(map, vMapUv, soft);").replace("#include <dithering_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, sRGBTransferOETF(vec4(hazeCol, 1.)).rgb, haze);"); return; }
        // the paint already holds soft light, so the lamps only shape it
        sh.fragmentShader = "uniform float haze, soft; uniform vec3 hazeCol;\n" + sh.fragmentShader.replace("#include <map_fragment>", src.map ? "diffuseColor *= texture2D(map, vMapUv, soft);" : "")
          .replace("#include <opaque_fragment>", `outgoingLight = mix(mix(diffuseColor.rgb, outgoingLight * 1.6, ${wet ? ".22" : hard ? ".7" : ".34"})${wet ? " + reflectedLight.directSpecular * 2." : ""}, hazeCol, haze);\n#include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => src.name + !!src.map; mats.set(src, m);
    }
    o.material = mats.get(src); o.renderOrder = hair ? 3 : 0;
  });
  for (const s of ["L", "R"]) rig["wrist" + s].axis = rig["middle1" + s].p.clone().sub(rig["wrist" + s].p).normalize();
  const all = [...mats.values()], mat = { get opacity() { return all[0].opacity; }, set opacity(v) { all.forEach(m => { m.opacity = v; }); } };
  // each finger curls about its own hinge, toward the palm
  const fingers = []; for (const s of ["L", "R"]) ["thumb", "index", "middle", "ring", "pinky"].forEach((f, n) => [1, 2].forEach(k => { const a = rig[f + k + s], b = rig[f + (k + 1) + s]; fingers.push({ j: a, s, n, k, ax: b.p.clone().sub(a.p).normalize().cross(new THREE.Vector3(0, 0, 1)).normalize() }); }));
  wrap.visible = false; scene.add(wrap);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 v; uniform float a; void main(){ gl_FragColor = vec4(.08, .04, .16, a * pow(max(0., 1. - 2. * length(v)), 1.6)); }" }));
  scene.add(shade);
  return { name, i, wrap, u, mat, shade, rig, fingers, face, curl: { L: [.2, 0], R: [.2, 0] }, smile: 0, brow: 0, blinkT: rand(1, 3), blink: 0, hop: 9, seed: i * 2.1, lift: 0 };
}

/* ------------------------------------------------------------- acting
   Joint angles use the model's own axes: x to the right of the picture, y up, z toward the viewer.
   L and R are the left and right of the picture. Arms rest at 45 degrees; d mirrors them. */
const E = new THREE.Euler(0, 0, 0, "ZYX"), Q = new THREE.Quaternion();
function act(c, t, mode, look) {
  const S = Math.sin, still = reduceMotion ? 0 : 1; t = t * still + c.seed;
  const twist = (s, x, a, z) => { const j = c.rig["wrist" + s]; j.o.quaternion.copy(j.down).multiply(Q.setFromEuler(E.set(x, 0, z))).multiply(Q.setFromAxisAngle(j.axis, a)).multiply(j.up).multiply(j.rest); };
  const set = (n, x = 0, y = 0, z = 0) => { const j = c.rig[n]; j.o.quaternion.copy(j.down).multiply(Q.setFromEuler(E.set(x, y, z))).multiply(j.up).multiply(j.rest); };
  const beat = S(t * 2.1), slow = S(t * .9);
  const hop = c.hop > 0 && c.hop < .7 ? S(c.hop / .7 * Math.PI) : 0, dip = c.hop > -.28 && c.hop < 0 ? S((c.hop + .28) / .28 * Math.PI) : c.hop > .7 && c.hop < 1 ? S((c.hop - .7) / .3 * Math.PI) : 0;
  c.lift = hop * .085 - dip * .012;
  // body: breathing, weight shift, head follows the pointer
  set("hips", dip * .1, look.x * .07, slow * .016); set("spine", -dip * .06, look.x * .05, -slow * .022); set("chest", -beat * .014, look.x * .05, slow * .018);
  set("neck", 0, look.x * .07, 0); set("head", -look.y * .2 + beat * .014 + dip * .08, look.x * .25 + S(t * .6) * .04, S(t * 1.25) * .04 - look.x * .06);
  // legs: one knee eases while the other takes the weight; both fold in a hop
  const fly = mode === "fly" ? 1 : 0;
  const leg = (s, d, w) => { const k = Math.max(0, w) * .22 + hop * .6 + dip * .25 + fly * (.45 + .3 * S(t * 1.6 + (d > 0 ? 0 : 2.4))); set("hip" + s, -k, 0, -slow * .016 + d * fly * -.1); set("knee" + s, k * 1.75, 0, 0); set("ankle" + s, -k * .6 + fly * .4, 0, 0); };
  leg("L", 1, slow); leg("R", -1, -slow);
  // arms: poses are [shoulder xyz, elbow xyz, wrist xyz, finger curl] and blend into each other
  const P = {
    rest: (o) => [-.04 + S(t * 1.1 + o) * .05, 0, .42 + beat * .012, -.36 + S(t * 1.3 + o) * .07, 0, .12, 0, 2.4, S(t * 1.6 + o) * .06, .24 + S(t * 1.9 + o) * .1],
    wave: () => { const v = S(t * 8) * still; return [0, 0, -.55 + beat * .02, -.2, 0, -1.6 + v * .2, 0, 0, -.06 + v * .26, .03]; },
    point: () => { const v = S(t * 3.6); return [-.05, 0, -.78 + v * .03, -.2, 0, -1.42 + v * .08, 0, .1, -.12 + v * .1, .5 + v * .12]; },
    open: (o) => { const v = S(t * 2.2 + o); return [-.15, 0, .22 + v * .05, -.45 + v * .08, 0, -.1 + v * .1, 0, .35, v * .14, .1 + v * .08]; },
    cheer: (o) => { const v = S(t * 7 + o) * still; return [-.1, 0, -.62 + v * .04, -.25, 0, -1.72 + v * .1, 0, 0, v * .12, .05]; },
    glide: (o) => { const v = S(t * 1.5 + o); return [-.2 + v * .15, 0, -.2 + v * .18, -.4, 0, -.2 + S(t * 1.9 + o) * .25, 0, .3, S(t * 2.3 + o) * .25, .2]; },
  };
  const arm = (s, a, b, k) => { const d = s === "L" ? 1 : -1, v = a.map((x, n) => lerp(x, b[n], k)); set("shoulder" + s, v[0], v[1] * d, v[2] * d); set("elbow" + s, v[3], v[4] * d, v[5] * d); twist(s, v[6], -v[7] * d, v[8] * d); c.curl[s][0] = v[9]; };
  const cyc = (t % 7) / 7, k = still * smoothstep(cyc, .06, .16) * (1 - smoothstep(cyc, .56, .68)), rL = P.rest(0), rR = P.rest(1.7), up = hop * .55;
  if (fly) { arm("L", P.glide(0), rL, 0); arm("R", P.glide(1.9), rR, 0); }
  else if (mode === "bye") { arm("L", P.wave(), rL, 0); arm("R", rR, P.open(1), .5 + .5 * S(t * .8)); }
  else if (c.i === 0) { arm("L", rL, P.wave(), Math.max(k, up)); arm("R", rR, P.glide(1), up); }
  else if (c.i === 1) { arm("L", rL, P.open(0), Math.max(k, up)); arm("R", rR, P.point(), Math.max(k, up)); }
  else { arm("L", rL, P.cheer(0), Math.max(k * .98, up)); arm("R", rR, P.cheer(.6), Math.max(k * .98, up)); }
  for (const f of c.fingers) { const lag = S(t * 1.7 - f.n * .55 + (f.s === "L" ? 0 : 1.3)) * .07, a = c.curl[f.s][0] * (f.n ? 1 + f.n * .13 : .45) + lag; f.j.o.quaternion.copy(f.j.down).multiply(Q.setFromAxisAngle(f.ax, a * (f.k === 1 ? 1 : 1.25))).multiply(f.j.up).multiply(f.j.rest); }
  const lively = mode === "bye" ? .8 : fly ? .5 : k; c.smile = .15 + .75 * lively + hop * .4; c.brow = .1 + .55 * lively + hop * .6 + Math.max(0, S(t * .7 + 1)) ** 6 * .5;
  c.set = set;
}

function eyes(c, dt, look) {
  c.hop += dt; c.blinkT -= dt; if (c.blinkT <= 0) { c.blink = .2; c.blinkT = rand(1.8, 4.6) * (Math.random() < .2 ? .12 : 1); } c.blink = Math.max(0, c.blink - dt);
  const shut = c.blink > 0 && !reduceMotion ? 1 - Math.abs(c.blink - .1) / .1 : 0, gx = look.x * .30, gy = -look.y * .20;
  for (const s of ["L", "R"]) { c.set("lid" + s, lerp(gy * .35, 1.5, smoothstep(shut, 0, 1)), 0, 0); c.set("eye" + s, gy, gx + (s === "L" ? .075 : -.075), 0); }
  if (c.face) { const d = c.face.morphTargetDictionary, m = c.face.morphTargetInfluences; m[d.smile] = damp(m[d.smile], c.smile, 6, dt); m[d.browUp] = damp(m[d.browUp], c.brow - shut * .3, 9, dt); }
}

/* ------------------------------------------------------------- Orbit */
let cast = [], orbit, mixer, actions = {}, current;
function play(name, once) {
  const a = actions[name]; if (!a || (a === current && !once)) return;
  a.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once;
  if (current && current !== a) a.crossFadeFrom(current, .35, false);
  a.play(); current = a;
}
function robot(g) {
  const model = g.scene, box = new THREE.Box3().setFromObject(model), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const inner = new THREE.Group(), wrap = new THREE.Group(), meshes = [], bones = {};
  model.position.sub(c); inner.add(model); inner.scale.setScalar(1 / s.y); wrap.add(inner); wrap.visible = false; scene.add(wrap);
  model.traverse(o => { if (o.isMesh) { meshes.push(o); o.frustumCulled = false; } bones[o.name] = o; });
  mixer = new THREE.AnimationMixer(model); g.animations.forEach(a => { actions[a.name] = mixer.clipAction(a); }); mixer.addEventListener("finished", () => play("Idle"));
  orbit = { wrap, meshes, bones }; play("Idle");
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

/* ------------------------------------------------------- slider state */
let slot = 0, turn = 0, idle = 0, touched = false;
const mod3 = n => ((n % 3) + 3) % 3;
function go(d, byHand) { slot += d; idle = 0; if (byHand) touched = true; const c = cast[mod3(slot)]; if (c) c.hop = -.42; dispatchEvent(new CustomEvent("site:slide", { detail: { i: mod3(slot) } })); }
window.__go = d => go(d, true);
addEventListener("keydown", e => { if ((window.__heroP || 0) < .1 && hero.getBoundingClientRect().bottom > innerHeight && document.querySelector("#modal[hidden]") && document.querySelector("#lightbox[hidden]")) { if (e.key === "ArrowRight") go(1, true); if (e.key === "ArrowLeft") go(-1, true); } });

/* ---------------------------------------------------- pointer + picking */
const ptr = { x: 0, y: 0, px: 0, py: 0, on: false }, look = { x: 0, y: 0 };
let hovered = null, over = null, swipe = null, said = 0, who = null, sayT = 0;
const ray = new THREE.Raycaster(), v3 = new THREE.Vector3();
const setPtr = e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / innerHeight * 2; ptr.px = e.clientX; ptr.py = e.clientY; ptr.target = e.target; ptr.on = true; };
const free = el => el?.closest?.("#hero,#contact,#workflow") && !el.closest("a,button,li,.modal,.lightbox");
function onPerson(c) { // screen-space test: head, trunk and legs
  if (!c.wrap.visible || c.mat.opacity < .4) return false;
  const s = c.wrap.scale.x, p = v3.copy(c.wrap.position).project(camera), k = innerHeight / 2 / HH * CAM_Z / (CAM_Z - c.wrap.position.z);
  return Math.abs(ptr.px - (p.x + 1) / 2 * innerWidth) < .17 * s * k && Math.abs(ptr.py - (1 - p.y) / 2 * innerHeight) < .49 * s * k;
}
function probe() {
  hovered = null; over = null; if (!ptr.on || !orbit || !free(ptr.target)) return;
  ray.setFromCamera(new THREE.Vector2(ptr.x, ptr.y), camera);
  const front = cards.filter(c => c.m.visible && c.m.material.uniforms.alpha.value > .5 && c.m.position.z < 7), hit = ray.intersectObjects(front.map(c => c.m), false)[0];
  const man = cast.filter(onPerson).sort((a, b) => b.wrap.position.z - a.wrap.position.z)[0];
  if (hit && (!man || hit.object.position.z > man.wrap.position.z)) { hovered = front.find(c => c.m === hit.object); return; }
  over = man || (orbit.wrap.visible && ray.intersectObjects(orbit.meshes, false)[0] ? orbit : null);
}
addEventListener("pointermove", setPtr, { passive: true });
addEventListener("pointerdown", e => { setPtr(e); swipe = free(e.target) && (window.__heroP || 0) < .1 ? { x: e.clientX, y: e.clientY } : null; });
addEventListener("pointerup", e => { if (!swipe) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && hero.getBoundingClientRect().bottom > innerHeight) { go(dx < 0 ? 1 : -1, true); swipe = "done"; } else swipe = null; });
document.addEventListener("pointerleave", () => { ptr.on = false; });
const LINES = [["Hey, I'm Ram. Scroll, my work is behind me.", "Rolling, and action!", "Want an edit like that?"], ["Carousels, posters, thumbnails. Pick one.", "This jacket has seen some deadlines."], ["AI makes the shots. I make the cut.", "One more take."]];
const ORBIT = ["Beep. I do the prompts, Ram does the taste.", "Rendering happiness: 100%.", "Dance break!"];
addEventListener("click", e => {
  if (swipe === "done") { swipe = null; return; } if (!free(e.target)) return;
  setPtr(e); probe();
  if (hovered) return hovered.d.open();
  if (!over) return;
  if (over === orbit) { play(Math.random() < .5 ? "Jump" : "Hello", true); return say(orbit, ORBIT[said++ % 3]); }
  const d = mod3(over.i - mod3(slot)); if (d && hero.getBoundingClientRect().bottom > 0) return go(d === 2 ? -1 : 1, true);
  over.hop = 0; say(over, LINES[over.i][said++ % LINES[over.i].length]);
});
function say(ch, text) { bubble.textContent = text; who = ch; sayT = 3.2; bubble.classList.add("show"); }
function placeBubble(dt) {
  if (!who) return; sayT -= dt;
  if (sayT <= 0 || !who.wrap.visible) { bubble.classList.remove("show"); if (sayT < -.4) who = null; return; }
  if (who === orbit) { orbit.bones.Neck.getWorldPosition(v3); v3.y += .5; } else { who.rig.head.o.getWorldPosition(v3); v3.y += who.wrap.scale.x * .2; }
  v3.project(camera);
  const x = clamp((v3.x + 1) / 2 * innerWidth - bubble.offsetWidth / 2, 12, innerWidth - bubble.offsetWidth - 12), y = Math.max((1 - v3.y) / 2 * innerHeight - bubble.offsetHeight, 74);
  bubble.style.transform = `translate(${x}px,${y}px)`;
}

/* ------------------------------------------------------------- frame */
const tints = BG.map(c => new THREE.Color(c)), mist = tints[0].clone();
const clock = new THREE.Clock(), none = { x: 0, y: 0 };
let P = 0, lastP = 0, time = 0, frame = 0, shown = true, grow = 0;
function update(dt) {
  time += dt;
  const raw = window.__heroP || 0; P = reduceMotion ? raw : damp(P, raw, 9, dt);
  const vel = (P - lastP) / Math.max(dt, .001); lastP = P;
  const h = hero.getBoundingClientRect(), c = contact.getBoundingClientRect(), w = workflow.getBoundingClientRect();
  const heroOn = h.bottom > 0, conOn = !heroOn && c.top < innerHeight, wfOn = w.bottom > 0 && w.top < innerHeight;
  if (!heroOn && !conOn && !wfOn) { if (shown) { renderer.clear(); shown = false; } tag.classList.remove("show"); hovered = null; return; }
  shown = true;
  look.x = damp(look.x, ptr.on ? ptr.x : Math.sin(time * .5) * .35 * !reduceMotion, 4, dt); look.y = damp(look.y, ptr.on ? ptr.y : 0, 4, dt);
  const float = reduceMotion ? 0 : time, sm = small(), top = innerHeight - h.bottom;
  grow = damp(grow, 1, 3, dt);

  idle += dt; if (heroOn && !touched && !reduceMotion && P < .03 && idle > 5.5) go(1);
  turn = reduceMotion ? slot : damp(turn, slot, 4.2, dt);
  if (cast.length) mist.lerp(tints[mod3(slot)], 1 - Math.exp(-5 * dt));
  cast.forEach(m => {
    m.wrap.visible = m.shade.visible = heroOn || (conOn && m.i === 0);
    if (!m.wrap.visible) return;
    const active = m.i === mod3(slot);
    if (heroOn) {
      const th = (m.i - turn) * Math.PI * 2 / 3, f = (Math.cos(th) + 1) / 2, near = smoothstep(f, .3, 1), q = smoothstep(P, .05, .32), leave = -Math.min(0, h.bottom - innerHeight) / innerHeight * 2 * HH;
      act(m, float, q > .5 && active ? "fly" : "", active ? look : none);
      const big = sm ? 3.55 : 4.75, s = lerp(lerp(sm ? 1.7 : 2.35, big, near), sm ? 2.7 : 3.7, q * near) * (.25 + .75 * grow);
      const z = -3.2 * (1 - near), wide = Math.min(HH * camera.aspect, 5.2) * (sm ? .98 : .74) * (CAM_Z - z) / CAM_Z;
      const x = Math.sin(th) / .866 * wide * (1 - near * .0), y = lerp(sm ? -.3 : -.5, sm ? .34 : -.17, near);
      m.wrap.position.set(x + (active ? look.x * .08 : 0), lerp(y, Math.sin(float * .9) * .1, q * near) + m.lift * s * .9 + leave, z);
      m.wrap.scale.setScalar(s);
      m.wrap.rotation.set(0, look.x * .08 * near + Math.sin(th) * .3, (Math.sin(float * .7) * .12 + (P - .3) * -.5) * q * near);
      m.mat.opacity = lerp(1, near, q); m.u.haze.value = .42 * (1 - near); m.u.soft.value = (1 - near) * (sm ? 1.6 : 2.4);
      m.shade.position.set(x, y - s * .487 + leave, z - .6); m.shade.scale.set(s * .62 * (1 - m.lift * 2), s * .085, 1); m.shade.material.uniforms.a.value = .5 * (1 - q) * lerp(.6, 1, near);
    } else {
      act(m, float, "bye", look);
      const s = sm ? 2.35 : 4.0, y = -(c.top + c.height * (sm ? .345 : .5) - innerHeight / 2) / innerHeight * 2 * HH;
      m.wrap.position.set(sm ? -.12 : -.35, y + m.lift * s, 0); m.wrap.scale.setScalar(s); m.wrap.rotation.set(0, look.x * .1, .02); m.mat.opacity = 1; m.u.haze.value = m.u.soft.value = 0;
      m.shade.position.set(m.wrap.position.x, y - s * .487, -.01); m.shade.scale.set(s * .62, s * .085, 1); m.shade.material.uniforms.a.value = .5;
    }
    eyes(m, dt, active || conOn ? look : none);
  });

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
  document.documentElement.classList.toggle("point", !!(hovered || over));
  tag.classList.toggle("show", !!hovered && matchMedia("(hover:hover)").matches);
  if (hovered) { tag.textContent = hovered.d.kind; tag.style.transform = `translate(${ptr.px}px,${ptr.py}px) translate(-50%,-50%)`; }
  placeBubble(dt);
  renderer.render(scene, camera);
}
(async () => {
  try {
    const [g, ...people] = await Promise.all([glb.loadAsync("assets/model/orbit.glb"), ...CAST.map(person)]);
    cast = people; document.documentElement.classList.add("live"); cast.forEach(m => { m.u.hazeCol.value = mist; }); robot(g); buildCards();
    window.__stage = { update, cast, go };
    const loop = () => { requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), .05); if (!document.hidden && !window.__hold) update(dt); };
    loop();
  } catch (err) { console.error("3D scene failed", err); canvas.style.display = "none"; document.documentElement.classList.add("no-3d"); }
})();
