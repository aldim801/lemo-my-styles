// 3D Engineering Cutaway — demo film "From the well to the tank" (20 s, 1080×1920).
// Units are metres. The cut is the plane z = 0, the camera looks along -z, y is up, the ground is at y = 0.
// Everything is a function of time: window.render(t) is deterministic.
import * as THREE from 'three';

const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(2); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();

// ---------- easing ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
const eo = x => 1 - Math.pow(1 - x, 3);
const pop = s => s <= 0 ? 0 : 1 - Math.exp(-7 * s) * Math.cos(11 * s);     // ~12 % overshoot, settles in ~0.6 s

// ---------- sky, light ----------
{
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color('#7ec4ec') }, bot: { value: new THREE.Color('#e6f4fb') } },
    vertexShader: `varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float h; uniform vec3 top, bot; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(-.02,.35,h)),1.); }`
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), m));
}
scene.add(new THREE.HemisphereLight('#dff1ff', '#8a6a4f', 1.35));
const sun = new THREE.DirectionalLight('#fff3df', 2.6);
sun.position.set(-14, 26, 18); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun);

// ---------- builders ----------
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
function box(x0, y0, z0, x1, y1, z1, m, shadow = true, parent = scene) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  b.castShadow = shadow; b.receiveShadow = true; parent.add(b); return b;
}
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const C = {
  grass: '#86c95c', grassSide: '#6fae49', soil1: '#8b4f33', soil2: '#7a4a32', wet: '#4d5f63', soil3: '#5c3a28',
  cut: '#e3e2dc', concrete: '#c9c9c3', concreteIn: '#a9aaa6', pipe: '#e9eaea', water: '#4f9bb7', flow: '#3fb4e6',
  wall: '#f2e6cf', roof: '#e07a4f', trunk: '#7a5236', leaf: '#4f9e48', leaf2: '#66b552', pump: '#2f6fb2', steel: '#8d9399',
};

// ---------- ground with a hole for the well shaft ----------
const SX0 = -1.3, SX1 = 1.3, SY0 = -10.2, SZ0 = -2.6;        // shaft outer box (top at the ground)
const GX0 = -45, GX1 = 45, GZ0 = -70, GY0 = -70;
const WT0 = -8.0, WT1 = -6.0;                                // the water table: a band of wet soil
const layers = [[-0.8, 0, C.soil1], [WT1, -0.8, C.soil2], [WT0, WT1, C.wet], [GY0, WT0, C.soil3]];
const wetMats = [];
for (const [y0, y1, c] of layers) {
  const m = mat(c, { roughness: 1 }); if (c === C.wet) wetMats.push(m);
  box(GX0, y0, GZ0, SX0, y1, 0, m, false); box(SX1, y0, GZ0, GX1, y1, 0, m, false);
  const yb = Math.min(y1, SY0); if (yb > y0) box(SX0, y0, GZ0, SX1, yb, 0, m, false);
  box(SX0, Math.max(y0, SY0), GZ0, SX1, y1, SZ0, m, false);
}
{ // pebbles and water beads on the cut face
  const g = new THREE.IcosahedronGeometry(1, 0), mp = mat('#4a2f20', { flatShading: true }), mw = mat('#7cc3e0', { flatShading: true, roughness: .3 });
  for (let i = 0; i < 220; i++) {
    const x = (rnd() * 2 - 1) * 16, y = -1 - rnd() * 14; if (x > SX0 - .2 && x < SX1 + .2 && y > SY0 - .2) continue;
    const wet = y < WT1 && y > WT0, p = new THREE.Mesh(g, wet ? mw : mp);
    p.scale.setScalar(wet ? .05 + rnd() * .05 : .05 + rnd() * .09); p.position.set(x, y, .02); p.rotation.set(rnd() * 3, rnd() * 3, 0); scene.add(p);
  }
}
box(GX0, 0, GZ0, SX0, .14, 0, mat(C.grass), false); box(SX1, 0, GZ0, GX1, .14, 0, mat(C.grass), false);
box(SX0, 0, GZ0, SX1, .14, SZ0, mat(C.grass), false);
box(GX0, -.06, -.02, SX0, .14, .001, mat(C.grassSide), false); box(SX1, -.06, -.02, GX1, .14, .001, mat(C.grassSide), false);

// a soil plug fills the shaft's hole until the well rises
const plug = new THREE.Group(); scene.add(plug);
for (const [y0, y1, c] of layers) { const yb = Math.max(y0, SY0); if (y1 > yb) box(SX0, yb, SZ0, SX1, y1, 0, mat(c, { roughness: 1 }), false, plug); if (c === C.wet) wetMats.push(plug.children[plug.children.length - 1].material); }
box(SX0, 0, SZ0, SX1, .14, 0, mat(C.grass), false, plug); box(SX0, -.06, -.02, SX1, .14, .001, mat(C.grassSide), false, plug);
// ---------- the well: concrete rings, cut in half; it rises out of the ground when named ----------
const well = new THREE.Group(); scene.add(well);
const t = .22, cutM = mat(C.cut, { roughness: .7 }), mOut = mat(C.concrete), mIn = mat(C.concreteIn);
box(SX0, SY0, SZ0, SX0 + t, .9, 0, mOut, true, well); box(SX1 - t, SY0, SZ0, SX1, .9, 0, mOut, true, well);
box(SX0, SY0, SZ0, SX1, .9, SZ0 + t, mIn, true, well); box(SX0, SY0, SZ0, SX1, SY0 + t, 0, mOut, true, well);
for (const [x0, x1] of [[SX0, SX0 + t], [SX1 - t, SX1]]) box(x0, SY0, 0, x1, .9, .012, cutM, false, well);
for (let y = SY0 + 1.4; y < .5; y += 1.6) box(SX0 - .02, y, 0, SX1 + .02, y + .05, .014, mat('#b9b8b1'), false, well);  // ring joints
const wellWater = box(SX0 + t, SY0 + t, SZ0 + t, SX1 - t, -6.6, -.01, new THREE.MeshStandardMaterial({ color: C.water, roughness: .15, transparent: true, opacity: .72 }), false, well);

// ---------- pipes and the flow inside them ----------
const R = .13;
function cyl(a, b, r, m) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 20), m); c.castShadow = true;
  c.position.copy(a).addScaledVector(d, .5); c.scale.y = L;
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); scene.add(c); return c;
}
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const PUMP = V(3.2, .55, -.6), TANK = { x0: 5.6, x1: 8.6, y0: 7.2, y1: 9.6, z0: -2.4 };
const path1 = [V(0, -9.4), V(0, .55), V(PUMP.x - .55, .55)];                                    // well → pump
const path2 = [V(PUMP.x + .55, .55), V(4.6, .55), V(4.6, 10.2), V(7.1, 10.2), V(7.1, 9.6)];     // pump → tank
const pipeM = mat(C.pipe, { roughness: .5 });
const pipes = [];
for (const p of [path1, path2]) for (let i = 0; i < p.length - 1; i++) pipes.push(cyl(p[i], p[i + 1], R, pipeM));
for (const p of [path1, path2]) for (let i = 1; i < p.length - 1; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 16, 12), pipeM); e.position.copy(p[i]); scene.add(e); pipes.push(e); }
// a flow is a blue tube that grows along the path at constant speed, with a bright head
function makeFlow(path, speed) {
  const segs = [], flowM = mat(C.flow, { roughness: .3, emissive: '#1b6c94', emissiveIntensity: .35 });
  let L = 0; for (let i = 0; i < path.length - 1; i++) { const l = path[i].distanceTo(path[i + 1]); segs.push({ a: path[i], b: path[i + 1], l, at: L, m: null }); L += l; }
  for (const s of segs) { s.m = cyl(s.a, s.b, R * 1.08, flowM); s.m.castShadow = false; }
  const head = new THREE.Mesh(new THREE.SphereGeometry(R * 1.7, 16, 12), mat('#c8f0ff', { emissive: '#7fd6ff', emissiveIntensity: .8 })); scene.add(head);
  return { L, set(t0, t) {
    const d = (t - t0) * speed;
    for (const s of segs) {
      const k = clamp((d - s.at) / s.l); s.m.visible = k > 0;
      if (k > 0) { s.m.scale.y = s.l * k; s.m.position.copy(s.a).lerp(s.b, k / 2); }
    }
    head.visible = d > 0 && d < L;
    if (head.visible) { const s = segs.find(s => d >= s.at && d < s.at + s.l); head.position.copy(s.a).lerp(s.b, (d - s.at) / s.l); head.scale.setScalar(1 + .15 * Math.sin(t * 30)); }
    return d / L;
  } };
}
const flow1 = makeFlow(path1, 6.5), flow2 = makeFlow(path2, 7);

// ---------- pump (on a pad, behind the cut) ----------
const pumpG = new THREE.Group(); pumpG.position.copy(PUMP); scene.add(pumpG);
box(-.8, -.45, -.6, .8, -.35, .6, mat(C.concrete), true, pumpG);
box(-.55, -.35, -.4, .35, .35, .4, mat(C.pump, { roughness: .5 }), true, pumpG);
const motor = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .55, 20), mat('#24548a', { roughness: .45 }));
motor.rotation.z = Math.PI / 2; motor.position.set(.55, 0, 0); motor.castShadow = true; pumpG.add(motor);
const fan = box(-.05, -.25, -.02, .05, .25, .02, mat('#e8eef2'), false, new THREE.Group()); const fanG = fan.parent; fanG.position.set(.85, 0, 0); pumpG.add(fanG);
const lamp = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), mat('#3a3a3a', { emissive: '#3aff6a', emissiveIntensity: 0 })); lamp.position.set(-.1, .42, .25); pumpG.add(lamp);

// ---------- water tower and its tank, cut open ----------
const tankG = new THREE.Group(); scene.add(tankG);
for (const x of [TANK.x0 + .3, TANK.x1 - .3]) for (const z of [-.4, TANK.z0 + .4]) box(x - .12, .14, z - .12, x + .12, TANK.y0, z + .12, mat(C.steel, { roughness: .5 }), true, tankG);
for (const y of [2.6, 5.0]) box(TANK.x0 + .3, y, -.45, TANK.x1 - .3, y + .1, -.35, mat(C.steel), true, tankG);
const tw = .14, tm = mat('#dfe3e6', { roughness: .5 });
box(TANK.x0, TANK.y0, TANK.z0, TANK.x1, TANK.y0 + tw, 0, tm, true, tankG); box(TANK.x0, TANK.y0, TANK.z0, TANK.x0 + tw, TANK.y1, 0, tm, true, tankG);
box(TANK.x1 - tw, TANK.y0, TANK.z0, TANK.x1, TANK.y1, 0, tm, true, tankG); box(TANK.x0, TANK.y0, TANK.z0, TANK.x1, TANK.y1, TANK.z0 + tw, mat('#b7bdc2'), true, tankG);
box(TANK.x0 - .05, TANK.y1, TANK.z0, TANK.x1 + .05, TANK.y1 + tw, 0, tm, true, tankG);
for (const [x0, y0, x1, y1] of [[TANK.x0, TANK.y0, TANK.x1, TANK.y0 + tw], [TANK.x0, TANK.y0, TANK.x0 + tw, TANK.y1 + tw], [TANK.x1 - tw, TANK.y0, TANK.x1, TANK.y1 + tw], [TANK.x0 - .05, TANK.y1, TANK.x1 + .05, TANK.y1 + tw]])
  box(x0, y0, 0, x1, y1, .012, mat('#f2c94c', { roughness: .6 }), false, tankG);                 // metal cut face: section yellow
const tankWater = box(TANK.x0 + tw, TANK.y0 + tw, TANK.z0 + tw, TANK.x1 - tw, TANK.y0 + tw + 1, -.01,
  new THREE.MeshStandardMaterial({ color: C.water, roughness: .15, transparent: true, opacity: .75 }), false, tankG);
const tankBase = TANK.y0 + tw, tankFull = TANK.y1 - .35;

// ---------- house, trees, hills ----------
function house(x, z, w, d, h) {
  box(x - w / 2, .14, z - d / 2, x + w / 2, h, z + d / 2, mat(C.wall));
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2 - .4, 0), new THREE.Vector2(w / 2 + .4, 0), new THREE.Vector2(0, 2.0)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: d + .6, bevelEnabled: false }), mat(C.roof, { flatShading: true }));
  roof.position.set(x, h, z - d / 2 - .3); roof.castShadow = true; scene.add(roof);
  box(x - .5, .14, z + d / 2, x + .5, 2.1, z + d / 2 + .05, mat('#9a6b48'));
  for (const dx of [-2, 2]) box(x + dx - .6, 1.2, z + d / 2, x + dx + .6, 2.2, z + d / 2 + .05, mat('#9fc6d8', { roughness: .3 }));
}
house(-6.5, -13, 7, 5.5, 3.0);
const trees = [];
function tree(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, .14, z); scene.add(g);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .18 * s, 1.4 * s, 6), mat(C.trunk, { flatShading: true })); tr.position.y = .7 * s; tr.castShadow = true; g.add(tr);
  const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(.95 * s, 0), mat(rnd() > .5 ? C.leaf : C.leaf2, { flatShading: true }));
  lf.position.y = 1.9 * s; lf.rotation.set(rnd(), rnd(), rnd()); lf.castShadow = true; g.add(lf); trees.push({ g, ph: rnd() * 6 });
}
for (const [x, z, s] of [[-12, -6, 1.2], [11.5, -9, 1.4], [-1.5, -18, 1.5], [14, -20, 1.6], [-16, -18, 1.7], [3, -26, 1.4], [-9, -28, 1.3], [9, -4, .9]]) tree(x, z, s);
for (const [x, z, r] of [[-28, -60, 15], [8, -64, 19], [34, -58, 13]]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), mat('#9fd17a')); hl.position.set(x, -r * .72, z); hl.scale.y = .5; scene.add(hl); }

// ---------- the timeline: one sentence, one change (times are the narration's word times) ----------
// Without a voice in this demo, the caption cards stand for the narration words.
const CARDS = [
  [0.5, 'under'], [1.4, 'your yard'], [3.0, 'groundwater'], [5.6, 'a well'], [8.0, 'the pump'],
  [10.0, 'pulls it up'], [12.6, 'to the tank'], [15.2, 'fills it'], [17.6, 'every tap'],
];
const CARD_END = 19.4;
const T = { water: 3.0, well: 5.6, pump: 8.0, flow1: 10.0, flow2: 12.6, fill: 15.2, end: 17.6 };

// camera poses: target point and distance; elevation fixed at ~14° down; the subject sits above the caption band
const POSES = [
  [0.0, V(2.0, 1.0, -1.5), 52, -.05],
  [2.6, V(-0.6, -5.8, -1.0), 30, -.03],
  [5.2, V(0.4, -3.6, -1.0), 34, -.01],
  [7.6, V(2.0, 0.4, -1.0), 24, .02],
  [11.8, V(4.2, 4.6, -1.2), 36, .04],
  [14.8, V(6.4, 7.8, -1.2), 22, .03],
  [17.2, V(2.2, 0.6, -1.5), 54, -.03],
];
const cam = new THREE.PerspectiveCamera(34, W / H, .1, 900);
function camAt(t) {
  let i = 0; while (i < POSES.length - 1 && t >= POSES[i + 1][0]) i++;
  const a = POSES[i], b = POSES[Math.min(i + 1, POSES.length - 1)];
  const k = b === a ? 0 : ss(seg(t, b[0] - 2.2, b[0]));             // move during the 2.2 s before the next pose's line
  const tgt = a[1].clone().lerp(b[1], k), dist = a[2] + (b[2] - a[2]) * k, az = a[3] + (b[3] - a[3]) * k + Math.sin(t * .23) * .015;
  const el = .25;
  cam.position.set(tgt.x + Math.sin(az) * dist * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + Math.cos(az) * dist * Math.cos(el));
  const look = tgt.clone(); look.y -= dist * .14;                   // aim below the subject: it lands in the upper half, clear of the captions
  cam.lookAt(look);
}

// ---------- tags and caption cards ----------
const ui = document.getElementById('ui');
const TAGS = [
  { text: 'GROUNDWATER', at: V(4.2, -7.0, 0), t: T.water, until: 99 },
  { text: 'WELL', at: V(2.6, -3.2, 0), t: T.well, until: 99 },
  { text: 'PUMP', at: V(3.2, 1.75, -.6), t: T.pump, until: 99 },
  { text: 'TANK', at: V(7.1, 6.6, 0), t: T.flow2, until: 99 },
];
for (const g of TAGS) { g.el = document.createElement('div'); g.el.className = 'tag'; g.el.textContent = g.text; ui.appendChild(g.el); }
const cap = document.createElement('div'); cap.className = 'cap'; cap.style.top = (H * .665) + 'px'; ui.appendChild(cap);
const pv = new THREE.Vector3();
const cardAt = t => { let c = null; for (let i = 0; i < CARDS.length; i++) { const end = i + 1 < CARDS.length ? CARDS[i + 1][0] : CARD_END; if (t >= CARDS[i][0] && t < end) c = CARDS[i]; } return c; };

// ---------- sound events ----------
window.EV = [
  ...TAGS.map(g => ({ t: g.t, type: 'pop' })),
  { t: T.well, type: 'rise' }, { t: T.pump, type: 'pump_on' }, { t: T.flow1, type: 'flow', d: flow1.L / 6.5 },
  { t: T.flow2, type: 'flow', d: flow2.L / 7 }, { t: T.fill, type: 'fill', d: 2.4 },
];
window.DUR = 20;

window.render = (time) => {
  // groundwater: the wet band brightens when named
  const gw = ss(seg(time, T.water, T.water + .8));
  for (const m of wetMats) m.color.set(C.wet).lerp(new THREE.Color('#3f86a8'), gw * .55);
  // well rises out of the ground when named
  const wk = eo(seg(time, T.well, T.well + 1.1));
  well.position.y = (1 - wk) * -11; well.visible = wk > 0; plug.visible = time < T.well + .05;
  wellWater.position.y = (SY0 + .22 + -6.6) / 2 + Math.sin(time * 1.7) * .02;
  // pump pops in, its lamp turns green, the fan spins
  const pk = pop(time - T.pump); pumpG.scale.setScalar(Math.max(1e-3, pk)); pumpG.visible = pk > 0;
  const on = time >= T.flow1 - .3; lamp.material.emissiveIntensity = on ? 2 : 0; fanG.rotation.x = on ? (time - T.flow1) * 40 : 0;
  pumpG.position.y = PUMP.y + (on ? Math.sin(time * 70) * .004 : 0);
  // pipes appear with the pump
  for (const p of pipes) p.visible = time >= T.pump - .2;
  // the flows
  flow1.set(T.flow1, time); flow2.set(T.flow2, time);
  // the tank level rises
  const lvl = tankBase + .35 + (tankFull - tankBase - .35) * eo(seg(time, T.fill, T.fill + 2.4)) + Math.sin(time * 2.1) * .015;
  tankWater.scale.y = lvl - tankBase; tankWater.position.y = (tankBase + lvl) / 2;
  tankG.visible = time >= T.pump - .2;
  // trees breathe
  for (const tr of trees) tr.g.rotation.z = Math.sin(time * .9 + tr.ph) * .015;

  camAt(time);
  renderer.render(scene, cam);

  // tags: projected each frame; the newest one is red
  let newest = null; for (const g of TAGS) if (time >= g.t) newest = g;
  for (const g of TAGS) {
    const k = pop((time - g.t) * 1.3), vis = time >= g.t && time < g.until;
    g.el.style.display = vis ? 'block' : 'none'; if (!vis) continue;
    pv.copy(g.at).project(cam);
    const hw = g.el.offsetWidth / 2 + 24; g.el.style.left = clamp((pv.x + 1) / 2 * W, hw, W - hw) + 'px'; const yy = (1 - pv.y) / 2 * H; g.el.style.top = yy + 'px'; if (yy < H * .08 || yy > H * .62) g.el.style.display = 'none';
    g.el.style.transform = `translate(-50%,-50%) scale(${k})`;
    g.el.className = 'tag' + (g === newest ? ' acc' : '');
  }
  const c = cardAt(time);
  cap.textContent = c ? c[1] : '';
  cap.style.transform = c ? `scale(${.85 + .15 * pop((time - c[0]) * 1.6)})` : '';
};
window.TEXTS = (time) => {
  const out = [];
  for (const g of TAGS) if (g.el.style.display !== 'none') { const r = g.el.getBoundingClientRect(); out.push({ id: 'tag-' + g.text, text: g.text, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }); }
  if (cap.textContent) { const r = cap.getBoundingClientRect(); out.push({ id: 'cap', text: cap.textContent, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, pass: true }); }
  return out;
};
await document.fonts.load("96px 'Lilita One'"); await document.fonts.load("500 30px 'Fredoka'");
window.render(0);
window.READY = true;
