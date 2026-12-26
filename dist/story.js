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

/* The working miniatures on the platforms. Each one starts when the train arrives and rests when it leaves. */
const Exhibits = (() => {
  const $ = (s, el) => el.querySelector(s);
  const $$ = (s, el) => [...el.querySelectorAll(s)];
  const timers = () => {
    const ids = new Set();
    return {
      after(ms, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); },
      clear() { ids.forEach(clearTimeout); ids.clear(); },
    };
  };
  // A drawing surface as sharp as the screen it is on.
  const surface = (canvas) => {
    const w = Number(canvas.getAttribute("width"));
    const h = Number(canvas.getAttribute("height"));
    const d = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * d;
    canvas.height = h * d;
    canvas.style.aspectRatio = `${w} / ${h}`;
    const g = canvas.getContext("2d");
    g.scale(d, d);
    return { g, w, h };
  };
  const loop = (step) => {
    let id = 0;
    return {
      start() { cancelAnimationFrame(id); const from = performance.now(); const tick = (now) => { if (step((now - from) / 1000) !== false) id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); },
      stop() { cancelAnimationFrame(id); },
    };
  };
  const dot = (g, x, y, r) => { g.beginPath(); g.roundRect(x, y, r, r, 2); g.fill(); };

  /* full scan against index seek, in real time */
  function lookup(el) {
    const COLS = 30;
    const ROWS = 12;
    const ALL = COLS * ROWS;
    const lanes = $$("[data-lane]", el).map((lane) => ({ kind: lane.dataset.lane, lane, clock: $("[data-clock]", lane), ...surface($("canvas", lane)) }));
    // The way down an index: three hops, then one page of rows.
    const hops = [[14, 1], [20, 4], [17, 7]];
    const draw = ({ kind, lane, clock, g, w, h }, t) => {
      const total = kind === "before" ? 15 : 2;
      const time = Math.min(t, total);
      clock.textContent = `${time.toFixed(1)} s`;
      lane.classList.toggle("found", t >= total);
      g.clearRect(0, 0, w, h);
      const cx = w / COLS;
      const cy = h / ROWS;
      const reach = kind === "before" ? Math.floor((time / total) * ALL) : -1;
      for (let i = 0; i < ALL; i += 1) {
        const x = i % COLS;
        const y = Math.floor(i / COLS);
        const page = y === 10 && x >= 8 && x < 24;
        if (kind === "before") g.fillStyle = i === reach ? "#fff" : t >= total && page ? "#7fe0b0" : i < reach ? `rgba(255,180,84,${0.3 + 0.5 * Math.max(0, 1 - (reach - i) / 46)})` : "rgba(255,255,255,.13)";
        else g.fillStyle = t >= total && page ? "#7fe0b0" : "rgba(255,255,255,.13)";
        dot(g, x * cx + 1.6, y * cy + 2, 6.4);
      }
      if (kind === "after") {
        const points = [...hops, [16, 10]].map(([x, y]) => [x * cx + 4.8, y * cy + 5.2]);
        g.lineWidth = 2;
        g.strokeStyle = "#7fe0b0";
        g.beginPath();
        points.forEach(([x, y], i) => {
          const from = i * 0.55 - 0.35;
          if (!i) g.moveTo(x, y);
          else if (time > from) { const [px, py] = points[i - 1]; const m = Math.min(1, (time - from) / 0.35); g.lineTo(px + (x - px) * m, py + (y - py) * m); }
        });
        g.stroke();
        g.fillStyle = "#7fe0b0";
        points.slice(0, 3).forEach(([x, y], i) => { if (time > i * 0.55) dot(g, x - 5, y - 5, 10); });
      }
    };
    const all = (t) => lanes.forEach((lane) => draw(lane, t));
    const run = loop((t) => { all(t); return t < 15.1; });
    all(99);
    $("[data-run]", el).addEventListener("click", () => run.start());
    return { start: () => run.start(), stop() { run.stop(); all(99); } };
  }

  /* polling asks again and again, a socket is told */
  function orders(el) {
    const t = timers();
    const wires = Object.fromEntries($$("[data-wire]", el).map((wire) => [wire.dataset.wire, $("i", wire)]));
    const note = $("[data-wire-note]", el);
    const queue = $$("[data-queue] i", el);
    const list = $("[data-tickets]", el);
    const modes = $$("[data-mode-set]", el);
    const menu = [["2 skewers", "1 lemonade"], ["1 lentil soup"], ["3 flatbreads", "1 salad"], ["1 skewer", "1 soup"], ["4 lemonades"]];
    let mode = "push";
    let number = 413;
    let waiting = 0;
    let hands = false;
    const upright = () => getComputedStyle($(".o-flow", el)).flexDirection === "column";
    const bead = (wire, back, ms, className = "") => {
      const axis = upright() ? "top" : "left";
      wire.className = className;
      return wire.animate([{ [axis]: back ? "100%" : "0%", opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { [axis]: back ? "0%" : "100%", opacity: 0 }], { duration: ms, easing: "ease-in-out" }).finished.catch(() => {});
    };
    const fill = () => queue.forEach((cell, i) => cell.classList.toggle("on", i < waiting));
    const land = () => {
      const lines = menu[number % menu.length];
      const li = document.createElement("li");
      li.innerHTML = `<b>#${number}</b>${lines.map((line) => `<span>${line}</span>`).join("")}`;
      number += 1;
      list.append(li);
      li.animate([{ opacity: 0, transform: "translateY(-10px)", filter: "brightness(2.4)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
      while (list.children.length > 3) list.firstElementChild.remove();
    };
    async function send() {
      await bead(wires.in, false, 420);
      waiting = Math.min(5, waiting + 1);
      fill();
      if (mode !== "push") return;
      t.after(160, async () => {
        waiting = Math.max(0, waiting - 1);
        fill();
        note.textContent = "pushed";
        await bead(wires.out, false, 360);
        land();
        t.after(700, () => { note.textContent = "open socket"; });
      });
    }
    // The old way: the kitchen asks, mostly for nothing.
    async function poll() {
      if (mode !== "poll") return;
      note.textContent = "any orders?";
      await bead(wires.out, true, 460, "ask");
      if (mode !== "poll") return;
      const news = waiting;
      note.textContent = news ? "yes" : "not yet";
      await bead(wires.out, false, 460, news ? "" : "ask");
      for (let i = 0; i < news && mode === "poll"; i += 1) { waiting -= 1; land(); }
      fill();
      t.after(1700, poll);
    }
    const choose = (next) => {
      mode = next;
      t.clear();
      modes.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.modeSet === mode)));
      if (mode === "push") { note.textContent = "open socket"; while (waiting > 0) { waiting -= 1; land(); } fill(); } else poll();
      if (!hands) auto();
    };
    const auto = () => t.after(mode === "poll" ? 2300 : 2600, () => { if (!hands) { send(); auto(); } });
    modes.forEach((button) => button.addEventListener("click", () => { hands = false; choose(button.dataset.modeSet); t.after(500, send); }));
    $("[data-run]", el).addEventListener("click", () => { hands = true; send(); });
    return { start() { hands = false; waiting = 0; fill(); choose(mode); t.after(700, send); }, stop() { t.clear(); } };
  }

  /* three hundred checks, two of them unhappy */
  function tests(el) {
    const COLS = 50;
    const ROWS = 6;
    const { g, w, h } = surface($("[data-matrix]", el));
    const passed = $("[data-passed]", el);
    const failed = $("[data-failed]", el);
    const found = $$("[data-found] li", el);
    const bad = [2 * COLS + 31, 4 * COLS + 17];
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const due = Array.from({ length: COLS * ROWS }, (_, i) => 0.25 + ((i % COLS) / COLS) * 2.7 + rnd() * 1.15);
    const draw = (t) => {
      g.clearRect(0, 0, w, h);
      const cx = w / COLS;
      const cy = h / ROWS;
      let ok = 0;
      let no = 0;
      due.forEach((at, i) => {
        const x = (i % COLS) * cx + 1;
        const y = Math.floor(i / COLS) * cy + 4;
        const age = t - at;
        const isBad = bad.includes(i);
        if (age > 0) { if (isBad) no += 1; else ok += 1; }
        g.fillStyle = age > 0 ? (isBad ? "#ff7b72" : `rgba(127,224,176,${0.5 + 0.5 * Math.max(0, 1 - age * 2.4)})`) : age > -0.32 ? "rgba(255,180,84,.9)" : "rgba(255,255,255,.1)";
        g.beginPath();
        g.roundRect(x, y, cx - 2.2, cy - 8, 2);
        g.fill();
      });
      passed.textContent = ok;
      failed.textContent = no;
      found.forEach((li, i) => li.classList.toggle("hide", t < due[bad[i]] + 0.45));
    };
    const run = loop((t) => { draw(t); return t < 5.4; });
    draw(99);
    $("[data-run]", el).addEventListener("click", () => run.start());
    return { start: () => run.start(), stop() { run.stop(); draw(99); } };
  }

  /* frame, tree, code */
  function figma(el) {
    const t = timers();
    const grid = $("[data-step]", el);
    const run = () => {
      t.clear();
      grid.dataset.step = "0";
      [[500, 1], [2100, 2], [3300, 3], [5600, 4]].forEach(([ms, step]) => t.after(ms, () => { grid.dataset.step = step; }));
    };
    const heat = (part) => $$("[data-part]", el).forEach((node) => node.classList.toggle("hot", Boolean(part) && node.dataset.part === part));
    $$("[data-part]", el).forEach((node) => {
      node.addEventListener("pointerover", (event) => { event.stopPropagation(); heat(node.dataset.part); });
      node.addEventListener("pointerout", () => heat(""));
    });
    $("[data-run]", el).addEventListener("click", run);
    return { start: run, stop() { t.clear(); grid.dataset.step = "4"; heat(""); } };
  }

  /* requests, and the server they end up on */
  function models(el) {
    const t = timers();
    const beads = $("[data-beads]", el);
    const paths = Object.fromEntries($$("[data-w]", el).map((path) => [path.dataset.w, path]));
    const servers = Object.fromEntries($$("[data-server]", el).map((li) => [li.dataset.server, { li, state: $("[data-state]", li), load: $(".m-load b", li), level: 0.2 }]));
    const out = $("[data-tokens]", el);
    const text = out.textContent;
    const button = $("[data-run]", el);
    let down = false;
    let turn = 0;
    const travel = (name, ms, className, then) => {
      const path = paths[name];
      const length = path.getTotalLength();
      const bead = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      bead.setAttribute("r", "4.5");
      bead.setAttribute("class", className);
      beads.append(bead);
      const from = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - from) / ms);
        const p = path.getPointAtLength(length * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2));
        bead.setAttribute("cx", p.x);
        bead.setAttribute("cy", p.y);
        if (k < 1 && bead.isConnected) requestAnimationFrame(step);
        else { bead.remove(); then?.(); }
      };
      requestAnimationFrame(step);
    };
    const level = (name, change) => {
      const server = servers[name];
      server.level = Math.max(0.08, Math.min(0.94, server.level + change));
      server.load.style.transform = `scaleX(${server.level})`;
    };
    const request = () => {
      travel(turn % 2 ? "a" : "b", 480, "", () => {
        const order = turn % 3 === 2 ? "llama" : "vllm";
        turn += 1;
        const go = (name) => travel(name, 560, name === "hosted" ? "spare" : "", () => { level(name, 0.24); t.after(1500, () => level(name, -0.24)); });
        if (order === "vllm" && down) travel("vllm", 560, "lost", () => go("hosted"));
        else go(order);
      });
      t.after(760, request);
    };
    const type = () => {
      const parts = text.split(/(?<= )/);
      out.textContent = "";
      const next = (i) => { if (i < parts.length) { out.textContent += parts[i]; t.after(70 + (i % 4) * 24, () => next(i + 1)); } else t.after(3600, type); };
      next(0);
    };
    const outage = () => {
      if (down) return;
      down = true;
      button.disabled = true;
      servers.vllm.li.classList.add("is-down");
      servers.vllm.state.textContent = "timed out";
      servers.hosted.li.classList.add("is-on");
      servers.hosted.state.textContent = "filling in";
      t.after(5200, restore);
    };
    const restore = () => {
      down = false;
      button.disabled = false;
      servers.vllm.li.classList.remove("is-down");
      servers.vllm.state.textContent = "answering";
      servers.hosted.li.classList.remove("is-on");
      servers.hosted.state.textContent = "standing by";
    };
    button.addEventListener("click", outage);
    return { start() { t.clear(); restore(); request(); type(); t.after(4200, outage); }, stop() { t.clear(); restore(); beads.replaceChildren(); out.textContent = text; } };
  }

  /* the grill at the end of the line: two turns and dinner is ready */
  function grill(el) {
    const t = timers();
    const tip = $("[data-tip]", el);
    const sparks = $(".sparks", el);
    const steps = ["Turn the skewers", "Once more", "Ready. Help yourself."];
    let turns = 0;
    const name = (text) => { tip.textContent = text; };
    const rest = () => { turns = 0; el.dataset.turns = "0"; el.classList.remove("turning", "hinting"); name(steps[0]); };
    const burst = () => {
      for (let i = 0; i < 18; i += 1) {
        const spark = document.createElement("b");
        sparks.append(spark);
        const x = (Math.random() - 0.5) * 120;
        const up = 60 + Math.random() * 130;
        const flight = spark.animate(
          [{ transform: `translate(${x * 0.5}px,0) scale(1.3)`, opacity: 1 }, { transform: `translate(${x * 0.9}px,${-up * 0.7}px) scale(1)`, opacity: 0.95, offset: 0.45 }, { transform: `translate(${x * 1.25 + 18}px,${-up}px) scale(.2)`, opacity: 0 }],
          { duration: 700 + Math.random() * 900, delay: Math.random() * 160, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" },
        );
        flight.onfinish = () => spark.remove();
      }
    };
    $("[data-run]", el).addEventListener("click", () => {
      if (el.classList.contains("turning")) return;
      t.clear();
      turns = turns >= 2 ? 1 : turns + 1;
      el.dataset.turns = String(turns);
      el.classList.add("turning", "hinting");
      burst();
      t.after(420, () => name(steps[turns]));
      t.after(860, () => el.classList.remove("turning"));
      if (turns === 2) t.after(5200, rest);
      else t.after(4200, () => el.classList.remove("hinting"));
    });
    return { start() { t.clear(); rest(); t.after(1500, () => el.classList.add("hinting")); t.after(6200, () => el.classList.remove("hinting")); }, stop() { t.clear(); rest(); } };
  }

  const kinds = { lookup, orders, tests, figma, models, grill };
  return (el) => kinds[el.dataset.exhibit]?.(el) || null;
})();

/* At ClipVault he plays along with the clip on the screen: he fires when it fires, jumps on the key when it says so, and is
   pleased when the export is done. All times are seconds of the clip, which runs for twelve and then starts again. */
const createAce = ({ act, him, view, clip, scale }) => {
  const SHOTS = [0.72, 1.92, 2.62]; // the last one is the best one
  const KEY = 3.97;
  const EXPORTED = 10.1;
  const BARREL = [58, -113, 16]; // where the blaster ends when he aims, from between his feet, and how far up it points
  const RAD = Math.PI / 180;
  const arc = (q) => 4 * q * (1 - q);
  const done = new Set();
  let last = 0;
  let lean = 0;
  let here = false;

  /* something that is only there for a moment, at a place counted from between his feet */
  const put = (name, [x, y], frames, duration, more = "") => {
    const el = document.createElement("i");
    el.className = name;
    el.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;${more}`;
    act.append(el);
    el.animate(frames, { duration, fill: "both", easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => el.remove();
  };
  // The middle of the screen, where the crosshair is.
  const target = () => {
    const from = act.getBoundingClientRect();
    const to = view.getBoundingClientRect();
    return [(to.left + to.width * 0.5 - from.left) / scale(), (to.top + to.height * 0.5 - from.top) / scale()];
  };
  const muzzle = () => {
    const [x, y] = BARREL;
    const c = Math.cos(lean * RAD);
    const s = Math.sin(lean * RAD);
    return [x * c + y * s, y * c - x * s];
  };
  const takeAim = () => {
    const [x, y] = target();
    const up = Math.atan2(BARREL[1] - y, x - BARREL[0]) / RAD;
    lean = Math.max(-4, Math.min(21, up - BARREL[2]));
  };
  const fire = (best) => {
    const from = muzzle();
    const to = target();
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const turn = `rotate(${(Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD).toFixed(1)}deg)`;
    const middle = "translate(-50%,-50%)";
    put("ace-flash", from, [{ transform: `${middle} scale(.4)`, opacity: 1 }, { transform: `${middle} scale(${best ? 1.8 : 1.25})`, opacity: 1, offset: 0.3 }, { transform: `${middle} scale(2)`, opacity: 0 }], 250);
    put("ace-shot", from, [{ transform: `${turn} scaleX(.04)`, opacity: 1 }, { transform: `${turn} translateX(${(far * 0.22).toFixed(0)}px) scaleX(.5)`, opacity: 1, offset: 0.42 }, { transform: `${turn} translateX(${(far * 0.95).toFixed(0)}px) scaleX(.05)`, opacity: 0.7 }], 190, `width:${far.toFixed(0)}px`);
    setTimeout(() => {
      if (!here) return;
      put("ace-hit", to, [{ transform: `${middle} scale(.25)`, opacity: 1 }, { transform: `${middle} scale(${best ? 2.3 : 1.4})`, opacity: 0 }], best ? 520 : 380);
      for (let i = 0; i < (best ? 9 : 5); i += 1) {
        const way = `rotate(${Math.round((i * 360) / (best ? 9 : 5) + Math.random() * 40)}deg)`;
        put("ace-spark", to, [{ transform: `${way} translateX(8px) scaleX(.5)`, opacity: 1 }, { transform: `${way} translateX(${(best ? 74 : 44) + Math.random() * 16}px) scaleX(.1)`, opacity: 0 }], 340 + Math.random() * 140);
      }
      if (best) view.closest(".exhibit").animate([{ translate: "0 0" }, { translate: "5px -4px" }, { translate: "-4px 2px" }, { translate: "2px -1px" }, { translate: "0 0" }], { duration: 260 });
    }, 150);
  };
  const key = () => {
    const rise = (y, press = 1) => `translate(-50%,${y}px) scaleY(${press})`;
    put("ace-key", [4, 0], [{ transform: rise(8, 0.2), opacity: 0 }, { transform: rise(0), opacity: 1, offset: 0.12 }, { transform: rise(0), opacity: 1, offset: 0.25 }, { transform: rise(0, 0.42), opacity: 1, offset: 0.3 }, { transform: rise(0, 0.42), opacity: 1, offset: 0.62 }, { transform: rise(0), opacity: 1, offset: 0.72 }, { transform: rise(0), opacity: 1, offset: 0.88 }, { transform: rise(8, 0.2), opacity: 0 }], 1700);
  };
  const press = () => {
    put("ace-ring", [4, -4], [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0.95 }, { transform: "translate(-50%,-50%) scale(1.7)", opacity: 0 }], 620);
    put("ace-saved", [4, -150], [{ transform: "translate(-50%,10px) scale(.8)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1, offset: 0.16 }, { transform: "translate(-50%,-6px)", opacity: 1, offset: 0.8 }, { transform: "translate(-50%,-16px)", opacity: 0 }], 1500);
    act.lastElementChild.textContent = "Clip saved";
  };
  const once = (name, run) => { if (!done.has(name)) { done.add(name); run(); } };
  const stand = (turn = 0, push = 0, lift = 0) => {
    him.style.rotate = turn ? `${turn.toFixed(2)}deg` : "";
    him.style.setProperty("--push", `${push.toFixed(1)}px`);
    him.style.setProperty("--lift", `${lift.toFixed(1)}px`);
  };

  return {
    /* the picture of him for this moment */
    play(now) {
      const runs = clip && !clip.paused && clip.readyState >= 2;
      if (!here) {
        here = true;
        done.clear();
        // He has just arrived: from the top, so that he does not miss the first shot.
        if (runs && clip.currentTime > 1.7) clip.currentTime = 0;
        him.animate([{ opacity: 0 }, { opacity: 1 }], 260);
      }
      const t = (runs ? clip.currentTime : now / 1000) % 12;
      if (t < last - 1) done.clear();
      last = t;
      if (t < 3.4 || t >= 11.6) {
        once("aim", takeAim);
        const k = SHOTS.findIndex((at) => t >= at && t < at + 0.3);
        if (k < 0) { stand(-lean + 0.7 * Math.sin(now / 420)); return "blaster-aim"; }
        once(`shot ${k}`, () => fire(k === 2));
        const kick = 1 - (t - SHOTS[k]) / 0.3;
        stand(-lean * 0.55 - kick * (k === 2 ? 6 : 3), -kick * kick * 8);
        return "blaster-fire";
      }
      if (t < 3.52) { stand(); return "look-right"; }
      if (t < KEY) {
        once("key", key);
        stand(0, 0, -64 * arc((t - 3.52) / (KEY - 3.52)) - 7);
        return "launch";
      }
      if (t < KEY + 0.95) {
        once("press", press);
        stand(0, 0, -5);
        return t < KEY + 0.5 ? "land" : "recover";
      }
      if (t >= EXPORTED && t < EXPORTED + 0.55) {
        stand(0, 0, -46 * arc((t - EXPORTED) / 0.55));
        return "launch";
      }
      stand();
      return t >= EXPORTED + 0.55 ? "wave" : t > 6 && t < 7.7 ? "inspect" : "look-right";
    },
    leave() {
      here = false;
      stand();
      act.querySelectorAll("i").forEach((el) => el.remove());
    },
  };
};

/* The ride. Scroll position becomes a place on the line; the train, the light and the words all follow from that place. */
(() => {
  const story = document.querySelector("[data-story]");
  if (!story) return;

  // How each project works. This part does not need the ride.
  document.querySelectorAll("[data-case]").forEach((button) => {
    const dialog = document.getElementById(`case-${button.dataset.case}`);
    button.addEventListener("click", () => {
      dialog.showModal();
      document.documentElement.classList.add("film-open");
      setTimeout(() => dialog.querySelector(".outcomes")?.classList.add("in"), 300);
    });
    dialog.addEventListener("click", (event) => { if (event.target === dialog || event.target.closest(".case-close")) dialog.close(); });
    dialog.addEventListener("close", () => document.documentElement.classList.remove("film-open"));
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // No ride, but the miniatures still show their result and still answer to their buttons.
    story.querySelectorAll("[data-exhibit]").forEach((el) => Exhibits(el)?.stop());
    return;
  }
  const $ = (s, el = story) => el.querySelector(s);
  const $$ = (s, el = story) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const stage = $(".stage");
  const stops = $$(".stop");
  const talks = $$("[data-between]").map((el) => ({ el, words: $$("span", el), len: Number(el.dataset.len), far: Number(el.dataset.far), via: el.dataset.via, tunnel: el.dataset.tunnel?.split(",").map(Number), change: el.dataset.change?.split(",").map(Number) }));
  const passes = $$("[data-pass]");
  const upper = $("[data-upper]");
  const upperTrain = $(".upper-train");
  const train = $("[data-train]");
  const wheels = $$(".wheels i");
  const sweep = $(".sweep i");
  const platforms = stops.map((stop) => $(".platform", stop));
  const shows = stops.map((stop) => $(".show", stop));
  const copies = stops.map((stop) => $(".copy", stop));
  const mores = stops.map((stop) => $(".more", stop));
  const titles = stops.map((stop) => $(":is(h1, h2)", stop));
  const clips = stops.map((stop) => $(".shelf-loop", stop));
  const scene = $(".ex-bench");
  const seat = $("[data-seat] i");
  const sayEl = $("[data-say]");
  const scoot = $("[data-scoot]");
  const scootWheels = $$("[data-scoot] .roll");
  const act = $("[data-act]");
  const acts = act.firstElementChild;
  const walker = $("[data-walker]");
  const seal = $("[data-seal]");
  const discs = $$("[data-seal] .disc");
  const sealSnow = $(".seal-snow");
  const charger = $("[data-charger]");
  // What changes on the way. Only these are marked, never the whole car or the whole stop: a phone would look at hundreds of parts.
  const lamps = { driver: $(".driver", seal), beam: $(".beam", seal), glow: $(".glow", seal), lights: $$(".drl, .tail", seal), blinks: $$(".blink", seal), words: $(".seat-say", seal), rider: $(".rider"), torch: $(".scoot-beam"), neon: $$(".d-neon, .d-glow") };
  const dawn = $(".dawn");
  const routeBox = $(".route");
  const flag = (el, name, on) => {
    if (Array.isArray(el)) { el.forEach((one) => flag(one, name, on)); return; }
    if (!el || (el.flags ||= {})[name] === on) return;
    el.flags[name] = on;
    el.classList.toggle(name, on);
  };
  const ledEl = document.querySelector("[data-led]");
  const clocks = [...document.querySelectorAll("[data-hour]")];
  const route = $$(".route a");
  const routeFill = $("[data-route]");
  const hint = $("[data-hint]");
  const footer = document.querySelector(".site-footer");
  const last = stops.length - 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };

  /* ---------- the light. at: where the sun is (x, height), its size and strength ---------- */
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const css = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;
  const sky = (top, mid, low, haze, land, sun, at, moon, stars, night, cloud, snow, scrim, country) => ({ top: rgb(top), mid: rgb(mid), low: rgb(low), haze: rgb(haze), land: rgb(land), sun: rgb(sun), at, moon, stars, night, cloud, snow, scrim, country });
  const SKIES = {
    predawn: sky("#070a18", "#161d3d", "#5d3f58", "#38355a", "#0b0d18", "#ff9a5c", [0.86, -0.03, 20, 0.3], [0.5, 0.17, 15, 0.95], 0.62, 0.95, 0.6, 0.55, 0.35, [0.72, 0.6, 0, 0.56]),
    sunrise: sky("#12142e", "#432b4e", "#e88453", "#9a5064", "#191120", "#ffb066", [0.455, 0.1, 24, 0.9], [0.62, 0.4, 14, 0], 0.2, 0.62, 1, 0.16, 0.75, [0.75, 0.42, 0, 0.46]),
    desert: sky("#15172b", "#573739", "#eca262", "#a56b4c", "#21141a", "#ffd08a", [0.74, 0.4, 28, 0.95], [0.3, 0.1, 14, 0], 0, 0.25, 0.5, 0, 0.85, [0.25, 0.8, 1, 0]),
    golden: sky("#141b38", "#463f63", "#d9935a", "#876268", "#171420", "#ffc27c", [0.466, 0.31, 24, 0.55], [0.3, 0.1, 14, 0], 0.02, 0.5, 0.8, 0, 1, [0.5, 1, 0, 0.24]),
    dusk: sky("#0a0d20", "#29234c", "#9a4d74", "#573765", "#0f0d1b", "#ff8a86", [0.5, -0.01, 22, 0.46], [0.468, 0.87, 17, 0.9], 0.42, 0.9, 0.8, 0, 0.6, [0.5, 1, 0, 0.28]),
    evening: sky("#080b1d", "#1c1f4a", "#6b3f78", "#403166", "#0c0b19", "#c98aff", [0.52, -0.1, 20, 0.3], [0.474, 0.52, 17, 0.95], 0.72, 0.95, 0.7, 0, 0.5, [0.55, 0.95, 0, 0.32]),
    bluehour: sky("#050917", "#12224a", "#3a5488", "#2b3d68", "#080c18", "#8ab4ff", [0.52, -0.16, 20, 0.22], [0.482, 0.26, 16, 0.95], 0.85, 1, 0.6, 0.12, 0.45, [0.6, 0.85, 0, 0.38]),
    night: sky("#04060f", "#0b1024", "#27305c", "#1b2346", "#06080f", "#6a7cff", [0.6, -0.2, 20, 0.1], [0.487, 0.135, 16, 1], 1, 1, 0.45, 0, 0.3, [0.55, 0.8, 0, 0.44]),
    snownight: sky("#050812", "#0e152d", "#2f3d6a", "#222f55", "#070a13", "#7f93ff", [0.6, -0.2, 20, 0.1], [0.925, 0.15, 16, 0.85], 0.75, 1, 0.6, 0.45, 0.34, [0.65, 0.7, 0, 0.54]),
    latenight: sky("#04060e", "#0c1a30", "#2a4a63", "#1d3349", "#060b12", "#7fd0ff", [0.6, -0.2, 20, 0.12], [0.962, 0.21, 16, 0.95], 1, 1, 0.5, 0.55, 0.3, [0.85, 0.4, 0, 0.72]),
    alpsnight: sky("#060c20", "#16305c", "#7d7cb0", "#4a6494", "#0b1424", "#c9b8ff", [0.42, -0.08, 20, 0.25], [1.02, 0.44, 16, 0], 0.85, 0.94, 0.6, 0.7, 0.5, [0.8, 0.2, 0, 1]),
    alps: sky("#081128", "#1f3b69", "#bb93b2", "#6680ad", "#0d1728", "#ffa99c", [0.452, 0, 20, 0.42], [0.3, 0.1, 14, 0], 0.45, 0.82, 0.7, 0.75, 0.6, [0.8, 0.14, 0, 1]),
    rushing: sky("#171a3d", "#4d355a", "#f0a066", "#a9666a", "#1a1421", "#ffc27c", [0.5, 0, 20, 0], [0.5, 0.2, 14, 0], 0.12, 0.8, 0.7, 0, 0.5, [0.5, 0.5, 0, 0]),
    finale: sky("#101837", "#4b3c70", "#f79c74", "#87789f", "#151626", "#ffb274", [0.47, 0.1, 28, 0.95], [0.3, 0.1, 14, 0], 0.16, 0.68, 0.9, 0.5, 0.78, [0.8, 0.16, 0, 1]),
  };
  /* Standing still, the world does not: scrolling through a stop is time passing. This is each sky by the time he leaves.
     Together they make one day, from before sunrise to the sunrise after it. */
  const LATER = {
    predawn: { top: rgb("#0b1130"), mid: rgb("#292a56"), low: rgb("#98586a"), haze: rgb("#4d4572"), at: [0.86, 0, 20, 0.5], moon: [0.535, 0.29, 15, 0.7], stars: 0.36, night: 0.86 },
    sunrise: { top: rgb("#17295e"), mid: rgb("#46609f"), low: rgb("#f2bd8f"), haze: rgb("#8b86ad"), land: rgb("#1b1a2c"), sun: rgb("#ffd9a2"), at: [0.466, 0.44, 23, 0.7], stars: 0, night: 0.24, cloud: 0.5, scrim: 1 },
    golden: { top: rgb("#0f122b"), mid: rgb("#4a2c50"), low: rgb("#ee7148"), haze: rgb("#7f4256"), land: rgb("#150f1c"), sun: rgb("#ff9a58"), at: [0.474, 0.045, 27, 0.9], stars: 0.2, night: 0.86, cloud: 1, scrim: 1 },
    dusk: { top: rgb("#070a1b"), mid: rgb("#1c1e46"), low: rgb("#61396d"), haze: rgb("#3b3062"), at: [0.51, -0.08, 22, 0.22], moon: [0.472, 0.56, 17, 0.95], stars: 0.8, night: 1 },
    evening: { top: rgb("#060a1a"), mid: rgb("#151b43"), low: rgb("#3f3a70"), haze: rgb("#2f2f5e"), at: [0.52, -0.14, 20, 0.16], moon: [0.48, 0.29, 16, 0.95], stars: 0.92, night: 1 },
    bluehour: { top: rgb("#040714"), mid: rgb("#0d1738"), low: rgb("#2a3d70"), haze: rgb("#1f2f58"), moon: [0.575, 0.125, 16, 1], stars: 1 },
    night: { top: rgb("#04060f"), mid: rgb("#0c122a"), low: rgb("#2b3664"), haze: rgb("#1e284e"), moon: [0.64, 0.12, 16, 0.95], cloud: 0.6 },
    snownight: { moon: [0.958, 0.2, 16, 0.95], stars: 0.95, cloud: 0.45, snow: 0.6 },
    latenight: { top: rgb("#050a18"), mid: rgb("#11253f"), low: rgb("#3a6076"), haze: rgb("#274358"), moon: [0.985, 0.33, 16, 0.8], stars: 0.85 },
    alps: { top: rgb("#122350"), mid: rgb("#3b5d90"), low: rgb("#f3b49d"), haze: rgb("#8794ba"), land: rgb("#121c2f"), sun: rgb("#ffc3a0"), at: [0.468, 0.225, 22, 0.8], stars: 0.06, night: 0.5, scrim: 0.86 },
    finale: { top: rgb("#17234f"), mid: rgb("#604e86"), low: rgb("#ffba82"), haze: rgb("#9385b2"), land: rgb("#191a2b"), sun: rgb("#ffcb88"), at: [0.492, 0.245, 31, 0.95], stars: 0.04, night: 0.5, scrim: 0.86 },
  };
  /* The same day on a clock, in minutes after midnight: arriving, leaving. */
  const HOURS = { start: [365, 390], dotnet: [425, 575], orderific: [885, 980], testingmill: [1005, 1090], "figma-to-next": [1105, 1215], "ai-infrastructure": [1240, 1350], clipvault: [1385, 1465], showtracker: [1485, 1570], nestor: [1600, 1710], nordri: [1855, 1905], contact: [1920, 1945] };
  /* Lying snow has no colour of its own: it takes the sun's, or at night the sky's. */
  const snowOf = (light) => {
    const day = smooth((light.low.reduce((a, b) => a + b) / 3 - 0.22) / 0.4);
    const night = [0.6, 0.71, 0.98].map((v, i) => mix(light.haze[i], v, 0.56) * 0.82);
    return {
      lit: [0.93, 0.95, 1].map((v, i) => mix(night[i], mix(v, light.sun[i] + 0.28, 0.42) * 0.98, day)),
      shade: light.mid.map((v, i) => mix(v, light.haze[i], 0.72) * mix(1.12, 0.92, day)),
    };
  };
  const blend = (a, b, t) => {
    if (t <= 0 || a === b) return a;
    if (t >= 1) return b;
    const out = {};
    for (const key of Object.keys(a)) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => mix(v, b[key][i], t)) : mix(a[key], b[key], t);
    return out;
  };
  const skies = stops.map((stop) => SKIES[stop.dataset.sky]);
  const later = stops.map((stop) => ({ ...SKIES[stop.dataset.sky], ...LATER[stop.dataset.sky] }));
  // How much of it lies on the platforms and the roof of the train. The landscape uses the same measure.
  const lying = (light) => smooth((light.country[3] - 0.2) / 0.36);
  stops.forEach((stop, i) => {
    const snow = snowOf(skies[i]);
    stop.style.setProperty("--frost", lying(skies[i]).toFixed(2));
    stop.style.setProperty("--lit", css(snow.lit));
    stop.style.setProperty("--shade", css(snow.shade));
  });

  /* ---------- him: at the window, on the scooter, at the wheel ---------- */
  // Two sheets of pictures: what the journey needs, and what he does when he gets off. The second is only fetched on the way there.
  const SHEETS = [["typing-a", "typing-b", "wave", "look-right", "scoot-a", "scoot-b", "drive-a"], ["popcorn-watch", "popcorn-munch", "inspect", "blaster-aim", "blaster-fire", "launch", "land", "recover"]];
  const dress = (el, name) => {
    if (el.pose === name) return;
    el.pose = name;
    const second = SHEETS[1].includes(name);
    const i = SHEETS[second ? 1 : 0].indexOf(name);
    el.classList.toggle("acting", second);
    el.style.backgroundPosition = `${((i % 4) / 3) * 100}% ${Math.floor(i / 4) * 100}%`;
    el.dataset.pose = name;
  };
  dress($(".rider"), "scoot-a");
  dress($(".driver"), "drive-a");
  dress(walker.firstElementChild, "look-right");
  // He works through the journey, with the pauses people have.
  const working = (now) => { const beat = now % 7400; return beat < 4300 ? (Math.floor(now / 260) % 2 ? "typing-a" : "typing-b") : beat < 5600 ? "typing-a" : Math.floor(now / 300) % 2 ? "typing-a" : "typing-b"; };
  const acting = (now, i, t) => (now < greetUntil ? "wave" : t > 0.3 && t < 0.62 && talks[i].via === "desert" ? "look-right" : working(now));
  // At the stops for his own things he gets off, or out, and does what the stop is about.
  // On a phone the screen is not there yet while his words are, so until then he works.
  const ace = createAce({ act, him: acts, view: $("#clipvault .shelf-view"), clip: $("#clipvault .shelf-loop"), scale: () => size });
  const ACTS = {
    clipvault: (now) => (turns && !stops[active].turned ? working(now) : ace.play(now)),
    showtracker: (now) => (now % 4600 > 3300 ? "popcorn-munch" : "popcorn-watch"),
    nestor: () => "inspect",
  };

  /* ---------- the line ---------- */
  const OPENING = 19680;
  const ENDING = 2780;
  let W = 0, H = 0, S = 1, T = 0, size = 1, phone = false, turns = false, density = 1;
  let foot = 0;
  let cams, spans, starts, dwell, total, windows, tunnel, NOSE, CRUISE, HOME, ROLL, KERB, HALT, WAITS, DRIVE, TOWER, TALLEST;
  // He leaves the train in the tunnel, and the scooter where the car is waiting.
  const LEAVES = talks.findIndex((talk) => talk.tunnel);
  const SWAPS = talks.findIndex((talk) => talk.change);
  const [entrance, exit] = talks[LEAVES].tunnel;
  const firstAct = stops.findIndex((stop) => ACTS[stop.id]);
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;width:0;height:100vh;height:100svh";
  document.body.append(probe);
  // Phone browsers slide their bars away. Everything is laid out for the small window; the ground goes on below it.
  let bar = 0;
  let offset = 0;
  const spare = () => Math.max(0, stage.clientHeight - probe.offsetHeight, Math.round(innerHeight) - probe.offsetHeight);
  // Pull away, cruise, brake: distance covered after a share t of the way.
  const RAMP = 0.24;
  const travelled = (t) => { const v = 1 / (1 - RAMP); return t < RAMP ? (v * t * t) / (2 * RAMP) : t > 1 - RAMP ? 1 - (v * (1 - t) ** 2) / (2 * RAMP) : v * (t - RAMP / 2); };
  // Between two stops, by share t of the scrolling. Where he changes vehicles there is a halt on the way: from, to, and how far along.
  const way = (k, t) => {
    if (!talks[k].change) return travelled(t);
    const [from, to, at] = talks[k].change;
    return t < from ? travelled(t / from) * at : t < to ? at : at + travelled((t - to) / (1 - to)) * (1 - at);
  };
  const when = (k, d) => { let lo = 0; let hi = 1; for (let n = 0; n < 18; n += 1) { const m = (lo + hi) / 2; if (way(k, m) < d) lo = m; else hi = m; } return lo; };

  const phoneBars = () => matchMedia("(pointer: coarse)").matches;
  function measure() {
    const rides = probe.offsetHeight >= 480;
    root.classList.toggle("riding", rides);
    if (!rides) {
      W = H = 0;
      story.style.height = "";
      [...stops, ...passes].forEach((el) => { el.style.transform = ""; el.style.visibility = ""; });
      $$(".stats").forEach((el) => el.classList.add("in"));
      exhibits.forEach((exhibit) => exhibit?.stop());
      stops[last].classList.add("here");
      return;
    }
    W = stage.clientWidth;
    H = probe.offsetHeight;
    offset = story.offsetTop;
    bar = phoneBars() ? spare() : 0;
    root.style.setProperty("--bar", `${bar}px`);
    phone = W < 861;
    turns = phone && H < 880;
    root.classList.toggle("on-phone", phone);
    root.classList.toggle("in-turns", turns);
    root.classList.toggle("low", !phone && H < 730);
    S = clamp(H / 900, 0.66, 1.5);
    const tiny = phone && H < 610;
    root.classList.toggle("tiny", tiny);
    size = phone ? (tiny ? 0.5 : clamp(W / 600, 0.62, 1)) : clamp(H / 900, 0.68, 1.3);
    const floor = Math.round(phone ? (tiny ? 76 : 92) : clamp(H * 0.165, 104, 190));
    T = H - floor;
    NOSE = phone ? W + 26 * size : W * 0.472;
    CRUISE = phone ? W + 70 * size : W * 0.7;
    stage.style.setProperty("--floor", `calc(${floor}px + var(--bar, 0px))`);
    stage.style.setProperty("--s", S.toFixed(3));
    stage.style.setProperty("--size", size.toFixed(3));
    const unit = Math.max(W, 620);
    spans = talks.map((talk) => ({ len: talk.len * H, far: talk.far * unit }));
    // The footer slides over the snow at the very end, so that his words can stay where they are.
    foot = footer ? footer.offsetHeight : 0;
    root.style.setProperty("--foot", `${foot}px`);
    dwell = stops.map((_, i) => H * (i === 0 ? 0.4 : i === last ? 0.7 : turns ? 1.5 : 0.95) + (i === last ? foot : 0));
    cams = [0];
    starts = [0];
    spans.forEach((span, i) => {
      cams.push(cams[i] + span.far);
      starts.push(starts[i] + dwell[i] + span.len);
    });
    total = starts[last] + dwell[last];
    story.style.height = `${total + H + bar}px`;
    // When a stop's words have left and the next stop's have not arrived: that is when the line between them is read.
    windows = spans.map((span, i) => {
      // On a wide screen the next stop's words may come as close as the end of this sentence.
      const line = talks[i];
      const reach = Math.max(...line.words.map((word) => word.offsetLeft + word.offsetWidth)) + line.el.offsetLeft;
      const clear = phone ? 0.96 : clamp((reach + 40 - $(".copy", stops[i + 1]).offsetLeft) / W + 0.1, 0.5, 0.95);
      return [when(i, Math.min(0.42, (W * (phone ? 0.8 : 0.5)) / span.far)), when(i, 1 - Math.min(0.42, (W * clear) / span.far))];
    });
    tunnel = talks[LEAVES].tunnel.map((at) => cams[LEAVES] + way(LEAVES, at) * spans[LEAVES].far + CRUISE);
    // The elevated line spans the road between the two platforms, clear of their signs.
    if (upper) {
      const margin = W * (phone ? 0.8 : 0.4);
      upper.k = Number(upper.dataset.upper);
      upper.at = cams[upper.k] + W + margin;
      upper.span = spans[upper.k].far - W - 2 * margin;
      upper.style.width = `${upper.span}px`;
    }
    passes.forEach((el) => { el.at = cams[el.dataset.pass] + way(el.dataset.pass, Number(el.dataset.at)) * spans[el.dataset.pass].far + W * 0.62; });
    // Taking turns on a phone: a miniature gets exactly the space between the line above it and the train below.
    // On a tall phone or an upright tablet, where both are shown at once, everything makes room for the words above it.
    $$(".exhibit:not(.ex-bench)").forEach((el) => {
      el.style.transform = "";
      const cinema = el.classList.contains("is-cinema");
      if (el.classList.contains("ex-screen") && ((turns && !cinema) || !phone)) return;
      const copy = $(".copy", el.closest(".stop"));
      const kicker = $(".copy-kicker", copy);
      const box = el.parentElement;
      if (cinema) {
        // The neon on its roof needs room as well: under the headline, or under everything he says.
        const title = $("h2", copy);
        const free = box.offsetTop + box.offsetHeight - copy.offsetTop - (turns ? title.offsetTop + title.offsetHeight + 6 : copy.offsetHeight + 20);
        const whole = clamp(free / (el.offsetHeight + el.offsetWidth * 0.194 + 6), 0.5, 1);
        el.style.transform = `scale(${whole.toFixed(3)})`;
        el.style.setProperty("--fit", whole.toFixed(3));
        return;
      }
      // Elsewhere it only has to stay clear of the header.
      const space = turns ? T - 176 * size - 12 - (copy.offsetTop + kicker.offsetTop + kicker.offsetHeight + 8) : box.offsetTop + box.offsetHeight - (phone ? copy.offsetTop + copy.offsetHeight + 26 : 84);
      const fit = clamp(space / el.offsetHeight, 0.56, 1);
      if (fit < 1) el.style.transform = `scale(${fit.toFixed(3)})`;
    });
    // Phones move the parts of a stop, wider screens the stop as a whole. Changing over starts from a clean slate.
    [...stops, ...platforms, ...copies, ...shows, ...mores, ...titles].forEach((el) => {
      if (!el) return;
      (["opacity", "transform", "visibility"]).forEach((name) => { el.style[name] = ""; });
      Object.assign(el, { faded: 1, moved: 0, shows: null, kept: false, said: null, seen: 1 });
    });
    stayed = -1;
    // Where the car stops in front of the cabin. On a wide screen it stands under his words and leaves the rest to the clearing.
    HOME = phone ? W * 0.1 : Math.max(W * 0.36, 478 * size - 70);
    // Middle of the scooter: riding, at a stop, and where he leaves it. Front of the car: waiting, and on the road.
    ROLL = W * (phone ? 0.52 : 0.4);
    KERB = W * (phone ? 0.56 : 0.235);
    HALT = phone ? 34 : W * 0.15;
    WAITS = HALT + (phone ? 552 : 600) * size;
    DRIVE = phone ? W * 0.5 + 248 * size : W * 0.6;
    // The clearing is as large as the space to the right of the car allows: at least the front of the cabin has to be in it.
    // On a phone it lies below his words, and no tree grows into them.
    const start = HOME + (phone ? 8 : 20 * size);
    const words = $(".copy", stops[last]);
    const room = T - words.offsetTop - words.offsetHeight - 10;
    const fits = phone ? Math.min((W - start - 6) / 360, (room - 4 * S) / 164) : Math.min(size, (W - 12 - start) / 950);
    TALLEST = phone ? room : H;
    scene.style.setProperty("--u", clamp(fits, 0.5, phone ? 2.2 : 1.5).toFixed(3));
    scene.style.setProperty("--room", `${room.toFixed(0)}px`);
    stage.style.setProperty("--home", `${start.toFixed(1)}px`);
    TOWER = phone ? -20 : W * 0.56;
    plant();
    scatter();
    if (world) {
      const land = [];
      stops.forEach((_, i) => {
        land.push({ at: cams[i], land: skies[i].country });
        if (i < last && talks[i].via) { land.push({ at: cams[i] + spans[i].far * 0.36, land: SKIES[talks[i].via].country }, { at: cams[i] + spans[i].far * 0.62, land: SKIES[talks[i].via].country }); }
      });
      world.setRegions(land, [-3 * W, cams[last] + 3 * W]);
      sharpen();
    }
    stale = true;
  }
  const sharpen = () => world.resize(W, H + bar, Math.min(devicePixelRatio || 1, phone ? 1.25 : 1.5) * density);

  function locate(s) {
    for (let i = last; i >= 0; i -= 1) {
      if (s < starts[i]) continue;
      const into = s - starts[i];
      if (into <= dwell[i] || i === last) return { i, stay: clamp(into / dwell[i], 0, 1), t: 0 };
      return { i, stay: 1, t: clamp((into - dwell[i]) / spans[i].len, 0, 1) };
    }
    return { i: 0, stay: 0, t: 0 };
  }
  function lightAt({ i, t, stay }) {
    if (!t) return blend(skies[i], later[i], stay);
    const via = talks[i].via && SKIES[talks[i].via];
    if (!via) return blend(later[i], skies[i + 1], smooth((t - 0.04) / 0.86));
    return t < 0.5 ? blend(later[i], via, smooth((t - 0.04) / 0.38)) : blend(via, skies[i + 1], smooth((t - 0.6) / 0.34));
  }

  /* ---------- small voices ---------- */
  let sayTimer = 0;
  const say = (text, ms) => {
    clearTimeout(sayTimer);
    sayEl.textContent = text;
    sayEl.classList.add("on");
    sayTimer = setTimeout(() => sayEl.classList.remove("on"), ms);
  };
  let announced = "";
  const announce = (text) => {
    if (text === announced || !ledEl || phone) return;
    announced = text;
    ledEl.classList.remove("flip");
    void ledEl.offsetWidth;
    ledEl.textContent = text;
    ledEl.classList.add("flip");
  };

  /* ---------- things between us and the train: out of focus, and gone at once ---------- */
  let fore = [];
  const plant = () => {
    fore.forEach(({ el }) => el.remove());
    fore = (phone ? [] : [[2.1, 3.1, "post"], [1.75, 4.3, "bush"], [2.4, 5.7, "post thin"]]).map(([depth, screens, kind], i) => {
      const el = document.createElement("span");
      el.className = `fore ${kind}`;
      el.setAttribute("aria-hidden", "true");
      stage.append(el);
      return { el, depth, every: Math.max(W, 620) * screens, at: 700 * i };
    });
  };

  /* ---------- snowflakes between us and the train, and powder behind it ---------- */
  const rime = $(".rime");
  const powders = $$(".powder");
  let flakes = [];
  let roof = 0;
  const scatter = () => {
    flakes.forEach(({ el }) => el.remove());
    flakes = Array.from({ length: phone ? 6 : 17 }, (_, i) => {
      const share = (by) => (0.37 + i * by) % 1;
      const near = share(0.618) ** 1.6;
      const el = document.createElement("span");
      el.className = "flake";
      el.setAttribute("aria-hidden", "true");
      el.style.width = el.style.height = `${((5 + 9 * near) * (phone ? 0.8 : S)).toFixed(1)}px`;
      stage.append(el);
      return { el, near, x: share(0.7549), y: share(0.5698), sway: 900 + 1100 * share(0.31), falling: 0 };
    });
  };
  function snowfall(now, amount, inside) {
    const tall = 236 * size + 40;
    flakes.forEach((flake) => {
      const falling = inside ? 0 : clamp(amount * 1.7, 0, 1);
      if (!falling && !flake.falling) return;
      flake.falling = falling;
      const { el, near } = flake;
      el.style.visibility = falling ? "visible" : "hidden";
      if (!falling) return;
      const wide = W + 80;
      const x = flake.x * wide - cam * (1.1 + 0.9 * near) + Math.sin(now / flake.sway + flake.y * 9) * (9 + 15 * near);
      const fallen = (flake.y * tall + now * 0.001 * (34 + 50 * near) * S) % tall;
      // They appear at the roof of the train, below the words, and are gone before the ground.
      el.style.opacity = (falling * (0.34 + 0.46 * near) * smooth(fallen / (tall * 0.3)) * smooth((tall - fallen) / 46)).toFixed(2);
      el.style.transform = `translate3d(${((((x % wide) + wide) % wide) - 40).toFixed(1)}px,${(T + 16 - tall + fallen).toFixed(1)}px,0) scaleX(${(1 + Math.min(60, Math.abs(speed)) / 13).toFixed(2)})`;
    });
    const thrown = inside ? 0 : clamp((Math.abs(speed) - 6) / 22, 0, 1) * roof * (1 - rush);
    powders.forEach((powder) => {
      const amount = powder.parentElement.shown ? thrown : 0;
      if (amount !== powder.amount) { powder.amount = amount; powder.style.opacity = amount.toFixed(2); powder.style.visibility = amount ? "visible" : "hidden"; }
      if (amount) powder.firstChild.style.transform = `translate3d(${(-(((cam * 0.42) % 460) + 460) % 460).toFixed(1)}px,0,0)`;
    });
  }

  /* ---------- exhibits ---------- */
  const exhibits = stops.map((stop) => { const el = $("[data-exhibit]", stop); return el ? Exhibits(el) : null; });
  let playing = -1;
  let watched = -1;
  const play = (i) => {
    if (i === playing) return;
    exhibits[playing]?.stop();
    playing = i;
    exhibits[i]?.start();
  };

  /* ---------- one frame ---------- */
  // Asking the page for a position makes it work out its layout first, so this is asked once and remembered.
  const top = () => offset;
  let world = null;
  let stale = true;
  let shown = 0;
  let cam = 0;
  let before = 0;
  let speed = 0;
  let clock = performance.now();
  let painted = 0;
  let clocked = "";
  let elapsed = 0;
  let fell = 0;
  let active = -1;
  let greetUntil = 0;
  let arriving = 0;
  let slow = 0;
  let tinted = 0;
  // Faster than anyone can look, the ride does not play every stop in a hurry: what is near melts into light until it slows down.
  // In pixels a second: from here it flies, and below that it lands again. In between it stays what it was, so nothing flutters.
  const FLY = 2900;
  const LAND = 1300;
  let pace = 0;
  let scrolled = null;
  let still = 0;
  let lift = 0;
  let took = 0;
  let rush = 0;
  let flies = false;
  let view = 0;
  let glow = null;
  let turnedBy = 0;
  let trail = 0;
  let passedBy = 0;
  let stayed = -1;
  let leaf = 0;
  let leafAt = -1;
  let beat = 16;
  let blurred = false;
  let trip = 0;
  const melt = ({ top, mid, low, haze, land, sun, stars, night }) => ({ top, mid, low, haze, land, sun, stars, night });
  const WARM = melt(SKIES.rushing);

  // The films at Nestor and Nordri tell a story, so they begin when somebody is there to see them.
  const rewind = (stop) => { const film = $("#nestor .shelf-loop, .n-screen video", stop); if (film && film.currentTime > 0.6) film.currentTime = 0; };
  let fetched = false;
  let marked = -1;
  function mark(i) {
    marked = i;
    route.forEach((a, k) => {
      a.classList.toggle("on", k === i);
      a.classList.toggle("past", k < i);
      if (k === i) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
  }
  // The still pictures of the next stops are there before anybody arrives.
  const stills = (k) => shows[k]?.querySelectorAll("img").forEach((img) => {
    if (img.loading === "eager") return;
    img.loading = "eager";
    img.decode?.().catch(() => {});
  });
  function enter(i) {
    active = i;
    [i, i + 1, i + 2, i - 1].forEach(stills);
    if (i >= firstAct - 2 && !fetched) { fetched = true; new Image().src = getComputedStyle(story).getPropertyValue("--acts").replace(/^\s*url\(["']?|["']?\)\s*$/g, ""); }
    if (!turns) rewind(stops[i]);
    stops.forEach((el, k) => el.classList.toggle("is-on", k === i));
    const stats = $(".stats", stops[i]);
    // Counting up is a show for wide screens. A phone has the numbers there from the start.
    if (stats && phone) stats.classList.add("in");
    else if (stats && !stats.classList.contains("in")) setTimeout(() => {
      stats.classList.add("in");
      dispatchEvent(new CustomEvent("portfolio:count", { detail: { box: stats } }));
    }, 380);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!W) return;
    const spent = Math.max(1, now - clock);
    // A picture that comes late still has to be where the clock is, or everything would run in slow motion.
    const dt = Math.min(spent, 140);
    clock = now;
    const goal = clamp(scrollY - top(), 0, total);
    if (scrollY > top() + total + H * 0.9 || document.hidden) { scrolled = null; return; }
    // How fast the page really scrolls. A late picture counts with the time it took: a stumble is not speed.
    const covered = scrolled === null ? 0 : Math.abs(goal - scrolled);
    scrolled = goal;
    if (covered > 0.5) still = now;
    pace += ((covered / Math.max(spent, 12)) * 1000 - pace) * (1 - Math.exp(-Math.max(spent, 12) / 110));
    const gap = goal - shown;
    // A trip to the next stop that somebody asked for is shown in full, whatever its speed.
    const asked = now < trip;
    const leap = Math.abs(gap) > H * 3.2;
    if (asked) flies = false;
    else if (!flies && (pace > FLY || leap)) { flies = true; took = now; }
    else if (flies && pace < LAND && !leap && now - took > 420) flies = false;
    flag(routeBox, "flies", flies);
    lift = clamp(lift + (flies ? dt / 240 : -dt / 520), 0, 1);
    rush = smooth(lift);
    const clear = 1 - rush;
    // While it flies nothing new begins.
    const busy = flies;
    const settled = now - still > 170;
    const reach = asked ? Infinity : (mix(3600, 30000, rush) * dt) / 1000;
    shown += clamp(gap * (1 - Math.exp(-dt / 125)), -reach, reach);
    if (Math.abs(goal - shown) < 0.3) shown = goal;
    const at = locate(shown);
    const { i, t } = at;
    const next = Math.min(i + 1, last);
    cam = t ? cams[i] + way(i, t) * spans[i].far : cams[i];
    const intro = arriving ? clamp((now - arriving) / 2600, 0, 1) : 1;
    const glide = (1 - (1 - (1 - intro) ** 3)) * (W * 0.5 + 900 * size);
    // Jumping to another stop is not travelling: no blur, no spinning wheels.
    const shifted = cam !== before;
    const gone = cam - before;
    const v = Math.abs(gone) > W * 1.1 ? 0 : (gone / dt) * 16.67;
    before = cam;
    // The landscape, the light and the time of day follow more calmly the faster it goes.
    const calm = (ms) => (rush ? 1 - Math.exp(-dt / (ms * rush + 1)) : 1);
    view += (cam - view) * calm(340);
    turnedBy += clamp(gone, -0.12 * W * (dt / 16.67), 0.12 * W * (dt / 16.67));
    trail += Math.sign(gap) * rush * (dt / 1000) * 5.2;
    speed += (v - speed) * (1 - Math.exp(-dt / 58));
    if (Math.abs(speed) < 0.02) speed = 0;
    const moved = shifted || speed !== 0 || stale || intro < 1 || rush > 0;

    const here = t > 0.5 ? next : i;
    if (here !== marked) mark(here);
    if (here !== active && !busy && (!phone || (settled && !t))) enter(here);
    const resting = !t && at.stay >= 0;
    // On a phone words and picture take turns. If the finger rests between the two, the nearer one comes forward.
    const undecided = turns && !t && i > 0 && i < last && at.stay > 0.35 && at.stay < 0.57;
    const aim = undecided && settled ? (at.stay < 0.46 ? 0.35 : 0.57) : at.stay;
    if (leafAt !== i || t) { leafAt = i; leaf = at.stay; }
    else leaf = Math.abs(aim - leaf) < 0.003 ? aim : leaf + (aim - leaf) * (1 - Math.exp(-dt / (settled ? 170 : 40)));
    // It leaves the way it is, too: the words do not come back while the platform slides away.
    const turned = turns && i > 0 && (t > 0 || leaf > 0.46);
    if (!busy) stops.forEach((el, k) => { el.turned = turned && k === i; if (!phone || settled) flag(el, "turned", el.turned); });
    play(!busy && (resting || t < 0.08 || t > 0.94) && (!turns || turned || here === last) && (!phone || settled || playing === here) ? here : -1);
    // The clips of my own products: on a phone starting one costs a moment, so it waits until the finger rests.
    const watching = !busy && (phone ? !t : resting || t < 0.08 || t > 0.94) && (!turns || turned) && clips[here] ? here : -1;
    if (watching !== watched && (!phone || settled)) {
      if (watched >= 0) clips[watched].dispatchEvent(new Event("clip:pause"));
      watched = watching;
      if (watched >= 0) {
        if (phone) rewind(stops[watched]);
        clips[watched].dispatchEvent(new Event("clip:play"));
      }
    }
    if (phone && settled && !busy) prepare(i, now);

    if (moved || (phone && leaf !== stayed)) {
      stayed = leaf;
      stops.forEach((el, k) => {
        const x = cams[k] - cam;
        const near = Math.abs(x) < W * 1.35 && clear > 0.02;
        if (phone) { rest(el, k, x, near, k < i || (k === i && t) ? 1 : k === i ? leaf : 0, clear); return; }
        el.style.visibility = near ? "visible" : "hidden";
        if (near) { el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; fade(el, clear); }
        // A panel on its way out makes room for the words that follow it.
        const seen = turns || k !== i || !t ? 1 : 1 - smooth((-x / W - 0.2) / 0.34);
        if (shows[k].seen !== seen) { shows[k].seen = seen; shows[k].style.opacity = seen === 1 ? "" : seen.toFixed(2); }
      });
      passes.forEach((el) => {
        const x = el.at - cam;
        const near = x > -W * 0.7 && x < W * 1.5 && clear > 0.02;
        el.style.visibility = near ? "visible" : "hidden";
        if (near) { el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; fade(el, clear); }
      });
      if (upper) {
        const on = i === upper.k && t > 0 && clear > 0.02;
        upper.style.visibility = on ? "visible" : "hidden";
        if (on) {
          fade(upper, clear);
          const shift = upper.at - cam;
          upper.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`;
          const progress = clamp((W - shift) / (W + upper.span), 0, 1);
          upperTrain.style.transform = `translate3d(${((upper.span - upperTrain.offsetWidth) * progress).toFixed(2)}px,0,0)`;
        }
      }
    }

    /* the words between two stops */
    talks.forEach((talk, k) => {
      const on = k === i && t > 0;
      const [from, to] = windows[k];
      const q = on ? (t - from) / (to - from) : -1;
      const seen = on ? smooth((q + 0.08) / 0.12) * smooth((1.06 - q) / 0.1) * clear : 0;
      show(talk, seen, q);
    });

    const pull = smooth(t / 0.3) * smooth((1 - t) / 0.3);
    const sway = Math.min(1, Math.abs(speed) / 26);
    // Time the handoff against the tunnel itself, independent of the approach to it.
    const crossing = (t - entrance) / (exit - entrance);
    const aboard = i < LEAVES || (i === LEAVES && crossing < 0.87);
    const riding = i === LEAVES ? crossing > 0.36 : i > LEAVES && i <= SWAPS;
    const driving = i >= SWAPS && (i > SWAPS || t > 0.1);
    // The change of vehicle, as a share of the halt: he walks round the car and gets in on the far side.
    const [stopsAt, goesAt, halfway] = talks[SWAPS].change;
    const swap = i < SWAPS ? 0 : i > SWAPS ? 1 : clamp((t - stopsAt) / (goesAt - stopsAt), 0, 1);
    const passed = cam - (cams[SWAPS] + halfway * spans[SWAPS].far);
    present(train, flies ? i <= LEAVES : aboard, dt);
    present(scoot, riding && !flies, dt);
    present(seal, flies ? i > LEAVES : driving, dt);
    if (phone && settled && !busy) standBy();
    seen(charger, driving && i === SWAPS && clear > 0.02);
    fade(charger, clear);
    let front = NOSE;

    /* the train */
    if (aboard || (flies && i <= LEAVES)) {
      // In the tunnel he gets up, and the train goes on without him.
      const ahead = i === LEAVES ? clamp((crossing - 0.22) / 0.62, 0, 1) * clear : 0;
      front = mix(mix(NOSE, CRUISE, pull), CRUISE, rush) - glide;
      const nose = front + ahead * ahead * (W - CRUISE + 2076 * size + 160);
      train.style.transform = `translate3d(${nose.toFixed(2)}px,${(T + Math.sin(cam * 0.021) * 0.7 * sway).toFixed(2)}px,0) scale(${size})`;
      if (moved) {
        const roll = `rotate(${((((turnedBy - glide + ahead * ahead * 3000) / (15 * size)) * 57.3) % 360).toFixed(1)}deg)`;
        wheels.forEach((wheel) => { wheel.style.transform = roll; });
      }
      dress(seat, acting(now, i, t));
      const up = i === LEAVES && !flies ? smooth((crossing - 0.1) / 0.12) : 0;
      if (seat.up !== up) { seat.up = up; seat.style.transform = up ? `translate(${(-190 * up).toFixed(1)}px,${(-9 * Math.sin(up * 9.4) ** 2).toFixed(1)}px)` : ""; }
    }

    /* the scooter */
    stood = t || busy || i <= LEAVES ? 0 : stood || now;
    const off = Boolean(stood && now - stood > 260 && ACTS[stops[i].id]);
    let beside = 0;
    if (riding) {
      const arrive = clamp((crossing - 0.36) / 0.48, 0, 1);
      const at = i === LEAVES ? mix(mix(-170 * size, ROLL, 1 - (1 - arrive) ** 3), KERB, smooth((t - 0.76) / 0.24))
        : i < SWAPS ? mix(KERB, ROLL, pull)
        : t < stopsAt ? mix(mix(KERB, ROLL, smooth(t / (stopsAt * 0.4))), HALT, smooth((t - stopsAt * 0.45) / (stopsAt * 0.55)))
        : HALT - passed;
      const x = mix(at, ROLL, rush);
      front = x;
      // On a phone the screen is above them, so he gets off on the side from where he can see it.
      beside = phone ? W * 0.21 : x + 128 * size;
      const left = i === SWAPS && swap > 0.22;
      scoot.style.transform = `translate3d(${x.toFixed(2)}px,${(T + Math.abs(Math.sin(cam * 0.013)) * -0.9 * sway).toFixed(2)}px,0) scale(${size})`;
      if (moved && !left) scootWheels.forEach((wheel) => { wheel.style.transform = `rotate(${((((turnedBy + x) / (14.4 * size)) * 57.3) % 360).toFixed(1)}deg)`; });
      flag([lamps.rider, lamps.torch], "gone", off || left);
      const walk = i === SWAPS ? clamp((swap - 0.22) / 0.36, 0, 1) : 0;
      const walks = walk > 0 && walk < 1;
      seen(walker, walks);
      if (walks) walker.style.transform = `translate3d(${(x + (14 + 215 * walk) * size).toFixed(1)}px,${(T - Math.abs(Math.sin(walk * 15.7)) * 4 * size).toFixed(1)}px,0) scale(${size})`;
    } else seen(walker, false);

    /* the car */
    if (driving || (flies && i > LEAVES)) {
      // Where its front is at a stop: further back where he gets out and needs the room beside it.
      // At the drive-in he does not need any: he sits on it.
      const parks = (k) => { const seat = stops[k].id === "showtracker"; return k === last ? HOME : phone ? (ACTS[stops[k].id] && !seat ? W * 0.55 : W * 0.5 + 238 * size) : seat ? W * 0.43 : ACTS[stops[k].id] ? W * 0.345 : NOSE; };
      const at = i === SWAPS
        ? t < goesAt ? WAITS - passed : mix(mix(WAITS, DRIVE, smooth((t - goesAt) / ((1 - goesAt) * 0.45))), parks(next), smooth((t - 0.86) / 0.14))
        : mix(mix(parks(i), parks(next), smooth((t - 0.5) / 0.5)), DRIVE, pull);
      const x = mix(at, DRIVE, rush);
      if (i > SWAPS || swap >= 1) front = x;
      seal.style.transform = `translate3d(${x.toFixed(2)}px,${(T + Math.sin(cam * 0.017) * 0.8 * sway).toFixed(2)}px,0) scale(${size})`;
      if (moved && (swap >= 1 || flies)) discs.forEach((disc) => { disc.style.transform = `rotate(${((((turnedBy + x) / (39.2 * size)) * 57.3) % 360).toFixed(1)}deg)`; });
      if (i === SWAPS) charger.style.transform = `translate3d(${(WAITS - passed).toFixed(2)}px,${(T - 24 * S).toFixed(1)}px,0) scale(${size})`;
      if (i > SWAPS) beside = x + (stops[i].id === "showtracker" ? -112 : 78) * size;
      const home = i === last && !flies;
      flag(lamps.blinks, "on", !flies && swap > 0.1 && swap < 0.24);
      flag([...lamps.lights, lamps.glow], "on", flies || swap > 0.1);
      flag([...lamps.lights, lamps.glow, lamps.beam], "morning", home);
      flag(lamps.driver, "in", flies || (swap > 0.6 && !home && !off));
      flag(lamps.beam, "on", flies || (swap > 0.72 && !off));
      flag(lamps.beam, "dipped", !flies && !home && !t);
      flag(lamps.words, "proud", !flies && i === SWAPS && swap > 0.76 && t < goesAt + 0.13);
      flag(charger, "free", swap > 0.3);
      if (!phone || settled || !home) flag(stops[last], "here", home);
    }
    const bonnet = stops[i].id === "showtracker";
    if (off) {
      act.spot = beside;
      act.cam = cam;
      if (act.bonnet !== bonnet) { act.bonnet = bonnet; act.classList.toggle("up", bonnet); }
    } else if (act.on) act.left = now;
    // When the car leaves he fades where he stood, he does not jump along with it.
    if (off || now - act.left < 260) act.style.transform = `translate3d(${(act.spot - (off || act.bonnet ? 0 : cam - act.cam)).toFixed(1)}px,${(T - (act.bonnet ? 73 * size : 25 * S)).toFixed(1)}px,0) scale(${size})`;
    if (bonnet && !phone) flag(lamps.neon, "warm", off);
    if (off) dress(acts, ACTS[stops[i].id](now));
    if (act.on !== off) { act.on = off; act.classList.toggle("on", off); if (!off) setTimeout(() => { if (!act.on) ace.leave(); }, 200); }
    const inside = rush < 0.5 && tunnel[0] - cam < front && tunnel[1] - cam > front - (aboard ? 700 : 40) * size;
    const sweeps = inside && aboard;
    flag(sweep.parentElement, "on", sweeps);
    if (sweeps) sweep.style.transform = `translate3d(${(-cam % 420).toFixed(1)}px,0,0)`;

    /* landscape: every frame while moving, half of them while standing */
    fore.forEach(({ el, every, at: offset, depth }) => {
      const near = clamp((Math.abs(speed) - 5) / 26, 0, 1) * (inside ? 0 : 1) * clear * clear;
      if (el.near !== near) { el.near = near; el.style.opacity = (near * 0.9).toFixed(2); el.style.visibility = near ? "visible" : "hidden"; }
      if (near) el.style.transform = `translate3d(${(((offset - cam * depth) % every) + every) % every - every * 0.3}px,0,0) scaleX(${(1 + Math.min(70, Math.abs(speed)) / 22).toFixed(2)})`;
    });
    if (moved || now - fell > 30) { fell = now; snowfall(now, (light || skies[i]).snow * clear, inside); }
    // Time passes with every bit of scrolling: on the road by the kilometre, at a stop by the hour.
    const time = i + (t ? 1 : at.stay);
    passedBy += rush ? clamp(time - elapsed, -0.0011 * dt, 0.0011 * dt) : time - elapsed;
    // The still under the landscape is only right for the first view.
    flag(dawn, "off", time > 0.02);
    const turning = time !== elapsed;
    elapsed = time;
    // Its colours are those of the place, and the warmer the faster it goes.
    const real = lightAt(at);
    glow = glow && rush ? blend(glow, real, calm(420)) : real;
    const lit = rush ? { ...glow, ...blend(melt(glow), WARM, rush * 0.74) } : glow;
    if (world && (moved || turning || now - painted > (phone ? 46 : 30))) {
      painted = now;
      if (blurred) { blurred = false; sharpen(); }
      const light = lit;
      const white = snowOf(light);
      // Which mountains: one view to open with, one to end on. They change places in the dark of the tunnel, where the rails end too.
      const far = view < (tunnel[0] + tunnel[1] - W) / 2 ? OPENING * S + view * 0.045 : ENDING * S + (view - cams[last]) * 0.045;
      const mast = (phone ? W * 0.72 : NOSE - 74 * size) - view - (320 * S + 60);
      world.draw({ t: now / 1000, drift: passedBy, rush, flow: trail, far, mast, rope: (view - cams[last]) * 0.13 - TOWER, road: tunnel[1] - view, snowLit: white.lit, snowShade: white.shade, cam: view, vel: speed, track: T, scale: S, top: light.top, mid: light.mid, low: light.low, haze: light.haze, land: light.land, sunColor: light.sun, wide: phone, sun: sunAt(light), moon: moonAt(light), stars: light.stars, night: light.night, cloud: light.cloud, snow: light.snow, scrim: light.scrim, tunnel: [tunnel[0] - view, tunnel[1] - view], viaduct: [cams[last - 1] - W * 0.9 - view, cams[last - 1] + W * 2.1 - view], woods: [cams[last] - view, i === last ? 1 : i === last - 1 ? smooth((t - 0.5) / 0.35) : 0, HOME - 84 * size, TALLEST] });
      // If the graphics card cannot keep up, soften the landscape rather than the ride. A phone that saves its battery draws
      // every second frame on purpose, which shows while standing still: that is its beat, not a struggle.
      // The new size waits for the next picture, because changing it empties the canvas.
      beat = Math.min(beat * (moved ? 1 : 1.03), spent, 33.5);
      // One hiccup says nothing, two dozen slow pictures in a row do.
      slow = clamp(slow + (moved && spent > Math.max(24, beat * 1.3) ? 1 : -0.4), 0, 60);
      if (slow > (phone ? 24 : 34) && density > (phone ? 0.7 : 0.5)) { density *= 0.78; slow = 0; blurred = true; }
    }
    // The platforms take on the colour of the sky, a few times a second is plenty.
    if (now - tinted > (phone ? 420 : 160) && !(phone && flies) && (moved || turning || late)) { tinted = now; late = false; tint(lit, i, next); } else if (moved || turning) late = true;

    /* the map and the announcements */
    routeFill.style.transform = `scaleX(${((i + (t ? way(i, t) : 0)) / last).toFixed(4)})`;
    hint.classList.toggle("gone", shown > H * 0.1);
    if (t > 0.04 && greetUntil) { greetUntil = 0; sayEl.classList.remove("on"); }
    const name = (k) => route[k].getAttribute("aria-label");
    const span = (k) => HOURS[stops[k].id];
    const minute = Math.round(t ? mix(span(i)[1], span(next)[0], way(i, t)) : mix(...span(i), at.stay));
    const hour = `${String(Math.floor(minute / 60) % 24).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
    if (hour !== clocked && (!(flies || phone) || now - ticked > 90)) { ticked = now; clocked = hour; clocks.forEach((el) => { el.textContent = hour; }); }
    if (!flies) announce(!t ? (i ? name(i) : stops[0].dataset.sign) : i === SWAPS && swap > 0 && swap < 1 ? "Change here" : i === 0 && t < 0.8 ? "First stop: 2019" : `Next stop: ${name(next)}`);
    stale = intro < 1;
  }
  let light = null;
  let ticked = 0;
  let late = true;
  let stood = 0;
  // Where there is room for them: on a wide screen between the words and the exhibit, then above it; on a phone just over the hills.
  const sunAt = ({ at }) => [W * (phone ? 0.78 + (at[0] - 0.47) * 0.9 : at[0]), T - (phone ? Math.min(H * at[1] * 0.62, 250 * size) : H * at[1]), at[2] * S, at[3]];
  const moonAt = ({ moon }) => [W * (phone ? 0.14 + 0.78 * clamp((moon[0] - 0.468) / 0.5, 0, 1) : W < 1181 && moon[0] < 0.55 ? moon[0] - 0.022 : moon[0]), H * (phone ? 0.662 + 0.22 * clamp((moon[1] - 0.24) / 0.6, 0, 1) : moon[1]), moon[2] * S, moon[3]];
  // On a phone the words and the picture of a stop do not ride past. They fade where they are, as far as the stop is away,
  // and take turns with the finger: nothing runs on its own, so nothing can jump when the phone is busy.
  function rest(el, k, x, near, stay, clear) {
    const close = near ? smooth(1.08 - Math.abs(x) / (W * 0.56)) * clear : 0;
    // When it takes off, whatever is there stays as it is and only fades.
    const said = flies && el.said !== null ? el.said : turns && k && k < last ? smooth((stay - 0.35) / 0.13) : 0;
    const open = flies && el.said !== null ? el.open : !turns || k === last ? 1 : smooth((stay - 0.42) / 0.15);
    el.open = open;
    const drift = clamp(x * 0.16, -60, 60);
    put(platforms[k], near, x, 0, clear);
    put(copies[k], close > 0.004, drift, 0, close);
    if (said !== el.said) {
      el.said = said;
      // A product keeps its name above the screen, a miniature carries its own.
      for (const part of el.classList.contains("stop-product") ? [mores[k]] : [mores[k], titles[k]]) { place(part, 0, -14 * said); fade(part, 1 - said); }
    }
    // The clearing at the end is a place, so it stays on the ground. Every other picture is drawn as soon as the scene stands still.
    if (k === last) put(shows[k], near, x, 0, clear);
    else if (k) put(shows[k], close * open > 0.004 || (near && !x), drift, 26 * (1 - open), close * open);
  }
  function put(part, visible, x, y, opacity) {
    const shown = visible || part.kept;
    if (part.shows !== shown) { part.shows = shown; part.style.visibility = shown ? "visible" : "hidden"; }
    if (!shown) return;
    place(part, x, y);
    fade(part, visible ? opacity : 0);
  }
  function place(part, x, y) {
    const spot = `${x.toFixed(1)}px,${y.toFixed(1)}px`;
    if (part.moved === spot) return;
    part.moved = spot;
    part.style.transform = `translate3d(${spot},0)`;
  }
  // A phone draws whatever comes into view from scratch, and nothing moves while it draws. So the pictures next door
  // are drawn while somebody reads, one at a time, and kept.
  let drew = 0;
  function prepare(i, now) {
    if (now - drew < 160) return;
    drew = now;
    // The nearest first, and the end early: many go there straight away.
    const far = (k) => (k === last ? Math.min(last - i, 2.5) : Math.abs(k - i - 0.1));
    for (const k of stops.map((_, n) => n).slice(1).sort((a, b) => far(a) - far(b))) {
      for (const part of [shows[k], copies[k]]) {
        if (part.kept) continue;
        part.kept = true;
        drew = now;
        stills(k);
        if (!part.shows) { part.shows = true; part.style.visibility = "visible"; fade(part, 0); place(part, 0, 0); }
        return;
      }
      if (Math.abs(k - i) < 2 && clips[k] && !clips[k].asked) { clips[k].asked = true; drew = now; clips[k].dispatchEvent(new Event("clip:load")); return; }
    }
  }
  // The other vehicles stand by, see-through but drawn, where they will be needed at full speed.
  let stoodBy = false;
  function standBy() {
    if (stoodBy) return;
    stoodBy = true;
    if (!scoot.there) scoot.style.transform = `translate3d(${ROLL}px,${T}px,0) scale(${size})`;
    if (!seal.there) seal.style.transform = `translate3d(${DRIVE}px,${T}px,0) scale(${size})`;
  }
  function fade(el, to) {
    if (el.faded === to) return;
    el.faded = to;
    el.style.opacity = to >= 1 ? "1" : to.toFixed(3);
  }
  // One vehicle takes over from the other out of sight. At full speed they melt into each other instead.
  function present(el, yes, dt) {
    const to = yes ? 1 : 0;
    const there = el.there ?? to;
    el.there = rush || (there > 0 && there < 1) ? clamp(there + (yes ? dt : -dt) / 190, 0, 1) : to;
    // See-through, not hidden: hiding a vehicle makes the browser go through all its parts.
    fade(el, el.there);
  }
  function seen(el, yes) {
    if (el.shown === yes) return;
    el.shown = yes;
    el.style.visibility = yes ? "visible" : "hidden";
  }
  function tint(now, ...near) {
    light = now;
    roof = lying(now);
    rime.style.opacity = roof.toFixed(2);
    if (roof) {
      const snow = snowOf(now);
      rime.style.color = css(snow.lit.map((v) => mix(v, 1, 0.3)));
      rime.style.setProperty("--shade", css(snow.shade.map((v) => mix(v, 1, 0.16))));
      sealSnow.style.color = rime.style.color;
      sealSnow.style.setProperty("--shade", css(snow.shade.map((v) => mix(v, 1, 0.16))));
    }
    near.forEach((k) => {
      platforms[k].style.setProperty("--land", css(now.land));
      platforms[k].style.setProperty("--low", css(now.low));
      platforms[k].style.setProperty("--dark", now.night.toFixed(2));
    });
    if (!world) stage.style.background = `linear-gradient(${css(now.top)}, ${css(now.mid)} 45%, ${css(now.low)} 83%, ${css(now.land)} 83.2%)`;
  }
  function show(talk, seen, q) {
    if (talk.seen !== seen) {
      talk.seen = seen;
      talk.el.style.opacity = seen.toFixed(3);
      talk.el.style.visibility = seen > 0.002 ? "visible" : "hidden";
    }
    if (seen <= 0) return;
    talk.el.style.transform = `translate3d(${((0.5 - q) * 34).toFixed(1)}px,0,0)`;
    const n = talk.words.length;
    talk.words.forEach((word, k) => {
      const o = clamp(q * 1.5 * (n + 2) - k, 0, 1);
      if (word.o === o) return;
      word.o = o;
      word.style.opacity = (0.2 + 0.8 * o).toFixed(3);
    });
  }

  /* ---------- getting around ---------- */
  const spotOf = (i) => (W ? top() + starts[i] + dwell[i] * (i === 0 ? 0 : turns ? 0.14 : 0.3) : stops[i].getBoundingClientRect().top + scrollY - 64);
  const go = (i, smoothly = true) => {
    if (smoothly && Math.abs(i - active) < 3) trip = performance.now() + 1800;
    scrollTo({ top: spotOf(clamp(i, 0, last)), behavior: smoothly ? "smooth" : "instant" });
  };
  ["wheel", "touchmove"].forEach((type) => addEventListener(type, () => { trip = 0; }, { passive: true }));
  const nearest = () => stops.findLastIndex((el) => el.getBoundingClientRect().top < innerHeight / 2);
  const indexOf = (hash) => stops.findIndex((el) => `#${el.id}` === hash);
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    const i = hash === "#top" ? 0 : indexOf(hash);
    if (i < 0) return;
    event.preventDefault();
    // Far away stops are not scrolled past one by one.
    if (W && Math.abs(i - active) > 2) hop(i);
    else go(i);
    history.replaceState(null, "", i ? hash : location.pathname);
  });
  function hop(i) {
    stage.classList.add("hopping");
    setTimeout(() => {
      go(i, false);
      shown = clamp(scrollY - top(), 0, total);
      before = locate(shown).i === i ? cams[i] : before;
      view = before;
      // A jump is not speed.
      scrolled = null;
      speed = 0;
      stale = true;
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("hopping")));
    }, 260);
  }
  addEventListener("keydown", (event) => {
    if (event.target.closest("input,textarea,dialog") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      go((W ? active : nearest()) + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  stage.addEventListener("focusin", (event) => {
    const i = stops.indexOf(event.target.closest(".stop"));
    if (W && turns && i > 0 && i < last) {
      // Words and picture take turns here: go to the one that was asked for.
      const inShow = Boolean(event.target.closest(".show"));
      if (i !== active || inShow !== Boolean(stops[i].turned)) { trip = performance.now() + 1800; scrollTo({ top: top() + starts[i] + dwell[i] * (inShow ? 0.7 : 0.14), behavior: "smooth" }); }
    } else if (W && i >= 0 && i !== active) go(i);
  });
  stage.addEventListener("scroll", () => W && stage.scrollTo(0, 0));
  // At the very end the footer lies over the map; whoever gets there with the keyboard should see it.
  $(".route").addEventListener("focusin", () => { if (W && scrollY > top() + total - foot) scrollTo({ top: top() + total - foot, behavior: "instant" }); });

  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Phone browsers fire this whenever their address bar slides away.
      if (W && stage.clientWidth === W && probe.offsetHeight === H) {
        // More room than the browser had announced: only the ground grows. Nothing is measured again, so no swipe is interrupted.
        if (phoneBars() && spare() > bar) {
          bar = spare();
          root.style.setProperty("--bar", `${bar}px`);
          story.style.height = `${total + H + bar}px`;
          blurred = true;
        }
        return;
      }
      const rode = W > 0;
      const here = rode ? locate(clamp(scrollY - top(), 0, total)) : { i: Math.max(0, nearest()), stay: 0, t: 0 };
      measure();
      scrolled = null;
      if (W) scrollTo({ top: top() + starts[here.i] + dwell[here.i] * here.stay + spans[Math.min(here.i, last - 1)].len * here.t, behavior: "instant" });
      else if (rode) stops[here.i].scrollIntoView({ behavior: "instant" });
    }, 120);
  });

  /* ---------- departure ---------- */
  measure();
  const first = indexOf(location.hash);
  if (first > 0) go(first, false);
  shown = W ? clamp(scrollY - top(), 0, total) : 0;
  if (W) {
    before = view = cam = cams[locate(shown).i];
    tint(lightAt(locate(shown)), locate(shown).i);
    if (shown < H * 0.1) {
      arriving = performance.now();
      setTimeout(() => {
        if (shown > H * 0.2) return;
        greetUntil = performance.now() + 2700;
        say("Hi, I’m Ebrar.", 2500);
      }, 2300);
    }
  }
  root.classList.add("boarded");
  requestAnimationFrame(frame);
  // The landscape is compiled after the page has been painted, then fades in over a sky of the same colour.
  setTimeout(async () => {
    const landscape = createWorld($("[data-world]"));
    if (!landscape) return;
    try { await landscape.whenReady; } catch (error) { console.warn("The landscape could not be drawn.", error); return; }
    world = landscape;
    measure();
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("lit")));
  }, 60);
  const land = () => { shown = clamp(scrollY - top(), 0, total); scrolled = null; pace = 0; lift = 0; flies = false; };
  window.__ride = { go: (i) => { go(i, false); land(); }, to: (i, t, stay = 0) => { scrollTo({ top: top() + (t ? starts[i] + dwell[i] + spans[i].len * t : starts[i] + dwell[i] * stay), behavior: "instant" }); land(); }, count: stops.length, at: () => ({ ...locate(shown), active, pose: seat.pose, speed: Number(speed.toFixed(1)), density, playing, veil: Number(rush.toFixed(2)) }) };
})();
