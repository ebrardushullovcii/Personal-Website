/* The landscape outside the window: sky, mountains, towns, tunnel and viaduct, drawn by the graphics card.
   Nothing here is an image. Every hill and window is computed from its position along the line, so scrolling back
   always finds the same place again. Returns null when WebGL 2 is missing; the page then keeps its plain sky. */
const createWorld = (canvas) => {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

  const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uPx, uT, uCam, uVel, uTrack, uS, uFar, uMast, uRoad, uRope;
uniform vec3 uTop, uMid, uLow, uHaze, uLand, uSunC, uLit, uShade;
uniform vec4 uSun, uMoon;
uniform float uStars, uNight, uDrift, uSnow, uScrim, uWide, uCloud, uRegPad, uRegLen, uGlowDir;
uniform vec2 uTun, uVia; uniform vec4 uWood;
/* uRush: 0 is riding, 1 is faster than anyone can look. Then what is near melts into light. uFlow: how far that light has run */
uniform float uRush, uFlow;
uniform sampler2D uReg, uDice, uGrid;
out vec4 outColor;

float sat(float x){ return clamp(x, 0., 1.); }
// Chance comes from two small tables of random numbers. Working it out here would be the same picture, but takes
// some browsers seconds to prepare. h: one value per whole number, n: a smooth line or surface through them.
float h1(int a, int s){ return texelFetch(uDice, ivec2(a & 1023, s & 127), 0).r; }
float h2(ivec2 p, int s){ return texelFetch(uGrid, (p + ivec2(s * 37, s * 91)) & 255, 0).r; }
float n1(float x, int s){ float i = floor(x), f = x - i; f = f * f * (3. - 2. * f); return textureLod(uDice, vec2((i + f + .5) / 1024., (float(s & 127) + .5) / 128.), 0.).r; }
float n2(vec2 p, int s){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(uGrid, (i + f + .5 + vec2(s * 37, s * 91)) / 256., 0.).r; }
float fbm(vec2 p, int s){ float v = 0., a = .5; for (int k = 0; k < 5; k++) { v += a * n2(p, s + k); p = p * 2.03 + vec2(17.3, 9.1); a *= .5; } return v; }
float ridge(float x, int s){ float v = 0., a = .55; for (int k = 0; k < 6; k++) { float n = 1. - abs(2. * n1(x, s + k) - 1.); v += a * n * n; x = x * 2.07 + 11.7; a *= .45; } return v; }

// What kind of country is this? r hills, g town, b desert towers, a alps. Read at the place each pixel will be at.
// (textureLod: a plain texture() inside a loop makes some compilers unroll everything around it.)
vec4 region(float sx, float d){ float c = uCam + (sx - .5 * uRes.x) * min(1. / d, 1.7); return textureLod(uReg, vec2((c + uRegPad) / uRegLen, .5), 0.); }

float aa(){ return .8 / uPx; }
/* how much snow is lying: the higher the country, the more. uLit and uShade are its colours in the light of the hour */
float frost(vec4 g){ return smoothstep(.2, .56, g.a); }

/* a row of buildings: x coverage, y lit windows, z snow on the roof */
vec3 town(float sx, float up, float d, float cw, int s, float lo, float hi, float litR, vec2 wg){
  float x = sx + uCam * d, a = aa();
  vec3 best = vec3(0.);
  int c0 = int(floor(x / cw));
  for (int j = -1; j <= 1; j++) {
    int id = c0 + j;
    float r0 = h1(id, s), r1 = h1(id, s + 1), r2 = h1(id, s + 2), r3 = h1(id, s + 3);
    float cx = (float(id) + .5 + (r1 - .5) * .5) * cw;
    vec4 g = region(cx - uCam * d, d);
    float hw = cw * (.3 + .34 * r2);
    float H = (lo + (hi - lo) * r0 * r0) * g.g * uS;
    float tall = step(.5, r3) * smoothstep(.35, .8, g.b);
    H = mix(H, hi * (.9 + 1.9 * r0 * r0) * g.b * uS, tall);
    hw = mix(hw, cw * (.2 + .12 * r2), tall);
    if (up > H * 1.4 || H < 3.) continue;
    float t = sat(up / H);
    hw *= mix(1., 1. - .68 * pow(floor(t * 7.) / 7., 1.4), tall);
    float dx = abs(x - cx), eave = H;
    if (tall < .5 && r3 > .28) { if (up > H * .74) hw *= .58; else if (dx > hw * .58) eave = H * .74; }
    float cov = smoothstep(hw + a, hw - a, dx) * smoothstep(H + a, H - a, up);
    float mast = step(.66, r1 + tall) * smoothstep(1.1 + a, .4, dx) * smoothstep(H * mix(1.2, 1.34, tall) + a, H * mix(1.2, 1.34, tall) - a, up);
    cov = max(cov, mast);
    if (cov > best.x) {
      best.x = cov; best.y = 0.; float deep = min(3.6 * uS, H * .3) * (.7 + .3 * r1); best.z = cov * frost(g) * (1. - tall) * smoothstep(eave - deep - a, eave - deep + a, up);
      if (dx < hw - 2.5 && up < eave - 4. - deep && up > 3.) {
        vec2 w = vec2((x - cx) / wg.x + 40., up / wg.y); ivec2 wi = ivec2(floor(w)); vec2 f = fract(w);
        float on = h2(wi + ivec2(id * 37, id * 11), s + 9);
        float flick = step(.985, h2(wi + ivec2(id, int(floor(uT * .35 + on * 9.))), s + 5));
        float lit = step(1. - litR * (.55 + .9 * r2), fract(on + uDrift * .23)) * (1. - flick);
        best.y = lit * smoothstep(.2, .3, f.x) * smoothstep(.84, .74, f.x) * smoothstep(.26, .36, f.y) * smoothstep(.8, .7, f.y) * (.55 + .45 * h2(wi, s + 3));
      }
    }
  }
  return best;
}

/* trees beside the line: a ragged canopy with the odd poplar, pines where it is alpine. x coverage, y snow on them */
vec2 trees(float sx, float up, float d){
  float x = sx + uCam * d, a = aa(), S = uS; vec4 g = region(sx, d);
  float high = smoothstep(.1, .62, g.a), leafy = (1. - high) * (1. - .85 * g.b), white = frost(g);
  float H = S * leafy * (6. + 44. * (.35 + .65 * g.r) * pow(n1(x / (92. * S), 91), 1.7) + 15. * n1(x / (24. * S), 92) + 6. * n1(x / (7.5 * S), 93) + 2.6 * n1(x / (2.6 * S), 94));
  vec2 cov = vec2(smoothstep(H + a, H - a, up), 0.); cov.y = cov.x * white * smoothstep(H - 7. * S, H, up) * .7;
  float cw = 27. * S + 3.; int c0 = int(floor(x / cw));
  for (int j = -1; j <= 1; j++) {
    int id = c0 + j; float r0 = h1(id, 95), r1 = h1(id, 96), r2 = h1(id, 97);
    float cx = (float(id) + .5 + (r1 - .5) * .8) * cw, dx = abs(x - cx);
    /* pine: every layer of branches carries snow along its slope, more on the side the wind came from */
    float P = (34. + 78. * r0) * S * high; if (up < P) { float t = up / P, tier = fract(up / (7. * S) + r1); float hw = cw * (.46 + .2 * r2) * (1. - t) * (.66 + .34 * (1. - tier)) + .7; float c = smoothstep(hw + a, hw - a, dx);
      float lies = smoothstep(hw * (x > cx ? .72 : .3) - .6, hw * (x > cx ? .95 : .74), dx) * (.35 + .65 * tier) + smoothstep(.86, 1., t);
      cov = vec2(max(cov.x, c), mix(cov.y, min(lies, 1.) * white, c)); }
    /* poplar */
    float Q = (38. + 40. * r0) * S * leafy * step(.8, r2); if (up < Q) { float t = up / Q; float hw = cw * .2 * sqrt(sat(sin(3.1416 * pow(t, .62)))) * (.8 + .3 * n1(up / (4. * S), id)); float c = smoothstep(hw + a, hw - a, dx); cov = vec2(max(cov.x, c), cov.y * (1. - c)); }
  }
  return cov;
}

/* The woods the road ends in. uWood.x is where the last view begins, .y how far into the woods we are, .z where the track stops,
   .w how tall a tree may get without standing in his words.
   rise: how tall the trees may be, by where they will stand in that last view. Low behind the words, with a gap for the sun. */
float rise(float x){ float begins = smoothstep(-1.55, -.75, x); return begins * (uWide > .5 ? .74 - .3 * smoothstep(.24, .06, abs(x - .84)) : .8 - .46 * smoothstep(.17, .03, abs(x - .47)) + .24 * smoothstep(.62, .85, x)); }
/* one row of firs: boughs that sag, shorter towards the tip, no two the same. x coverage, y snow on them, z the side of the sun */
vec3 firs(float sx, float up, float d, float cw, float tall, float v, int s){
  float a = aa() + v * d * .2, x = sx + uCam * d, end = (uCam + uWood.x) * d; vec3 cov = vec3(0.); int c0 = int(floor(x / cw));
  for (int j = -2; j <= 2; j++) {
    int id = c0 + j; float cx = (float(id) + .5 + (h1(id, s + 1) - .5) * .9) * cw; if (abs(x - cx) > tall * .27 + a) continue;
    float r0 = h1(id, s), r2 = h1(id, s + 2), P = min(tall * rise((cx - end) / uRes.x), uWood.w) * (.6 + .4 * r0);
    float q = x - cx, dx = abs(q); if (P < 12. || up > P || dx > P * .31 + a) continue;
    float full = P * (.18 + .07 * r2), rows = 9. + P / (10.5 * uS);
    float t = 1. - (up + dx * .4) / P, thick = P * .013 * (1. - up / P), trunk = smoothstep(thick + a, thick - a * .5, dx) * smoothstep(P, P * .97, up);
    float c = trunk, lies = 0.;
    if (t > 0.) { float k = pow(t, .56) * rows, f = fract(k); int side = q < 0. ? 0 : 57, n = int(k); float len = full * pow((float(n) + 1.) / rows, 1.56) * mix(1., .68 + .56 * h1(id * 7 + n * 13 + side, s + 3), smoothstep(.02, .16, t));
      float reach = len * (1. - .5 * f) * (.88 + .24 * h1(int(up / (1.9 * uS)) + id * 31 + side, s + 4)); c = max(c, smoothstep(reach + a, reach - a, dx));
      lies = smoothstep(.5, .28, f + .14 * h1(int(dx / (4.1 * uS)) + n * 17, s + 5)) * smoothstep(.02, .2, dx / len) * smoothstep(.02, .1, t); }
    cov = vec3(max(cov.x, c), mix(cov.y, lies, c), mix(cov.z, step(q, 0.), c));
  }
  return cov;
}

vec3 warm(float k){ return mix(vec3(1., .72, .36), vec3(1., .86, .62), k); }

/* what windows and lamps leave behind on a long exposure: lines of warm light, close together near the ground */
vec3 trails(float sx, float up){
  vec3 c = vec3(0.); float x = (sx - .5 * uRes.x) / uS, near = up / uS, at = 15. * pow(sat((near - 6.) / 330.), .54);
  for (int j = 0; j < 3; j++) {
    int i = int(at + .2) - 1 + j; float a = h1(i, 101), b = h1(i, 102), high = max(float(i) + .6 * a, 0.) / 15., d = abs(near - 6. - 330. * pow(high, 1.85)), wide = .5 + 2.3 * b * b * b;
    float lit = smoothstep(.34, .84, n1(x / mix(46., 260. + 260. * a, uRush) + uFlow * (.45 + .75 * b), 103 + i)) * step(0., float(i)) * step(float(i), 14.5);
    c += mix(warm(a), vec3(1., .56, .4), step(.76, b)) * lit * (.36 + .64 * a) * (1. - .78 * high) * (exp(-d * d / (wide * wide)) / (.8 + .4 * wide) + .17 * exp(-d / 8.));
  }
  return c * smoothstep(0., 5., near) + vec3(1., .62, .34) * .17 * exp(-near / 58.);
}

/* a cable car between towers on the near slopes: how high it hangs at x, and a rounded box for the cabins */
const float SPAN = 560.;
float cable(float x){ float i = floor(x / (SPAN * uS)), f = x / (SPAN * uS) - i; return uS * (mix(206. + 84. * h1(int(i), 33), 206. + 84. * h1(int(i) + 1, 33), f) - 66. * f * (1. - f)); }
float slab(vec2 q, vec2 b, float r){ vec2 e = abs(q) - b + r; return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - r; }

vec3 scene(vec2 p){
  float up = uTrack - p.y, k = sat(p.y / uTrack);
  vec3 col = k < .52 ? mix(uTop, uMid, smoothstep(0., .52, k)) : mix(uMid, uLow, smoothstep(.52, 1., k));

  /* stars */
  if (uStars > .01) {
    vec2 q = (p + vec2(uCam * .006 + uDrift * 130., uDrift * -46.)) / 23.; ivec2 i = ivec2(floor(q)); float r = h2(i, 3);
    if (r > .62) { vec2 c = vec2(.2 + .6 * h2(i, 4), .2 + .6 * h2(i, 5)); float ds = length((fract(q) - c) * 23.);
      float m = pow(h2(i, 6), 5.); col += vec3(.86, .92, 1.) * exp(-ds * ds / (.35 + .9 * m)) * (.25 + 1.1 * m) * (.75 + .25 * sin(uT * (1. + 3. * r) + r * 90.)) * uStars * pow(1. - k, .9); }
  }

  /* sun, with the sky around it catching light */
  vec2 sd = p - uSun.xy; float sr = length(sd);
  float glow = uSun.w * (exp(-sr / (210. * uS)) * .75 + exp(-sr / (560. * uS)) * .42);
  col += uSunC * glow;
  col = mix(col, mix(uSunC, vec3(1.), .7) * 2.3, smoothstep(uSun.z + 1.2, uSun.z - 1.2, sr) * sat(uSun.w * 1.3));

  /* moon */
  if (uMoon.w > .01) { vec2 md = p - uMoon.xy; float mr = length(md);
    float disc = smoothstep(uMoon.z + 1., uMoon.z - 1., mr) * smoothstep(uMoon.z * .92 - 1., uMoon.z * .92 + 1., length(md - vec2(uMoon.z * .46, -uMoon.z * .3)));
    col += vec3(.52, .6, .82) * exp(-mr / (120. * uS)) * .2 * uMoon.w; col = mix(col, vec3(1., .97, .88), disc * uMoon.w); }

  /* long flat clouds, lit from below */
  if (uCloud > .01) { vec2 cp = vec2((p.x + uCam * .025) * .00105 + uT * .0016 + uDrift * .62, p.y * .0056 + uDrift * .05);
    float c = fbm(cp + vec2(fbm(cp * 2.2, 41) * .5, 0.), 37); float band = smoothstep(.1, .5, k) * (1. - smoothstep(.9, 1., k));
    float cl = smoothstep(.47, .8, c) * band * uCloud; vec3 cc = mix(uMid, uLow, .5 + .4 * smoothstep(.45, .7, c)) + uSunC * glow * 1.1;
    col = mix(col, cc, cl * .62); }

  float a = aa();
  vec3 light = uRush > .01 ? trails(p.x, up) * smoothstep(.12, .8, uRush) : vec3(0.);
  /* from a rushing window the ridges run together into two soft bands, and what is nearer is only the light it leaves */
  vec3 farBand = mix(mix(uLand, uHaze, .74), uLow, .36), nearBand = mix(mix(uLand, uHaze, .47), uLow, .16);
  if (uRush > .98) {
    col = mix(col, farBand, .55 * smoothstep(-58. * uS, 58. * uS, 62. * uS - up)); col = mix(col, nearBand, .7 * smoothstep(-30. * uS, 30. * uS, 24. * uS - up));
    return col + light;
  }
  /* far range */
  { float d = .045, x = p.x - .5 * uRes.x + uFar; vec4 g = region(p.x, d); float amp = (46. + 118. * g.r + 330. * g.a) * uS * (1. - .7 * g.b);
    float r = max(ridge(x / (330. * uS), 11), g.a * ridge(x / (470. * uS) + 40., 17)); r = mix(r, pow(max(r, 0.), .72), g.a); float h = mix(amp * (r * mix(1.02, .92, g.a) - .1), 62. * uS, uRush), e = mix(a, 58. * uS, uRush); float c = smoothstep(-e, e, h - up) * (1. - .45 * uRush);
    if (c > 0.) { float t = sat(up / max(h, 1.)); vec3 m = mix(uLand, uHaze, .74); m = mix(m, uLow, .5 * (1. - smoothstep(0., .8, up / (amp + 1.))));
      /* faces turn towards or away from the light along ridges that run down from each peak */
      float fall = h - up, dir = uGlowDir, sc = 330. * uS;
      float e1 = ridge((x + dir * fall * .38 + 9.) / sc, 11) - ridge((x + dir * fall * .38 - 9.) / sc, 11);
      float rough = fbm(vec2(x * .021 + dir * up * .017, up * .034), 7);
      float face = smoothstep(-.045, .045, -dir * e1 + .16 * (rough - .5));
      m += (uSunC * .3 + uLow * .1) * face * (.25 + .75 * g.a) * t;
      /* in the Alps it reaches far down every slope, on lower hills only what is high enough stays white */
      float line = mix(.6, .4, g.a), high = mix(up / (amp * .7 + 1.), t, g.a * g.a);
      float snow = smoothstep(.08, .34, g.a) * smoothstep(line, line + .07, high + (rough - .5) * mix(.4, .62, g.a));
      m = mix(m, mix(uShade, uLit, .1 + .9 * face), snow * (1. - uRush)); m = mix(m, farBand, uRush);
      col = mix(col, m, c); } }
  /* near range */
  { float d = .1, x = p.x + uCam * d; vec4 g = region(p.x, d); float amp = (30. + 84. * g.r + 92. * g.a) * uS * (1. - .55 * g.b);
    float h = mix(amp * (ridge(x / (270. * uS), 31) * .9 + .05), 24. * uS, uRush), e = mix(a, 30. * uS, uRush); float c = smoothstep(-e, e, h - up) * (1. - .3 * uRush);
    if (c > 0.) { vec3 m = mix(uLand, uHaze, .47); m = mix(m, uLow, .34 * (1. - smoothstep(0., .9, up / (amp + 1.))));
      /* dark forest, with snow showing where it thins out towards the top */
      float white = smoothstep(.34, .9, g.a) * (1. - uRush); if (white > 0.) { float patchy = fbm(vec2(x * .034, up * .06), 23); m = mix(m, mix(uLand, uHaze, .4), white * .8); m = mix(m, mix(uShade, uLit, .12) * .96, white * smoothstep(.4, .54, up / max(h, 1.) + (patchy - .5) * .8)); }
      m = mix(m, nearBand, uRush); col = mix(col, m, c); } }
  /* cable car */
  { float d = .13, x = p.x + uRope, there = smoothstep(.8, .94, region(p.x, d).a) * (1. - uWood.y) * (1. - uRush);
    if (there > 0. && up < 300. * uS) {
      float L = SPAN * uS, i = floor(x / L + .5), side = abs(x - i * L), top = cable(i * L + .01);
      float tower = max(smoothstep(1.7 * uS + a, 1.7 * uS - a, side - (top - up) * .012) * step(up, top + 3. * uS), smoothstep(1.4, .6, abs(up - top)) * step(side, 8. * uS));
      float rope = smoothstep(1.15, .35, abs(up - cable(x)));
      float c = mod(x - (uT * 13. + uDrift * 330.) * uS, 236. * uS) - 118. * uS, y = cable(x - c); vec2 q = vec2(c, up - y + 17. * uS);
      float cabin = max(smoothstep(a, -a, slab(q, vec2(8.5, 6.4) * uS, 2.6 * uS)), smoothstep(1.1, .4, abs(c)) * step(y - 12. * uS, up) * step(up, y));
      col = mix(col, mix(uLand, uHaze, .16), max(rope * .62, max(tower, cabin)) * there);
      col += warm(.5) * smoothstep(a, -a, slab(q - vec2(0., 1.2 * uS), vec2(6., 2.4) * uS, .8 * uS)) * (.2 + .55 * uNight) * there; } }

  vec3 afar = col;

  /* the rest passes quickly enough to smear */
  float v = min(abs(uVel), 90.); int N = v > 3. ? 6 : 1;
  /* the far town, then the near one: the same few lines run twice */
  if (up < 360. * uS) for (int row = 0; row < 2; row++) {
    bool near = row == 1; float d = near ? .3 : .17; vec3 s = vec3(0.);
    for (int i = 0; i < N; i++) s += town(p.x + (float(i) / 6. - .42) * v * d * float(min(N - 1, 1)), up, d, near ? 50. * uS + 6. : 27. * uS + 3., near ? 71 : 51, near ? 24. : 16., near ? 138. : 92., near ? .36 : .3, near ? vec2(6.5, 9.5) : vec2(5., 7.));
    s /= float(N);
    vec3 m = mix(uLand, uHaze, near ? .12 : .33); m = mix(m, uLow, (near ? .13 : .26) * (1. - smoothstep(0., 75. * uS, up)));
    col = mix(col, m, s.x); col = mix(col, mix(uShade, uLit, near ? .55 : .4), s.z * .9); col += warm(near ? .5 : .2) * s.y * (.17 + (near ? .74 : .62) * uNight); }
  /* the first two rows of the woods, the further one deep in the haze */
  bool woods = uWood.x < 2.4 * uRes.x;
  if (woods && up < min(330. * uS, uWood.w)) for (int row = 0; row < 2; row++) { bool near = row == 1; vec3 c = firs(p.x, up, near ? .58 : .4, near ? 56. * uS : 38. * uS, (near ? 330. : 236.) * uS, v, near ? 21 : 11);
    vec3 m = mix(mix(uLand, uHaze, near ? .17 : .42), uLow, (near ? .07 : .2) * (1. - smoothstep(0., 120. * uS, up))); col = mix(col, m, c.x); col = mix(col, mix(uShade, uLit, near ? .16 + .24 * c.z : .24 + .16 * c.z), c.y * c.x * (near ? .72 : .5)); }
  { float d = .56; vec2 c = vec2(0.); if (up < 130. * uS) { for (int i = 0; i < N; i++) c += trees(p.x + (float(i) / 6. - .42) * v * d * float(min(N - 1, 1)), up, d); c /= float(N); }
    col = mix(col, uLand * .62, c.x); col = mix(col, mix(uShade, uLit, .42) * .94, c.y * .86); }
  /* drifts along the track */
  if (up < 46. * uS) { float d = .8, x = p.x + uCam * d, lies = frost(region(p.x, d)); float h = lies * uS * (9. + 24. * n1(x / (190. * uS), 84) + 5. * n1(x / (43. * uS), 85)); float c = smoothstep(-a, a, h - up) * step(.02, lies);
    col = mix(col, mix(uShade, uLit, .16 + .5 * smoothstep(13. * uS, 0., h - up)) * .9, c); }

  /* the last row, and the clearing: a bank of snow that is higher where the cabin stands */
  if (woods) { float wx = p.x - uWood.x;
    if (uWide < .5 && up < 430. * uS) { vec3 c = firs(p.x, up, .82, 92. * uS, 430. * uS * smoothstep(.5, .8, wx / uRes.x + .14), v, 61); col = mix(col, uLand * .78, c.x); col = mix(col, mix(uShade, uLit, .1 + .22 * c.z), c.y * c.x * .8); }
    float h = uS * smoothstep(-1.25, -.6, wx / uRes.x) * (13. + 26. * smoothstep(.34, .6, wx / uRes.x) * (1. - uWide) + 14. * uWide + 7. * n1(wx / (160. * uS) + 40., 84) + 2.2 * n1(wx / (33. * uS) + 90., 85));
    if (up < h + 1.) { float soft = n2(vec2(wx / (120. * uS) + 40., up / (9. * uS)), 27); col = mix(col, mix(uShade, uLit, .5 + .26 * (soft - .5) + .36 * smoothstep(15. * uS, 0., h - up)) * .98, smoothstep(-a, a, h - up)); } }

  /* mast and wires, as long as there is a line to go with them */
  if (p.x < uRoad) { float w = 640. * uS + 120., m = mod(p.x - uMast, w) - .5 * w, b = v * .5; float pole = smoothstep(2.6 + b + a, 2.6 + b * .2 - a, abs(m)) * step(up, 205. * uS) * (2.6 / (2.6 + b * .8));
    float arm = smoothstep(1.6, .6, abs(up - 184. * uS - (m) * .12)) * step(0., m) * step(m, 44.) * step(b, 14.);
    float u = m / w * 2.; float wire = smoothstep(1.15, .35, abs(up - 170. * uS)) * .75 + smoothstep(1.1, .3, abs(up - (182. + 16. * u * u) * uS)) * .6;
    col = mix(col, uLand * .5, max(pole, max(arm, wire * .8))); }
  else if (p.x < uWood.x - .95 * uRes.x) {
    /* reflector posts beside the road, and a rail where it crosses the valley */
    float w = 250. * uS, m = mod(p.x + uCam, w) - .5 * w, b = v * .5, hw = 2.2 * uS;
    float post = smoothstep(hw + b + a, hw + b * .2 - a, abs(m)) * smoothstep(29. * uS + a, 29. * uS - a, up + m * .5) * (hw / (hw + b * .8));
    col = mix(col, mix(mix(uShade, uLit, .62), vec3(.045), step(17. * uS, up) * step(up, 24. * uS)), post);
    col += vec3(1., .56, .2) * post * smoothstep(2. * uS, 1. * uS, abs(up - 20.5 * uS)) * smoothstep(1.4 * uS, .8 * uS, abs(m)) * (.35 + .7 * uNight);
    if (p.x > uVia.x && p.x < uVia.y) {
      float gp = smoothstep(1.4 * uS + b + a, 1.4 * uS + b * .2 - a, abs(mod(p.x + uCam, 52. * uS) - 26. * uS)) * step(up, 17. * uS) / (1. + b * .7), rail = smoothstep(3. * uS + a, 3. * uS - a, abs(up - 16. * uS));
      col = mix(col, mix(uLand, uHaze, .55) * mix(.7, 1.25, smoothstep(13. * uS, 19. * uS, up)), max(gp * .9, rail)); col = mix(col, mix(uShade, uLit, .6), rail * smoothstep(17.4 * uS, 18.4 * uS, up)); }
  }

  /* snow, only where it is alpine */
  if (uSnow > .01) { float f = 0.; for (int i = 0; i < 4; i++) { float z = i == 0 ? .56 : .3 + float(i) * .7; vec2 q = (p * z + vec2(uCam * (.5 + .3 * z) + sin(uT * .6 + p.y * .01) * 14., -uT * (34. + 20. * z))) / 46.; ivec2 id = ivec2(floor(q)); float r = h2(id, 60 + i);
      vec2 c = vec2(.15 + .7 * h2(id, 61 + i), .15 + .7 * h2(id, 63 + i)); vec2 e = (fract(q) - c) * 46.; e.x /= 1. + v * .16; f += step(.55, r) * smoothstep(2.1, .5, length(e)) * .5 / (1. + v * .02); }
    col = mix(col, vec3(.93, .95, 1.), f * uSnow); }
  return mix(col, afar, uRush) + light;
}

vec3 tunnel(vec2 p){
  float x = p.x + uCam, up = uTrack - p.y, v = min(abs(uVel), 120.);
  vec3 w = mix(vec3(.052, .052, .062), vec3(.022, .022, .029), sat(up / (uTrack * .95)));
  w *= .86 + .22 * n2(vec2(x * .012, up * .05), 5);
  float seam = abs(fract(x / 240.) - .5) * 240.; w *= 1. - .42 * smoothstep(118.6 - v, 119.8, seam) / (1. + v * .1);
  for (int i = 0; i < 3; i++) { float y = (.34 + .045 * float(i)) * uTrack; w += vec3(.02, .02, .026) * smoothstep(2.4, .6, abs(up - y)); w *= 1. - .35 * smoothstep(3., 0., abs(up - y + 4.)); }
  float L = 420., m = mod(x, L) - .5 * L, b = 17. + v * 1.7, y = up - uTrack * .56;
  float lamp = smoothstep(b + 5., b - 5., abs(m)) * smoothstep(3.6, 1.6, abs(y)) * mix(1., .55, sat(v / 60.));
  float pool = exp(-max(0., abs(m) - v * 1.6) / 78.) * exp(-abs(y) / 92.);
  return w + vec3(1., .83, .58) * (lamp * 1.25 + pool * .17);
}

/* seen: what the wet ground mirrors at this point */
vec3 ground(vec2 p, vec3 seen, bool inside, bool bridge){
  bool road = p.x > uRoad;
  float dn = p.y - uTrack, x = p.x + uCam, v = min(abs(uVel), 90.);
  vec3 g;
  float lies = inside ? 0. : frost(region(p.x, 1.));
  /* how far the ground has dropped away under a bridge at this point: below zero is still hillside */
  float drop = bridge ? min(p.x - uVia.x, uVia.y - p.x) * .86 - dn + 12. * uS * (n1(x / (34. * uS), 9) - 1.) + 3. * uS * n1(x / (7. * uS), 10) : -9.;
  if (inside) g = vec3(.018, .018, .023) + seen * .2 * exp(-dn / 46.);
  else {
    g = uLand * .34 + seen * .3 * exp(-dn / (66. * uS));
    if (lies > 0.) { float soft = .6 * n2(vec2(x / (150. * uS), dn / (15. * uS)), 21) + .4 * n2(vec2(x / (46. * uS), dn / (7. * uS)), 22); g = mix(g, mix(uShade, uLit, .1 + .42 * soft + .5 * smoothstep(-13. * uS, 0., drop)) * mix(.7, .2, smoothstep(0., 92. * uS, dn - 16. * soft)), lies * .94); }
    if (road) {
      /* tarmac: a line along the edge, a broken one down the middle, snow where no wheel has been */
      vec3 tar = mix(uLand * .8, uHaze * .44, .34 + .24 * n2(vec2(x / (210. * uS), dn / (8. * uS)), 40)) + seen * .1 * exp(-dn / (40. * uS));
      float edge = smoothstep(1.4 * uS, .5 * uS, abs(dn - 8. * uS)), dash = smoothstep(1.7 * uS, .7 * uS, abs(dn - 35. * uS)) * mix(step(abs(fract(x / (124. * uS)) - .5), .27), .5, sat(v / 22.));
      tar = mix(tar, mix(uHaze, vec3(.92, .92, .94), .55) * .82, max(edge * .5, dash * .62));
      if (lies > 0.) { float heap = smoothstep(4.6 * uS, 1.4 * uS, dn - 2.6 * uS * n1(x / (21. * uS), 23)), packed = .55 * smoothstep(.5, .84, n2(vec2(x / (170. * uS), dn / (10. * uS)), 21)), verge = .85 * smoothstep(46. * uS, 70. * uS, dn + 15. * uS * n1(x / (70. * uS), 24)); tar = mix(tar, mix(uShade, uLit, .34) * .86, lies * max(heap, max(packed, verge))); }
      g = tar * mix(1., .34, smoothstep(12. * uS, 112. * uS, dn));
      /* where it ends, a track goes on through the snow */
      float wx = p.x - uWood.x, wild = smoothstep(-.86, -.7, wx / uRes.x + .05 * (n1(dn / (13. * uS), 77) - .5));
      if (wild > 0.) { float soft = .6 * n2(vec2(wx / (190. * uS) + 50., dn / (17. * uS)), 21) + .4 * n2(vec2(wx / (47. * uS) + 70., dn / (8. * uS)), 22);
        vec3 white = mix(uShade, uLit, .3 + .42 * soft) * mix(.98, .26, smoothstep(6. * uS, 112. * uS, dn - 12. * soft));
        /* pressed flat by the wheels, a lip of loose snow along it. It stops where the car does */
        float to = smoothstep(12. * uS, -12. * uS, wx - uWood.z), wob = 3.4 * uS * (n1(wx / (74. * uS) + 20., 31) - .5) + 1.2 * uS * (n1(wx / (15. * uS) + 60., 32) - .5), y = dn - wob;
        float rut = smoothstep(-1., 2. * uS, y) * smoothstep(9.5 * uS, 5.5 * uS, y) * to, tread = .5 + .5 * sin(wx / (1.9 * uS)) * sin(y * 1.9 / uS);
        white = mix(white, mix(uShade, uLit, .14) * (.8 + .12 * tread * (1. - sat(v / 9.))), rut * .74); white += uLit * .1 * smoothstep(3.4 * uS, .4 * uS, abs(y - 10.4 * uS)) * to * (.4 + .6 * n1(wx / (22. * uS), 35));
        g = mix(g, white, wild); }
    }
  }
  if (drop > -1.) {
    /* there stone arches carry the line */
    float W = 210. * uS, m = abs(mod(x, W) - .5 * W), r = W * .39, top = 26. * uS + r;
    float open = dn > top ? smoothstep(r + 1., r - 1., m) : smoothstep(r + 1., r - 1., length(vec2(m, dn - top)));
    float deck = step(dn, 13. * uS);
    vec3 valley = mix(uHaze, uLow, .35) * .62; valley = mix(valley, uLand * 1.1, smoothstep(24., 170. * uS, dn + 34. * n1((p.x + uCam * .2) / 60., 4)));
    vec3 stone = mix(uLand * 1.5, uHaze * .6, .22) * (.72 + .28 * n2(vec2(x * .09, dn * .16), 8)); stone += uSunC * .1 * smoothstep(r + 7., r + 1., m) * step(top, dn);
    float course = smoothstep(.9, .5, abs(fract(dn / (11. * uS)) - .5) * 2.); stone *= .86 + .14 * course;
    vec3 arch = deck > .5 ? stone * 1.22 : mix(stone, valley, open);
    arch = mix(arch, mix(uShade, uLit, .3) * .8, lies * smoothstep(5.5 * uS, 4. * uS, dn + 2. * n1(x / 13., 21)));
    g = mix(g, arch, smoothstep(-1., 1., drop));
  }
  /* sleepers and the rail itself */
  if (road) return g;
  float sl = smoothstep(.34, .3, abs(fract(x / 21.) - .5)); sl = mix(sl, .62, sat(v / 7.)) * (1. - .72 * lies);
  if (!inside) g = mix(g, uLand * .2, smoothstep(9., 7.6, dn) * sl * .8);
  g = mix(g, mix(uHaze, uLow, .5) * .9 + .06, smoothstep(2.6, 1.6, dn));
  return g;
}

vec3 below(vec2 p, vec3 seen, bool inside, bool bridge){
  vec3 plain = uLand * .34 + min(seen, .8) * .34 * exp(-(p.y - uTrack) / (66. * uS));
  if (uRush < .98) plain = mix(ground(p, seen, inside, bridge), plain, uRush);
  return plain;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx;
  float dn = p.y - uTrack;
  bool under = dn > 0., inside = uRush < .98 && p.x > uTun.x && p.x < uTun.y, bridge = under && !inside && p.x > uVia.x && p.x < uVia.y;
  /* the landscape is worked out once per point: directly above the rails, mirrored below them */
  vec2 q = !under ? p : inside ? vec2(p.x, uTrack - dn * 1.5) : vec2(p.x + sin(dn * .42 + uT * .8) * (1. + dn * .02), uTrack - dn * 1.3);
  vec3 seen = vec3(0.);
  if (uRush > 0. || (!inside && !bridge)) seen = scene(q);
  if (inside) seen = mix(tunnel(q), seen, uRush);
  vec3 col = under ? below(p, seen, inside, bridge) : seen;
  if (!under && !inside && uTun.y > -200. && uTun.x < uRes.x + 200.) {
    /* the hillside and the stone mouth */
    float dl = uTun.x - p.x, dr = p.x - uTun.y, dd = max(dl, dr), up = -dn;
    float hill = smoothstep(-2., 2., (uTrack * 1.12 - dd * 1.35 - 30. * n1((p.x + uCam) / 46., 6)) - up); vec3 open = col; col = mix(col, uLand * .7, hill);
    if (dd > 0. && dd < 34.) { float block = step(.08, fract((up + 9. * step(17., dd)) / 38.)); col = mix(uLand * 1.5, uHaze * .5, .3) * (.72 + .28 * block) * (.8 + .2 * n2(p * .1, 2)); }
    col = mix(col, open, uRush);
  }
  /* darker behind the words */
  /* ... but never the sun itself */
  vec2 uv = p / uRes; float hot = smoothstep(1.3, 1.9, max(col.r, max(col.g, col.b)));
  float words = uScrim * mix(smoothstep(.74, .36, uv.x), .95, uWide) * smoothstep(mix(1.02, .98, uWide), mix(.72, .76, uWide), p.y / uTrack);
  col *= mix(1. - .56 * words, 1., hot);
  col *= 1. - .2 * pow(length((uv - vec2(.5, .46)) * vec2(1.05, .9)) * 1.18, 3.);
  /* a gentle shoulder, so bright skies roll off instead of clipping to yellow */
  col = max(col, 0.); float peak = max(col.r, max(col.g, col.b)); float soft = peak < .7 ? peak : .7 + .3 * (1. - exp(-(peak - .7) / .42)); col *= soft / max(peak, 1e-4); col = mix(col, vec3(soft), .22 * smoothstep(.95, 2.2, peak));
  col += (h2(ivec2(gl_FragCoord.xy), int(uT * 24.) & 63) - .5) * (2.4 / 255.);
  outColor = vec4(col, 1.);
}`;

  let U = {};
  let program;
  let ready = false;
  let regions = [];
  let regionSpan = [0, 1];
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  // Compiling can take a while. It is only asked for here; asking whether it is done would freeze the page,
  // so that waits until the browser says so.
  function build() {
    ready = false;
    program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].map(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    return new Promise((done, fail) => {
      const look = () => {
        if (gl.isContextLost()) return;
        if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) { setTimeout(look, 30); return; }
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { fail(new Error(shaders.map((shader) => gl.getShaderInfoLog(shader)).join("") || gl.getProgramInfoLog(program))); return; }
        connect();
        ready = true;
        done();
      };
      setTimeout(look, parallel ? 30 : 400);
    });
  }
  function connect() {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    U = {};
    const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i += 1) {
      const { name } = gl.getActiveUniform(program, i);
      U[name] = gl.getUniformLocation(program, name);
    }
    const table = (unit, name, wrap) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(U[name], unit);
    };
    let seed = 20190107;
    const roll = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    table(1, "uDice", gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1024, 128, 0, gl.RED, gl.FLOAT, Float32Array.from({ length: 1024 * 128 }, roll));
    table(2, "uGrid", gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 256, 256, 0, gl.RED, gl.FLOAT, Float32Array.from({ length: 256 * 256 }, roll));
    table(0, "uReg", gl.CLAMP_TO_EDGE);
    if (regions.length) paintRegions();
  }

  /* the country the line runs through, as a strip the shader can look up */
  const N = 1024;
  function paintRegions() {
    const [from, to] = regionSpan;
    const data = new Uint8Array(N * 4);
    let k = 0;
    for (let i = 0; i < N; i += 1) {
      const at = from + ((to - from) * i) / (N - 1);
      while (k < regions.length - 2 && at > regions[k + 1].at) k += 1;
      const a = regions[k];
      const b = regions[Math.min(k + 1, regions.length - 1)];
      let t = b.at > a.at ? Math.max(0, Math.min(1, (at - a.at) / (b.at - a.at))) : 0;
      t = t * t * (3 - 2 * t);
      for (let c = 0; c < 4; c += 1) data[i * 4 + c] = Math.round(255 * (a.land[c] + (b.land[c] - a.land[c]) * t));
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }

  const whenReady = build();
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); ready = false; });
  canvas.addEventListener("webglcontextrestored", () => { build().catch(() => {}); });

  let W = 0;
  let H = 0;
  let px = 1;
  return {
    whenReady,
    setRegions(list, span) {
      regions = list;
      regionSpan = span;
      if (ready) paintRegions();
    },
    resize(width, height, density) {
      W = width;
      H = height;
      px = density;
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
    },
    draw(s) {
      if (!ready || !W) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, W, H);
      const one = { uPx: px, uT: s.t % 1000, uCam: s.cam, uVel: s.vel, uTrack: s.track, uS: s.scale, uStars: s.stars, uNight: s.night, uDrift: s.drift, uSnow: s.snow, uScrim: s.scrim, uWide: s.wide ? 1 : 0, uCloud: s.cloud, uRegPad: -regionSpan[0], uRegLen: regionSpan[1] - regionSpan[0], uFar: s.far, uRope: s.rope, uMast: s.mast, uRoad: s.road, uGlowDir: s.sun[0] > W / 2 ? 1 : -1, uRush: s.rush, uFlow: s.flow };
      for (const [name, value] of Object.entries(one)) gl.uniform1f(U[name], value);
      gl.uniform4fv(U.uWood, s.woods);
      for (const [name, value] of Object.entries({ uTop: s.top, uMid: s.mid, uLow: s.low, uHaze: s.haze, uLand: s.land, uSunC: s.sunColor, uLit: s.snowLit, uShade: s.snowShade })) gl.uniform3fv(U[name], value);
      gl.uniform4fv(U.uSun, s.sun);
      gl.uniform4fv(U.uMoon, s.moon);
      gl.uniform2fv(U.uTun, s.tunnel);
      gl.uniform2fv(U.uVia, s.viaduct);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};
