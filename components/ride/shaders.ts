/**
 * GLSL for the ride. Colours are written as they appear on screen (no tone
 * mapping), and every surface fades into the same `skyColor`, which is what
 * makes the sea, the hills and the road sit in one evening.
 */

const COMMON = /* glsl */ `
uniform float uTime;
uniform float uNight;   // 0 at sunset, 1 at night
uniform float uCity;    // 0 to 1 as Málaga gets close
uniform vec3 uSun;
uniform vec3 uCityDir;
uniform vec3 uHead;     // the bike's headlight: place and direction
uniform vec3 uHeadDir;
uniform float uLampFrom;
uniform float uLampEvery;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.1 + 7.7) * 0.28 + noise(p * 4.3 + 3.1) * 0.17;
}

vec3 skyColor(vec3 d) {
  float h = max(d.y, 0.0);
  vec2 az = normalize(d.xz + vec2(1e-5));
  float toward = dot(az, normalize(uSun.xz)) * 0.5 + 0.5;
  float near = pow(toward, 6.0);

  vec3 horizon = mix(vec3(0.33, 0.19, 0.25), vec3(0.99, 0.52, 0.23), near);
  vec3 band = mix(vec3(0.20, 0.14, 0.25), vec3(0.68, 0.24, 0.19), pow(toward, 4.0));
  vec3 dusk = mix(horizon, band, smoothstep(0.0, 0.13, h));
  dusk = mix(dusk, vec3(0.19, 0.11, 0.22), smoothstep(0.08, 0.34, h));
  dusk = mix(dusk, vec3(0.045, 0.045, 0.10), smoothstep(0.24, 0.8, h));
  float s = max(dot(d, uSun), 0.0);
  dusk += vec3(1.0, 0.50, 0.22) * (pow(s, 14.0) * 0.20 + pow(s, 120.0) * 0.40);

  vec3 night = mix(vec3(0.078, 0.080, 0.135), vec3(0.014, 0.017, 0.040), smoothstep(0.0, 0.55, h));
  // what is left of the sunset
  night += vec3(0.44, 0.15, 0.06) * near * exp(-h * 9.0) * (1.25 - uNight);

  vec3 color = mix(dusk, night, uNight);
  float city = max(dot(az, normalize(uCityDir.xz)), 0.0);
  color += vec3(0.62, 0.30, 0.12) * uCity * pow(city, 26.0) * exp(-h * 9.0) * 0.75;
  return color;
}

vec3 haze(vec3 color, vec3 world, float amount) {
  vec3 v = world - cameraPosition;
  float d = length(v);
  vec3 dir = v / d;
  dir.y = max(dir.y, 0.0) * 0.4 + 0.004;
  float f = 1.0 - exp(-pow(d * amount, 1.4));
  return mix(color, skyColor(normalize(dir)), f);
}

/** Dipped beam: wide on the ground, cut off above, long ahead. */
float beam(vec3 world) {
  vec3 l = world - uHead;
  float d = length(l);
  l /= d;
  vec3 side = normalize(cross(uHeadDir, vec3(0, 1, 0)));
  float forward = dot(l, uHeadDir);
  float across = dot(l, side) / max(forward, 0.01);
  float up = l.y / max(forward, 0.01);
  float spread = exp(-across * across * 7.0);
  float cut = 1.0 - smoothstep(-0.005, 0.10, up);
  return step(0.0, forward) * spread * mix(0.20, 1.0, cut) * 3.4 / (1.0 + d * 0.07 + d * d * 0.0040) * smoothstep(1.5, 7.0, d);
}

/** Warm pools under the street lamps of the last stretch. */
float lamps(vec2 road) {
  float on = smoothstep(uLampFrom - 12.0, uLampFrom, road.y) * uNight;
  float du = (fract((road.y - uLampFrom) / uLampEvery + 0.5) - 0.5) * uLampEvery;
  float ds = road.x - 3.2;
  return on * exp(-(du * du + ds * ds * 1.4) / 62.0);
}
`;

/** A little noise so the dark gradients don't show bands. */
const FRAGMENT = /* glsl */ `
${COMMON}
vec3 dither(vec3 c) {
  return c + (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0;
}
`;

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

export const skyFragment = /* glsl */ `
${FRAGMENT}
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec3 color = skyColor(d);
  float h = max(d.y, 0.0);

  // long thin clouds, lit from below while there is sun
  float angle = atan(d.x, -d.z);
  float c = fbm(vec2(angle * 5.0 + uTime * 0.004, h * 34.0 + angle * 1.3));
  float veil = smoothstep(0.50, 0.80, c) * smoothstep(0.015, 0.07, h) * (1.0 - smoothstep(0.20, 0.42, h));
  float toward = pow(max(dot(d, normalize(uSun + vec3(0, 0.06, 0))), 0.0), 5.0);
  vec3 lit = mix(vec3(0.30, 0.15, 0.24), vec3(1.0, 0.47, 0.25), toward);
  color = mix(color, lit, veil * 0.62 * (1.0 - uNight));
  color *= 1.0 - veil * 0.35 * uNight;

  // the sun itself, cut by the sea
  float s = dot(d, uSun);
  vec3 disc = mix(vec3(1.0, 0.84, 0.50), vec3(1.0, 0.97, 0.84), smoothstep(-0.01, 0.06, d.y));
  color = mix(color, max(color, disc), smoothstep(0.99962, 0.99974, s) * step(0.0, d.y));
  gl_FragColor = vec4(dither(color), 1.0);
}`;

export const seaVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const seaFragment = /* glsl */ `
${FRAGMENT}
varying vec3 vWorld;
float swell(vec2 p) {
  float t = uTime;
  return noise(p * 0.055 + vec2(t * 0.10, t * 0.06)) * 1.5
       + noise(p * 0.17 + vec2(-t * 0.16, t * 0.12)) * 0.62
       + noise(p * 0.52 + vec2(t * 0.30, -t * 0.22)) * 0.24;
}
void main() {
  vec3 v = vWorld - cameraPosition;
  float d = length(v);
  v /= d;
  float calm = 1.0 / (1.0 + d * 0.0032);
  vec2 p = vWorld.xz;
  float e = 0.6 + d * 0.004;
  float a = swell(p);
  vec3 n = normalize(vec3((a - swell(p + vec2(e, 0.0))) / e * calm, 1.0, (a - swell(p + vec2(0.0, e))) / e * calm));
  vec3 r = reflect(v, n);
  r.y = abs(r.y) + 0.01;
  float fresnel = 0.05 + 0.95 * pow(1.0 - max(dot(-v, n), 0.0), 4.0);
  vec3 deep = mix(vec3(0.050, 0.045, 0.085), vec3(0.008, 0.011, 0.024), uNight);
  vec3 color = mix(deep, skyColor(normalize(r)) * 0.94, fresnel);

  // the path of light under the sun
  float s = max(dot(normalize(r), uSun), 0.0);
  color += vec3(1.0, 0.56, 0.26) * (pow(s, 260.0) * 1.3 + pow(s, 40.0) * 0.16) * (1.0 - uNight);

  // and under the city, broken into columns
  vec2 az = normalize(v.xz);
  float city = pow(max(dot(az, normalize(uCityDir.xz)), 0.0), 60.0);
  float angle = atan(v.x, -v.z);
  float column = pow(noise(vec2(angle * 190.0, 1.0)), 3.0) * (0.45 + 0.55 * noise(vec2(angle * 60.0, d * 0.05 + uTime * 0.7)));
  color += vec3(1.0, 0.62, 0.30) * uCity * city * column * smoothstep(140.0, 700.0, d) * smoothstep(-0.2, -0.004, v.y) * 1.1;

  color = haze(color, vWorld, 0.00034);
  gl_FragColor = vec4(dither(color), 1.0);
}`;

/** Everything built along the road carries its own (s, u) and a material number. */
export const landVertex = /* glsl */ `
attribute vec2 road;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vRoad;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vRoad = road;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const landFragment = /* glsl */ `
${FRAGMENT}
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vRoad;
void main() {
  float dist = length(vWorld - cameraPosition);
  float fine = 1.0 - smoothstep(20.0, 160.0, dist);
  vec2 face = vec2(vRoad.y, vRoad.x * 0.8 + vWorld.y * 1.1); // runs up the slope, so nothing stretches
  float grain = fbm(face * 0.75);
  float scrub = smoothstep(0.46, 0.60, fbm(face * 0.23 + 5.0)) * smoothstep(0.35, 0.6, noise(face * 1.3));
  vec3 n = normalize(vNormal + vec3(noise(face * 1.5) - 0.5, noise(face * 1.9 + 4.0) - 0.5, noise(face * 1.6 + 9.0) - 0.5) * 1.1 * fine);
  vec3 earth = mix(vec3(0.36, 0.25, 0.19), vec3(0.15, 0.15, 0.10), scrub) * (0.55 + 0.75 * grain);
  float sun = max(dot(n, uSun), 0.0) * (1.0 - uNight);
  vec3 light = (skyColor(vec3(n.x * 0.4, 0.55, n.z * 0.4)) + vec3(0.030, 0.034, 0.060) * uNight) * 0.95 + vec3(1.0, 0.50, 0.26) * sun * 0.75;
  light += vec3(1.0, 0.86, 0.68) * beam(vWorld) * 1.5 * (0.35 + 0.65 * max(dot(n, normalize(uHead - vWorld)), 0.0));
  light += vec3(1.0, 0.62, 0.30) * lamps(vRoad) * 0.7;
  vec3 color = haze(earth * light, vWorld, 0.00115);
  gl_FragColor = vec4(dither(color), 1.0);
}`;

export const roadFragment = /* glsl */ `
${FRAGMENT}
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vRoad;
float line(float at, float half_, float s, float px) {
  return 1.0 - smoothstep(half_ - px, half_ + px, abs(s - at));
}
void main() {
  vec3 v = vWorld - cameraPosition;
  float d = length(v);
  v /= d;
  float s = vRoad.x, u = vRoad.y;
  float px = max(fwidth(s), 0.004);

  // the grain of the asphalt fades out before it gets finer than a pixel
  float du = max(fwidth(u), 0.004);
  float close = (1.0 - smoothstep(0.010, 0.026, px)) * (1.0 - smoothstep(0.010, 0.026, du));
  float stone = mix(0.5, noise(vRoad * 26.0), close);
  float worked = noise(vec2(s * 9.0, u * 0.22)) * (1.0 - smoothstep(0.03, 0.09, px));
  float patchy = fbm(vec2(s * 0.7, u * 0.05));
  float worn = exp(-pow((abs(abs(s) - 1.75) - 0.75) * 2.6, 2.0)); // polished by wheels
  vec3 tar = vec3(0.115, 0.108, 0.112) * (0.52 + 0.45 * stone + 0.35 * patchy + 0.10 * worn + 0.18 * worked);

  float wear = 0.80 + 0.20 * noise(vRoad * vec2(5.0, 1.2));
  float dash = smoothstep(0.0, 0.12, fract(u / 9.0)) * (1.0 - smoothstep(0.40, 0.44, fract(u / 9.0)));
  float paint = (line(0.0, 0.075, s, px) * dash + line(3.62, 0.085, s, px) + line(-3.62, 0.085, s, px)) * wear;
  paint *= min(1.0, 0.09 / px);

  vec3 n = normalize(vec3((noise(vRoad * 17.0) - 0.5) * 0.06 * close, 1.0, (noise(vRoad * 19.0 + 4.0) - 0.5) * 0.06 * close));
  vec3 r = reflect(v, n);
  float sheen = pow(1.0 - max(dot(-v, n), 0.0), 5.0) * (0.35 + 0.35 * worn);

  float head = beam(vWorld);
  vec3 light = skyColor(vec3(0.0, 1.0, 0.0)) * 1.8 + vec3(0.050, 0.054, 0.085) * uNight + skyColor(vec3(uSun.x, 0.12, uSun.z)) * 0.42;
  light += vec3(1.0, 0.88, 0.72) * head * (1.0 + 0.9 * uNight);
  light += vec3(1.0, 0.62, 0.30) * lamps(vRoad) * 1.15;
  vec3 color = tar * light;
  color = mix(color, vec3(0.88, 0.84, 0.76) * (light * 0.62 + vec3(1.0, 0.88, 0.70) * head * 0.8), paint * 0.92);
  color += skyColor(normalize(vec3(r.x, abs(r.y), r.z))) * sheen * (1.0 - paint * 0.6);
  color = haze(color, vWorld, 0.00115);
  gl_FragColor = vec4(dither(color), 1.0);
}`;

/** Guard rail, posts and poles: plain painted metal. */
export const metalFragment = /* glsl */ `
${FRAGMENT}
uniform vec3 uPaint;
uniform float uShine;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vRoad;
void main() {
  vec3 v = normalize(vWorld - cameraPosition);
  vec3 n = normalize(vNormal);
  if (dot(n, v) > 0.0) n = -n;
  vec3 r = reflect(v, n);
  vec3 light = skyColor(vec3(n.x, 0.5, n.z)) * 0.9 + vec3(1.0, 0.86, 0.68) * beam(vWorld) * 1.1 + vec3(1.0, 0.62, 0.30) * lamps(vRoad) * 0.7;
  vec3 color = uPaint * light + skyColor(normalize(vec3(r.x, abs(r.y), r.z))) * uShine;
  gl_FragColor = vec4(dither(haze(color, vWorld, 0.00115)), 1.0);
}`;

export const metalVertex = /* glsl */ `
#ifdef USE_INSTANCING
attribute vec2 place;
#else
attribute vec2 road;
#endif
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vRoad;
void main() {
  #ifdef USE_INSTANCING
  mat4 m = modelMatrix * instanceMatrix;
  vRoad = place;
  #else
  mat4 m = modelMatrix;
  vRoad = road;
  #endif
  vec4 w = m * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormal = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** Signs send the headlight straight back, so they light up as you reach them. */
export const signVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const signFragment = /* glsl */ `
${FRAGMENT}
uniform sampler2D uFace;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 face = texture2D(uFace, vUv);
  if (face.a < 0.5) discard;
  float d = length(vWorld - uHead);
  float back = smoothstep(150.0, 14.0, d);
  vec3 light = skyColor(vec3(0.0, 0.7, 0.7)) * 1.5 + vec3(1.0, 0.95, 0.86) * back * mix(0.42, 0.86, uNight);
  light = min(light, vec3(1.0, 0.97, 0.90));
  gl_FragColor = vec4(dither(haze(face.rgb * light, vWorld, 0.0009)), 1.0);
}`;

/** Ridges far away: a flat shape in the colour of the air in front of it. */
export const ridgeVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vDir = w.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const ridgeFragment = /* glsl */ `
${FRAGMENT}
uniform float uDepth;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec3 air = skyColor(normalize(vec3(d.x, 0.02 + max(d.y, 0.0) * 0.3, d.z)));
  vec3 rock = mix(vec3(0.10, 0.065, 0.10), vec3(0.012, 0.013, 0.024), uNight);
  gl_FragColor = vec4(dither(mix(rock, air, uDepth)), 1.0);
}`;

/** Points of light: stars, windows, reflectors, headlights. */
export const lightVertex = /* glsl */ `
${COMMON}
attribute float size;
attribute vec3 tint;
attribute float phase;
uniform float uScale;
uniform float uMin;
uniform float uMode;   // 0 star, 1 lamp or window, 2 reflector
varying vec3 vTint;
varying float vAlpha;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  float d = length(w.xyz - cameraPosition);
  vTint = tint;
  float px = uMode < 0.5 ? size * uMin : size * uScale / d;
  vAlpha = 1.0;
  if (uMode < 0.5) vAlpha = 0.72 + 0.28 * sin(uTime * (0.6 + phase) + phase * 40.0);
  if (uMode > 0.5 && uMode < 1.5) vAlpha = 0.86 + 0.14 * sin(uTime * 1.7 + phase * 60.0);
  if (uMode > 1.5) vAlpha = clamp(beam(w.xyz) * 2.6 + smoothstep(120.0, 20.0, d) * 0.25 * uNight, 0.0, 1.0);
  // a light smaller than a pixel gets dimmer instead of flickering
  vAlpha *= min(1.0, px / uMin);
  gl_PointSize = max(px, uMin);
  gl_Position = projectionMatrix * viewMatrix * w;
  if (uMode < 0.5) gl_Position.z = gl_Position.w * 0.99999;
}`;
export const lightFragment = /* glsl */ `
uniform float uOpacity;
uniform float uSoft;
varying vec3 vTint;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float core = 1.0 - smoothstep(0.35, 1.0, r);
  float glow = pow(max(0.0, 1.0 - r), 2.6);
  gl_FragColor = vec4(vTint, 1.0) * mix(core, glow, uSoft) * vAlpha * uOpacity;
}`;

/** Agaves and pines, drawn as shapes. */
export const plantVertex = /* glsl */ `
attribute vec2 place;
attribute float kind;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = vec2((uv.x + kind) / 4.0, uv.y);
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const plantFragment = /* glsl */ `
${FRAGMENT}
uniform sampler2D uShapes;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  float a = texture2D(uShapes, vUv).a;
  if (a < 0.45) discard;
  vec3 light = skyColor(vec3(0.0, 0.6, 0.6)) * 0.55 + vec3(1.0, 0.86, 0.68) * beam(vWorld) * 0.8;
  vec3 color = vec3(0.13, 0.13, 0.095) * light;
  gl_FragColor = vec4(dither(haze(color, vWorld, 0.00115)), 1.0);
}`;
