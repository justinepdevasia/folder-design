import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { createFrontCoverTexture, createInfoPocketTexture, createSectionLabel, createSponsorSheet } from './textures.js';

// ============================================================================
// CONFIG  — everything you might want to tweak for the sample lives here.
// ============================================================================
const CONFIG = {
  front: {
    realtor: 'HOMELAND',
    realtorSub: 'REALTY CORP',
    title: 'JJ TITLE',
    titleSub: 'TITLE & ESCROW SERVICES',
    tagline: 'Your home. Our expertise. One seamless closing.',
  },
  // Four premium sponsor brochures on the BACK (2x2), each composited over an
  // AI-generated hero image. Names kept exactly; designed to sell sponsorship.
  backSponsors: [
    {
      hero: 'assets/skyline-hero.jpg', accent: '#2f86c9', icon: 'skyline',
      name: 'SKYLINE TITLE SUPPORT', kicker: 'MUNICIPAL LIEN SEARCH SPECIALISTS',
      headline: ['Title support that keeps', 'every closing on schedule.'],
      services: ['Municipal Lien Search', 'Estoppel Letters', 'Code & Permit Research', 'Utility Lien Searches'],
      contact: [['CALL', '1-888-553-4627'], ['ONLINE', 'skylinetitlesupport.com']],
    },
    {
      hero: 'assets/target-hero.jpg', accent: '#34a266', icon: 'target',
      name: 'TARGET SURVEYING', kicker: 'LICENSED LAND SURVEYORS · FLORIDA',
      headline: ['Precision surveys that', 'move closings forward.'],
      services: ['Boundary & Location', 'Elevation Certificates', 'ALTA/NSPS Land Title', 'Flood Determinations'],
      contact: [['CALL', '561-640-4800'], ['TOLL FREE', '1-800-226-4807']],
    },
    {
      hero: 'assets/wfg-hero.jpg', accent: '#c0392b', icon: 'wfg',
      name: 'WFG NATIONAL TITLE', kicker: 'NATIONAL TITLE INSURANCE & SETTLEMENT',
      headline: ['National strength, backed', 'by genuine title expertise.'],
      services: ['Title Insurance', 'Title Search & Exam', 'Settlement Services', 'Underwriting Support'],
      contact: [['COVERAGE', 'Underwritten Nationwide'], ['BACKED BY', 'Williston Financial']],
    },
    {
      hero: 'assets/firstclass-hero.jpg', accent: '#c6a35a', icon: 'shield',
      name: 'FIRST CLASS INSPECTIONS', kicker: 'CERTIFIED HOME INSPECTIONS',
      headline: ['A first-class inspection,', 'every single time.'],
      services: ['Full Home Inspection', '4-Point Inspection', 'Wind Mitigation', 'Roof Certification'],
      contact: [['CALL', '(786) 760-2970'], ['SERVING', 'Miami-Dade & Broward']],
    },
  ],
  // INSIDE pockets — content printed on the visible pocket face, over an
  // AI-generated hero image (generated via Replicate).
  pockets: {
    insurance: {
      label: 'YOUR INSURANCE PARTNER',
      hero: 'assets/insurance-hero.jpg',
      brand: 'GOOSEHEAD INSURANCE',
      brandSub: 'INDEPENDENT INSURANCE, DONE RIGHT',
      headline: ['Coverage that protects', 'what matters most.'],
      bullets: ['Home & Flood', 'Auto & Umbrella', 'Bundled Savings'],
      contact: 'goosehead.com  ·  every carrier, one agency',
    },
    mortgage: {
      label: 'YOUR MORTGAGE PARTNER',
      hero: 'assets/mortgage-hero.jpg',
      brand: 'HOLLYWOOD MORTGAGE',
      brandSub: 'PURCHASE · REFINANCE · PRE-APPROVAL',
      headline: ['Financing that closes', 'on time, every time.'],
      bullets: ['Conventional', 'FHA & VA', 'Jumbo & Refi'],
      contact: 'hollywoodmortgage.com  ·  NMLS #1885302',
    },
  },
};

// folder dimensions (1 unit ~ 1.5 inches, just a working scale)
const PANEL_W = 4.5;
const PANEL_H = 6.0;
const BOARD_T = 0.07;
const OPEN_ANGLE = 0.12;     // radians — slight V so the fold reads in 3D (kept flat/frontal)
const CLOSED_ANGLE = Math.PI;
// the hinged cover sits this far in front of the static panel, so when closed
// it lies ON TOP of the contents (the pockets/cards rise ~0.11 above the board)
const COVER_GAP = 0.17;

// ============================================================================
// Scene / renderer / camera
// ============================================================================
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1018');
scene.fog = new THREE.Fog('#0b1018', 22, 40);

// tighter near/far → far better depth precision (kills surface flicker)
const camera = new THREE.PerspectiveCamera(42, 2, 0.5, 60);
camera.position.set(0.8, 0.9, 11.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.09;
controls.minDistance = 4;
controls.maxDistance = 40; // room for the fit-to-aspect zoom-out on tall phones
controls.target.set(0, 0, 0);

// ---- lighting --------------------------------------------------------------
scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x2a2f3a, 0.65));
const amb = new THREE.AmbientLight(0xffffff, 0.25);
scene.add(amb);

const key = new THREE.DirectionalLight(0xfff4e2, 2.0);
key.position.set(5, 9, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1;
key.shadow.camera.far = 40;
key.shadow.camera.left = -10;
key.shadow.camera.right = 10;
key.shadow.camera.top = 10;
key.shadow.camera.bottom = -10;
key.shadow.bias = -0.0004;
key.shadow.radius = 4;
scene.add(key);

const fill = new THREE.DirectionalLight(0xbfd4ff, 0.6);
fill.position.set(-7, 3, 4);
scene.add(fill);

// rim/back light — lights the back (sponsor) face, which faces away from the
// key & fill lights. Kept strong so the sponsor brochures read bright.
const rim = new THREE.DirectionalLight(0xffffff, 1.7);
rim.position.set(0, 5, -9);
scene.add(rim);

const backFill = new THREE.DirectionalLight(0xdfe8ff, 0.6);
backFill.position.set(-6, 2, -7);
scene.add(backFill);

// ---- floor (catches a soft shadow) ----------------------------------------
const floorGeo = new THREE.PlaneGeometry(60, 60);
const floorMat = new THREE.MeshStandardMaterial({ color: '#0f151f', roughness: 1, metalness: 0 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -PANEL_H / 2 - 0.5;
floor.receiveShadow = true;
scene.add(floor);

const shadowCatcher = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.ShadowMaterial({ opacity: 0.4 })
);
shadowCatcher.rotation.x = -Math.PI / 2;
shadowCatcher.position.y = -PANEL_H / 2 - 0.49;
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

// ============================================================================
// Texture loading
// ============================================================================
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
function loadTex(url) {
  const t = loader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const tex = {
  back: CONFIG.backSponsors.map(createSponsorSheet),
  front: createFrontCoverTexture(CONFIG.front),
  insurance: createInfoPocketTexture(CONFIG.pockets.insurance),
  mortgage: createInfoPocketTexture(CONFIG.pockets.mortgage),
  insuranceLabel: createSectionLabel(CONFIG.pockets.insurance.label),
  mortgageLabel: createSectionLabel(CONFIG.pockets.mortgage.label),
};

const loadingEl = document.getElementById('loading');
manager.onLoad = () => { loadingEl.classList.add('hidden'); };
manager.onError = (u) => { console.warn('Failed to load', u); };
// front/mortgage are canvas textures (already ready); if there were 0 image
// loads, still hide the overlay.
setTimeout(() => { if (manager.itemsTotal === 0) loadingEl.classList.add('hidden'); }, 50);

// ============================================================================
// Materials
// ============================================================================
const cardstock = new THREE.MeshStandardMaterial({ color: '#1c3a5e', roughness: 0.82, metalness: 0.02 });
const interiorMat = new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.95, metalness: 0 });
const pocketMat = new THREE.MeshStandardMaterial({ color: '#16324f', roughness: 0.7, metalness: 0.05 });
const goldMat = new THREE.MeshStandardMaterial({ color: '#c6a35a', roughness: 0.35, metalness: 0.85 });

function paperMat(map, emissive = 0) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0 });
  if (emissive > 0) {
    m.emissive = new THREE.Color(0xffffff);
    m.emissiveMap = map;
    m.emissiveIntensity = emissive; // self-illuminate so the print stays bright
  }
  return m;
}

// An "art" plane that faces -Z (outward on the back of a panel). It's rotated
// 180° about Y so the textured face points outward. Because we always view that
// face from the matching side (camera behind for the back, cover swung to the
// front when closed), the rotation needs no texture mirror — text stays readable.
function exteriorArt(map, w, h, emissive = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paperMat(map, emissive));
  mesh.rotation.y = Math.PI;
  return mesh;
}

// ============================================================================
// Build a panel (board + exterior art + interior surface + pocket + card)
// Interior is the +Z face; exterior art lives on the -Z face.
// ============================================================================
function buildBoard() {
  const geo = new RoundedBoxGeometry(PANEL_W, PANEL_H, BOARD_T, 4, 0.05);
  const mesh = new THREE.Mesh(geo, cardstock);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// thin cream "liner" so the interior face looks like paper, not the navy board
function interiorLiner() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W - 0.12, PANEL_H - 0.12), interiorMat);
  m.position.z = BOARD_T / 2 + 0.006;
  m.receiveShadow = true;
  return m;
}

// A Shape (centered at origin) shaped like a real folder pocket: straight sides
// and bottom, with a gently curved (concave) top edge.
function curvedPocketShape(w, h, dip) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  s.quadraticCurveTo(0, h / 2 - 2 * dip, -w / 2, h / 2); // concave curved top
  s.lineTo(-w / 2, -h / 2);
  return s;
}

// Flat curved-top geometry with UVs remapped to 0..1 over its bounding box, so a
// rectangular texture maps onto it without distortion.
function curvedPanelGeometry(w, h, dip) {
  const geo = new THREE.ShapeGeometry(curvedPocketShape(w, h, dip), 28);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

// A realistic, compact folder pocket: the brochure is printed on a curved-top
// panel, with a curved gold lip along the opening and a label above it.
function buildInfoPocket(infoTex, labelTex) {
  const g = new THREE.Group();

  const pocketH = 2.85;          // smaller, more realistic than half the panel
  const pocketW = 3.5;
  const dip = 0.16;              // how much the top edge curves down in the middle
  const pocketBottom = -PANEL_H / 2 + 0.42;
  const pocketCenterY = pocketBottom + pocketH / 2;
  const pocketTopY = pocketBottom + pocketH;

  const zBody = BOARD_T / 2 + 0.04;
  const zPanel = BOARD_T / 2 + 0.095;
  const zLip = BOARD_T / 2 + 0.105;

  // curved-top navy pocket body (slight depth for shadow)
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(curvedPocketShape(pocketW, pocketH, dip), { depth: 0.05, bevelEnabled: false }),
    pocketMat
  );
  body.position.set(0, pocketCenterY, zBody);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // the printed brochure on the curved-top panel
  const panelW = pocketW - 0.14, panelH = pocketH - 0.14;
  const panel = new THREE.Mesh(
    curvedPanelGeometry(panelW, panelH, dip * (panelH / pocketH)),
    paperMat(infoTex)
  );
  panel.position.set(0, pocketCenterY, zPanel);
  g.add(panel);

  // curved gold lip following the pocket's top edge
  const topY = pocketCenterY + pocketH / 2;
  const lipCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(pocketW / 2, topY, zLip),
    new THREE.Vector3(0, topY - 2 * dip, zLip),
    new THREE.Vector3(-pocketW / 2, topY, zLip)
  );
  const lip = new THREE.Mesh(new THREE.TubeGeometry(lipCurve, 40, 0.03, 10, false), goldMat);
  g.add(lip);

  // printed section label on the liner above the pocket
  const labelW = 3.0, labelH = labelW * (150 / 1040);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(labelW, labelH),
    new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false })
  );
  label.position.set(0, pocketTopY + (PANEL_H / 2 - pocketTopY) / 2 + 0.15, BOARD_T / 2 + 0.01);
  g.add(label);

  return g;
}

// ---- LEFT panel (static): back ads on -Z, insurance pocket on +Z ----
const folder = new THREE.Group();

// ---- BASE panel (static, right side): back sponsors on -Z, mortgage pocket on +Z ----
const base = new THREE.Group();
base.position.set(PANEL_W / 2, 0, 0);
base.add(buildBoard());
base.add(interiorLiner());

// back 2x2 sponsor ads (each its own outward-facing plane)
{
  const iw = 1.95, ih = iw / 0.75; // portrait 3:4
  const xs = [-1.05, 1.05], ys = [1.45, -1.45];
  let i = 0;
  for (const y of ys) {
    for (const x of xs) {
      const art = exteriorArt(tex.back[i++], iw, ih, 0.45); // self-lit so sponsors stay bright
      art.position.set(x, y, -BOARD_T / 2 - 0.004);
      base.add(art);
    }
  }
}
base.add(buildInfoPocket(tex.mortgage, tex.mortgageLabel)); // mortgage on the right when open
folder.add(base);

// ---- COVER panel (hinged, folds over the base from the LEFT): front cover on -Z,
// insurance pocket on +Z. The binder/spine therefore sits on the LEFT of the closed
// cover (like a book) and runs down the middle when the folder is open.
const hinge = new THREE.Group(); // pivot at spine (x=0)
hinge.position.z = COVER_GAP;    // lift cover in front of the contents
const cover = new THREE.Group();
cover.position.set(-PANEL_W / 2, 0, 0);
cover.add(buildBoard());
cover.add(interiorLiner());

{
  const fc = exteriorArt(tex.front, PANEL_W - 0.18, PANEL_H - 0.18);
  fc.position.set(0, 0, -BOARD_T / 2 - 0.004);
  cover.add(fc);
}
cover.add(buildInfoPocket(tex.insurance, tex.insuranceLabel)); // insurance on the left when open
hinge.add(cover);
hinge.rotation.y = CLOSED_ANGLE; // start closed (showing front cover)
folder.add(hinge);

// spine accent — bridges the gap between the base and the lifted cover
const spine = new THREE.Mesh(
  new THREE.BoxGeometry(0.08, PANEL_H, COVER_GAP + BOARD_T),
  goldMat
);
spine.position.set(0, 0, COVER_GAP / 2);
folder.add(spine);

scene.add(folder);

// ============================================================================
// Camera choreography — each view is a destination (camera offset expressed in
// SPHERICAL coords around its look-at target, plus the folder's open angle).
// Transitions interpolate the orbit (so the camera arcs AROUND the folder
// instead of cutting through it) on a fixed, eased timeline.
// ============================================================================
// When closed, the cover folds over onto the static panel, so the closed folder
// is centered at x = -PANEL_W/2 (not the spine at x=0). Front/back target that
// center, straight-on, so the cover sits dead-center in the frame.
const CLOSED_CX = PANEL_W / 2;
// Each view = a direction to look from + the content box (halfW/halfH) to frame.
// The camera DISTANCE is derived from the live viewport aspect, so the whole
// folder fits on any screen — wide desktop or tall phone — without clipping.
const PRESETS = {
  front:  { look: [CLOSED_CX, 0, 0], dir: [0, 0.05, 1],  halfW: 2.5, halfH: 3.3, angle: CLOSED_ANGLE },
  back:   { look: [CLOSED_CX, 0, 0], dir: [0, 0.05, -1], halfW: 2.5, halfH: 3.3, angle: CLOSED_ANGLE },
  open:   { look: [0, -0.1, 0],      dir: [0, 0.05, 1],  halfW: 5.4, halfH: 3.4, angle: OPEN_ANGLE },
  inside: { look: [0, -0.12, 0],     dir: [0, 0.04, 1],  halfW: 4.9, halfH: 3.1, angle: OPEN_ANGLE },
};

const TRANSITION = 1.15;              // seconds per view change
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

const from = { tgt: new THREE.Vector3(), sph: new THREE.Spherical(), angle: 0 };
const to   = { tgt: new THREE.Vector3(), sph: new THREE.Spherical(), angle: 0 };
const _off = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _sph = new THREE.Spherical();
let tweenT = 0, tweening = false;

function presetToState(p, out) {
  out.tgt.set(...p.look);
  // aspect MUST match the render target (the canvas), so the fit frames correctly
  const aspect = (canvas.clientWidth || 16) / (canvas.clientHeight || 9);
  const t = Math.tan((camera.fov * Math.PI / 180) / 2);
  // distance that frames both halfH (vertically) and halfW (horizontally)
  const dist = Math.max(p.halfH / t, p.halfW / (t * aspect)) * 1.1;
  _dir.set(...p.dir).normalize().multiplyScalar(dist);
  out.sph.setFromVector3(_dir);
  out.angle = p.angle;
}

function snapTo(p) {
  presetToState(p, to);
  controls.target.copy(to.tgt);
  camera.position.copy(_off.setFromSpherical(to.sph).add(to.tgt));
  hinge.rotation.y = to.angle;
  tweening = false;
  controls.update();
}

function transitionTo(p) {
  // start = wherever we are right now (interruptible & smooth from any state)
  from.tgt.copy(controls.target);
  _off.copy(camera.position).sub(controls.target);
  from.sph.setFromVector3(_off);
  from.angle = hinge.rotation.y;

  presetToState(p, to);

  // take the shortest way around the azimuth, and unwrap the fold angle too
  const PI2 = Math.PI * 2;
  let dTheta = ((to.sph.theta - from.sph.theta) % PI2 + PI2 * 1.5) % PI2 - Math.PI;
  to.sph.theta = from.sph.theta + dTheta;

  tweenT = 0;
  tweening = true;
  controls.autoRotate = false;
}

// auto-spin is ON by default — the folder slowly turns on load for a strong
// first impression, until the viewer takes control.
const spinBtn = document.getElementById('spin');
let autoSpin = true;
function setSpin(on) {
  autoSpin = on;
  spinBtn.classList.toggle('active', on);
}

// track the active view so we can re-frame it when the viewport changes
let currentView = 'front';
let userTookOver = false;

// ---- UI buttons ----
document.querySelectorAll('[data-view]').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('[data-view]').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    currentView = b.dataset.view;
    userTookOver = false;
    setSpin(false);                 // picking a view stops the spin so it stays framed
    transitionTo(PRESETS[b.dataset.view]);
  });
});

spinBtn.addEventListener('click', () => setSpin(!autoSpin));

// grabbing the model cancels any running transition AND stops auto-spin
controls.addEventListener('start', () => { tweening = false; userTookOver = true; setSpin(false); });

// orientation changes can settle a frame late; nudge a re-frame after a beat
// (the per-frame resize() below already handles ordinary size changes)
window.addEventListener('orientationchange', () => {
  setTimeout(() => { if (!tweening && !userTookOver) snapTo(PRESETS[currentView]); }, 200);
});

// ============================================================================
// Resize + render loop
// ============================================================================
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // re-frame the active view for the new aspect (e.g. phone rotation),
    // unless the viewer has taken manual control of the camera
    if (!tweening && !userTookOver) snapTo(PRESETS[currentView]);
  }
}

const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 1 / 20); // clamp to avoid jumps after stalls
  resize();

  if (tweening) {
    tweenT = Math.min(1, tweenT + dt / TRANSITION);
    const e = easeInOutCubic(tweenT);
    _sph.set(
      lerp(from.sph.radius, to.sph.radius, e),
      lerp(from.sph.phi, to.sph.phi, e),
      lerp(from.sph.theta, to.sph.theta, e)
    );
    controls.target.copy(from.tgt).lerp(to.tgt, e);
    camera.position.copy(_off.setFromSpherical(_sph).add(controls.target));
    camera.lookAt(controls.target); // keep the folder framed throughout the move
    hinge.rotation.y = lerp(from.angle, to.angle, e);
    if (tweenT >= 1) { tweening = false; controls.update(); }
  } else {
    controls.autoRotate = autoSpin;
    controls.autoRotateSpeed = -0.9; // negative → anticlockwise
    controls.update();
  }

  renderer.render(scene, camera);

  // hide the loading overlay once the first frame is on screen
  if (!firstFramePainted) {
    firstFramePainted = true;
    loadingEl.classList.add('hidden');
  }

  requestAnimationFrame(tick);
}
let firstFramePainted = false;

// start on the requested view (?view=front|back|open|inside), default front
const startView = new URLSearchParams(location.search).get('view');
const initial = PRESETS[startView] ? startView : 'front';
currentView = initial;
snapTo(PRESETS[initial]);
document.querySelector(`[data-view="${initial}"]`).classList.add('active');
// a deep-linked view (?view=…) should hold still; otherwise spin by default
if (startView && PRESETS[startView]) setSpin(false);
else setSpin(true);
tick();
