/**
 * Procedural 3D supplement packages for the "Nima sotamiz" stage (three.js).
 * Loaded with import() only when that section mounts. Every model is built in
 * code (lathe profiles, ridged lids, canvas-drawn labels) — no external model
 * files to download or license.
 */
import {
  ACESFilmicToneMapping,
  HemisphereLight,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FrontSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';

export interface ProductStage {
  /** Start / stop the render loop (only render while the stage is on screen). */
  setActive(active: boolean): void;
  dispose(): void;
}

interface LabelSpec {
  bg: string;
  ink: string;
  accent: string;
  title: string;
  title2: string;
  tagline: string;
  weight: string;
  flavor?: string;
}

const RED = '#E30613';
const DISPLAY = '"Oswald Variable", Impact, sans-serif';
const BODY = '"Manrope Variable", Arial, sans-serif';

/* ------------------------------------------------------------------ */
/* Label textures                                                      */
/* ------------------------------------------------------------------ */

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  size: number,
  maxW: number,
) {
  let s = size;
  ctx.font = `${weight} ${s}px ${family}`;
  while (ctx.measureText(text).width > maxW && s > 8) {
    s -= 2;
    ctx.font = `${weight} ${s}px ${family}`;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Small "ISO PIT" brand mark drawn on labels. */
function brandMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, ink: string) {
  ctx.fillStyle = RED;
  ctx.fillRect(x, y - size * 0.62, size * 0.42, size * 0.62);
  ctx.fillStyle = ink;
  ctx.font = `700 ${size}px ${DISPLAY}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText('ISO PIT', x + size * 0.62, y);
}

/** Supplement-facts panel for the back of a label. */
function backPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ink: string,
) {
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = Math.max(2, h * 0.012);
  ctx.strokeRect(x, y, w, h);
  ctx.font = `800 ${h * 0.09}px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.fillText('SUPPLEMENT FACTS', x + w * 0.05, y + h * 0.15, w * 0.9);
  ctx.fillRect(x + w * 0.05, y + h * 0.2, w * 0.9, h * 0.025);
  for (let i = 0; i < 6; i++) {
    const ly = y + h * (0.32 + i * 0.1);
    ctx.globalAlpha = 0.75;
    ctx.fillRect(x + w * 0.05, ly, w * (0.35 + ((i * 37) % 30) / 100), h * 0.03);
    ctx.fillRect(x + w * 0.75, ly, w * 0.18, h * 0.03);
    ctx.globalAlpha = 1;
  }
}

function barcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - w * 0.06, y - h * 0.08, w * 1.12, h * 1.16);
  ctx.fillStyle = '#0a0a0a';
  let cx = x;
  let i = 0;
  while (cx < x + w) {
    const bw = (((i * 7919) % 4) + 1) * (w / 120);
    if (i % 2 === 0) ctx.fillRect(cx, y, bw, h);
    cx += bw;
    i++;
  }
}

/** Label textures made by the current build, uploaded to the GPU one per frame. */
let madeTextures: Texture[] = [];
/** Wrap-label width in px: smaller on phones (smaller canvas, less GPU memory). */
let wrapWidth = 2048;

function canvasTexture(c: HTMLCanvasElement) {
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  madeTextures.push(tex);
  return tex;
}

/** Wrap-around label for tubs and bottles; the front is centred at u = 0.5. */
function wrapLabel(spec: LabelSpec, aspect: number): CanvasTexture {
  const w = wrapWidth;
  const h = Math.round(w / aspect);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  const cx = w / 2;
  const accentIsBg = spec.accent === spec.bg;

  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, w, h);

  // diagonal accent band behind the title
  if (!accentIsBg) {
    ctx.save();
    ctx.translate(cx, h * 0.53);
    ctx.rotate(-0.16);
    ctx.fillStyle = spec.accent;
    ctx.fillRect(-w * 0.3, -h * 0.065, w * 0.6, h * 0.13);
    ctx.restore();
  }

  // thin rules top and bottom
  ctx.fillStyle = accentIsBg ? spec.ink : spec.accent;
  ctx.fillRect(0, h * 0.06, w, h * 0.012);
  ctx.fillRect(0, h * 0.93, w, h * 0.012);

  brandMark(ctx, cx - w * 0.14, h * 0.21, h * 0.075, spec.ink);

  ctx.fillStyle = spec.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  fitFont(ctx, spec.title, 700, DISPLAY, h * 0.36, w * 0.3);
  ctx.fillText(spec.title, cx, h * 0.57);
  fitFont(ctx, spec.title2, 600, DISPLAY, h * 0.15, w * 0.3);
  ctx.fillText(spec.title2, cx, h * 0.74);

  ctx.font = `700 ${h * 0.045}px ${BODY}`;
  ctx.globalAlpha = 0.85;
  ctx.fillText(spec.tagline, cx, h * 0.85, w * 0.32);
  ctx.globalAlpha = 1;

  // weight badge
  ctx.font = `700 ${h * 0.06}px ${DISPLAY}`;
  const bw = ctx.measureText(spec.weight).width + h * 0.08;
  roundRect(ctx, cx + w * 0.09, h * 0.12, bw, h * 0.1, h * 0.02);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(spec.weight, cx + w * 0.09 + h * 0.04, h * 0.195);

  if (spec.flavor) {
    ctx.fillStyle = spec.ink;
    ctx.globalAlpha = 0.7;
    ctx.font = `600 ${h * 0.04}px ${BODY}`;
    ctx.fillText(spec.flavor, cx - w * 0.14, h * 0.905);
    ctx.globalAlpha = 1;
  }

  // sides + back details, seen while it spins
  backPanel(ctx, w * 0.03, h * 0.22, w * 0.16, h * 0.58, spec.ink);
  barcode(ctx, w * 0.84, h * 0.6, w * 0.1, h * 0.2);
  ctx.fillStyle = spec.ink;
  ctx.globalAlpha = 0.6;
  ctx.font = `600 ${h * 0.035}px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText('ISO PIT  •  TOSHKENT', w * 0.89, h * 0.45);
  ctx.globalAlpha = 1;

  return canvasTexture(c);
}

/** Front / back print of a stand-up pouch (portrait). */
function pouchLabel(spec: LabelSpec, front: boolean): CanvasTexture {
  const w = 1024;
  const h = 1448;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1c1c1c');
  g.addColorStop(0.55, '#0c0c0c');
  g.addColorStop(1, '#3a0307');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // top seal + zipper line
  ctx.fillStyle = '#060606';
  ctx.fillRect(0, 0, w, h * 0.09);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.11);
  ctx.lineTo(w, h * 0.11);
  ctx.stroke();
  ctx.setLineDash([]);

  if (!front) {
    backPanel(ctx, w * 0.12, h * 0.25, w * 0.76, h * 0.42, '#ffffff');
    barcode(ctx, w * 0.3, h * 0.76, w * 0.4, h * 0.08);
    return canvasTexture(c);
  }

  ctx.save();
  ctx.translate(w / 2, h * 0.5);
  ctx.rotate(-0.22);
  ctx.fillStyle = RED;
  ctx.fillRect(-w * 0.75, -h * 0.05, w * 1.5, h * 0.1);
  ctx.restore();

  brandMark(ctx, w * 0.1, h * 0.2, h * 0.04, '#ffffff');
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  fitFont(ctx, spec.title, 700, DISPLAY, h * 0.2, w * 0.82);
  ctx.fillText(spec.title, w / 2, h * 0.46);
  fitFont(ctx, spec.title2, 700, DISPLAY, h * 0.15, w * 0.82);
  ctx.fillText(spec.title2, w / 2, h * 0.62);
  ctx.font = `700 ${h * 0.026}px ${BODY}`;
  ctx.globalAlpha = 0.85;
  ctx.fillText(spec.tagline, w / 2, h * 0.7, w * 0.85);
  ctx.globalAlpha = 1;

  ctx.font = `700 ${h * 0.05}px ${DISPLAY}`;
  const bw = ctx.measureText(spec.weight).width + 60;
  roundRect(ctx, w / 2 - bw / 2, h * 0.76, bw, h * 0.075, 14);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(spec.weight, w / 2, h * 0.818);
  if (spec.flavor) {
    ctx.font = `600 ${h * 0.024}px ${BODY}`;
    ctx.globalAlpha = 0.75;
    ctx.fillText(spec.flavor, w / 2, h * 0.9);
    ctx.globalAlpha = 1;
  }
  return canvasTexture(c);
}

/** Soft round contact shadow. */
function shadowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.8)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.3)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */

const plastic = (color: string, roughness = 0.32) =>
  new MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.22,
  });

/** Jar body: rounded bottom edge, slight shoulder under the lid. */
function bodyProfile(r: number, h: number): Vector2[] {
  const pts: Vector2[] = [new Vector2(0, 0)];
  const rb = Math.min(0.14, r * 0.16);
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    pts.push(new Vector2(r - rb + rb * Math.cos(a), rb + rb * Math.sin(a)));
  }
  pts.push(
    new Vector2(r, h - 0.08),
    new Vector2(r * 0.95, h - 0.02),
    new Vector2(r * 0.93, h),
    new Vector2(0, h),
  );
  return pts;
}

/** Cylinder with fine vertical ridges (screw-cap grip). */
function ridgedCap(r: number, h: number, ridges: number): BufferGeometry {
  const geo = new CylinderGeometry(r, r, h, ridges * 4, 1, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < r * 0.99) continue; // cap centre vertices
    const k = 1 + 0.012 * Math.sign(Math.sin(Math.atan2(z, x) * ridges));
    pos.setXYZ(i, x * k, pos.getY(i), z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

interface Built {
  group: Group;
  height: number;
  width: number;
  update?: (t: number) => void;
}

function tub(
  spec: LabelSpec,
  dims: { r: number; h: number; labelH: number },
  bodyColor: string,
  lidColor: string,
  foilLid = false,
): Built {
  const { r, h, labelH } = dims;
  const g = new Group();
  g.add(new Mesh(new LatheGeometry(bodyProfile(r, h), 72), plastic(bodyColor)));

  const label = new Mesh(
    new CylinderGeometry(r + 0.006, r + 0.006, labelH, 96, 1, true, Math.PI),
    new MeshPhysicalMaterial({
      map: wrapLabel(spec, (2 * Math.PI * r) / labelH),
      roughness: 0.42,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
    }),
  );
  label.position.y = h * 0.47;
  g.add(label);

  const lidH = Math.max(0.28, h * 0.17);
  const lidMat = foilLid
    ? new MeshStandardMaterial({ color: lidColor, metalness: 0.35, roughness: 0.3 })
    : plastic(lidColor, 0.28);
  const lid = new Mesh(ridgedCap(r * 1.035, lidH, 44), lidMat);
  lid.position.y = h + lidH / 2 - 0.02;
  g.add(lid);
  const ring = new Mesh(new CylinderGeometry(r * 0.82, r * 0.86, 0.04, 64), lidMat);
  ring.position.y = h + lidH;
  g.add(ring);

  return { group: g, height: h + lidH, width: r * 2.1 };
}

function pouch(spec: LabelSpec): Built {
  const w = 1.7;
  const h = 2.45;
  const g = new Group();
  const make = (front: boolean) => {
    const geo = new PlaneGeometry(w, h, 40, 60);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (w / 2);
      const y = pos.getY(i) / (h / 2);
      // pillow bulge, flat top seal, fuller bottom (stand-up gusset)
      const fx = 1 - Math.pow(Math.abs(x), 3.2);
      const top = y > 0.8 ? Math.max(0, 1 - (y - 0.8) / 0.06) : 1;
      const fy = (1 - Math.pow(Math.abs(y), 4)) * top * (1 + Math.max(0, -y) * 0.35);
      pos.setZ(i, 0.34 * fx * Math.max(0, fy));
    }
    geo.computeVertexNormals();
    const m = new Mesh(
      geo,
      new MeshPhysicalMaterial({
        map: pouchLabel(spec, front),
        roughness: 0.38,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
        side: front ? FrontSide : DoubleSide,
      }),
    );
    if (!front) m.rotation.y = Math.PI;
    m.position.y = h / 2;
    return m;
  };
  g.add(make(true), make(false));
  return { group: g, height: h, width: w };
}

function bottle(spec: LabelSpec): Built {
  const g = new Group();
  const r = 0.62;
  const pts: Vector2[] = [new Vector2(0, 0)];
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    pts.push(new Vector2(r - 0.1 + 0.1 * Math.cos(a), 0.1 + 0.1 * Math.sin(a)));
  }
  pts.push(new Vector2(r, 1.45));
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new Vector2(0.42 + (r - 0.42) * Math.cos(a), 1.45 + 0.25 * Math.sin(a)));
  }
  pts.push(new Vector2(0.42, 1.86), new Vector2(0, 1.86));
  g.add(new Mesh(new LatheGeometry(pts, 72), plastic('#f1f1f1', 0.26)));

  const label = new Mesh(
    new CylinderGeometry(r + 0.006, r + 0.006, 1.0, 96, 1, true, Math.PI),
    new MeshPhysicalMaterial({
      map: wrapLabel(spec, (2 * Math.PI * r) / 1.0),
      roughness: 0.4,
      clearcoat: 0.4,
    }),
  );
  label.position.y = 0.78;
  g.add(label);

  const cap = new Mesh(ridgedCap(0.47, 0.42, 36), plastic(RED, 0.3));
  cap.position.y = 2.04;
  g.add(cap);

  // capsules orbiting the bottle
  const mats = [plastic(RED, 0.25), plastic('#f4f4f4', 0.25)];
  const capsules = [0, 1, 2].map((i) => {
    const c = new Mesh(new CapsuleGeometry(0.075, 0.2, 6, 16), mats[i % 2]);
    g.add(c);
    return c;
  });
  const update = (t: number) => {
    capsules.forEach((c, i) => {
      const a = t * 0.8 + (i * Math.PI * 2) / 3;
      c.position.set(Math.cos(a), 0.7 + i * 0.45 + Math.sin(t * 1.3 + i) * 0.08, Math.sin(a));
      c.rotation.set(t * 0.9 + i, t * 0.6, 0.6);
    });
  };
  update(0);
  return { group: g, height: 2.25, width: 2.1, update };
}

/** One package per category id from the i18n dictionary. */
function buildProduct(id: string): Built {
  switch (id) {
    case 'creatine':
      return tub(
        {
          bg: '#ffffff',
          ink: '#0a0a0a',
          accent: RED,
          title: 'CREATINE',
          title2: 'MONOHYDRATE',
          tagline: '100% PURE • MICRONIZED',
          weight: '300 G',
        },
        { r: 0.8, h: 1.45, labelH: 0.95 },
        '#f2f2f2',
        '#111111',
      );
    case 'gainer':
      return pouch({
        bg: '#0c0c0c',
        ink: '#ffffff',
        accent: RED,
        title: 'MASS',
        title2: 'GAINER',
        tagline: 'HIGH CALORIE • 50 G PROTEIN',
        weight: '3 KG',
        flavor: 'VANILLA ICE CREAM',
      });
    case 'bcaa':
      return tub(
        {
          bg: '#f5f5f5',
          ink: '#0a0a0a',
          accent: RED,
          title: 'BCAA',
          title2: '2 : 1 : 1',
          tagline: 'AMINO RECOVERY',
          weight: '400 G',
          flavor: 'WATERMELON',
        },
        { r: 0.82, h: 1.75, labelH: 1.15 },
        RED,
        '#f2f2f2',
      );
    case 'preworkout':
      return tub(
        {
          bg: '#121212',
          ink: '#ffffff',
          accent: RED,
          title: 'PRE',
          title2: 'WORKOUT',
          tagline: 'ENERGY • FOCUS • PUMP',
          weight: '30 SERV',
          flavor: 'FRUIT PUNCH',
        },
        { r: 0.92, h: 1.25, labelH: 0.85 },
        '#1b1b1b',
        '#ff2a36',
        true,
      );
    case 'vitamins':
      return bottle({
        bg: '#ffffff',
        ink: '#0a0a0a',
        accent: RED,
        title: 'MULTI',
        title2: 'VITAMIN',
        tagline: 'DAILY SPORT COMPLEX',
        weight: '120 TABS',
      });
    case 'protein':
    default:
      return tub(
        {
          bg: '#0d0d0d',
          ink: '#ffffff',
          accent: RED,
          title: 'WHEY',
          title2: 'PROTEIN',
          tagline: '100% WHEY ISOLATE BLEND',
          weight: '2 KG',
          flavor: 'DOUBLE CHOCOLATE',
        },
        { r: 1.0, h: 2.1, labelH: 1.45 },
        '#141414',
        RED,
      );
  }
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Resolves right after the next frame has been drawn, so each slice of the setup
 * gets a whole frame to itself and scrolling never stalls behind it.
 */
const afterPaint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

/**
 * Builds the scene on `canvas`. `progress()` returns the scroll position in
 * category units (0 … ids.length − 1): the active package spins out to one side
 * and the next one spins in as it changes.
 *
 * The setup is spread over many frames (one package, one texture upload per
 * frame) and shaders compile asynchronously, so it never blocks the page.
 */
export async function createProductStage(
  canvas: HTMLCanvasElement,
  ids: string[],
  progress: () => number,
  { reduced = false, coarse = false } = {},
): Promise<ProductStage> {
  // labels use the site fonts — make sure they're ready before drawing
  try {
    await Promise.all([
      document.fonts.load(`700 100px ${DISPLAY}`),
      document.fonts.load(`700 40px ${BODY}`),
    ]);
  } catch {
    /* system fonts are fine as a fallback */
  }
  await afterPaint();

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(new Color(0x000000), 0);

  // Studio lighting from direct lights only. (An environment map would need
  // PMREMGenerator, whose shaders compile synchronously — ~0.5 s of frozen page
  // on Windows/ANGLE. Everything here compiles in the background instead.)
  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0x1a1a1a, 1.1));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(3, 5, 6);
  const fill = new DirectionalLight(0xffffff, 0.7);
  fill.position.set(-5, 1, 5);
  const top = new DirectionalLight(0xffffff, 1.1);
  top.position.set(0, 8, 1);
  const rim = new DirectionalLight(0xff1a2a, 4.5);
  rim.position.set(-5, 2.5, -4);
  const rim2 = new DirectionalLight(0xffffff, 2);
  rim2.position.set(5, 1, -3);
  scene.add(key, fill, top, rim, rim2);

  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0.35, 10);
  camera.lookAt(0, 0, 0);
  await afterPaint();

  // products, normalised to the same visual size and centred — one per frame
  const TARGET_H = 2.6;
  wrapWidth = coarse ? 1024 : 2048;
  madeTextures = [];
  const products: { holder: Group; update?: (t: number) => void }[] = [];
  for (const id of ids) {
    const built = buildProduct(id);
    const k = Math.min(TARGET_H / built.height, 2.3 / built.width);
    built.group.scale.setScalar(k);
    built.group.position.y = -(built.height * k) / 2;
    const holder = new Group();
    holder.add(built.group);
    scene.add(holder);
    products.push({ holder, update: built.update });
    await afterPaint();
  }

  const shadow = new Mesh(
    new PlaneGeometry(2.8, 2.8),
    new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -TARGET_H / 2 - 0.02;
  scene.add(shadow);

  // Upload the label textures one per frame (otherwise they'd all upload inside
  // the first render), then compile every shader without blocking the page.
  const textures = madeTextures;
  madeTextures = [];
  for (const tex of textures) {
    renderer.initTexture(tex);
    await afterPaint();
  }
  await renderer.compileAsync(scene, camera); // everything is still visible here
  products.forEach((p) => (p.holder.visible = false));

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the package (plus room for the swap) in frame on narrow screens
    const half = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.z = Math.max(3.4 / 2 / half, 3.0 / 2 / (half * camera.aspect));
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let raf = 0;
  let running = false;
  let last = performance.now();
  let t = 0;

  // mouse: the package leans a little towards the pointer (fine pointers only)
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (ev: PointerEvent) => {
    lean.tx = (ev.clientX / window.innerWidth - 0.5) * 2;
    lean.ty = (ev.clientY / window.innerHeight - 0.5) * 2;
  };
  const followPointer = !coarse && !reduced;
  if (followPointer) window.addEventListener('pointermove', onPointer, { passive: true });

  const TURN = Math.PI * 2;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduced) t += dt;

    const s = Math.max(0, Math.min(products.length - 1, progress()));
    const i = Math.min(products.length - 1, Math.floor(s));
    const f = s - i;
    const e = smooth(f);
    // idle: a slow sway around a three-quarter view, so the label stays readable
    const sway = reduced ? -0.35 : -0.3 + Math.sin(t * 0.55) * 0.5;
    const bob = reduced ? 0 : Math.sin(t * 1.4) * 0.05;
    const k = 1 - Math.exp(-dt * 5);
    lean.x += (lean.tx - lean.x) * k;
    lean.y += (lean.ty - lean.y) * k;
    const yaw = sway + lean.x * 0.35;
    const pitch = 0.08 + lean.y * 0.12;

    products.forEach((p, n) => {
      const h = p.holder;
      if (n === i) {
        // the current package spins a full turn out to the left…
        h.visible = true;
        h.position.set(-e * 1.9, bob + e * 0.15, -e * 0.8);
        h.rotation.set(pitch, yaw + e * TURN, -e * 0.15);
        h.scale.setScalar(1 - e * 0.45);
      } else if (n === i + 1 && f > 0.001) {
        // …while the next one spins in from the right and lands label-first
        h.visible = true;
        h.position.set((1 - e) * 1.9, bob + (1 - e) * 0.15, -(1 - e) * 0.8);
        h.rotation.set(pitch, yaw - (1 - e) * TURN, (1 - e) * 0.15);
        h.scale.setScalar(0.55 + e * 0.45);
      } else {
        h.visible = false;
      }
      if (h.visible) p.update?.(t);
    });
    shadow.scale.setScalar(1 - Math.min(e, 1 - e) * 0.6);

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };

  frame(performance.now()); // first frame right away

  return {
    setActive(active) {
      if (active === running) return;
      running = active;
      if (active) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const mats: Material[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          (m as MeshStandardMaterial).map?.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
    },
  };
}
