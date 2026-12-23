import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type IUniform,
} from "three";
import {
  BEYOND, EYE, HALF, LAMPS, LANE, RIDE,
  clamp01, groundY, heading, lean, noise, random, ridges, roadX, roadY, smooth,
} from "./road";
import {
  landFragment, landVertex, lightFragment, lightVertex, metalFragment, metalVertex, plantFragment,
  plantVertex, ridgeFragment, ridgeVertex, roadFragment, seaFragment, seaVertex, signFragment,
  signVertex, skyFragment, skyVertex,
} from "./shaders";

/** One road sign: a name with a year, a list of destinations, or a town. */
export type RideSign = { at: number } & (
  | { kind: "stop"; name: string; year: string }
  | { kind: "places"; names: string[] }
  | { kind: "town"; name: string }
);

export type Ride = {
  /** `u` is metres along the road, `look` is the pointer from -1 to 1 */
  render: (seconds: number, u: number, look: number) => void;
  /** resolves once the shaders are compiled, so the first frame doesn't stall the page */
  ready: Promise<unknown>;
  resize: (width: number, height: number, ratio: number) => void;
  dispose: () => void;
};

const START = -30;
const PAPER = "#f3ecdf";
const INK = "#1d1813";

/** Light the scene for a point on the road: sunset at the start, night by the third stop. */
const nightAt = (u: number) => smooth(120, 760, u);
const cityAt = (u: number) => smooth(520, 1380, u);

export function createRide(canvas: HTMLCanvasElement, signs: RideSign[], font: string, small: boolean): Ride {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace; // the shaders already write screen colours
  renderer.setClearColor(new Color("#0a0807"));

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, 1, 0.3, 9000);
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(thing: T) => (trash.push(thing), thing);

  const cityCentre = new Vector3(roadX(RIDE) - 330, 0, -(RIDE + 1500));
  const shared: Record<string, IUniform> = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uCity: { value: 0 },
    uSun: { value: new Vector3(-0.42, 0.05, -1).normalize() },
    uCityDir: { value: new Vector3(0, 0, -1) },
    uHead: { value: new Vector3() },
    uHeadDir: { value: new Vector3(0, 0, -1) },
    uLampFrom: { value: LAMPS.from },
    uLampEvery: { value: LAMPS.every },
    uScale: { value: 1 },
  };
  const material = (vertexShader: string, fragmentShader: string, own: Record<string, IUniform> = {}, rest = {}) =>
    keep(new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...shared, ...own }, ...rest }));
  const add = <T extends Object3D>(thing: T) => {
    thing.frustumCulled = false;
    scene.add(thing);
    return thing;
  };

  /* ---------- sky and sea ---------- */

  const sky = add(new Mesh(keep(new SphereGeometry(10, 32, 20)), material(skyVertex, skyFragment, {}, { side: DoubleSide, depthWrite: false })));
  sky.renderOrder = -10;

  const sea = add(new Mesh(keep(new PlaneGeometry(16000, 16000)), material(seaVertex, seaFragment)));
  sea.rotation.x = -Math.PI / 2;

  const stars = lights(small ? 900 : 2200, 0, 1.5, (i, rand) => {
    const y = Math.pow(rand(), 0.8);
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    const warm = rand();
    const size = 0.9 + Math.pow(rand(), 6) * 2.2;
    return {
      at: [Math.cos(a) * r * 4000, y * 4000, Math.sin(a) * r * 4000],
      size,
      tint: warm > 0.8 ? [1, 0.86, 0.7] : [0.82, 0.87, 1],
    };
  });
  stars.renderOrder = -9;

  /* ---------- far ridges, tapering into the sea on the left ---------- */

  const far = new Group();
  add(far);
  for (const [i, layer] of [
    { r: 3600, h: 400, depth: 0.80, from: -0.06, seed: 2 },
    { r: 2500, h: 330, depth: 0.60, from: 0.10, seed: 19 },
    { r: 1700, h: 270, depth: 0.36, from: 0.26, seed: 41 },
  ].entries()) {
    const n = 220;
    const xyz: number[] = [];
    const index: number[] = [];
    for (let k = 0; k <= n; k++) {
      const a = layer.from + (k / n) * 2.1;
      const rise = Math.pow(smooth(layer.from, layer.from + 0.75, a), 0.8);
      const top = layer.h * rise * (0.22 + 0.95 * ridges(a * 4.2 + layer.seed, layer.seed));
      const x = Math.sin(a) * layer.r;
      const z = -Math.cos(a) * layer.r;
      xyz.push(x, -40, z, x, top, z);
      if (k < n) index.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
    }
    const mesh = new Mesh(geometry(xyz, index), material(ridgeVertex, ridgeFragment, { uDepth: { value: layer.depth } }, { side: DoubleSide }));
    mesh.frustumCulled = false;
    mesh.renderOrder = -8 + i;
    far.add(mesh);
  }

  /* ---------- the road and the ground on both sides ---------- */

  const rows = (from: number, to: number, step: number) => Array.from({ length: Math.ceil((to - from) / step) + 1 }, (_, i) => from + i * step);
  function strip(us: number[], ss: number[], y: (u: number, s: number) => number) {
    const xyz: number[] = [];
    const road: number[] = [];
    const index: number[] = [];
    us.forEach((u, i) =>
      ss.forEach((s, j) => {
        xyz.push(roadX(u) + s, y(u, s), -u);
        road.push(s, u);
        if (i && j) {
          const a = i * ss.length + j;
          const b = a - ss.length;
          index.push(b - 1, b, a - 1, b, a, a - 1);
        }
      }),
    );
    const g = geometry(xyz, index);
    g.setAttribute("road", new BufferAttribute(new Float32Array(road), 2));
    g.computeVertexNormals();
    return g;
  }
  const end = RIDE + BEYOND;
  const crown = (u: number, s: number) => roadY(u) + 0.05 * (1 - (s / HALF) ** 2);
  add(new Mesh(strip(rows(START, end, 3), [-HALF, -2.3, 0, 2.3, HALF], crown), material(landVertex, roadFragment, {}, { side: DoubleSide })));

  const places = signs.map((sign) => sign.at);
  const ground = (u: number, s: number) => groundY(u, s, places);
  const land = material(landVertex, landFragment, {}, { side: DoubleSide });
  const right = [0, 0.8, 1.6, 2.6, 3.8, 5.2, 7, 9, 11.5, 14.5, 18, 22, 27, 33, 40, 49, 60, 74, 92, 114, 140, 172, 210, 255, 310].map((d) => HALF + d);
  const left = [70, 50, 38, 30, 24, 19, 15, 12, 9.5, 7.5, 6, 4.8, 3.8, 2.8, 1.8, 0.8, 0].map((d) => -HALF - d);
  add(new Mesh(strip(rows(START, end, small ? 7 : 4.5), right, ground), land));
  add(new Mesh(strip(rows(START, end, small ? 7 : 4.5), left, ground), land));

  /* ---------- guard rail, posts, street lamps ---------- */

  const zinc = material(metalVertex, metalFragment, { uPaint: { value: new Color(0.42, 0.42, 0.44) }, uShine: { value: 0.30 } }, { side: DoubleSide });
  const railS = -HALF - 0.55;
  const profile = [[0.03, 0.44], [0.09, 0.50], [0.0, 0.58], [0.09, 0.66], [0.03, 0.74]];
  {
    const us = rows(START, end, 4);
    const xyz: number[] = [];
    const road: number[] = [];
    const index: number[] = [];
    us.forEach((u, i) =>
      profile.forEach(([out, y], j) => {
        xyz.push(roadX(u) + railS + out, roadY(u) + y, -u);
        road.push(railS, u);
        if (i && j) {
          const a = i * profile.length + j;
          const b = a - profile.length;
          index.push(b - 1, b, a - 1, b, a, a - 1);
        }
      }),
    );
    const g = geometry(xyz, index);
    g.setAttribute("road", new BufferAttribute(new Float32Array(road), 2));
    g.computeVertexNormals();
    add(new Mesh(g, zinc));
  }
  const spots = (from: number, to: number, step: number, s: number) => rows(from, to, step).map((u) => ({ u, s }));
  boxes(0.10, 0.78, 0.08, spots(START, end, 4, railS - 0.08), 0.36, zinc);

  const white = material(metalVertex, metalFragment, { uPaint: { value: new Color(0.80, 0.77, 0.70) }, uShine: { value: 0.02 } });
  const markers = spots(START + 10, end, 25, HALF + 0.75);
  boxes(0.12, 0.95, 0.09, markers, 0.45, white);
  lightsAt(markers.map(({ u, s }) => ({ at: [roadX(u) + s, roadY(u) + 0.78, -u + 0.07], size: 0.17, tint: [1, 0.68, 0.30] })), 2, 1.4, 0.3);
  lightsAt(spots(START, end, 12, railS + 0.12).map(({ u, s }) => ({ at: [roadX(u) + s, roadY(u) + 0.8, -u], size: 0.11, tint: [1, 0.55, 0.22] })), 2, 1.2, 0.3);

  const dark = material(metalVertex, metalFragment, { uPaint: { value: new Color(0.16, 0.15, 0.16) }, uShine: { value: 0.06 } });
  const poles = spots(LAMPS.from, end, LAMPS.every, LAMPS.side);
  boxes(0.13, LAMPS.height, 0.13, poles, LAMPS.height / 2 - 0.1, dark);
  boxes(2.3, 0.09, 0.12, poles.map((p) => ({ ...p, s: p.s - 1.1 })), LAMPS.height - 0.1, dark);
  const bulbs = poles.map(({ u }) => [roadX(u) + LAMPS.side - 2.1, roadY(u) + LAMPS.height - 0.2, -u] as const);
  const lampCore = lightsAt(bulbs.map((at) => ({ at: [...at], size: 0.42, tint: [1, 0.86, 0.62] })), 1, 1.5, 0.15);
  const lampGlow = lightsAt(bulbs.map((at) => ({ at: [...at], size: 5.4, tint: [1, 0.60, 0.26] })), 1, 1.5, 1);

  /* ---------- plants ---------- */

  {
    const rand = random(7);
    const list: { u: number; s: number; h: number; kind: number }[] = [];
    for (let i = 0; i < (small ? 420 : 900); i++) {
      const u = START + rand() * (end - START);
      const sea_ = rand() < 0.42;
      const pick = rand();
      if (sea_) {
        const kind = pick < 0.16 ? 0 : 2;
        list.push({ u, s: -HALF - 1.4 - rand() * 5, h: kind === 0 ? 3.6 + rand() * 2.6 : 0.5 + rand() * 0.9, kind });
      } else {
        const d = 2 + Math.pow(rand(), 1.8) * 70;
        const kind = pick < 0.10 ? 0 : pick < 0.30 && d > 9 ? 1 : pick < 0.36 && u > 1180 ? 3 : 2;
        list.push({ u, s: HALF + d, h: kind === 0 ? 3.4 + rand() * 2.4 : kind === 1 ? 6 + rand() * 6 : kind === 3 ? 9 + rand() * 4 : 0.7 + rand() * 1.6, kind });
      }
    }
    // palms along the last stretch
    for (let u = LAMPS.from + 15; u < end; u += LAMPS.every) list.push({ u, s: HALF + 4.6 + noise(u, 1) * 2, h: 8.5 + noise(u, 5) * 3, kind: 3 });
    const clear = list.filter((p) => p.s < 0 || p.s > HALF + 11 || places.every((at) => p.u < at - 60 || p.u > at + 3));
    const g = keep(new PlaneGeometry(1, 1));
    g.translate(0, 0.5, 0);
    const mesh = new InstancedMesh(g, material(plantVertex, plantFragment, { uShapes: { value: keep(shapes()) } }, { side: DoubleSide }), clear.length);
    const o = new Object3D();
    clear.forEach((p, i) => {
      o.position.set(roadX(p.u) + p.s, ground(p.u, p.s) - 0.1 * p.h, -p.u);
      o.rotation.y = -heading(p.u) + (noise(p.u, p.s) - 0.5) * 0.9;
      const w = p.kind === 0 ? 0.62 : p.kind === 1 ? 1.1 : p.kind === 3 ? 0.62 : 1.9;
      o.scale.set(p.h * w * (noise(p.s, p.u) > 0.5 ? 1 : -1), p.h, 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    g.setAttribute("kind", new InstancedBufferAttribute(new Float32Array(clear.map((p) => p.kind)), 1));
    add(mesh);
  }

  /* ---------- signs ---------- */

  for (const sign of signs) {
    const { texture, ratio } = face(sign, font);
    keep(texture);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const height = (sign.kind === "places" ? 3.4 : sign.kind === "town" ? 1.7 : 2.4) * (small ? 1.05 : 1.18);
    const width = height * ratio;
    const u = sign.at;
    const s = HALF + (small ? 0.4 : 1.1) + width / 2;
    const group = new Group();
    group.position.set(roadX(u) + s, roadY(u) + 1.55, -u);
    group.rotation.y = -heading(u) - (small ? 0.05 : 0.16);
    const board = new Mesh(keep(new PlaneGeometry(width, height)), material(signVertex, signFragment, { uFace: { value: texture } }));
    board.position.y = height / 2;
    group.add(board);
    for (const x of [-width * 0.32, width * 0.32]) {
      const g = keep(new BoxGeometry(0.09, 2.6, 0.07));
      const count = g.attributes.position.count;
      g.setAttribute("road", new BufferAttribute(new Float32Array(count * 2).map((_, i) => (i % 2 ? u : s)), 2));
      const post = new Mesh(g, zinc);
      post.position.set(x, -1.25, -0.08);
      group.add(post);
    }
    group.traverse((o) => void (o.frustumCulled = false));
    scene.add(group);
  }

  /* ---------- Málaga across the bay ---------- */

  const city = lights(small ? 1700 : 3800, 1, 1.15, (i, rand) => {
    const shore = i % 6 === 0;
    const across = shore ? rand() * 2 - 1 : (rand() + rand() + rand()) / 1.5 - 1; // -1 to 1, denser in the middle
    const back = shore ? 0 : Math.pow(rand(), 1.7);
    const slope = (40 + 250 * ridges(across * 2.2 + 8, 3)) * (1 - Math.abs(across) * 0.6);
    // streets: most lights sit on a loose grid, so it reads as a town and not as dust
    const street = Math.round(across * 60 + (rand() - 0.5) * 0.8) / 60;
    const row = Math.round(back * 16 + (rand() - 0.5) * 0.7) / 16;
    const block = Math.round(rand() * rand() * 7) * 4;
    const cool = rand();
    return {
      at: [cityCentre.x + street * 1500, 5 + row * slope + (shore ? 0 : block), cityCentre.z - row * 900 + (rand() - 0.5) * 30],
      size: shore ? 9 : 3 + Math.pow(rand(), 3) * 8,
      tint: cool > 0.92 ? [0.84, 0.90, 1] : cool > 0.5 ? [1, 0.82, 0.58] : [1, 0.64, 0.32],
    };
  });
  // La Farola, the lighthouse in the harbour
  const farola = lightsAt([{ at: [cityCentre.x - 330, 38, cityCentre.z + 160], size: 60, tint: [1, 0.95, 0.84] }], 1, 2, 1);
  const boats = lightsAt(
    [[-900, 700], [-1500, 1150], [-620, 1500], [-1900, 1900], [-1100, 2100]].map(([x, u]) => ({ at: [x, 4, -u], size: 6, tint: [1, 0.84, 0.6] })),
    1, 1.6, 0.4,
  );

  /* ---------- the others on the road ---------- */

  const tail = lightsAt([{ at: [0, 0, 0], size: 0.24, tint: [1, 0.16, 0.08] }, { at: [0, 0, 0], size: 2.0, tint: [1, 0.10, 0.04] }], 1, 1.6, 0.6);
  const car = lightsAt(
    [-0.62, 0.62].flatMap((x) => [
      { at: [x, 0, 0], size: 0.32, tint: [1, 0.95, 0.86] },
      { at: [x, 0, 0], size: 5.2, tint: [1, 0.80, 0.56] },
    ]),
    1, 1.6, 0.75,
  );

  /* ---------- every frame ---------- */

  const eye = new Vector3();
  const aim = new Vector3();
  let portrait = false;

  function render(seconds: number, u: number, look: number) {
    const night = nightAt(u);
    const roll = lean(u);
    const h = heading(u + 6);

    eye.set(roadX(u) + LANE + roll * 0.9, roadY(u) + EYE + Math.sin(seconds * 1.1) * 0.012, -u);
    camera.position.copy(eye);
    const reach = 40;
    aim.set(roadX(u + reach) + LANE, roadY(u + reach) + (portrait ? -3 : 1.9), -(u + reach));
    camera.up.set(0, 1, 0);
    camera.lookAt(aim);
    // a tall screen is narrow, so it starts turned towards the sun
    // and glances at each sign, which would otherwise pass off its edge
    const glance = places.reduce((most, at) => Math.max(most, smooth(-95, -38, u - at) * (1 - smooth(-14, 10, u - at))), 0);
    camera.rotateY(-look * 0.07 + (portrait ? 0.2 * (1 - smooth(60, 230, u)) - 0.12 * glance : 0.035));
    camera.rotateZ(-roll);
    camera.updateMatrixWorld();

    shared.uTime.value = seconds;
    shared.uNight.value = night;
    shared.uCity.value = cityAt(u);
    (shared.uSun.value as Vector3).set(-0.42, 0.062 - 0.15 * smooth(0, 560, u), -1).normalize();
    (shared.uCityDir.value as Vector3).copy(cityCentre).sub(eye).normalize();
    (shared.uHead.value as Vector3).set(eye.x + Math.sin(h) * 0.9, roadY(u) + 0.95, eye.z - Math.cos(h) * 0.9);
    (shared.uHeadDir.value as Vector3).set(Math.sin(h), (roadY(u + 30) - roadY(u)) / 30 - 0.028, -Math.cos(h)).normalize();

    sky.position.copy(eye);
    stars.position.copy(eye);
    far.position.set(eye.x, 0, eye.z);
    sea.position.set(eye.x, 0, eye.z);
    opacity(stars, night * 0.95);
    opacity(city, smooth(0.25, 0.85, night) * (0.45 + 0.55 * cityAt(u)));
    opacity(boats, night);
    opacity(farola, night * Math.pow(Math.max(0, Math.sin(seconds * 0.9)), 18));
    opacity(lampCore, night);
    opacity(lampGlow, night * 0.5);

    // someone riding ahead, and now and then a car the other way
    const lead = u + 62 + Math.sin(seconds * 0.23) * 9;
    tail.position.set(roadX(lead) + LANE + 0.2, roadY(lead) + 0.85, -lead);
    opacity(tail, 0.95 * smooth(RIDE + BEYOND - 40, RIDE + BEYOND - 140, lead));
    const lap = (seconds % 17) / 17;
    const meet = u + 520 - lap * 640;
    car.position.set(roadX(meet) - LANE, roadY(meet) + 0.72, -meet);
    opacity(car, smooth(0, 0.12, lap) * (0.35 + 0.65 * night) * (meet > u + 1 && meet < end - 20 ? 1 : 0));

    renderer.render(scene, camera);
  }

  return {
    render,
    ready: renderer.compileAsync(scene, camera),
    resize(width, height, ratio) {
      portrait = width < height;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = portrait ? 72 : 54;
      camera.updateProjectionMatrix();
      shared.uScale.value = (height * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    },
    dispose() {
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };

  /* ---------- small builders ---------- */

  function geometry(xyz: number[], index: number[]) {
    const g = keep(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(xyz), 3));
    g.setIndex(index);
    return g;
  }

  /** the same box at many places beside the road */
  function boxes(w: number, h: number, d: number, at: { u: number; s: number }[], y: number, m: ShaderMaterial) {
    const g = keep(new BoxGeometry(w, h, d));
    g.setAttribute("place", new InstancedBufferAttribute(new Float32Array(at.flatMap(({ u, s }) => [s, u])), 2));
    const mesh = new InstancedMesh(g, m, at.length);
    const o = new Object3D();
    at.forEach(({ u, s }, i) => {
      o.position.set(roadX(u) + s, roadY(u) + y, -u);
      o.rotation.y = -heading(u);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    return add(mesh);
  }

  type Light = { at: number[]; size: number; tint: number[] };
  function lightsAt(list: Light[], mode: number, min: number, soft: number) {
    const rand = random(11);
    const g = keep(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(list.flatMap((l) => l.at)), 3));
    g.setAttribute("tint", new BufferAttribute(new Float32Array(list.flatMap((l) => l.tint)), 3));
    g.setAttribute("size", new BufferAttribute(new Float32Array(list.map((l) => l.size)), 1));
    g.setAttribute("phase", new BufferAttribute(new Float32Array(list.map(() => rand())), 1));
    const m = material(lightVertex, lightFragment, {
      uMode: { value: mode }, uMin: { value: min }, uSoft: { value: soft }, uOpacity: { value: 1 },
    }, { transparent: true, depthWrite: false, blending: AdditiveBlending });
    return add(new Points(g, m));
  }
  function lights(count: number, mode: number, min: number, make: (i: number, rand: () => number) => Light) {
    const rand = random(count + mode);
    return lightsAt(Array.from({ length: count }, (_, i) => make(i, rand)), mode, min, 0);
  }
  function opacity(points: Points, value: number) {
    points.visible = value > 0.004;
    (points.material as ShaderMaterial).uniforms.uOpacity.value = clamp01(value);
  }
}

/** Draws a sign's face. */
function face(sign: RideSign, font: string) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const H = sign.kind === "places" ? 620 : sign.kind === "town" ? 300 : 440;
  const pad = 64;
  const big = sign.kind === "places" ? 122 : sign.kind === "town" ? 168 : 176;
  const set = (size: number, weight = 600) => {
    g.font = `${weight} ${size}px ${font}`;
    g.letterSpacing = `${-size * (sign.kind === "town" ? 0 : 0.04)}px`;
  };
  set(big);
  const names = sign.kind === "places" ? sign.names : [sign.kind === "town" ? sign.name.toUpperCase() : sign.name];
  const arrow = sign.kind === "places" ? 150 : 0;
  const W = Math.ceil(Math.max(...names.map((n) => g.measureText(n).width)) + arrow + pad * 2);
  c.width = W;
  c.height = H;

  g.fillStyle = PAPER;
  g.beginPath();
  g.roundRect(0, 0, W, H, 44);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 9;
  g.beginPath();
  g.roundRect(17, 17, W - 34, H - 34, 30);
  g.stroke();

  g.fillStyle = INK;
  g.textBaseline = "alphabetic";
  set(big);
  if (sign.kind === "places") {
    names.forEach((n, i) => {
      const y = 176 + i * 172;
      g.fillText(n, pad + arrow - 10, y);
      // straight on
      const x = pad + 38;
      g.lineWidth = 17;
      g.lineJoin = "miter";
      g.beginPath();
      g.moveTo(x, y + 2);
      g.lineTo(x, y - 82);
      g.moveTo(x - 34, y - 46);
      g.lineTo(x, y - 82);
      g.lineTo(x + 34, y - 46);
      g.stroke();
    });
  } else if (sign.kind === "town") {
    g.fillText(names[0], pad, 212);
  } else {
    g.fillText(names[0], pad - 6, 206);
    set(116, 500);
    g.fillText(sign.year, pad - 2, 358);
  }

  const texture = new CanvasTexture(c);
  texture.minFilter = LinearMipmapLinearFilter;
  return { texture, ratio: W / H };
}

/** Four plants side by side: agave in flower, umbrella pine, scrub, palm. */
function shapes() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S * 4;
  c.height = S * 2;
  const g = c.getContext("2d")!;
  const rand = random(3);
  g.fillStyle = g.strokeStyle = "#000";
  g.lineCap = "round";
  const H = S * 2;
  const cell = (i: number, draw: () => void) => {
    g.save();
    g.beginPath();
    g.rect(i * S + 1, 0, S - 2, H);
    g.clip();
    g.translate(i * S + S / 2, H);
    draw();
    g.restore();
  };
  const blade = (x0: number, y0: number, x1: number, y1: number, w: number, bend = 0) => {
    const mx = (x0 + x1) / 2 + bend;
    const my = (y0 + y1) / 2;
    g.beginPath();
    g.moveTo(x0 - w, y0);
    g.quadraticCurveTo(mx - w * 0.6, my, x1, y1);
    g.quadraticCurveTo(mx + w * 0.6, my, x0 + w, y0);
    g.fill();
  };
  cell(0, () => {
    for (let i = 0; i < 17; i++) {
      const a = (i / 16 - 0.5) * 2.7;
      const l = 92 + rand() * 26;
      blade(0, 0, Math.sin(a) * l, -Math.cos(a) * l - 4, 8, Math.sin(a) * 10);
    }
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, -30);
    g.quadraticCurveTo(6, -250, 2, -494);
    g.stroke();
    for (let i = 0; i < 13; i++) {
      const y = -285 - i * 16.5;
      const l = (66 - i * 3.9) * (i % 2 ? 1 : -1);
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(3, y);
      g.quadraticCurveTo(l * 0.6, y - 2, l, y - 15);
      g.stroke();
      g.beginPath();
      g.ellipse(l, y - 19, 17 - i * 0.7, 7.5, 0, 0, 7);
      g.fill();
    }
  });
  cell(1, () => {
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-12, -150, 6, -290);
    g.stroke();
    g.lineWidth = 6;
    for (const x of [-74, -34, 30, 76]) {
      g.beginPath();
      g.moveTo(2, -210);
      g.quadraticCurveTo(x * 0.35, -290, x, -345);
      g.stroke();
    }
    for (let i = 0; i < 95; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      g.beginPath();
      g.ellipse(Math.cos(a) * r * 98, -372 + Math.sin(a) * r * 44 - (1 - r) * 18, 10 + rand() * 13, 7 + rand() * 9, 0, 0, 7);
      g.fill();
    }
  });
  cell(2, () => {
    for (let i = 0; i < 70; i++) {
      const x = (rand() - 0.5) * 190;
      const l = (150 + rand() * 260) * (1 - Math.abs(x) / 150);
      blade(x, 0, x + (rand() - 0.5) * 90, -l, 5 + rand() * 6, (rand() - 0.5) * 30);
    }
    for (let i = 0; i < 60; i++) {
      const x = (rand() - 0.5) * 200;
      g.beginPath();
      g.ellipse(x, -rand() * 230 * (1 - Math.abs(x) / 135), 13 + rand() * 13, 11 + rand() * 20, 0, 0, 7);
      g.fill();
    }
  });
  cell(3, () => {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(14, -200, 0, -392);
    g.stroke();
    for (let i = 0; i < 22; i++) {
      const a = (i / 21 - 0.5) * 4.5;
      const l = 104 + rand() * 18;
      const x = Math.sin(a) * l;
      const y = -392 - Math.cos(a) * l * 0.72 + Math.abs(Math.sin(a)) * 34;
      g.lineWidth = 3;
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        const qx = 2 * (1 - t) * t * x * 0.55 + t * t * x;
        const qy = (1 - t) ** 2 * -392 + 2 * (1 - t) * t * (-392 - Math.cos(a) * l * 0.95) + t * t * y;
        const w = 20 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1));
        g.beginPath();
        g.moveTo(qx, qy);
        g.lineTo(qx + (x > 0 ? 5 : -5), qy + w);
        g.stroke();
      }
    }
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.ellipse((rand() - 0.5) * 26, -372 + rand() * 34, 5, 12, 0, 0, 7);
      g.fill();
    }
  });
  return new CanvasTexture(c);
}
