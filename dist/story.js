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
uniform vec2 uRes; uniform float uPx, uT, uCam, uVel, uTrack, uS;
uniform vec3 uTop, uMid, uLow, uHaze, uLand, uSunC;
uniform vec4 uSun, uMoon;
uniform float uStars, uNight, uSnow, uScrim, uWide, uCloud, uRegPad, uRegLen, uGlowDir;
uniform vec2 uTun, uVia;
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

/* a row of buildings: x coverage, y lit windows */
vec2 town(float sx, float up, float d, float cw, int s, float lo, float hi, float litR, vec2 wg){
  float x = sx + uCam * d, a = aa();
  vec2 best = vec2(0.);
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
    if (tall < .5 && r3 > .28 && up > H * .74) hw *= .58;
    float dx = abs(x - cx);
    float cov = smoothstep(hw + a, hw - a, dx) * smoothstep(H + a, H - a, up);
    float mast = step(.66, r1 + tall) * smoothstep(1.1 + a, .4, dx) * smoothstep(H * mix(1.2, 1.34, tall) + a, H * mix(1.2, 1.34, tall) - a, up);
    cov = max(cov, mast);
    if (cov > best.x) {
      best.x = cov; best.y = 0.;
      if (dx < hw - 2.5 && up < H - 4. && up > 3.) {
        vec2 w = vec2((x - cx) / wg.x + 40., up / wg.y); ivec2 wi = ivec2(floor(w)); vec2 f = fract(w);
        float on = h2(wi + ivec2(id * 37, id * 11), s + 9);
        float flick = step(.985, h2(wi + ivec2(id, int(floor(uT * .35 + on * 9.))), s + 5));
        float lit = step(1. - litR * (.55 + .9 * r2), on) * (1. - flick);
        best.y = lit * smoothstep(.2, .3, f.x) * smoothstep(.84, .74, f.x) * smoothstep(.26, .36, f.y) * smoothstep(.8, .7, f.y) * (.55 + .45 * h2(wi, s + 3));
      }
    }
  }
  return best;
}

/* trees beside the line: a ragged canopy with the odd poplar, pines where it is alpine */
float trees(float sx, float up, float d, float s0){
  float x = sx + uCam * d, a = aa(), S = uS; vec4 g = region(sx, d);
  float leafy = (1. - g.a) * (1. - .85 * g.b);
  float H = S * leafy * (6. + 44. * (.35 + .65 * g.r) * pow(n1(x / (92. * S), 91), 1.7) + 15. * n1(x / (24. * S), 92) + 6. * n1(x / (7.5 * S), 93) + 2.6 * n1(x / (2.6 * S), 94));
  float cov = smoothstep(H + a, H - a, up);
  float cw = 27. * S + 3.; int c0 = int(floor(x / cw));
  for (int j = -1; j <= 1; j++) {
    int id = c0 + j; float r0 = h1(id, 95), r1 = h1(id, 96), r2 = h1(id, 97);
    float cx = (float(id) + .5 + (r1 - .5) * .8) * cw, dx = abs(x - cx);
    /* pine */
    float P = (34. + 78. * r0) * S * g.a; if (up < P) { float t = up / P; float hw = cw * (.46 + .2 * r2) * (1. - t) * (.66 + .34 * (1. - fract(up / (7. * S) + r1))) + .7; cov = max(cov, smoothstep(hw + a, hw - a, dx)); }
    /* poplar */
    float Q = (38. + 40. * r0) * S * leafy * step(.8, r2); if (up < Q) { float t = up / Q; float hw = cw * .2 * sqrt(sat(sin(3.1416 * pow(t, .62)))) * (.8 + .3 * n1(up / (4. * S), id)); cov = max(cov, smoothstep(hw + a, hw - a, dx)); }
  }
  return cov;
}

vec3 warm(float k){ return mix(vec3(1., .72, .36), vec3(1., .86, .62), k); }

vec3 scene(vec2 p){
  float up = uTrack - p.y, k = sat(p.y / uTrack);
  vec3 col = k < .52 ? mix(uTop, uMid, smoothstep(0., .52, k)) : mix(uMid, uLow, smoothstep(.52, 1., k));

  /* stars */
  if (uStars > .01) {
    vec2 q = (p + vec2(uCam * .006, 0.)) / 23.; ivec2 i = ivec2(floor(q)); float r = h2(i, 3);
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
  if (uCloud > .01) { vec2 cp = vec2((p.x + uCam * .025) * .00105 + uT * .0016, p.y * .0056);
    float c = fbm(cp + vec2(fbm(cp * 2.2, 41) * .5, 0.), 37); float band = smoothstep(.1, .5, k) * (1. - smoothstep(.9, 1., k));
    float cl = smoothstep(.47, .8, c) * band * uCloud; vec3 cc = mix(uMid, uLow, .5 + .4 * smoothstep(.45, .7, c)) + uSunC * glow * 1.1;
    col = mix(col, cc, cl * .62); }

  float a = aa();
  /* far range */
  { float d = .045, x = p.x + uCam * d; vec4 g = region(p.x, d); float amp = (46. + 118. * g.r + 330. * g.a) * uS * (1. - .7 * g.b);
    float r = max(ridge(x / (330. * uS), 11), g.a * ridge(x / (470. * uS) + 40., 17)); r = mix(r, pow(max(r, 0.), .72), g.a); float h = amp * (r * mix(1.02, .92, g.a) - .1); float c = smoothstep(-a, a, h - up);
    if (c > 0.) { float t = sat(up / max(h, 1.)); vec3 m = mix(uLand, uHaze, .74); m = mix(m, uLow, .5 * (1. - smoothstep(0., .8, up / (amp + 1.))));
      /* faces turn towards or away from the light along ridges that run down from each peak */
      float fall = h - up, dir = uGlowDir, sc = 330. * uS;
      float e1 = ridge((x + dir * fall * .38 + 9.) / sc, 11) - ridge((x + dir * fall * .38 - 9.) / sc, 11);
      float rough = fbm(vec2(x * .021 + dir * up * .017, up * .034), 7);
      float face = smoothstep(-.045, .045, -dir * e1 + .16 * (rough - .5));
      m += (uSunC * .3 + uLow * .1) * face * (.25 + .75 * g.a) * t;
      float snow = g.a * smoothstep(.4, .47, t + (rough - .5) * .62);
      m = mix(m, mix(mix(uMid, uHaze, .72) * .92, mix(vec3(.93, .95, 1.), uSunC + .28, .42) * .98, .1 + .9 * face), snow);
      col = mix(col, m, c); } }
  /* near range */
  { float d = .1, x = p.x + uCam * d; vec4 g = region(p.x, d); float amp = (30. + 84. * g.r + 92. * g.a) * uS * (1. - .55 * g.b);
    float h = amp * (ridge(x / (270. * uS), 31) * .9 + .05); float c = smoothstep(-a, a, h - up);
    if (c > 0.) { vec3 m = mix(uLand, uHaze, .47); m = mix(m, uLow, .34 * (1. - smoothstep(0., .9, up / (amp + 1.)))); col = mix(col, m, c); } }

  /* the rest passes quickly enough to smear */
  float v = min(abs(uVel), 90.); int N = v > 3. ? 6 : 1;
  /* the far town, then the near one: the same few lines run twice */
  if (up < 360. * uS) for (int row = 0; row < 2; row++) {
    bool near = row == 1; float d = near ? .3 : .17; vec2 s = vec2(0.);
    for (int i = 0; i < N; i++) s += town(p.x + (float(i) / 6. - .42) * v * d * float(min(N - 1, 1)), up, d, near ? 50. * uS + 6. : 27. * uS + 3., near ? 71 : 51, near ? 24. : 16., near ? 138. : 92., near ? .36 : .3, near ? vec2(6.5, 9.5) : vec2(5., 7.));
    s /= float(N);
    vec3 m = mix(uLand, uHaze, near ? .12 : .33); m = mix(m, uLow, (near ? .13 : .26) * (1. - smoothstep(0., 75. * uS, up)));
    col = mix(col, m, s.x); col += warm(near ? .5 : .2) * s.y * (.17 + (near ? .74 : .62) * uNight); }
  { float d = .56, c = 0.; if (up < 130. * uS) { for (int i = 0; i < N; i++) c += trees(p.x + (float(i) / 6. - .42) * v * d * float(min(N - 1, 1)), up, d, 0.); c /= float(N); }
    col = mix(col, uLand * .62, c); }

  /* mast and wires over the line */
  { float x = p.x + uCam, w = 560., m = mod(x, w) - .5 * w, b = v * .5; float pole = smoothstep(2.6 + b + a, 2.6 + b * .2 - a, abs(m)) * step(up, 205. * uS) * (2.6 / (2.6 + b * .8));
    float arm = smoothstep(1.6, .6, abs(up - 184. * uS - (m) * .12)) * step(0., m) * step(m, 44.) * step(b, 14.);
    float u = m / w * 2.; float wire = smoothstep(1.15, .35, abs(up - 170. * uS)) * .75 + smoothstep(1.1, .3, abs(up - (182. + 16. * u * u) * uS)) * .6;
    col = mix(col, uLand * .5, max(pole, max(arm, wire * .8))); }

  /* snow, only where it is alpine */
  if (uSnow > .01) { float f = 0.; for (int i = 0; i < 3; i++) { float z = 1. + float(i) * .7; vec2 q = (p * z + vec2(uCam * (.5 + .3 * z) + sin(uT * .6 + p.y * .01) * 14., -uT * (34. + 20. * z))) / 46.; ivec2 id = ivec2(floor(q)); float r = h2(id, 60 + i);
      vec2 c = vec2(.15 + .7 * h2(id, 61 + i), .15 + .7 * h2(id, 63 + i)); vec2 e = (fract(q) - c) * 46.; e.x /= 1. + v * .16; f += step(.55, r) * smoothstep(2.1, .5, length(e)) * .5 / (1. + v * .02); }
    col = mix(col, vec3(.93, .95, 1.), f * uSnow); }
  return col;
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
vec3 below(vec2 p, vec3 seen, bool inside, bool bridge){
  float dn = p.y - uTrack, x = p.x + uCam, v = min(abs(uVel), 90.);
  vec3 g;
  if (inside) g = vec3(.018, .018, .023) + seen * .2 * exp(-dn / 46.);
  else if (bridge) {
    /* the ground falls away and stone arches carry the line */
    float W = 210. * uS, m = abs(mod(x, W) - .5 * W), r = W * .39, top = 26. * uS + r;
    float open = dn > top ? smoothstep(r + 1., r - 1., m) : smoothstep(r + 1., r - 1., length(vec2(m, dn - top)));
    float deck = step(dn, 13. * uS);
    vec3 valley = mix(uHaze, uLow, .35) * .62; valley = mix(valley, uLand * 1.1, smoothstep(24., 170. * uS, dn + 34. * n1((p.x + uCam * .2) / 60., 4)));
    vec3 stone = mix(uLand * 1.5, uHaze * .6, .22) * (.72 + .28 * n2(vec2(x * .09, dn * .16), 8)); stone += uSunC * .1 * smoothstep(r + 7., r + 1., m) * step(top, dn);
    float course = smoothstep(.9, .5, abs(fract(dn / (11. * uS)) - .5) * 2.); stone *= .86 + .14 * course;
    g = mix(stone, valley, open * (1. - deck)); if (deck > .5) g = stone * 1.22;
  } else g = uLand * .34 + seen * .3 * exp(-dn / (66. * uS));
  /* sleepers and the rail itself */
  float sl = smoothstep(.34, .3, abs(fract(x / 21.) - .5)); sl = mix(sl, .62, sat(v / 7.));
  g = mix(g, uLand * .2, smoothstep(9., 7.6, dn) * sl * .8);
  g = mix(g, mix(uHaze, uLow, .5) * .9 + .06, smoothstep(2.6, 1.6, dn));
  return g;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx;
  float dn = p.y - uTrack;
  bool under = dn > 0., inside = p.x > uTun.x && p.x < uTun.y, bridge = under && !inside && p.x > uVia.x && p.x < uVia.y;
  /* the landscape is worked out once per point: directly above the rails, mirrored below them */
  vec2 q = !under ? p : inside ? vec2(p.x, uTrack - dn * 1.5) : vec2(p.x + sin(dn * .42 + uT * .8) * (1. + dn * .02), uTrack - dn * 1.3);
  vec3 seen = vec3(0.);
  if (inside) seen = tunnel(q); else if (!bridge) seen = scene(q);
  vec3 col = under ? below(p, seen, inside, bridge) : seen;
  if (!under && !inside && uTun.y > -200. && uTun.x < uRes.x + 200.) {
    /* the hillside and the stone mouth */
    float dl = uTun.x - p.x, dr = p.x - uTun.y, dd = max(dl, dr), up = -dn;
    float hill = smoothstep(-2., 2., (uTrack * 1.12 - dd * 1.35 - 30. * n1((p.x + uCam) / 46., 6)) - up); col = mix(col, uLand * .7, hill);
    if (dd > 0. && dd < 34.) { float block = step(.08, fract((up + 9. * step(17., dd)) / 38.)); col = mix(uLand * 1.5, uHaze * .5, .3) * (.72 + .28 * block) * (.8 + .2 * n2(p * .1, 2)); }
  }
  /* darker behind the words */
  vec2 uv = p / uRes; col *= mix(1., .46, uScrim * mix(smoothstep(.7, .16, uv.x), .82, uWide) * smoothstep(mix(1.02, .86, uWide), mix(.5, .4, uWide), p.y / uTrack));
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
      const one = { uPx: px, uT: s.t % 1000, uCam: s.cam, uVel: s.vel, uTrack: s.track, uS: s.scale, uStars: s.stars, uNight: s.night, uSnow: s.snow, uScrim: s.scrim, uWide: s.wide ? 1 : 0, uCloud: s.cloud, uRegPad: -regionSpan[0], uRegLen: regionSpan[1] - regionSpan[0], uGlowDir: s.sun[0] > W / 2 ? 1 : -1 };
      for (const [name, value] of Object.entries(one)) gl.uniform1f(U[name], value);
      for (const [name, value] of Object.entries({ uTop: s.top, uMid: s.mid, uLow: s.low, uHaze: s.haze, uLand: s.land, uSunC: s.sunColor })) gl.uniform3fv(U[name], value);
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
        t.after(700, () => { note.textContent = "one socket per venue"; });
      });
    }
    // The old way: the kitchen asks, mostly for nothing.
    async function poll() {
      if (mode !== "poll") return;
      note.textContent = "anything new?";
      await bead(wires.out, true, 460, "ask");
      if (mode !== "poll") return;
      const news = waiting;
      note.textContent = news ? "yes" : "nothing yet";
      await bead(wires.out, false, 460, news ? "" : "ask");
      for (let i = 0; i < news && mode === "poll"; i += 1) { waiting -= 1; land(); }
      fill();
      t.after(1700, poll);
    }
    const choose = (next) => {
      mode = next;
      t.clear();
      modes.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.modeSet === mode)));
      if (mode === "push") { note.textContent = "one socket per venue"; while (waiting > 0) { waiting -= 1; land(); } fill(); } else poll();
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

  /* saved first, paid once */
  function ledger(el) {
    const t = timers();
    const events = $$("[data-events] li", el);
    const steps = $$("[data-payout] li", el);
    const plan = [["saved", "processed"], ["saved", "failed", "saved, retried", "processed"], ["saved", "processed"]];
    const finish = () => {
      events.forEach((li, i) => { li.className = "ok"; $("span", li).textContent = i === 1 ? "saved, retried" : "saved"; $("b", li).textContent = "processed"; });
      steps.forEach((li) => li.classList.remove("wait"));
    };
    const run = () => {
      t.clear();
      events.forEach((li) => { li.className = "wait"; $("span", li).textContent = ""; $("b", li).textContent = ""; });
      steps.forEach((li) => li.classList.add("wait"));
      events.forEach((li, i) => plan[i].forEach((word, k) => t.after(350 + i * 700 + k * 620, () => {
        const end = word === "processed" || word === "failed";
        li.className = word === "failed" ? "no" : end ? "ok" : "on";
        if (end) $("b", li).textContent = word;
        else { $("span", li).textContent = word; $("b", li).textContent = ""; }
      })));
      steps.forEach((li, i) => t.after(500 + i * 860 + (i > 2 ? 500 : 0), () => li.classList.remove("wait")));
    };
    $("[data-run]", el).addEventListener("click", run);
    return { start: run, stop() { t.clear(); finish(); } };
  }

  const kinds = { lookup, orders, tests, figma, models, ledger };
  return (el) => kinds[el.dataset.exhibit]?.(el) || null;
})();

/* The ride. Scroll position becomes a place on the line; the train, the light and the words all follow from that place. */
(() => {
  const story = document.querySelector("[data-story]");
  if (!story || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $ = (s, el = story) => el.querySelector(s);
  const $$ = (s, el = story) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const stage = $(".stage");
  const stops = $$(".stop");
  const talks = $$("[data-between]").map((el) => ({ el, words: $$("span", el), len: Number(el.dataset.len), far: Number(el.dataset.far), via: el.dataset.via, tunnel: el.dataset.tunnel?.split(",").map(Number), dark: $(`[data-dark="${el.dataset.between}"]`) }));
  const passes = $$("[data-pass]");
  const upper = $("[data-upper]");
  const upperTrain = $(".upper-train");
  const train = $("[data-train]");
  const wheels = $$(".wheels i");
  const sweep = $(".sweep i");
  const platforms = stops.map((stop) => $(".platform", stop));
  const seat = $("[data-seat] i");
  const sayEl = $("[data-say]");
  const ledEl = document.querySelector("[data-led]");
  const route = $$(".route a");
  const routeFill = $("[data-route]");
  const hint = $("[data-hint]");
  const last = stops.length - 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };

  /* ---------- the light. at: where the sun is (x, height), its size and strength ---------- */
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const sky = (top, mid, low, haze, land, sun, at, moon, stars, night, cloud, snow, scrim, country) => ({ top: rgb(top), mid: rgb(mid), low: rgb(low), haze: rgb(haze), land: rgb(land), sun: rgb(sun), at, moon, stars, night, cloud, snow, scrim, country });
  const SKIES = {
    predawn: sky("#070a16", "#141a35", "#5a3a4e", "#3a2f4a", "#0b0d18", "#ff9a5c", [0.86, -0.03, 20, 0.34], [0.47, 0.17, 15, 0.9], 0.95, 0.95, 0.7, 0, 0.35, [0.5, 0.75, 0, 0]),
    sunrise: sky("#131530", "#432b4e", "#e88453", "#9a5064", "#191120", "#ffb066", [0.467, 0.15, 23, 0.8], [0.3, 0.1, 14, 0], 0.14, 0.5, 1, 0, 0.75, [0.75, 0.55, 0, 0]),
    desert: sky("#15172b", "#573739", "#eca262", "#a56b4c", "#21141a", "#ffd08a", [0.74, 0.4, 28, 0.95], [0.3, 0.1, 14, 0], 0, 0.25, 0.5, 0, 0.85, [0.25, 0.8, 1, 0]),
    golden: sky("#10152a", "#3b3959", "#df9259", "#855d69", "#14121e", "#ffbe78", [0.467, 0.13, 22, 0.62], [0.3, 0.1, 14, 0], 0.1, 0.66, 0.9, 0, 0.72, [0.4, 1, 0, 0]),
    dusk: sky("#0a0d20", "#29234c", "#9a4d74", "#573765", "#0f0d1b", "#ff8a86", [0.5, 0, 22, 0.46], [0.3, 0.1, 14, 0], 0.5, 0.9, 0.8, 0, 0.6, [0.35, 1, 0, 0]),
    evening: sky("#080b1d", "#1c1f4a", "#6b3f78", "#403166", "#0c0b19", "#c98aff", [0.52, -0.1, 20, 0.3], [0.3, 0.1, 14, 0], 0.7, 0.95, 0.7, 0, 0.5, [0.45, 1, 0, 0]),
    bluehour: sky("#050917", "#12224a", "#3a5488", "#2b3d68", "#080c18", "#8ab4ff", [0.52, -0.16, 20, 0.22], [0.485, 0.15, 15, 0.75], 0.8, 1, 0.6, 0, 0.45, [0.55, 0.95, 0, 0]),
    night: sky("#04060f", "#0b1024", "#27305c", "#1b2346", "#06080f", "#6a7cff", [0.6, -0.2, 20, 0.1], [0.485, 0.14, 16, 1], 1, 1, 0.45, 0, 0.3, [0.5, 0.8, 0, 0]),
    latenight: sky("#04060e", "#0c1a30", "#2a4a63", "#1d3349", "#060b12", "#7fd0ff", [0.6, -0.2, 20, 0.12], [0.485, 0.2, 16, 0.9], 1, 1, 0.5, 0, 0.3, [0.8, 0.5, 0, 0.25]),
    alpsnight: sky("#060c20", "#16305c", "#8d86b4", "#4d6696", "#0b1424", "#c9b8ff", [0.4, 0.02, 20, 0.35], [0.485, 0.2, 16, 0], 0.85, 0.9, 0.6, 0.7, 0.5, [0.8, 0.2, 0, 1]),
    alps: sky("#0a1430", "#284672", "#dfa3a0", "#7688b2", "#0f192b", "#ffb2a0", [0.467, 0.14, 20, 0.55], [0.3, 0.1, 14, 0], 0.3, 0.72, 0.7, 0.75, 0.66, [0.8, 0.14, 0, 1]),
    finale: sky("#151936", "#5f3a5f", "#fba566", "#b9686a", "#1b1322", "#ffc27c", [0.5, 0.14, 32, 1], [0.3, 0.1, 14, 0], 0.12, 0.55, 1, 0, 0.72, [0.55, 0.8, 0, 0]),
  };
  const blend = (a, b, t) => {
    if (t <= 0 || a === b) return a;
    if (t >= 1) return b;
    const out = {};
    for (const key of Object.keys(a)) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => mix(v, b[key][i], t)) : mix(a[key], b[key], t);
    return out;
  };
  const skies = stops.map((stop) => SKIES[stop.dataset.sky]);

  /* ---------- him, at the window ---------- */
  const POSES = ["rest", "crouch", "launch", "tuck", "land", "wave", "sit-dangle", "look-left", "look-right", "look-down", "grab", "compress", "push", "recover", "recoil", "dodge", "swat", "kick", "ouch", "surprise", "release", "typing-a", "typing-b", "inspect", "blaster-aim", "blaster-fire", "popcorn-watch", "popcorn-munch", "sleep", "yuna-pet", "wings", "balloon", "balloon-pull", "balloon-arrive"];
  let pose = "";
  const strike = (name) => {
    if (name === pose) return;
    pose = name;
    const i = POSES.indexOf(name);
    seat.style.backgroundPosition = `${((i % 7) / 6) * 100}% ${(Math.floor(i / 7) / 4) * 100}%`;
    seat.parentElement.dataset.pose = name;
  };
  // He works through the journey, with the pauses people have.
  const working = (now) => { const beat = now % 7400; return beat < 4300 ? (Math.floor(now / 260) % 2 ? "typing-a" : "typing-b") : beat < 5600 ? "typing-a" : Math.floor(now / 300) % 2 ? "typing-a" : "typing-b"; };
  function acting(now, i, t, stay) {
    if (now < greetUntil) return "wave";
    if (!t && stops[i].id === "showtracker") return now % 4600 > 3300 ? "popcorn-munch" : "popcorn-watch";
    if (t > 0.3 && t < 0.62 && (talks[i].via === "desert" || talks[i].via === "alpsnight")) return "look-right";
    return working(now);
  }

  /* ---------- the line ---------- */
  let W = 0, H = 0, S = 1, T = 0, size = 1, phone = false, turns = false, density = 1;
  let cams, spans, starts, dwell, total, windows, tunnel, NOSE, CRUISE;
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;width:0;height:100vh;height:100svh";
  document.body.append(probe);
  // Pull away, cruise, brake: distance covered after a share t of the way.
  const RAMP = 0.24;
  const travelled = (t) => { const v = 1 / (1 - RAMP); return t < RAMP ? (v * t * t) / (2 * RAMP) : t > 1 - RAMP ? 1 - (v * (1 - t) ** 2) / (2 * RAMP) : v * (t - RAMP / 2); };
  const whenTravelled = (d) => { let lo = 0; let hi = 1; for (let k = 0; k < 18; k += 1) { const m = (lo + hi) / 2; if (travelled(m) < d) lo = m; else hi = m; } return lo; };

  function measure() {
    const rides = probe.offsetHeight >= 480;
    root.classList.toggle("riding", rides);
    if (!rides) {
      W = H = 0;
      story.style.height = "";
      [...stops, ...passes].forEach((el) => { el.style.transform = ""; el.style.visibility = ""; });
      $$(".stats").forEach((el) => el.classList.add("in"));
      return;
    }
    W = stage.clientWidth;
    H = stage.clientHeight;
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
    stage.style.setProperty("--floor", `${floor}px`);
    stage.style.setProperty("--s", S.toFixed(3));
    stage.style.setProperty("--size", size.toFixed(3));
    const unit = Math.max(W, 620);
    spans = talks.map((talk) => ({ len: talk.len * H, far: talk.far * unit }));
    dwell = stops.map((_, i) => H * (i === 0 ? 0.3 : i === last ? 0.45 : turns ? 1.5 : 0.8));
    cams = [0];
    starts = [0];
    spans.forEach((span, i) => {
      cams.push(cams[i] + span.far);
      starts.push(starts[i] + dwell[i] + span.len);
    });
    total = starts[last] + dwell[last];
    story.style.height = `${total + H}px`;
    // When a stop's words have left and the next stop's have not arrived: that is when the line between them is read.
    windows = spans.map((span, i) => {
      const clear = phone ? 0.96 : 0.6;
      return [whenTravelled(Math.min(0.42, (W * (phone ? 0.8 : 0.5)) / span.far)), talks[i].tunnel ? 0.5 : whenTravelled(1 - Math.min(0.42, (W * clear) / span.far))];
    });
    const k = talks.findIndex((talk) => talk.tunnel);
    tunnel = talks[k].tunnel.map((at) => cams[k] + travelled(at) * spans[k].far + CRUISE);
    if (upper) {
      const from = cams[k] + travelled(0.06) * spans[k].far;
      upper.style.width = `${(travelled(0.5) - travelled(0.06)) * spans[k].far + W}px`;
      upper.at = from;
      upper.k = k;
    }
    passes.forEach((el) => { el.at = cams[el.dataset.pass] + travelled(Number(el.dataset.at)) * spans[el.dataset.pass].far + W * 0.62; });
    // Taking turns on a phone: a miniature gets exactly the space between the line above it and the train below.
    $$(".exhibit:not(.ex-screen, .ex-bench)").forEach((el) => {
      el.style.transform = "";
      const copy = $(".copy", el.closest(".stop"));
      const kicker = $(".copy-kicker", copy);
      const box = el.parentElement;
      // Elsewhere it only has to stay clear of the header.
      const space = turns ? T - 176 * size - 12 - (copy.offsetTop + kicker.offsetTop + kicker.offsetHeight + 8) : box.offsetTop + box.offsetHeight - 84;
      const fit = clamp(space / el.offsetHeight, 0.62, 1);
      if (fit < 1) el.style.transform = `scale(${fit.toFixed(3)})`;
    });
    plant();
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
  const sharpen = () => world.resize(W, H, Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.5) * density);

  function locate(s) {
    for (let i = last; i >= 0; i -= 1) {
      if (s < starts[i]) continue;
      const into = s - starts[i];
      if (into <= dwell[i] || i === last) return { i, stay: clamp(into / dwell[i], 0, 1), t: 0 };
      return { i, stay: 1, t: clamp((into - dwell[i]) / spans[i].len, 0, 1) };
    }
    return { i: 0, stay: 0, t: 0 };
  }
  function lightAt({ i, t }) {
    if (!t) return skies[i];
    const via = talks[i].via && SKIES[talks[i].via];
    if (!via) return blend(skies[i], skies[i + 1], smooth((t - 0.12) / 0.76));
    return t < 0.5 ? blend(skies[i], via, smooth((t - 0.06) / 0.36)) : blend(via, skies[i + 1], smooth((t - 0.6) / 0.34));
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
    if (text === announced || !ledEl) return;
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
    fore = [[2.1, 3.1, "post"], [1.75, 4.3, "bush"], [2.4, 5.7, "post thin"]].map(([depth, screens, kind], i) => {
      const el = document.createElement("span");
      el.className = `fore ${kind}`;
      el.setAttribute("aria-hidden", "true");
      stage.append(el);
      return { el, depth, every: Math.max(W, 620) * screens, at: 700 * i };
    });
  };

  /* ---------- exhibits ---------- */
  const exhibits = stops.map((stop) => { const el = $("[data-exhibit]", stop); return el ? Exhibits(el) : null; });
  let playing = -1;
  const play = (i) => {
    if (i === playing) return;
    exhibits[playing]?.stop();
    playing = i;
    exhibits[i]?.start();
  };

  /* ---------- one frame ---------- */
  const top = () => story.offsetTop;
  let world = null;
  let stale = true;
  let shown = 0;
  let cam = 0;
  let before = 0;
  let speed = 0;
  let clock = performance.now();
  let painted = 0;
  let active = -1;
  let greetUntil = 0;
  let arriving = 0;
  let slow = 0;
  let tinted = 0;

  function enter(i) {
    active = i;
    stops.forEach((el, k) => el.classList.toggle("is-on", k === i));
    route.forEach((a, k) => {
      a.classList.toggle("on", k === i);
      a.classList.toggle("past", k < i);
      if (k === i) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
    const stats = $(".stats", stops[i]);
    if (stats && !stats.classList.contains("in")) setTimeout(() => {
      stats.classList.add("in");
      dispatchEvent(new CustomEvent("portfolio:count", { detail: { box: stats } }));
    }, 380);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!W) return;
    const dt = clamp(now - clock, 1, 60);
    clock = now;
    const goal = clamp(scrollY - top(), 0, total);
    if (scrollY > top() + total + H * 0.9 || document.hidden) return;
    shown += (goal - shown) * (1 - Math.exp(-dt / 125));
    if (Math.abs(goal - shown) < 0.3) shown = goal;
    const at = locate(shown);
    const { i, t } = at;
    const next = Math.min(i + 1, last);
    cam = t ? cams[i] + travelled(t) * spans[i].far : cams[i];
    const intro = arriving ? clamp((now - arriving) / 2600, 0, 1) : 1;
    const glide = (1 - (1 - (1 - intro) ** 3)) * (W * 0.5 + 900 * size);
    // Jumping to another stop is not travelling: no blur, no spinning wheels.
    const shifted = cam !== before;
    const v = Math.abs(cam - before) > W * 1.1 ? 0 : ((cam - before) / dt) * 16.67;
    before = cam;
    speed += (v - speed) * (1 - Math.exp(-dt / 58));
    if (Math.abs(speed) < 0.02) speed = 0;
    const moved = shifted || speed !== 0 || stale || intro < 1;

    const here = t > 0.5 ? next : i;
    if (here !== active) enter(here);
    const resting = !t && at.stay >= 0;
    const turned = turns && resting && i > 0 && at.stay > 0.46;
    stops.forEach((el, k) => {
      const is = turned && k === i;
      if (Boolean(el.turned) !== is) { el.turned = is; el.classList.toggle("turned", is); }
    });
    play((resting || t < 0.08 || t > 0.94) && (!turns || turned) ? here : -1);

    if (moved) {
      stops.forEach((el, k) => {
        const x = cams[k] - cam;
        const near = Math.abs(x) < W * 1.35;
        el.style.visibility = near ? "visible" : "hidden";
        if (near) el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      });
      passes.forEach((el) => {
        const x = el.at - cam;
        const near = x > -W * 0.7 && x < W * 1.5;
        el.style.visibility = near ? "visible" : "hidden";
        if (near) el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      });
      if (upper) {
        const on = i === upper.k && t > 0.01 && t < 0.6;
        upper.style.visibility = on ? "visible" : "hidden";
        if (on) {
          const shift = upper.at - cam;
          upper.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`;
          const wide = upperTrain.offsetWidth;
          upperTrain.style.transform = `translate3d(${(mix(W * 1.02, -wide - 40, clamp((t - 0.11) / 0.4, 0, 1)) - shift).toFixed(2)}px,0,0)`;
        }
      }
    }

    /* the words between two stops */
    talks.forEach((talk, k) => {
      const on = k === i && t > 0;
      const [from, to] = windows[k];
      const q = on ? (t - from) / (to - from) : -1;
      const seen = on ? smooth((q + 0.08) / 0.12) * smooth((1.06 - q) / 0.1) : 0;
      show(talk, seen, q);
      if (talk.dark) {
        const [a, b] = talk.tunnel;
        const d = on ? (t - a - 0.012) / (b - a - 0.02) : -1;
        show(talk.darkTalk ||= { el: talk.dark, words: $$("span", talk.dark) }, on ? smooth(d / 0.1) * smooth((1 - d) / 0.1) : 0, d);
      }
    });

    /* the train */
    const pull = smooth(t / 0.3) * smooth((1 - t) / 0.3);
    // On a phone the train fills the screen, except at the end: there it leaves room for the platform.
    const halt = phone ? mix(i === last ? W * 0.47 : NOSE, next === last ? W * 0.47 : NOSE, smooth((t - 0.5) / 0.5)) : NOSE;
    const nose = mix(halt, CRUISE, pull) - glide;
    const sway = Math.min(1, Math.abs(speed) / 26);
    train.style.transform = `translate3d(${nose.toFixed(2)}px,${(T + Math.sin(cam * 0.021) * 0.7 * sway).toFixed(2)}px,0) scale(${size})`;
    if (moved) {
      const roll = `rotate(${((((cam - glide) / (15 * size)) * 57.3) % 360).toFixed(1)}deg)`;
      wheels.forEach((wheel) => { wheel.style.transform = roll; });
    }
    strike(acting(now, i, t, at.stay));
    seat.style.opacity = here === last && t === 0 ? "0" : "1";
    const inside = tunnel[0] - cam < nose && tunnel[1] - cam > nose - 700 * size;
    if (train.inside !== inside) { train.inside = inside; stage.classList.toggle("underground", inside); }
    if (inside) sweep.style.transform = `translate3d(${(-cam % 420).toFixed(1)}px,0,0)`;

    /* landscape: every frame while moving, half of them while standing */
    fore.forEach(({ el, every, at: offset, depth }) => {
      const near = clamp((Math.abs(speed) - 5) / 26, 0, 1) * (inside ? 0 : 1);
      if (el.near !== near) { el.near = near; el.style.opacity = (near * 0.9).toFixed(2); el.style.visibility = near ? "visible" : "hidden"; }
      if (near) el.style.transform = `translate3d(${(((offset - cam * depth) % every) + every) % every - every * 0.3}px,0,0) scaleX(${(1 + Math.min(70, Math.abs(speed)) / 22).toFixed(2)})`;
    });
    if (world && (moved || now - painted > 30)) {
      painted = now;
      const light = lightAt(at);
      world.draw({ t: now / 1000, cam, vel: speed, track: T, scale: S, top: light.top, mid: light.mid, low: light.low, haze: light.haze, land: light.land, sunColor: light.sun, wide: phone, sun: [W * (phone ? 0.8 : light.at[0]), T - (phone ? Math.min(H * light.at[1], 158 * size) : H * light.at[1]), light.at[2] * S, light.at[3]], moon: [W * (phone ? 0.9 : W < 1181 ? 0.45 : light.moon[0]), H * (phone ? 0.6 : light.moon[1]), light.moon[2] * S, light.moon[3]], stars: light.stars, night: light.night, cloud: light.cloud, snow: light.snow, scrim: light.scrim, tunnel: [tunnel[0] - cam, tunnel[1] - cam], viaduct: [cams[last - 1] - W * 0.9 - cam, cams[last - 1] + W * 2.1 - cam] });
      // If the graphics card cannot keep up, soften the landscape rather than the ride.
      slow = clamp(slow + (moved && dt > 24 ? 1 : -0.4), 0, 60);
      if (slow > 34 && density > 0.5) { density *= 0.78; slow = 0; sharpen(); }
    }
    // The platforms take on the colour of the sky, a few times a second is plenty.
    if (now - tinted > 160 && (moved || light !== skies[i])) { tinted = now; tint(lightAt(at), i, next); }

    /* the map and the announcements */
    routeFill.style.transform = `scaleX(${((i + (t ? travelled(t) : 0)) / last).toFixed(4)})`;
    hint.classList.toggle("gone", shown > H * 0.1);
    if (t > 0.04 && greetUntil) { greetUntil = 0; sayEl.classList.remove("on"); }
    const name = (k) => route[k].getAttribute("aria-label");
    announce(!t ? (i ? name(i) : "Departs when you scroll") : inside ? "After hours" : i === 0 && t < 0.8 ? "Not stopping before 2019" : `Next stop: ${name(next)}`);
    stale = intro < 1;
  }
  let light = null;
  const css = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;
  function tint(now, ...near) {
    light = now;
    near.forEach((k) => {
      platforms[k].style.setProperty("--land", css(now.land));
      platforms[k].style.setProperty("--low", css(now.low));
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
  const go = (i, smoothly = true) => scrollTo({ top: spotOf(clamp(i, 0, last)), behavior: smoothly ? "smooth" : "instant" });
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
    if (W && i >= 0 && i !== active) go(i);
    else if (W && turns && i > 0) {
      const inShow = Boolean(event.target.closest(".show"));
      if (inShow !== Boolean(stops[i].turned)) scrollTo({ top: top() + starts[i] + dwell[i] * (inShow ? 0.7 : 0.14), behavior: "smooth" });
    }
  });
  stage.addEventListener("scroll", () => W && stage.scrollTo(0, 0));

  document.querySelectorAll("[data-case]").forEach((button) => {
    const dialog = document.getElementById(`case-${button.dataset.case}`);
    button.addEventListener("click", () => {
      dialog.showModal();
      root.classList.add("film-open");
      setTimeout(() => dialog.querySelector(".outcomes")?.classList.add("in"), 300);
    });
    dialog.addEventListener("click", (event) => { if (event.target === dialog || event.target.closest(".case-close")) dialog.close(); });
    dialog.addEventListener("close", () => root.classList.remove("film-open"));
  });

  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Phone browsers fire this whenever their address bar slides away.
      if (W && stage.clientWidth === W && stage.clientHeight === H) return;
      const rode = W > 0;
      const here = rode ? locate(clamp(scrollY - top(), 0, total)) : { i: Math.max(0, nearest()), stay: 0, t: 0 };
      measure();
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
    before = cam = cams[locate(shown).i];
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
  window.__ride = { go: (i) => { go(i, false); shown = clamp(scrollY - top(), 0, total); }, to: (i, t, stay = 0) => { scrollTo({ top: top() + (t ? starts[i] + dwell[i] + spans[i].len * t : starts[i] + dwell[i] * stay), behavior: "instant" }); shown = clamp(scrollY - top(), 0, total); }, count: stops.length, at: () => ({ ...locate(shown), active, pose, speed: Number(speed.toFixed(1)), density, playing }) };
})();
