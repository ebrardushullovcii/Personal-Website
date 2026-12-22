/* The companion: a small illustrated Ebrar who lives on this page.

   Five rules keep him believable:
   1. He always stands on something real: an orb on the section rail, or the top edge of a card.
   2. On a card he belongs to the page. He is positioned in document space, so the browser scrolls
      him together with the card and he slides under the header with it. Nothing chases the scroll.
   3. He never crosses text. If the way is clear he hops. If it is not, he drops out of sight and
      climbs up from behind the next card.
   4. Direction decides the vehicle. What falls goes down, what climbs goes up.
   5. He waits while you scroll, turns up once you stop, and calms down while you read.

   Behaviour is written as generators: every `yield` is one frame, and replacing the running
   script cancels everything it was doing. Props that no script touched this frame vanish on their
   own, so an interrupted trick can never leave an umbrella behind. */
(() => {
  const layer = document.querySelector("[data-companion]");
  if (!layer) return;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const actor = $(".companion", layer);
  const clipEl = $(".cp-clip", layer);
  const bodyEl = $(".cp-body", layer);
  const spriteEl = $(".cp-sprite", layer);
  const gazeEl = $(".cp-gaze", layer);
  const shadowEl = $(".cp-shadow", layer);
  const backEl = $(".cp-back", layer);
  const frontEl = $(".cp-front", layer);
  const fxEl = $(".cp-fx", layer);
  const hit = $(".cp-hit", layer);
  const statusEl = $(".cp-status", layer);
  const header = $(".site-header");
  const orbs = [...document.querySelectorAll(".dotnav a")];

  const params = new URLSearchParams(location.search);
  const LAB = params.get("lab") === "1";
  const SNAPSHOT = params.get("snapshot") === "1";
  const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 861px)");
  const canHover = matchMedia("(hover: hover)");

  /* ---------- sprites: one sheet, same order as scripts/make-companion-sheet.mjs ---------- */
  const POSES = [
    "rest", "crouch", "launch", "tuck", "land", "wave", "sit-dangle",
    "look-left", "look-right", "look-down", "grab", "compress", "push", "recover",
    "recoil", "dodge", "swat", "kick", "ouch", "surprise", "release",
    "typing-a", "typing-b", "inspect", "blaster-aim", "blaster-fire", "popcorn-watch", "popcorn-munch",
    "sleep", "yuna-pet", "wings", "balloon", "balloon-pull", "balloon-arrive",
  ];
  const COLS = 7;
  const ROWS = 5;
  const SHEET = `/assets/companion/sheet.webp?v=${layer.dataset.v || "1"}`;
  // Measured distance between the lowest visible pixel and the bottom of the frame, so feet touch the ground.
  const FOOT_GAP = { "blaster-aim": 2, "blaster-fire": 2, inspect: 2, sleep: 2, "yuna-pet": 2, "popcorn-watch": 1, "popcorn-munch": 1 };
  const SIT = 16; // how far the legs hang over the edge when he sits
  const TALL = 68; // feet to hair

  /* ---------- small maths ---------- */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const easeIn = (t) => t * t;
  const easeOut = (t) => 1 - (1 - t) * (1 - t);
  const arc = (t) => Math.sin(clamp(t, 0, 1) * Math.PI);
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  /* ---------- clock (the Lab can slow it down or stop it) ---------- */
  let speed = 1;
  let paused = false;
  let clock = 0;
  let lastReal = 0;
  let stamp = 0;
  let raf = 0;

  /* ---------- him ---------- */
  const B = {
    space: "rail", x: 0, y: 0, // the point under his feet, in viewport ("rail") or document ("page") space
    pose: "rest", flip: 1, rot: 0, spin: 0, ox: 0, lift: 0, depth: 0,
    behind: false, hidden: true, alpha: 1, wipe: 0,
  };
  const S = { mode: "off", anchor: null, orb: 0, want: 0, from: "top", since: 0, visits: {} };
  const busy = () => ["move", "drag", "fall", "ride"].includes(S.mode);
  const live = () => !calmMotion.matches && !SNAPSHOT;
  const size = () => (wide.matches ? 1 : innerWidth < 350 ? 0.8 : 0.88);
  const headerH = () => header?.offsetHeight || 0;
  const railReady = () => wide.matches && innerHeight > 460 && orbs.length > 0;

  /* ---------- weight: one spring squashes and stretches him ---------- */
  let squash = 0;
  let squashV = 0;
  const jolt = (force) => { squashV += force; };
  const settleSpring = (dt) => {
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(8, left);
      squashV += (-0.00056 * squash - 0.0196 * squashV) * h;
      squash += squashV * h;
    }
    squash = clamp(squash, -0.22, 0.3);
  };

  /* ==========================================================================
     Props and effects
     ========================================================================== */
  const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
  // [markup, origin x, origin y, layer]. The origin is the point that gets placed: a grip, a deck, a wheelbase.
  const PROPS = {
    umbrella: [svg(78, 68, '<path d="M6 34C12 6 66 6 72 34Q61 28 50 34Q39 28 28 34Q17 28 6 34Z" fill="#1a1a22" stroke="#ffb454" stroke-width="1.8"/><path d="M28 34C31 11 47 11 50 34Q39 28 28 34Z" fill="#2c2834" stroke="#ffcd85" stroke-width="1.1"/><path d="M39 8V59" stroke="#e4c586" stroke-width="2.1" stroke-linecap="round"/><path d="M39 59C39 65 31 65 31 60" fill="none" stroke="#ffb454" stroke-width="2.3" stroke-linecap="round"/>'), 39, 58, "back"],
    chute: [svg(96, 86, '<path d="M8 38C12 6 84 6 88 38Q78 32 68 38Q58 32 48 38Q38 32 28 38Q18 32 8 38Z" fill="#1a1a22" stroke="#ffb454" stroke-width="1.8"/><path d="M28 38C31 10 65 10 68 38Q58 32 48 38Q38 32 28 38Z" fill="#ffb454"/><path d="M42 38C44 13 52 13 54 38Q48 34 42 38Z" fill="#fff2cc"/><path d="M12 36 43 81M30 36 46 81M66 36 50 81M84 36 53 81" stroke="#e4c586" stroke-width="1.25"/><rect x="41" y="79" width="14" height="4" rx="2" fill="#ffb454" stroke="#3a2810" stroke-width=".8"/>'), 48, 81, "back"],
    balloon: [svg(24, 44, '<path d="M12 27V43" stroke="#d4ac64" stroke-width="1.2"/><ellipse cx="12" cy="13" rx="10" ry="12.5" fill="#e9a43e"/><ellipse cx="9" cy="8.5" rx="3.6" ry="4.6" fill="#fff0c0" opacity=".75"/><path d="m9.5 26 2.5-2 2.5 2z" fill="#b37c2b"/>'), 12, 43, "front"],
    plane: [svg(52, 20, '<path fill="#eec878" d="M1 5 51 1 29 19 19 10Z"/><path fill="#fff0c1" d="M1 5 51 1 19 10Z"/><path fill="none" stroke="#b5843e" stroke-width="1" d="m19 10 32-9-22 18"/>'), 25, 6, "front"],
    skate: [svg(56, 17, '<rect x="3" y="4" width="50" height="5" rx="2.5" fill="#463222" stroke="#ffb454" stroke-width="1.3"/><path d="M12 6.5H44" stroke="#ffcd85" stroke-width="1" opacity=".7"/><circle cx="14" cy="12.6" r="3.2" fill="#f2efe9" stroke="#221e1a"/><circle cx="42" cy="12.6" r="3.2" fill="#f2efe9" stroke="#221e1a"/>'), 28, 4, "front"],
    hover: [svg(64, 22, '<ellipse cx="32" cy="17" rx="22" ry="4" fill="rgba(127,224,176,.34)"/><path d="M8 9Q32 4 56 9 60 11 55 13 32 16 9 13 4 11 8 9Z" fill="#1d1e26" stroke="#7fe0b0" stroke-width="1.5"/><path d="M16 10.5H48" stroke="#ffb454" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="14.5" r="2.6" fill="#7fe0b0"/><circle cx="48" cy="14.5" r="2.6" fill="#7fe0b0"/>'), 32, 7, "front"],
    pogo: [svg(32, 58, '<rect x="4" y="3" width="24" height="4.5" rx="2.2" fill="#ffb454" stroke="#3a2810" stroke-width=".9"/><path d="M16 7.5V33" stroke="#e4ded4" stroke-width="3.4" stroke-linecap="round"/><rect x="7" y="29" width="18" height="4" rx="2" fill="#ffb454" stroke="#3a2810" stroke-width=".9"/><path d="M11.5 34 20.5 37.5 11.5 41 20.5 44.5 11.5 48 16 51.5" fill="none" stroke="#ffb454" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="51.5" width="10" height="5" rx="2.5" fill="#f5f1ea" stroke="#3a2810" stroke-width=".9"/>'), 16, 56, "front"],
    tramp: [svg(52, 18, '<path d="M8 9 5 17M44 9l3 8M26 12v5" stroke="#a69c8f" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="26" cy="7" rx="23" ry="5" fill="#1e1e26" stroke="#ffb454" stroke-width="1.6"/><ellipse cx="26" cy="7" rx="15" ry="2.8" fill="#ffb454" opacity=".25"/>'), 26, 17, "back"],
    jetpack: [svg(46, 48, '<g class="cp-flames"><path d="M7 27q4 15 0 19-5-4 0-19z" fill="#ff8a3c"/><path d="M39 27q5 15 0 19-4-4 0-19z" fill="#ff8a3c"/><path d="M7 27q2 8 0 11-2-3 0-11zM39 27q2 8 0 11-2-3 0-11z" fill="#fff0be"/></g><path d="M12 8h22" stroke="#6c665e" stroke-width="3"/><rect x="1.5" y="1.5" width="12" height="23" rx="5" fill="#3a3a44" stroke="#ffb454" stroke-width="1.4"/><rect x="32.5" y="1.5" width="12" height="23" rx="5" fill="#3a3a44" stroke="#ffb454" stroke-width="1.4"/><path d="M4 25h7l-1.5 3h-4zM35 25h7l-1.5 3h-4z" fill="#c89246"/>'), 23, 14, "back"],
    ufo: [svg(84, 148, '<defs><linearGradient id="cpBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe0b0" stop-opacity=".55"/><stop offset=".55" stop-color="#ffb454" stop-opacity=".22"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></linearGradient></defs><path class="cp-beam" d="M28 32H56L76 144H8Z" fill="url(#cpBeam)"/><path d="M26 22C28 8 56 8 58 22Z" fill="#1c3a30" stroke="#7fe0b0" stroke-width="1.4"/><ellipse cx="42" cy="24" rx="30" ry="8.5" fill="#22232c" stroke="#ffb454" stroke-width="1.5"/><circle cx="24" cy="24" r="2.2" fill="#ffcd85"/><circle cx="42" cy="26" r="2.4" fill="#7fe0b0"/><circle cx="60" cy="24" r="2.2" fill="#ffcd85"/>'), 42, 32, "back"],
    comet: [svg(90, 40, '<defs><linearGradient id="cpComet"><stop offset="0" stop-color="#fff8d6" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb454" stop-opacity=".55"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></linearGradient></defs><path d="M10 20Q14 2 88 20 14 38 10 20Z" fill="url(#cpComet)"/>'), 20, 20, "back"],
    cloud: [svg(58, 28, '<path d="M14 24H44C51 24 54 19 52 14 50 9 44 8 40 10 38 4 28 3 23 8 17 6 10 10 10 16 6 17 6 24 14 24Z" fill="#e8e4dc" stroke="#ffcd85" stroke-width="1.2"/>'), 29, 9, "front"],
    star: [svg(22, 22, '<path d="M11 1 13.9 7.6 21 8.3 15.6 13 17.3 20 11 16.2 4.7 20 6.4 13 1 8.3 8.1 7.6Z" fill="#ffd27a" stroke="#fff0be" stroke-width=".8" stroke-linejoin="round"/>'), 11, 7, "front"],
    cannon: [svg(60, 44, '<g class="cp-barrel"><circle class="cp-flash" cx="2" cy="22" r="13" fill="#ffd98a" opacity="0"/><path d="M12 13 42 15C46 15.500 48 18 48 22 48 26 46 28.500 42 29L12 31Z" fill="#23232c" stroke="#ffb454" stroke-width="1.5"/><rect x="6" y="11" width="7" height="22" rx="2.500" fill="#e5a342" stroke="#fff0c1"/></g><path d="M24 31H42L45 38H21Z" fill="#3a2c1e" stroke="#c89246" stroke-width="1.2"/><circle cx="33" cy="34" r="7.500" fill="#27211a" stroke="#ffcd85" stroke-width="1.6"/><circle cx="33" cy="34" r="2.500" fill="#ffb454"/>'), 33, 42, "front"],
    sling: [svg(84, 64, '<path d="M42 63V38M42 38 6 10M42 38 78 10" fill="none" stroke="#6b4523" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 62V38M42 38 6 10M42 38 78 10" fill="none" stroke="#c89246" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="6" cy="10" r="4" fill="#ffb454" stroke="#3a2810"/><circle cx="78" cy="10" r="4" fill="#ffb454" stroke="#3a2810"/>'), 42, 63, "back"],
    portal: [svg(34, 88, '<ellipse cx="17" cy="44" rx="14" ry="41" fill="#17151d" stroke="var(--c,#f2d99e)" stroke-width="3"/><ellipse cx="17" cy="44" rx="8" ry="31" fill="none" stroke="var(--c,#f2d99e)" stroke-width="1" opacity=".35"/>'), 17, 84, "back"],
    brazier: [svg(38, 26, '<path d="M11 19 8 25M27 19l3 6" stroke="#969088" stroke-width="1.6" stroke-linecap="round"/><path d="M5 10H33L29 19H9Z" fill="#26262e" stroke="#969088" stroke-width="1.2"/><ellipse cx="19" cy="10" rx="13" ry="3.2" fill="#ff7438"/><ellipse cx="19" cy="9.500" rx="8" ry="1.800" fill="#ffd97d"/>'), 19, 25, "front"],
    bug: [svg(20, 14, '<path d="M4 9 1 12M8 10 7 13M12 10l1 3M16 9l3 3M15 4l3-3M13 3l1-3" stroke="#ff7b72" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="9" cy="7" rx="7" ry="4.600" fill="#ff7b72"/><circle cx="15.500" cy="6" r="2.700" fill="#c94f49"/><path d="M8 3v8" stroke="#a83d38" stroke-width="1"/>'), 10, 13, "front"],
    ball: ['<i class="cp-ball"></i>', 5, 5, "front"],
    scan: ['<i class="cp-scan"></i>', 34, 1, "front"],
    mark: ['<i class="cp-landing"></i>', 23, 1, "front"],
  };
  const props = new Map();
  // Place a prop for this frame. `world: true` means the coordinates are on the page, not relative to him.
  function prop(name, { key = "", x = 0, y = 0, rot = 0, s = 1, sx = 1, sy = 1, a = 1, world = false } = {}) {
    const id = name + key;
    let item = props.get(id);
    if (!item) {
      const [markup, ox, oy, where] = PROPS[name];
      const el = document.createElement("span");
      el.className = `cp-prop cp-${name}`;
      el.innerHTML = markup;
      el.style.transformOrigin = `${ox}px ${oy}px`;
      (where === "back" ? backEl : frontEl).append(el);
      item = { el, ox, oy };
      props.set(id, item);
    }
    const k = size();
    const px = world ? (x - B.x) / k : x;
    const py = world ? (y - B.y) / k : y;
    item.stamp = stamp;
    item.el.style.opacity = String(clamp(a, 0, 1));
    item.el.style.transform = `translate(${(px - item.ox).toFixed(2)}px, ${(py - item.oy).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${(s * sx).toFixed(3)}, ${(s * sy).toFixed(3)})`;
    return item.el;
  }
  const NS = "http://www.w3.org/2000/svg";
  const wireSvg = document.createElementNS(NS, "svg");
  wireSvg.setAttribute("class", "cp-wires");
  const wires = {};
  function wire(name, d, { a = 1, color = "#e4c586", width = 1.4, hook } = {}) {
    let item = wires[name];
    if (!item) {
      if (!wireSvg.isConnected) backEl.prepend(wireSvg);
      const path = document.createElementNS(NS, "path");
      const knob = document.createElementNS(NS, "circle");
      knob.setAttribute("r", "3.4");
      wireSvg.append(path, knob);
      item = wires[name] = { path, knob };
    }
    item.stamp = stamp;
    item.path.setAttribute("d", d);
    item.path.setAttribute("style", `stroke:${color};stroke-width:${width};opacity:${clamp(a, 0, 1)}`);
    item.knob.setAttribute("style", `opacity:${hook ? clamp(a, 0, 1) : 0}`);
    if (hook) {
      item.knob.setAttribute("cx", hook[0]);
      item.knob.setAttribute("cy", hook[1]);
    }
  }
  function dropStaleProps() {
    for (const item of props.values()) if (item.stamp !== stamp) item.el.style.opacity = "0";
    for (const item of Object.values(wires)) {
      if (item.stamp === stamp) continue;
      item.path.style.opacity = "0";
      item.knob.style.opacity = "0";
    }
  }

  // Short-lived effects, in his coordinate space: x to the right, y up is negative, 0,0 at his feet.
  function fx(className, text, x, y, frames, ms, style) {
    if (!live()) return;
    const el = document.createElement("span");
    el.className = `cp-f ${className}`;
    if (text) el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (style) Object.assign(el.style, style);
    fxEl.append(el);
    el.animate(frames, { duration: Math.max(80, ms / speed), easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }).onfinish = () => el.remove();
  }
  const float = (dx, dy, { from = 0.6, to = 0.9 } = {}) => [
    { opacity: 0, transform: `translate(0,6px) scale(${from})` },
    { opacity: 1, transform: `translate(${dx * 0.5}px,${dy * 0.5}px) scale(1.06)`, offset: 0.4 },
    { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(${to})` },
  ];
  const sparkles = (count = 2, color = "#ffcd85") => {
    for (let i = 0; i < count; i += 1) fx("cp-glyph", "✦", (i % 2 ? 1 : -1) * rand(27, 40), rand(-84, -70), float(0, -30), 900 + i * 150, { color });
  };
  const burst = (count = 5, x = 0, y = -4, color = "#ffd27a", reach = 26) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.PI + (Math.PI * (i + 0.5)) / count + rand(-0.2, 0.2);
      fx("cp-mote", "", x, y, [
        { opacity: 1, transform: "translate(0,0) scale(1)" },
        { opacity: 0, transform: `translate(${Math.cos(angle) * reach}px,${Math.sin(angle) * reach * 0.8}px) scale(.2)` },
      ], 420, { background: color });
    }
  };
  const mote = (x, y, dx, dy, color = "#7fe0b0") => fx("cp-mote", "", x, y, float(dx, dy, { from: 1, to: 0.3 }), 620, { background: color });
  const tick_ = (text = "✓") => fx("cp-glyph cp-mono", text, rand(26, 36), -72, float(4, -34), 950, { color: "#7fe0b0" });
  const chip = (text, x = -44) => fx("cp-chip", text, x, -84, float(0, -26, { from: 0.8, to: 0.95 }), 1250);
  const zzz = () => fx("cp-glyph cp-mono", "z", 16, -60, float(18, -36, { to: 1.25 }), 1700, { color: "#ffcd85" });
  const smoke = (x, y) => {
    for (let i = 0; i < 3; i += 1) fx("cp-smoke", "", x - 8 + i * 8, y, [
      { opacity: 0, transform: "scale(.5)" },
      { opacity: 0.6, transform: `translate(${(i - 1) * 8}px,-24px) scale(1.4)`, offset: 0.5 },
      { opacity: 0, transform: `translate(${(i - 1) * 14}px,-56px) scale(2.1)` },
    ], 1400 + i * 160);
  };
  const confetti = (count = 16) => {
    const colors = ["#ffb454", "#7fe0b0", "#f2efe9", "#ff7b72", "#9bb4dc"];
    for (let i = 0; i < count; i += 1) {
      const spread = -56 + (112 * i) / (count - 1) + rand(-7, 7);
      const peak = rand(-108, -62);
      const turn = (Math.random() > 0.5 ? 1 : -1) * rand(240, 500);
      fx("cp-confetti", "", rand(-5, 5), -48, [
        { opacity: 1, transform: "translate(0,0) rotate(0) scale(.7)" },
        { opacity: 1, transform: `translate(${spread * 0.65}px,${peak}px) rotate(${turn * 0.45}deg) scale(1.1)`, offset: 0.36 },
        { opacity: 0, transform: `translate(${spread * 1.12}px,${rand(20, 54)}px) rotate(${turn}deg) scale(.7)` },
      ], rand(1250, 1600), { background: colors[i % colors.length] });
    }
  };
  // The muzzle sits where the painted barrel ends. The shot goes down and left, into the game on the card.
  const shoot = (big = false) => {
    const reach = big ? 220 : 170;
    fx("cp-muzzle", "", -27, -57, [
      { opacity: 1, transform: "translate(-50%,-50%) scale(.45)" },
      { opacity: 1, transform: `translate(-50%,-50%) scale(${big ? 1.7 : 1.25})`, offset: 0.32 },
      { opacity: 0, transform: "translate(-50%,-50%) scale(2)" },
    ], 260);
    fx("cp-tracer", "", -27 - reach, -58, [
      { opacity: 0.95, transform: "rotate(-26deg) translateX(22px) scaleX(.24)" },
      { opacity: 1, transform: "rotate(-26deg) translateX(-28px) scaleX(1)", offset: 0.38 },
      { opacity: 0, transform: "rotate(-26deg) translateX(-115px) scaleX(.42)" },
    ], 310, { width: `${reach}px` });
    jolt(big ? -0.002 : -0.0012);
  };

  // One short line, only where there is room for it.
  let bubble = null;
  function say(text, ms = 2300) {
    bubble?.remove();
    const el = document.createElement("span");
    el.className = "cp-say";
    el.textContent = text;
    frontEl.append(el);
    const at = onScreen();
    const k = size();
    const w = el.offsetWidth * k;
    const boxes = textBoxes();
    // Above his head if there is sky, otherwise beside it, otherwise he keeps it to himself.
    const fits = (x, top, bottom) => x > 8 && x + w < innerWidth - 8 && at.y - top * k > headerH() + 6 && !boxes.some((r) => r.right > x && r.left < x + w && r.bottom > at.y - top * k && r.top < at.y - bottom * k);
    const place = [
      ["is-right", at.x + 14 * k, 114, 78],
      ["is-left", at.x - 14 * k - w, 114, 78],
      ["is-right is-low", at.x + 36 * k, 62, 26],
      ["is-left is-low", at.x - 40 * k - w, 62, 26],
    ].find(([, x, top, bottom]) => fits(x, top, bottom));
    if (!place) return el.remove();
    el.className += ` ${place[0]}`;
    bubble = el;
    el.animate([{ opacity: 0, transform: "translateY(6px) scale(.86)" }, { opacity: 1, transform: "none" }], { duration: 320 / speed, easing: "cubic-bezier(.2,1.5,.4,1)", fill: "both" });
    setTimeout(() => {
      el.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-5px)" }], { duration: 220, fill: "both" }).onfinish = () => el.remove();
      if (bubble === el) bubble = null;
    }, ms / speed);
  }

  /* ==========================================================================
     Where things are
     ========================================================================== */
  const railX = () => {
    const r = orbs[0].getBoundingClientRect();
    return r.left + r.width / 2;
  };
  const orbY = (i) => {
    const r = orbs[clamp(i, 0, orbs.length - 1)].getBoundingClientRect();
    return r.top + r.height / 2 - 10;
  };
  const spotX = (rect, [side, dx]) => (side === "left" ? rect.left + dx : side === "right" ? rect.right - dx : rect.left + rect.width / 2 + dx);
  // The hero cards are tilted, so their top edge is not level. Two invisible corners tell us where it runs.
  function edgeAt(el, rect, x) {
    if (!el.matches(".shot-card")) return rect.top;
    let corners = el.querySelectorAll(":scope > .cp-corner");
    if (corners.length < 2) {
      for (const side of ["left", "right"]) {
        const c = document.createElement("i");
        c.className = "cp-corner";
        c.style[side] = "0";
        el.append(c);
      }
      corners = el.querySelectorAll(":scope > .cp-corner");
    }
    const [l, r] = [...corners].map((c) => c.getBoundingClientRect());
    return mix(l.top, r.top, clamp((x - l.left) / Math.max(1, r.left - l.left), 0, 1));
  }
  // The point under his feet for an anchor, in that anchor's own space.
  function pointOf(anchor) {
    if (anchor.orb !== undefined) return { x: railX(), y: orbY(anchor.orb), space: "rail" };
    const rect = anchor.el.getBoundingClientRect();
    const x = spotX(rect, anchor.spot);
    return { x: x + scrollX, y: edgeAt(anchor.el, rect, x) + (anchor.inset ?? 1) + scrollY, space: "page" };
  }
  const onScreen = (p = B) => (p.space === "page" ? { x: p.x - scrollX, y: p.y - scrollY } : { x: p.x, y: p.y });
  function toSpace(space) {
    if (B.space === space) return;
    const dir = space === "page" ? 1 : -1;
    B.x += scrollX * dir;
    B.y += scrollY * dir;
    B.space = space;
  }

  const range = document.createRange();
  function textBoxes() {
    const out = [];
    for (const el of document.querySelectorAll("main :is(h1,h2,h3,h4,p,li,dt,dd,button,figcaption,.btn,.textlink,.path-step,.mini)")) {
      const box = el.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) if (r.width > 3 && r.height > 3) out.push(r);
    }
    return out;
  }
  // Is there room for him to stand at this point, without covering words or leaving the screen?
  function roomAt(x, y, boxes) {
    const k = size();
    if (x - 30 * k < 2 || x + 30 * k > innerWidth - 2) return false;
    return !boxes.some((r) => r.right > x - 25 * k && r.left < x + 25 * k && r.bottom > y - TALL * k && r.top < y - 5);
  }

  /* ==========================================================================
     Acting: small reusable beats
     ========================================================================== */
  function* wait(ms, each) {
    const from = clock;
    for (;;) {
      const t = clock - from;
      if (t >= ms) return;
      if (each?.(t / ms, t) === true) return; // a beat can end itself early
      yield;
    }
  }
  function* hold(pose, ms, each) {
    B.pose = pose;
    yield* wait(ms, each);
  }
  const straighten = () => {
    B.rot = 0;
    B.spin = 0;
    B.ox = 0;
    B.lift = 0;
    B.depth = 0;
    B.behind = false;
    B.alpha = 1;
    B.wipe = 0;
  };
  // The surface answers when he lands on it.
  function thud(force = 1) {
    const anchor = S.anchor;
    if (!anchor) return;
    const spring = { duration: 380 / speed, easing: "cubic-bezier(.3,1.6,.5,1)" };
    if (anchor.orb !== undefined) $(".dot", orbs[anchor.orb])?.animate([{ scale: "1 1" }, { scale: `${1 + 0.24 * force} ${1 - 0.2 * force}`, offset: 0.28 }, { scale: "1 1" }], spring);
    else anchor.el.animate([{ translate: "0 0" }, { translate: `0 ${2.6 * force}px`, offset: 0.28 }, { translate: "0 0" }], spring);
  }
  function* land(force = 1) {
    straighten();
    B.pose = "land";
    jolt(0.0034 * force);
    thud(Math.min(1.3, force));
    yield* wait(120 + 50 * force);
    if (force > 1.15) yield* hold("recover", 170);
    B.pose = "rest";
    jolt(-0.0008);
  }
  function* sitDown() {
    if (B.pose === "sit-dangle") return;
    yield* wait(240, (q) => {
      B.pose = q < 0.42 ? "crouch" : "sit-dangle";
      B.lift = 9 * arc(q * 1.15) - SIT * smooth(q);
    });
    B.pose = "sit-dangle";
    B.lift = -SIT;
    jolt(0.0012);
  }
  function* standUp() {
    if (B.pose !== "sit-dangle") return;
    yield* wait(230, (q) => {
      B.pose = q < 0.25 ? "sit-dangle" : q < 0.8 ? "launch" : "land";
      B.rot = 0;
      B.lift = mix(-SIT, 0, smooth(q)) + 12 * arc(q);
    });
    B.lift = 0;
    B.pose = "rest";
    jolt(0.0014);
  }
  const swing = () => {
    B.lift = -SIT;
    B.rot = 1.25 * Math.sin(clock / 640);
  };
  function* greet(ms = 1200) {
    yield* standUp();
    yield* hold("wave", ms, (q, t) => { B.rot = 2.2 * Math.sin(t / 120) * arc(q); });
    B.rot = 0;
  }
  function* type(ms, each) {
    yield* standUp();
    yield* wait(ms, (q, t) => {
      B.pose = Math.floor(t / 310) % 2 ? "typing-a" : "typing-b";
      return each?.(q, t);
    });
  }
  // A shower pattern: up and over his head, then a quick low pass between the hands.
  const juggle = (t) => {
    for (let i = 0; i < 3; i += 1) {
      const u = (t / 980 + i / 3) % 1;
      const high = u < 0.74;
      const p = high ? u / 0.74 : (u - 0.74) / 0.26;
      prop("ball", { key: i, x: high ? mix(-22, 22, p) : mix(22, -22, p), y: high ? -41 - 236 * p * (1 - p) : -35 + 5 * arc(p) });
    }
    B.pose = Math.floor(t / 490) % 2 ? "launch" : "wave";
    B.rot = 2 * Math.sin(t / 310);
  };
  function* nap(until) {
    yield* standUp();
    B.pose = "sleep";
    jolt(0.0016);
    let last = -900;
    const from = clock;
    while (!until()) {
      const t = clock - from;
      if (t - last > 1800) {
        last = t;
        zzz();
      }
      B.rot = 1.2 * Math.sin(t / 1300);
      yield;
    }
    B.rot = 0;
    jolt(-0.004);
    yield* hold("recoil", 460, (q) => { B.lift = 12 * arc(q * 1.6); });
    B.lift = 0;
    B.pose = "rest";
  }

  /* ==========================================================================
     Getting from A to B
     ========================================================================== */
  const G = 0.0027; // px per ms²

  // A real jump: constant sideways speed, gravity does the rest.
  function* leap(to, { above = 30, flips = 0 } = {}) {
    yield* standUp();
    yield* hold("crouch", 110, (q) => { squash = 0.12 * smooth(q); });
    const target = pointOf(to);
    toSpace(target.space);
    S.anchor = null;
    const from = { x: B.x, y: B.y };
    const apex = Math.min(from.y, target.y) - above;
    const v0 = Math.sqrt(2 * G * (from.y - apex));
    const T = v0 / G + Math.sqrt((2 * (target.y - apex)) / G);
    jolt(-0.005);
    const dir = Math.sign(target.x - from.x) || 1;
    yield* wait(T, (q, t) => {
      const now = pointOf(to); // the target may be moving, like a card being dealt
      B.x = mix(from.x, now.x, q);
      B.y = from.y - v0 * t + (G * t * t) / 2 + (now.y - target.y) * q;
      B.pose = q < 0.24 ? "launch" : q < 0.8 ? "tuck" : "launch";
      B.rot = q < 0.24 || q > 0.8 ? 5 * dir * arc(q * 2) : 0;
      B.spin = flips ? 360 * flips * dir * smooth(clamp((q - 0.18) / 0.62, 0, 1)) : 0;
    });
    S.anchor = to;
    const p = pointOf(to);
    B.x = p.x;
    B.y = p.y;
    yield* land(clamp((target.y - apex) / 150, 0.75, 1.3));
  }

  // From behind a card: eyes first, a look around, then up and over the edge.
  function* popUp(to) {
    const p = pointOf(to);
    straighten();
    B.space = p.space;
    B.x = p.x;
    B.y = p.y;
    B.flip = 1;
    S.anchor = to;
    B.behind = true;
    B.depth = 76;
    B.hidden = false;
    B.pose = "rest";
    yield* wait(300, (q) => { B.depth = mix(76, 39, easeOut(q)) - 5 * arc(q); });
    const first = pointer.seen && pointer.x < onScreen().x ? "look-left" : "look-right";
    yield* hold(first, 210, () => { B.depth = 39; });
    yield* hold(first === "look-left" ? "look-right" : "look-left", 190);
    yield* hold("rest", 100, (q) => { B.depth = mix(39, 56, easeIn(q)); });
    const start = 56;
    const over = 26;
    const v0 = Math.sqrt(2 * G * (start + over));
    const T = v0 / G + Math.sqrt((2 * over) / G);
    jolt(-0.005);
    B.pose = "launch";
    yield* wait(T, (q, t) => {
      const h = v0 * t - (G * t * t) / 2 - start;
      B.depth = Math.max(0, -h);
      B.lift = Math.max(0, h);
      if (h >= 0) B.behind = false;
      B.rot = -4 * arc(q);
    });
    yield* land(0.85);
  }
  function* duck() {
    yield* standUp();
    yield* hold("crouch", 90, (q) => { squash = 0.1 * smooth(q); });
    B.pose = "launch";
    yield* wait(130, (q) => { B.lift = 14 * easeOut(q); });
    B.behind = true;
    yield* wait(210, (q) => {
      B.lift = 14 * (1 - q);
      B.depth = 80 * easeIn(q);
    });
    B.hidden = true;
  }
  // Off the rail and out through the bottom of the window, clear of every paragraph.
  function* dive() {
    yield* standUp();
    yield* hold("crouch", 100, (q) => { squash = 0.12 * smooth(q); });
    toSpace("rail");
    S.anchor = null;
    const from = { x: B.x, y: B.y };
    jolt(-0.004);
    let t = 0;
    let last = clock;
    while (B.y < innerHeight + 90) {
      t += clock - last;
      last = clock;
      B.x = from.x - 14 * Math.min(1, t / 420);
      B.y = from.y - 0.62 * t + 0.0024 * t * t;
      B.pose = t < 170 ? "launch" : "tuck";
      B.spin = -clamp((t - 170) * 0.62, 0, 360);
      yield;
    }
    B.hidden = true;
  }

  // Where his raised fist is while he hangs from something ("grab" is painted with one arm up).
  function fist(rot = 0, flip = 1, lift = 0) {
    const r = (rot * Math.PI) / 180;
    const x = 30.2 * flip;
    const y = -64.8;
    return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r) - lift };
  }

  /* ---------- along the rail. a and b are the heights he leaves and reaches ---------- */
  const place = (dx, y) => {
    B.x = railX() + dx;
    B.y = y;
  };
  const coil = function* (ms = 110) {
    yield* hold("crouch", ms, (q) => { squash = 0.13 * smooth(q); });
    jolt(-0.004);
  };
  // Things that carry him open at the start and fold away at the end.
  const openClose = (q, { enter }, rise = 0.12, fall = 0.14) => Math.min(enter ? 1 : clamp(q / rise, 0, 1), clamp((1 - q) / fall, 0, 1));

  const MOVES = {
    hop: {
      label: "Hop", dir: "both", max: 150,
      *go(a, b) {
        yield* coil();
        const apex = Math.min(a, b) - 26;
        const g = 0.003;
        const v0 = Math.sqrt(2 * g * (a - apex));
        yield* wait(v0 / g + Math.sqrt((2 * (b - apex)) / g), (q, t) => {
          place(-15 * arc(q), a - v0 * t + (g * t * t) / 2);
          B.pose = q < 0.26 ? "launch" : q < 0.8 ? "tuck" : "launch";
          B.rot = -4 * arc(q);
        });
      },
    },
    flip: {
      label: "Somersault", dir: "both", min: 60, max: 290,
      *go(a, b) {
        yield* coil(130);
        const apex = Math.min(a, b) - 46;
        const g = 0.0027;
        const v0 = Math.sqrt(2 * g * (a - apex));
        yield* wait(v0 / g + Math.sqrt((2 * (b - apex)) / g), (q, t) => {
          place(-22 * arc(q), a - v0 * t + (g * t * t) / 2);
          B.pose = q < 0.2 ? "launch" : q < 0.82 ? "tuck" : "launch";
          B.spin = -360 * smooth(clamp((q - 0.16) / 0.66, 0, 1));
        });
      },
    },
    umbrella: {
      label: "Umbrella", dir: "down", enter: "top",
      *go(a, b, o) {
        if (!o.enter) yield* coil();
        B.flip = -1;
        yield* wait(clamp((b - a) * 5.4, 1200, 2500), (q) => {
          const open = openClose(q, o);
          const sway = Math.sin(q * Math.PI * 3) * (1 - q * 0.6);
          B.pose = q > 0.93 ? "launch" : "grab";
          B.rot = -5 * sway;
          place(-9 - 9 * sway * open, mix(a, b, o.enter ? q : smooth(q)) - 9 * arc(q));
          const f = fist(B.rot, -1);
          prop("umbrella", { x: f.x, y: f.y, rot: B.rot * 0.9, sx: 0.3 + 0.7 * open, sy: 0.6 + 0.4 * open, a: open * 1.6 });
        });
        B.flip = 1;
      },
    },
    parachute: {
      label: "Parachute", dir: "down", enter: "top", min: 60,
      *go(a, b, o) {
        let top = a;
        if (!o.enter) {
          yield* coil(130);
          top = Math.max(headerH() + 150, a - 58);
          yield* wait(330, (q) => {
            place(-16 * easeOut(q), mix(a, top, easeOut(q)));
            B.pose = q < 0.5 ? "launch" : "tuck";
          });
        }
        B.flip = -1;
        yield* wait(clamp((b - top) * 6.2, 1300, 2700), (q) => {
          const open = Math.min(o.enter ? 1 : smooth(clamp(q / 0.14, 0, 1)), clamp((1 - q) / 0.12, 0, 1));
          const sway = Math.sin(q * Math.PI * 2.4) * (1 - q);
          B.pose = q > 0.95 ? "launch" : "grab";
          B.rot = -6 * sway;
          place(mix(o.enter ? -4 : -16, 0, smooth(q)) - 10 * sway - 6 * arc(q), mix(top, b, q));
          const f = fist(B.rot, -1);
          prop("chute", { x: f.x, y: f.y, rot: B.rot, sx: 0.25 + 0.75 * open, sy: 0.35 + 0.65 * open, a: open * 1.8 });
        });
        B.flip = 1;
      },
    },
    "paper-plane": {
      label: "Paper plane", dir: "down", min: 60,
      *go(a, b) {
        yield* wait(200, (q) => {
          place(0, a);
          B.pose = "crouch";
          prop("plane", { x: 0, y: 1, s: smooth(q), a: q * 2 });
        });
        yield* wait(clamp((b - a) * 6, 1100, 2200), (q) => {
          const lean = Math.sin(q * Math.PI * 2);
          place(-20 * arc(q), mix(a, b, smooth(q)) - 8 * arc(q));
          B.rot = 5 * lean;
          B.pose = q < 0.2 || q > 0.82 ? "crouch" : q < 0.6 ? "wave" : "rest";
          prop("plane", { x: 0, y: 1, rot: 6 * lean, a: clamp((1 - q) / 0.08, 0, 1) });
        });
      },
    },
    meteor: {
      label: "Comet dive", dir: "down", enter: "top", min: 60, force: 1.3,
      *go(a, b, o) {
        if (!o.enter) yield* coil(150);
        let sparks = 0;
        yield* wait(clamp((b - a) * 1.5 + 260, 420, 860), (q) => {
          const x = -18 * arc(q);
          const y = o.enter ? mix(a, b, easeIn(q) * 0.7 + q * 0.3) : a - 26 * arc(Math.min(1, q * 2.4)) * (q < 0.42 ? 1 : 0) + (b - a) * q * q;
          place(x, y);
          B.pose = "tuck";
          B.spin = -300 * q;
          prop("comet", { x: 0, y: -24, rot: -90 - 12 * Math.cos(q * Math.PI), s: 0.5 + 0.5 * q, a: q < 0.12 ? q / 0.12 : clamp((1 - q) / 0.07, 0, 1) });
          if (q * 7 > sparks) {
            sparks += 1;
            mote(rand(-8, 8), -46, rand(-6, 6), -30, "#ffd27a");
          }
        });
        burst(8, 0, -2, "#ffb454", 38);
      },
    },
    "rope-slide": {
      label: "Rope slide", dir: "down", enter: "top", min: 60,
      *go(a, b, o) {
        const top = headerH() - 20;
        const reach = -38;
        if (!o.enter) yield* wait(220, (q) => {
          B.pose = "grab";
          place(reach * smooth(q), a - 8 * arc(q));
          const f = fist();
          wire("rope", `M ${f.x} ${top - B.y} V ${mix(top - B.y, 30, q)}`, { a: q });
        });
        yield* wait(clamp((b - a) * 1.9 + 220, 460, 1150), (q) => {
          const e = smooth(q);
          B.pose = "grab";
          B.rot = 4 * Math.sin(q * Math.PI * 3) * (1 - q);
          place(reach, mix(a, b - 12, e));
          const f = fist(B.rot);
          wire("rope", `M ${f.x - 3 * Math.sin(q * 6)} ${top - B.y} L ${f.x} ${f.y} Q ${f.x + 5 * Math.sin(q * 9)} ${f.y + 60} ${f.x} ${b - B.y + 26}`);
        });
        yield* wait(200, (q) => {
          B.pose = "launch";
          B.rot = 0;
          place(mix(reach, 0, q), b - 12 * (1 - q) - 12 * arc(q));
          wire("rope", `M ${-38 + 30 - (B.x - railX())} ${top - B.y} V ${b - B.y + 26}`, { a: 1 - q });
        });
      },
    },
    "rope-climb": {
      label: "Rope climb", dir: "up", enter: "bottom", min: 60,
      *go(a, b, o) {
        const top = Math.max(headerH() - 20, b - 170);
        const reach = -38;
        const rope = (alpha) => {
          const f = fist(B.rot);
          wire("rope", `M ${f.x} ${top - B.y} L ${f.x} ${f.y} Q ${f.x + 6 * Math.sin(clock / 240)} ${f.y + 70} ${f.x} ${Math.max(60, a - B.y + 24)}`, { a: alpha, hook: [f.x, top - B.y] });
        };
        if (!o.enter) yield* wait(230, (q) => {
          B.pose = "grab";
          place(reach * smooth(q), a - 6 * arc(q));
          rope(q);
        });
        const pulls = Math.max(3, Math.round((a - b) / 46));
        yield* wait(clamp(pulls * 310, 1000, 2500), (q) => {
          const step = q * pulls;
          const part = step % 1;
          B.pose = part < 0.5 ? "grab" : "compress";
          B.rot = 2 * Math.sin(step * Math.PI);
          place(reach, mix(a, b - 6, (Math.floor(step) + smooth(part)) / pulls));
          rope(1);
        });
        yield* wait(230, (q) => {
          B.pose = "launch";
          B.rot = 0;
          place(mix(reach, 0, q), b - 6 * (1 - q) - 16 * arc(q));
          wire("rope", `M ${reach + 30 - (B.x - railX())} ${top - B.y} V 60`, { a: 1 - q });
        });
      },
    },
    jetpack: {
      label: "Jetpack", dir: "up", enter: "bottom", min: 60,
      *go(a, b, o) {
        const pack = (thrust, alpha) => prop("jetpack", { x: 0, y: -33 - B.lift, rot: B.rot, a: alpha }).style.setProperty("--thrust", thrust.toFixed(2));
        if (!o.enter) yield* wait(320, (q) => {
          B.pose = "crouch";
          place(rand(-0.7, 0.7) * q, a);
          pack(q * 0.7, q * 2);
        });
        jolt(-0.004);
        let puff = 0;
        yield* wait(clamp((a - b) * 3 + 350, 850, 1700), (q, t) => {
          const lift = o.enter ? easeOut(q) : smooth(q);
          place(-13 * arc(q), mix(a, b - 9, lift));
          B.rot = -7 * arc(q) + 1.5 * Math.sin(t / 60) * (1 - q);
          B.pose = "launch";
          pack(1.15 - 0.6 * q, 1);
          if (t - puff > 120 && q < 0.85) {
            puff = t;
            fx("cp-smoke", "", rand(-18, 6), 2, [{ opacity: 0.55, transform: "scale(.6)" }, { opacity: 0, transform: "translateY(26px) scale(1.7)" }], 520);
          }
        });
        yield* wait(150, (q) => {
          place(0, b - 9 * (1 - easeIn(q)));
          B.rot = 0;
          B.pose = "launch";
          pack(0.15, 1 - q);
        });
      },
    },
    balloon: {
      label: "Balloon", dir: "up", enter: "bottom", min: 60,
      *go(a, b, o) {
        if (!o.enter) yield* coil();
        yield* wait(clamp((a - b) * 5.2, 1300, 2700), (q) => {
          place(-12 * arc(q) + 5 * Math.sin(q * Math.PI * 3) * arc(q), mix(a, b - 10, o.enter ? easeOut(q) : smooth(q)));
          B.rot = -3 * Math.sin(q * Math.PI * 2);
          B.pose = q < 0.86 ? "balloon-pull" : "balloon-arrive";
        });
        const from = clock;
        yield* wait(200, (q) => {
          place(0, b - 10 * (1 - easeIn(q)));
          B.rot = 0;
          B.pose = "release";
          const t = clock - from;
          prop("balloon", { x: -18 + t * 0.012, y: -72 - t * 0.09, rot: 5 });
        });
        interlude(function* () {
          yield* wait(900, (q, t) => prop("balloon", { x: -16 + t * 0.012, y: -90 - t * 0.1, rot: 6 * Math.sin(t / 200), a: 1 - q }));
        });
      },
    },
    grapple: {
      label: "Grappling hook", dir: "up", min: 60,
      *go(a, b) {
        const hook = b - 84;
        B.flip = -1;
        yield* wait(240, (q) => {
          B.pose = "grab";
          place(0, a);
          const f = fist(0, -1);
          const y = mix(f.y, hook - a, easeOut(q));
          wire("line", `M ${f.x} ${f.y} L ${mix(f.x, 0, q)} ${y}`, { color: "#ffcd85", width: 1.8, hook: [mix(f.x, 0, q), y] });
        });
        burst(3, 0, hook - B.y, "#ffcd85", 14);
        jolt(-0.004);
        yield* wait(clamp((a - b) * 2.6 + 420, 680, 1350), (q) => {
          B.pose = q > 0.88 ? "launch" : "grab";
          B.rot = 10 * Math.sin(q * Math.PI * 2) * (1 - q * 0.5);
          const f = fist(B.rot, -1);
          place(-34 * arc(q), mix(a, b, smooth(q)) - 10 * arc(q));
          if (q <= 0.88) wire("line", `M ${f.x} ${f.y} L ${railX() - B.x} ${hook - B.y}`, { color: "#ffcd85", width: 1.8, hook: [railX() - B.x, hook - B.y] });
        });
        B.flip = 1;
      },
    },
    trampoline: {
      label: "Trampoline", dir: "up", min: 60, max: 300,
      *go(a, b) {
        const mat = 11;
        const deck = (dip, alpha = 1) => prop("tramp", { x: railX(), y: a, world: true, sy: 1 - dip, a: alpha });
        yield* wait(180, (q) => {
          place(0, a - mat * smooth(q));
          B.lift = 14 * arc(q);
          B.pose = "launch";
          deck(0, q * 2);
        });
        for (const height of [16, 30]) {
          B.lift = 0;
          jolt(0.0036);
          yield* hold("crouch", 130, (q) => {
            place(0, a - mat + 5 * arc(q));
            deck(0.34 * arc(q));
          });
          jolt(-0.004);
          yield* wait(210 + height * 7, (q) => {
            place(0, a - mat);
            B.lift = height * arc(q);
            B.pose = q < 0.7 ? "launch" : "tuck";
            deck(0);
          });
        }
        B.lift = 0;
        yield* hold("crouch", 150, (q) => {
          place(0, a - mat + 7 * arc(q));
          deck(0.44 * arc(q));
        });
        jolt(-0.006);
        const start = a - mat;
        const apex = b - 34;
        const g = 0.0027;
        const v0 = Math.sqrt(2 * g * (start - apex));
        yield* wait(v0 / g + Math.sqrt((2 * (b - apex)) / g), (q, t) => {
          place(-20 * arc(q), start - v0 * t + (g * t * t) / 2);
          B.pose = q < 0.2 ? "launch" : q < 0.84 ? "tuck" : "launch";
          B.spin = -360 * smooth(clamp((q - 0.15) / 0.68, 0, 1));
          deck(0, 1 - q * 2.4);
        });
      },
    },
    cannon: {
      label: "Cannon", dir: "up", min: 120, max: 420, force: 1.2,
      *go(a, b) {
        const aim = (deg, recoil, flash, alpha) => {
          const el = prop("cannon", { x: railX(), y: a, world: true, a: alpha });
          $(".cp-barrel", el).setAttribute("transform", `rotate(${deg} 32 22) translate(${recoil} 0)`);
          $(".cp-flash", el).setAttribute("opacity", flash);
        };
        yield* wait(420, (q) => {
          const inside = smooth(clamp((q - 0.2) / 0.5, 0, 1));
          place(-9 * inside, a - 13 * inside);
          B.lift = 16 * arc(q * 1.5);
          B.pose = q < 0.35 ? "launch" : "tuck";
          squash = 0;
          B.alpha = 1 - clamp((q - 0.62) / 0.16, 0, 1);
          aim(mix(12, 54, smooth(q)), 0, 0, q * 4);
        });
        B.lift = 0;
        burst(7, -14, -14, "#ffd98a", 30);
        jolt(-0.006);
        const from = a - 24;
        yield* wait(clamp((a - b) * 2 + 420, 720, 1200), (q) => {
          const u = 1 - Math.pow(1 - q, 1.7);
          const o = 1 - u;
          B.alpha = clamp(q * 14, 0, 1);
          place(2 * o * u * -78 + o * o * -12, o * o * from + 2 * o * u * Math.max(headerH() + 80, b - 90) + u * u * b);
          B.spin = -540 * smooth(q);
          B.pose = q < 0.84 ? "tuck" : "launch";
          aim(54, 9 * arc(clamp(q * 5, 0, 1)), arc(clamp(q * 6, 0, 1)).toFixed(2), 1 - clamp((q - 0.2) * 3, 0, 1));
        });
      },
    },
    slingshot: {
      label: "Slingshot", dir: "up", min: 120, max: 420, force: 1.2,
      *go(a, b) {
        const fork = (alpha, bandTo) => {
          prop("sling", { x: railX(), y: a + 2, world: true, a: alpha });
          const x = railX() - B.x;
          const y = a + 2 - B.y - 53;
          wire("band", bandTo ? `M ${x - 36} ${y} L -9 -20 L 9 -20 L ${x + 36} ${y}` : `M ${x - 36} ${y} Q ${x} ${y + 14 * Math.sin(clock / 22) * alpha} ${x + 36} ${y}`, { color: "#f5e2ba", width: 2.6, a: alpha });
        };
        yield* wait(520, (q) => {
          const pull = smooth(clamp((q - 0.25) / 0.75, 0, 1));
          place(-3 * pull, a + 17 * pull);
          B.pose = "crouch";
          squash = 0.1 * pull;
          fork(q * 4, true);
        });
        burst(5, 0, -30, "#ffcd85", 24);
        jolt(-0.007);
        const from = a + 17;
        yield* wait(clamp((a - b) * 2 + 380, 680, 1150), (q) => {
          const u = 1 - Math.pow(1 - q, 1.8);
          const o = 1 - u;
          place(2 * o * u * -58, o * o * from + 2 * o * u * Math.max(headerH() + 80, b - 80) + u * u * b);
          B.pose = q < 0.16 ? "launch" : q < 0.84 ? "tuck" : "launch";
          B.spin = -360 * smooth(clamp((q - 0.14) / 0.7, 0, 1));
          fork(1 - clamp((q - 0.15) * 2.6, 0, 1));
        });
      },
    },
    pogo: {
      label: "Pogo stick", dir: "both", min: 60,
      *go(a, b) {
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const mids = orbs.map((_, i) => orbY(i)).filter((y) => y > lo + 8 && y < hi - 8);
        if (b < a) mids.reverse();
        const stops = [a, ...mids, b];
        const seat = 18; // he stands on the footpegs
        yield* wait(180, (q) => {
          place(0, a);
          B.pose = "crouch";
          B.lift = seat * smooth(q);
          prop("pogo", { x: 0, y: 0, a: q * 2 });
        });
        for (let i = 0; i < stops.length - 1; i += 1) {
          const from = stops[i];
          const to = stops[i + 1];
          yield* wait(140, (q) => {
            place(0, from);
            const dip = arc(q);
            B.pose = "crouch";
            B.lift = seat - 7 * dip;
            prop("pogo", { x: 0, y: 0, sy: 1 - 0.24 * dip });
          });
          burst(3, 0, -2, "#ffb454", 16);
          const apex = Math.min(from, to) - 30;
          const g = 0.0032;
          const v0 = Math.sqrt(2 * g * (from - apex));
          const last = i === stops.length - 2;
          yield* wait(v0 / g + Math.sqrt((2 * (to - apex)) / g), (q, t) => {
            place(-15 * arc(q), from - v0 * t + (g * t * t) / 2);
            B.pose = "tuck";
            B.rot = -7 * Math.cos(q * Math.PI) * arc(q);
            const off = last ? smooth(clamp((q - 0.55) / 0.45, 0, 1)) : 0;
            B.lift = seat * (1 - off);
            prop("pogo", { x: 6 * off, y: 0, rot: B.rot + 24 * off, a: 1 - off });
          });
        }
      },
    },
    hoverboard: {
      label: "Hoverboard", dir: "both", min: 60,
      *go(a, b) {
        const way = b > a ? 1 : -1;
        yield* wait(clamp(Math.abs(b - a) * 4.4, 1000, 1800), (q, t) => {
          const on = Math.min(clamp(q / 0.14, 0, 1), clamp((1 - q) / 0.14, 0, 1));
          const lean = Math.sin(q * Math.PI * 2) * on;
          place(-20 * arc(q) + 5 * lean, mix(a, b, smooth(q)));
          B.lift = (11 + 2 * Math.sin(t / 110)) * smooth(on);
          B.rot = 6 * lean * way;
          B.pose = q < 0.88 ? "crouch" : "launch";
          prop("hover", { x: 0, y: 1 - B.lift, rot: B.rot, a: on * 1.5 });
          if (Math.random() < 0.12 && on === 1) mote(rand(-16, 16), 2 - B.lift, 0, 16);
        });
      },
    },
    clouds: {
      label: "Stepping clouds", dir: "both", min: 60,
      *go(a, b) {
        const steps = clamp(Math.round(Math.abs(b - a) / 46), 2, 5);
        const xs = Array.from({ length: steps + 1 }, (_, i) => (i === 0 || i === steps ? 0 : i % 2 ? -24 : -10));
        const at = (i) => mix(a, b, i / steps);
        const whole = clock;
        const draw = (step, dip, fade = 1) => {
          for (let i = 1; i < steps; i += 1) {
            const age = clock - whole - i * 60;
            prop("cloud", { key: i, x: railX() + xs[i], y: at(i) + (i === step ? 4 * dip : 0), world: true, s: 0.8 * smooth(clamp(age / 220, 0, 1)), sy: i === step ? 1 - 0.2 * dip : 1, a: i < step ? 0.35 : fade });
          }
        };
        for (let i = 0; i < steps; i += 1) {
          yield* hold("crouch", 90, (q) => {
            place(xs[i], at(i) + (i ? 4 * arc(q) : 0));
            draw(i, arc(q));
          });
          const from = at(i);
          const to = at(i + 1);
          const apex = Math.min(from, to) - 18;
          const g = 0.0031;
          const v0 = Math.sqrt(2 * g * (from - apex));
          yield* wait(v0 / g + Math.sqrt((2 * (to - apex)) / g), (q, t) => {
            place(mix(xs[i], xs[i + 1], q), from - v0 * t + (g * t * t) / 2);
            B.pose = q < 0.75 ? "launch" : "land";
            draw(i, 0, i === steps - 1 ? 1 - q : 1);
          });
        }
      },
    },
    stars: {
      label: "Star steps", dir: "both", min: 60,
      *go(a, b) {
        const steps = 3;
        const xs = [0, -18, -26, 0];
        const at = (i) => mix(a, b, i / steps);
        const draw = (done, q) => {
          for (let i = 1; i < steps; i += 1) prop("star", { key: i, x: railX() + xs[i], y: at(i), world: true, rot: (clock / 14) % 360, s: i <= done ? Math.max(0, 1.5 - q * 1.6) : 1, a: i < done ? 0 : 1 });
        };
        for (let i = 0; i < steps; i += 1) {
          if (i) {
            burst(4, 0, 0, "#ffd27a", 18);
            jolt(0.002);
          } else yield* coil(90);
          const from = at(i);
          const to = at(i + 1);
          const apex = Math.min(from, to) - 24;
          const g = 0.0029;
          const v0 = Math.sqrt(2 * g * (from - apex));
          yield* wait(v0 / g + Math.sqrt((2 * (to - apex)) / g), (q, t) => {
            place(mix(xs[i], xs[i + 1], q), from - v0 * t + (g * t * t) / 2);
            B.pose = q < 0.3 ? "launch" : q < 0.78 ? "tuck" : "land";
            draw(i, q);
          });
        }
      },
    },
    wings: {
      label: "Wings", dir: "both", enter: "both", min: 60,
      *go(a, b, o) {
        if (!o.enter) yield* coil();
        yield* wait(clamp(Math.abs(b - a) * 3.6, 900, 1700), (q, t) => {
          place(-19 * arc(q), mix(a, b, smooth(q)) - 10 * arc(q));
          B.pose = q > 0.9 ? "launch" : "wings";
          const beat = Math.sin(t / (b < a ? 52 : 90));
          squash = 0.05 * beat;
          B.lift = 2.5 * beat;
          B.rot = -6 * Math.sin(q * Math.PI * 2);
        });
      },
    },
    ufo: {
      label: "Small UFO", dir: "both", enter: "top", min: 60,
      *go(a, b, o) {
        const ship = (x, y, rot, beam, alpha) => $(".cp-beam", prop("ufo", { x, y: y - B.lift, rot, a: alpha })).setAttribute("opacity", beam);
        if (!o.enter) {
          yield* wait(520, (q) => {
            place(0, a);
            const e = smooth(q);
            const beam = clamp((q - 0.5) * 2, 0, 1);
            B.pose = q < 0.62 ? "recoil" : "launch";
            B.lift = 10 * smooth(beam);
            ship(mix(-60, 0, e), mix(-150, -112, e), mix(16, 0, e), 0.8 * beam, q * 2);
          });
        } else B.lift = 10;
        yield* wait(clamp(Math.abs(b - a) * 4.6, 1000, 2100), (q, t) => {
          place(-14 * arc(q), mix(a, b, smooth(q)));
          B.lift = 10 + 3 * Math.sin(t / 150);
          B.spin = 14 * Math.sin(t / 260);
          B.pose = "tuck";
          ship(0, -112, 7 * Math.sin(q * Math.PI * 2), 0.85, 1);
        });
        yield* wait(170, (q) => {
          place(0, b);
          B.spin = 0;
          B.lift = 10 * (1 - easeIn(q));
          B.pose = "launch";
          ship(-30 * easeIn(q), -112 - 40 * easeIn(q), -14 * q, 0.8 * (1 - q * 2), 1 - q);
        });
      },
    },
    portal: {
      label: "Two portals", dir: "both", min: 60,
      *go(a, b) {
        const gate = -30;
        const draw = (open, close) => {
          prop("portal", { key: "a", x: railX() + gate, y: a + 4, world: true, sx: open, a: open * 2 }).style.setProperty("--c", "#cbb8df");
          prop("portal", { key: "b", x: railX() + gate, y: b + 4, world: true, sx: close, a: close * 2 }).style.setProperty("--c", "#f2d99e");
        };
        yield* wait(240, (q) => {
          place(0, a);
          B.pose = "crouch";
          draw(smooth(q), smooth(q));
        });
        yield* wait(230, (q) => {
          place(mix(0, gate, q), a);
          B.lift = 9 * arc(q);
          B.pose = "tuck";
          squash = -0.18 * clamp((q - 0.55) / 0.45, 0, 1);
          B.alpha = 1 - clamp((q - 0.68) / 0.3, 0, 1);
          draw(1, 1);
        });
        B.alpha = 0;
        yield* wait(130, (q) => {
          place(gate, b);
          draw(1 - q, 1);
        });
        yield* wait(270, (q) => {
          place(mix(gate, 0, q), b);
          B.lift = 14 * arc(q);
          B.pose = q < 0.6 ? "tuck" : "launch";
          B.alpha = clamp(q / 0.2, 0, 1);
          draw(0, q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3);
        });
      },
    },
    beam: {
      label: "Teleport", dir: "both", min: 60,
      *go(a, b) {
        yield* wait(330, (q) => {
          place(0, a);
          B.pose = "rest";
          B.wipe = smooth(q);
          prop("scan", { x: 0, y: -TALL * (1 - smooth(q)) - 2, a: q * 6 });
        });
        B.alpha = 0;
        yield* wait(clamp(Math.abs(b - a) * 1.1, 200, 420), (q) => {
          place(0, mix(a, b, smooth(q)));
          prop("scan", { x: 0, y: -3, sx: 1 - 0.45 * arc(q) });
        });
        B.alpha = 1;
        yield* wait(330, (q) => {
          place(0, b);
          B.pose = "rest";
          B.wipe = 1 - smooth(q);
          prop("scan", { x: 0, y: -TALL * smooth(q) - 2, a: (1 - q) * 5 });
        });
        B.wipe = 0;
      },
    },
  };
  const recent = [];
  function chooseMove(a, b, { enter = "" } = {}) {
    const way = b > a ? "down" : "up";
    const dist = Math.abs(b - a);
    const fits = Object.entries(MOVES).filter(([, m]) => (m.dir === way || m.dir === "both") && dist >= (m.min || 0) && dist <= (m.max || 9999) && (!enter || m.enter === enter || m.enter === "both"));
    const fresh = fits.filter(([name]) => !recent.includes(name));
    const [name] = pick(fresh.length ? fresh : fits.length ? fits : [["hop"]]);
    recent.push(name);
    if (recent.length > 6) recent.shift();
    return name;
  }
  function* alongRail(name, a, b, to, enter = false) {
    straighten();
    toSpace("rail");
    S.anchor = null;
    B.flip = 1;
    if (enter) place(0, a);
    B.hidden = false;
    actor.dataset.move = name;
    yield* MOVES[name].go(a, b, { enter });
    B.flip = 1;
    S.orb = to;
    S.anchor = { orb: to };
    delete actor.dataset.move;
    yield* land(MOVES[name].force || clamp(Math.abs(b - a) / 190, 0.7, 1));
  }

  /* ==========================================================================
     Scenes: what he does on each card
     ========================================================================== */
  const cues = [];
  const nextCue = (kind) => {
    const i = cues.findIndex((cue) => cue.kind === kind);
    return i < 0 ? null : cues.splice(i, 1)[0];
  };
  const trigger = (anchor) => anchor.el.dispatchEvent(new CustomEvent("portfolio:trigger-sim"));
  const clipOf = (id) => $(`[data-product="${id}"] .shelf-loop`);
  // Loop time of the product clip next to him, or null while it is not playing.
  const clipTime = (video) => (video && !video.paused && video.readyState >= 2 ? video.currentTime % 12 : null);

  function* blasterLoop(ms) {
    const video = clipOf("clipvault");
    // Shots in the VALORANT clip, in seconds of the loop. The third one is the ace.
    const shots = [[0.72, false], [1.92, false], [2.62, true], [8.0, false]];
    let done = new Set();
    let last = -1;
    yield* standUp();
    yield* wait(ms, () => {
      const t = clipTime(video);
      if (t === null) {
        B.pose = "blaster-aim";
        B.rot = Math.sin(clock / 500);
        return;
      }
      if (t < last - 1) done = new Set();
      last = t;
      actor.dataset.videoTime = t.toFixed(2);
      B.lift = 0;
      B.rot = 0;
      const shot = shots.find(([at]) => t >= at && t < at + 0.32);
      if (shot) {
        if (!done.has(shot[0])) {
          done.add(shot[0]);
          shoot(shot[1]);
        }
        B.pose = "blaster-fire";
        B.rot = shot[1] ? 6 : 3;
        return;
      }
      if (t >= 3.9 && t < 4.7) {
        // the replay buffer hotkey: he stomps it
        if (!done.has("key")) {
          done.add("key");
          fx("cp-key", "SAVE CLIP", 0, -92, float(0, -18, { from: 0.7, to: 1 }), 1100);
          jolt(0.004);
          thud(1);
        }
        B.pose = t < 4.25 ? "land" : "recover";
      } else if (t >= 6 && t < 7.6) B.pose = "inspect";
      else if (t >= 9.7 && t < 11.6) {
        if (!done.has("yes")) {
          done.add("yes");
          sparkles(3, "#7fe0b0");
        }
        const k = t - 9.7;
        B.pose = k < 0.5 ? "launch" : "wave";
        B.lift = k < 0.5 ? 14 * arc(k / 0.5) : 0;
      } else {
        B.pose = "blaster-aim";
        B.rot = -1.4 * Math.sin(t * 5);
      }
    });
    B.lift = 0;
    B.rot = 0;
  }
  function* popcorn(ms) {
    yield* standUp();
    let last = 0;
    yield* wait(ms, (q, t) => {
      const munch = t % 4200 > 2900;
      B.pose = munch ? "popcorn-munch" : "popcorn-watch";
      B.rot = 0.9 * Math.sin(t / 900);
      if (munch && t - last > 3000) {
        last = t;
        fx("cp-kernel", "", rand(-10, 2), -40, float(rand(-10, 10), -22), 700);
      }
    });
    B.rot = 0;
  }
  function* inspectLoop(ms) {
    yield* standUp();
    B.pose = "inspect";
    yield* wait(ms, (q, t) => {
      B.ox = 7 * Math.sin(t / 900);
      B.rot = 2.4 * Math.sin(t / 700);
    });
    B.ox = 0;
    B.rot = 0;
  }
  const petYuna = (t, last) => {
    B.pose = "yuna-pet";
    B.rot = 1.1 * Math.sin(t / 640);
    if (t - last.t > 2400) {
      last.t = t;
      fx("cp-glyph", "♥", -24, -44, float(-6, -30), 1100, { color: "#ff7b72" });
    }
  };
  function* chaseBug() {
    // It crawls along the edge of the card towards him, and leaves it faster.
    const reach = -92;
    yield* standUp();
    yield* wait(620, (q, t) => {
      B.pose = q < 0.35 ? "recoil" : "look-left";
      prop("bug", { x: mix(reach, -34, q), y: 0, rot: 3 * Math.sin(t / 30) });
    });
    jolt(-0.003);
    yield* wait(150, () => {
      B.pose = "kick";
      prop("bug", { x: -36, y: 0 });
    });
    burst(5, -40, -8, "#ff7b72", 20);
    yield* wait(620, (q, t) => {
      B.pose = q < 0.35 ? "kick" : "rest";
      prop("bug", { x: -38 - t * 0.26, y: -t * 0.34 + t * t * 0.00068, rot: -t * 1.1, a: clamp((1 - q) * 4, 0, 1) });
    });
  }

  const has = (selector) => () => {
    const el = $(selector);
    return el && el.getClientRects().length ? el : null;
  };
  const PERCHES = [
    {
      id: "hero", label: "Hero, on the front card", at: "#hero",
      el: has(".collage .shot.is-lead .shot-card"), spots: [["left", 156], ["left", 60], ["right", 90]],
      stands: () => !wide.matches,
      *scene(anchor, first) {
        if (first) {
          say("Hi, I’m Ebrar.");
          yield* greet(1700);
        }
      },
      *shot(id) {
        // a short reaction to whichever product was just dealt to the front
        if (id === "clipvault") {
          yield* hold("blaster-aim", 500);
          shoot(false);
          yield* hold("blaster-fire", 300);
          yield* hold("blaster-aim", 420);
          shoot(true);
          yield* hold("blaster-fire", 340, () => { B.rot = 5; });
          B.rot = 0;
          yield* hold("blaster-aim", 600);
        } else if (id === "showtracker") yield* popcorn(LAB ? 3000 : 6000);
        else if (id === "nestor") yield* inspectLoop(2800);
        else yield* greet(900);
      },
    },
    {
      id: "orderific", label: "Orderific, waiting for the ticket", at: "#orderific", sim: "orderific",
      el: has('[data-diagram-stage="orderific"]'), spots: [["right", 78], ["right", 130], ["left", 64]],
      *scene(anchor) {
        yield* sitDown();
        yield* wait(700, swing);
        trigger(anchor);
      },
      *cue({ phase, number }) {
        if (phase === "start") {
          yield* standUp();
          B.pose = "look-down";
        } else if (phase === "ticket") {
          yield* standUp();
          fx("cp-ticket", `#${number} ✓`, -34, -88, float(0, -16, { from: 0.8, to: 1 }), 2000);
          jolt(-0.003);
          yield* hold("release", 1100, (q) => { B.rot = 2 * Math.sin(q * 18) * (1 - q); });
          B.rot = 0;
        }
      },
    },
    {
      id: "testingmill", label: "TestingMill, bug on the edge", at: "#testingmill", sim: "testingmill",
      el: has('[data-diagram-stage="testingmill"]'), spots: [["right", 88], ["right", 130], ["left", 110]],
      *scene(anchor) {
        yield* type(1300);
        trigger(anchor);
      },
      *cue({ phase }) {
        if (phase === "start") {
          let last = 0;
          yield* type(2600, (q, t) => {
            if (t - last > 640) {
              last = t;
              tick_();
            }
            return cues.length > 0;
          });
        } else if (phase === "fail") yield* chaseBug();
        else if (phase === "ticket") yield* greet(900);
      },
    },
    {
      id: "figma", label: "Figma to React, building components", at: "#figma-to-next", sim: "figma",
      el: has('[data-diagram-stage="figma-to-next"]'), spots: [["right", 82], ["right", 130], ["left", 64]],
      *scene(anchor) {
        yield* inspectLoop(1500);
        trigger(anchor);
      },
      *cue({ phase, name }) {
        if (phase === "start") yield* inspectLoop(900);
        else if (phase === "component") {
          chip(name);
          yield* type(380);
        } else if (phase === "done") {
          sparkles(2, "#7fe0b0");
          yield* greet(900);
        }
      },
    },
    {
      id: "serving", label: "Model serving, tokens coming back", at: "#ai-infrastructure", sim: "serving",
      el: has('[data-diagram-stage="ai-infrastructure"]'), spots: [["right", 76], ["right", 130], ["left", 64]],
      *scene(anchor) {
        yield* type(1300);
        trigger(anchor);
      },
      *cue({ phase }) {
        if (phase === "start") yield* type(1800, () => cues.length > 0);
        else if (phase === "tokens") {
          let last = -200;
          yield* type(1500, (q, t) => {
            if (t - last < 170) return;
            last = t;
            mote(rand(10, 20), -28, rand(-4, 12), -36);
          });
        }
      },
    },
    {
      id: "clipvault", label: "ClipVault, playing along", at: '[data-product="clipvault"]',
      el: has('[data-product-stage="clipvault"]'), spots: [["right", 58], ["right", 120], ["left", 180]],
      *scene() { yield* blasterLoop(24000); },
      *beat() { yield* blasterLoop(12000); },
    },
    {
      id: "showtracker", label: "ShowTracker, one more episode", at: '[data-product="showtracker"]',
      el: has('[data-product-stage="showtracker"]'), spots: [["right", 76], ["right", 140], ["left", 76]],
      calm: () => popcorn(60000),
    },
    {
      id: "nestor", label: "Nestor, reading the listings", at: '[data-product="nestor"]',
      el: has('[data-product-stage="nestor"]'), spots: [["right", 66], ["right", 130], ["left", 180]],
      *scene() { yield* inspectLoop(5200); },
      *beat() { yield* inspectLoop(3600); },
    },
    {
      id: "timeline", label: "Timeline, by skateboard", at: ".chrono",
      el: has(".chrono"), spots: [["center", 150], ["center", 0], ["right", 150], ["left", 150]],
      *scene() { yield* skate(11000); },
      *beat() { yield* skate(5200); },
    },
    {
      id: "roles", label: "Role list, at work", at: ".role-list",
      el: has(".role-list"), spots: [["right", 44], ["right", 90]],
      *scene() { yield* type(3600); },
    },
    {
      id: "method", label: "How I work, checking the result", at: ".work-method",
      el: has(".method-steps li:last-child"), spots: [["right", 46], ["right", 110], ["left", 46]],
      *scene() {
        yield* inspectLoop(2600);
        tick_();
        yield* greet(800);
      },
    },
    {
      id: "skills", label: "Skills, juggling", at: ".skills-block",
      el: has(".skills-grid"), spots: [["right", 58], ["right", 120], ["center", 60]],
      *scene() {
        yield* standUp();
        yield* wait(5200, (q, t) => juggle(t));
        B.rot = 0;
      },
    },
    {
      id: "about", label: "About, with Yuna", at: "#about",
      el: has('[data-about-stage="facts"]'), spots: [["right", 74], ["center", 0], ["left", 60]],
      *scene(anchor, first) { if (first) say("This is Yuna.", 2600); },
      *calm() {
        yield* standUp();
        const last = { t: -600 };
        yield* wait(60000, (q, t) => petYuna(t, last));
      },
      *grill() {
        yield* standUp();
        let last = -600;
        yield* wait(5200, (q, t) => {
          prop("brazier", { x: -34, y: 1 });
          B.pose = t < 700 ? "recoil" : t % 2600 > 1900 ? "wave" : "crouch";
          if (t - last > 900) {
            last = t;
            smoke(-34, -22);
          }
        });
      },
    },
    {
      // The @ is a fine seat on a big screen. On a phone he would hide it, so he takes the line above.
      id: "contact", label: "Contact, on the @", at: "#contact",
      el: () => (wide.matches ? has("[data-email-at]") : has(".big-email"))(),
      get spots() { return wide.matches ? [["center", 0]] : [["right", 44], ["right", 90]]; },
      inset: () => (wide.matches ? ($("[data-email-at]").offsetHeight || 60) * 0.27 : 1),
      *scene(anchor, first) { if (first) yield* greet(900); },
      *mail() {
        yield* standUp();
        jolt(0.003);
        yield* hold("crouch", 150);
        throwPlane();
        jolt(-0.004);
        say("Talk soon.", 1900);
        yield* hold("release", 1200);
      },
    },
  ];
  const perchById = (id) => PERCHES.find((p) => p.id === id);

  // Back and forth along the top of the timeline, facing where he is going.
  function* skate(ms) {
    yield* standUp();
    yield* wait(260, (q) => {
      B.pose = "crouch";
      B.lift = 13 * smooth(q) + 10 * arc(q);
      prop("skate", { x: 0, y: -B.lift + 10 * arc(q), a: q * 2 });
    });
    const room = Math.min(110, S.anchor.el.getBoundingClientRect().width * 0.16);
    yield* wait(ms, (q, t) => {
      const phase = t / 1250;
      const fade = Math.min(1, t / 600, (ms - t) / 700);
      B.ox = room * Math.sin(phase) * fade;
      const v = Math.cos(phase);
      B.flip = v > 0 ? -1 : 1;
      B.pose = Math.abs(v) > 0.72 && fade === 1 ? "push" : "crouch";
      B.rot = -4 * v * fade;
      B.lift = 13;
      prop("skate", { x: B.ox, y: -13, rot: -2.5 * v });
    });
    B.flip = 1;
    B.ox = 0;
    B.rot = 0;
    yield* wait(200, (q) => {
      B.lift = 13 * (1 - q) + 8 * arc(q);
      B.pose = "launch";
      prop("skate", { x: 10 * q, y: -13 * (1 - q), rot: 40 * q, a: 1 - q });
    });
    B.lift = 0;
  }

  function throwPlane() {
    const from = onScreen();
    const el = document.createElement("span");
    el.className = "cp-mailplane";
    el.innerHTML = svg(60, 24, '<path fill="#ffd56b" d="M2 6 58 2 34 22 22 12Z"/><path fill="#fff8de" d="M2 6 58 2 22 12Z"/><path fill="#e39a2b" d="M22 12 34 22 28 15Z"/><path fill="none" stroke="#a66412" stroke-width="1.2" d="m22 12 36-10-24 20"/>');
    el.style.left = `${from.x - 26}px`;
    el.style.top = `${from.y - 84 * size()}px`;
    document.body.append(el);
    const w = Math.min(520, innerWidth - from.x + 80);
    el.animate(
      [
        { opacity: 1, transform: "translate(0,0) rotate(-12deg) scale(.8)" },
        { opacity: 1, transform: `translate(${w * 0.35}px,-34px) rotate(4deg) scale(1.05)`, offset: 0.34 },
        { opacity: 1, transform: `translate(${w * 0.68}px,-92px) rotate(-18deg) scale(1)`, offset: 0.68 },
        { opacity: 0, transform: `translate(${w}px,-230px) rotate(-30deg) scale(.8)` },
      ],
      { duration: 1700, easing: "cubic-bezier(.3,.2,.5,1)", fill: "forwards" },
    ).onfinish = () => el.remove();
  }

  /* ---------- living somewhere: first the scene, then calm company ---------- */
  const NAP_AFTER = 55000;
  const sleepy = () => performance.now() - lastActive > NAP_AFTER;
  function* inhabit(anchor) {
    const p = anchor.perch;
    const first = !S.visits[p.id];
    S.visits[p.id] = (S.visits[p.id] || 0) + 1;
    if (p.sim) cues.length = 0;
    if (p.scene && (first || !p.sim || S.visits[p.id] % 2)) yield* p.scene(anchor, first);
    let nextBeat = clock + rand(9000, 14000);
    let noticed = false;
    for (;;) {
      const cue = p.sim && nextCue(p.sim);
      if (cue) {
        yield* p.cue(cue);
        continue;
      }
      if (sleepy()) {
        yield* nap(() => !sleepy());
        continue;
      }
      if (p.calm) {
        yield* p.calm(anchor);
        continue;
      }
      if (p.sim && $(".sim-btn.is-running", anchor.el)) {
        if (B.pose === "sit-dangle") swing();
        else {
          B.pose = "look-down";
          B.rot = 0;
        }
        yield;
        continue;
      }
      if (p.stands?.()) B.pose = "rest";
      else {
        yield* sitDown();
        swing();
      }
      if (!noticed && canHover.matches && pointer.seen) {
        const at = onScreen();
        if (Math.hypot(pointer.x - at.x, pointer.y - (at.y - 34)) < 96) {
          noticed = true;
          yield* greet(900);
          continue;
        }
      }
      if (clock > nextBeat) {
        yield* p.beat ? p.beat() : greet(900);
        nextBeat = clock + rand(12000, 20000);
        continue;
      }
      yield;
    }
  }
  function* inhabitRail() {
    B.pose = "rest";
    let nextBeat = clock + rand(5000, 9000);
    let round = Math.floor(rand(0, 3));
    for (;;) {
      if (sleepy()) {
        yield* nap(() => !sleepy());
        continue;
      }
      if (clock > nextBeat) {
        round += 1;
        if (round % 3 === 0) yield* type(3600);
        else if (round % 3 === 1) {
          yield* wait(3200, (q, t) => juggle(t));
          B.rot = 0;
        } else yield* greet(1000);
        B.pose = "rest";
        nextBeat = clock + rand(9000, 15000);
        continue;
      }
      B.pose = "rest";
      yield;
    }
  }

  /* ==========================================================================
     The director: decides where he should be
     ========================================================================== */
  let script = null;
  let after = null;
  let overlay = null; // a second, short script that may run beside the main one
  const interlude = (make) => { overlay = make(); };
  function run(mode, generator, then = null) {
    S.mode = mode;
    script = generator;
    after = then;
    held = null;
    actor.dataset.mode = mode;
    wake();
  }
  // A reaction borrows the stage: whatever he was doing waits and carries on afterwards.
  let held = null;
  function interrupt(generator) {
    if (!held) held = { script, keep: { pose: B.pose, lift: B.lift, rot: B.rot, flip: B.flip, ox: B.ox } };
    const from = held;
    script = (function* () {
      if (from.keep.pose === "sit-dangle") yield* standUp();
      straighten();
      yield* generator;
      if (from.keep.pose === "sit-dangle") yield* sitDown();
      else {
        straighten();
        B.pose = "rest";
        B.flip = 1;
      }
      held = null;
      script = from.script;
    })();
    wake();
  }
  function advance() {
    if (overlay && overlay.next().done) overlay = null;
    if (!script) return;
    const current = script;
    const { done } = current.next();
    if (!done || script !== current) return;
    script = null;
    const next = after;
    after = null;
    if (next) next();
    else decide();
  }

  let lastScroll = -1e9;
  let scrollSince = 0;
  let decideTimer = 0;
  const SETTLE = 260;
  const soon = (ms = SETTLE) => {
    clearTimeout(decideTimer);
    decideTimer = setTimeout(decide, ms);
  };
  const shown = (el) => Number(getComputedStyle(el).opacity) > 0.93 && (!el.matches(".chrono,.facts") || el.classList.contains("in")) && (!el.matches(".skills-grid") || Boolean($(".skill-row.in", el)));

  // Every perch he could stand on right now without covering anything, best one first.
  function survey() {
    const boxes = textBoxes();
    const k = size();
    const top = headerH() + (TALL + 8) * k;
    const bottom = innerHeight - 30;
    const found = [];
    for (const p of PERCHES) {
      const el = p.el();
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const inset = p.inset ? p.inset() : 1;
      const y = rect.top + inset;
      if (y < top || y > bottom) continue;
      const spot = p.spots.find((s) => {
        const x = spotX(rect, s);
        const small = rect.width < 90; // a letter, not a card
        return (small || (x > rect.left + 24 && x < rect.right - 24)) && roomAt(x, edgeAt(el, rect, x) + inset, small ? boxes.filter((r) => r.bottom < rect.top + 6) : boxes);
      });
      if (spot) found.push({ perch: p, el, spot, inset, off: Math.abs(y - innerHeight * 0.42) });
    }
    return found.sort((a, b) => a.off - b.off);
  }
  function settleIn(anchor) {
    S.anchor = anchor;
    actor.dataset.stage = anchor.perch.id;
    run("perch", inhabit(anchor));
    announceState();
    soon(350);
  }
  function settleOnRail() {
    delete actor.dataset.stage;
    run("rail", inhabitRail());
    announceState();
    if (S.want !== S.orb) soon(80);
    else soon(500);
  }
  // Straight line of sight for a jump: sample his body along the arc and look for words.
  function clearPath(from, to) {
    if (Math.abs(to.x - from.x) > 640) return false;
    const boxes = textBoxes();
    const k = size();
    const apex = Math.min(from.y, to.y) - 30;
    const v0 = Math.sqrt(2 * G * (from.y - apex));
    const T = v0 / G + Math.sqrt((2 * (to.y - apex)) / G);
    for (let i = 1; i < 12; i += 1) {
      const t = (T * i) / 12;
      const x = mix(from.x, to.x, i / 12);
      const y = from.y - v0 * t + (G * t * t) / 2;
      if (boxes.some((r) => r.right > x - 18 * k && r.left < x + 18 * k && r.bottom > y - 50 * k && r.top < y - 4)) return false;
    }
    return apex - 50 > headerH() - 30;
  }
  function goTo(anchor) {
    const arrive = () => settleIn(anchor);
    if (B.hidden || S.mode === "off") return run("move", popUp(anchor), arrive);
    const from = onScreen();
    const to = onScreen(pointOf(anchor));
    if (clearPath(from, to)) return run("move", leap(anchor, { flips: Math.abs(to.x - from.x) > 240 ? 1 : 0 }), arrive);
    const barelySeen = from.y - headerH() < TALL * 0.6 || from.y - TALL * 0.5 > innerHeight;
    const exit = S.mode === "rail" ? dive() : duck();
    return run("move", (function* () {
      if (barelySeen && S.anchor?.el) B.hidden = true;
      else yield* exit;
      yield* wait(120);
      yield* popUp(anchor);
    })(), arrive);
  }
  function enterRail() {
    const to = S.want;
    const b = orbY(to);
    const fromTop = S.from === "top";
    const a = fromTop ? headerH() - 4 : innerHeight + 74;
    run("move", alongRail(chooseMove(a, b, { enter: fromTop ? "top" : "bottom" }), a, b, to, true), settleOnRail);
  }
  function travel(to, name) {
    const a = orbY(S.orb);
    const b = orbY(to);
    const steps = Math.abs(to - S.orb);
    const hurried = performance.now() - lastScroll < 200 && steps === 1;
    run("move", alongRail(name || (hurried ? "hop" : chooseMove(a, b)), a, b, to), settleOnRail);
  }
  function leave(side) {
    straighten();
    fxEl.replaceChildren();
    bubble?.remove();
    B.hidden = true;
    S.from = side;
    S.since = performance.now();
    S.anchor = null;
    delete actor.dataset.stage;
    run("off", null);
    soon();
  }

  function decide() {
    clearTimeout(decideTimer);
    if (!live() || busy() || held || filmOpen || document.hidden || !ready) return;
    const now = performance.now();
    if (now - lastScroll < SETTLE - 20) return soon();
    const found = survey();
    const best = found[0];
    if (S.mode === "perch") {
      if (!S.anchor?.el.isConnected || !S.anchor.el.getClientRects().length) return leave("top");
      const front = S.anchor.perch.el?.();
      if (front && front !== S.anchor.el) return goTo({ ...S.anchor, el: front }); // the deck moved on without him
      const at = onScreen();
      const whole = at.y - TALL * size() > headerH() - 6 && at.y < innerHeight - 10;
      const here = found.find((c) => c.perch === S.anchor.perch);
      if (S.anchor.perch.id === "ledge") {
        if (whole) return;
      } else if (here && !(here.off > innerHeight * 0.34 && best.off < here.off - innerHeight * 0.2)) return;
      else if (whole && !best) return;
    }
    if (best) {
      if (!shown(best.el)) return soon(200);
      return goTo({ el: best.el, spot: best.spot, inset: best.inset, perch: best.perch });
    }
    if (S.mode === "rail") {
      if (S.want !== S.orb) travel(S.want);
      return;
    }
    if (!railReady()) return;
    if (S.mode === "perch") {
      // His card is slipping away and nothing better is in sight.
      const at = onScreen();
      const to = { x: railX(), y: orbY(S.want) };
      if (clearPath(at, to)) return run("move", leap({ orb: S.want }), () => { S.orb = S.want; settleOnRail(); });
      S.from = at.y < innerHeight / 2 ? "top" : "bottom";
      return run("move", duck(), () => { S.mode = "off"; enterRail(); });
    }
    if (S.mode === "off" && now - S.since > 380) return enterRail();
    if (S.mode === "off") soon(400);
  }

  // Runs every frame: notices when the page has carried him out of view.
  function watch() {
    const now = performance.now();
    if ((S.mode === "perch" || S.mode === "move") && B.space === "page" && !B.hidden) {
      const y = onScreen().y;
      if (y < headerH() - 1) return leave("top");
      if (y - (TALL + 14) * size() > innerHeight) return leave("bottom");
      if (S.anchor?.el && !S.anchor.el.getClientRects().length) return leave("top");
    }
    // On a long scroll he does not vanish for good: he comes along on the rail.
    if (S.mode === "off" && railReady() && ready && now - lastScroll < 120 && now - scrollSince > 700 && now - S.since > 650 && !filmOpen) enterRail();
  }

  /* ==========================================================================
     Drag him, drop him, poke him
     ========================================================================== */
  const pointer = { x: 0, y: 0, seen: false };
  let lastActive = performance.now();
  const active = () => {
    lastActive = performance.now();
    if (!raf) wake();
  };

  const LEDGES = ".shot.is-lead .shot-card, .shelf-media, .diagram-frame, .chrono, .minis, .facts, .skills-grid, .outcomes, .btn, .sim-btn, .collage-tabs, .exp-switcher, .skill, .site-footer, .display .w, .display-2 .w";
  const wordInset = (el) => (el.matches(".w") ? parseFloat(getComputedStyle(el).fontSize) * ($("em", el) ? 0.44 : 0.25) : 1);
  function ledgesNow() {
    const out = [];
    for (const el of document.querySelectorAll(LEDGES)) {
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.top < headerH() + 6 || r.top > innerHeight - 6 || (el.closest(".site-header") && true)) continue;
      out.push({ el, r });
    }
    return out;
  }
  // First real surface under a point.
  function ledgeUnder(x, y) {
    let best = null;
    for (const { el, r } of ledgesNow()) {
      const pad = Math.min(14, r.width * 0.12);
      if (x < r.left + pad || x > r.right - pad) continue;
      const top = edgeAt(el, r, x) + wordInset(el) - 1;
      if (top >= y - 3 && (!best || top < best.top)) best = { el, r, top };
    }
    return best;
  }
  let drag = null;
  let suppressClick = 0;
  hit.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || !live() || event.pointerType === "touch") return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, on: false, track: [], angle: 0, spin: 0 };
  });
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.seen = true;
    }
    active();
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      drag.on = true;
      hit.setPointerCapture(drag.id);
      layer.classList.add("is-dragging");
      bubble?.remove();
      toSpace("rail");
      straighten();
      B.flip = 1;
      S.anchor = null;
      delete actor.dataset.stage;
      statusEl.textContent = "Picked up. He will land on whatever is under him.";
      run("drag", dangle());
    }
    event.preventDefault();
    drag.track.push({ x: event.clientX, y: event.clientY, t: performance.now() });
    if (drag.track.length > 6) drag.track.shift();
  }, { passive: false });
  // He hangs from the cursor by one hand and swings with it.
  function* dangle() {
    let last = clock;
    let px = pointer.x;
    for (;;) {
      const dt = Math.max(1, clock - last);
      last = clock;
      const vx = (pointer.x - px) / dt;
      px = pointer.x;
      const target = clamp(vx * 34, -46, 46);
      drag.spin += ((target - drag.angle) * 0.00016 - drag.spin * 0.007) * dt;
      drag.angle += drag.spin * dt;
      B.pose = "grab";
      B.rot = clamp(drag.angle, -60, 60);
      const f = fist(B.rot);
      B.x = pointer.x - f.x + 2;
      B.y = pointer.y - f.y + 4;
      const under = ledgeUnder(B.x, B.y);
      if (under) prop("mark", { x: B.x, y: under.top, world: true });
      yield;
    }
  }
  function* fall(vx, vy) {
    straighten();
    B.pose = "launch";
    let last = clock;
    let bounced = 0;
    let spin = 0;
    for (;;) {
      const dt = Math.min(32, clock - last);
      last = clock;
      vy += G * dt;
      const fromY = B.y;
      B.x += vx * dt;
      B.y += vy * dt;
      if (B.x < 24 || B.x > innerWidth - 24) {
        vx *= -0.45;
        B.x = clamp(B.x, 24, innerWidth - 24);
      }
      spin += vx * dt * 0.5;
      B.spin = bounced ? 0 : spin;
      B.pose = vy < 0 ? "launch" : bounced ? "launch" : Math.abs(vy) > 0.55 ? "tuck" : "launch";
      if (vy > 0) {
        const under = ledgeUnder(B.x, fromY - 1);
        if (under && B.y >= under.top) {
          B.y = under.top;
          if (vy > 0.85 && !bounced) {
            bounced = vy;
            vy *= -0.3;
            vx *= 0.35;
            jolt(0.005);
            burst(5, 0, 0, "#c2bdb4", 22);
          } else {
            const p = PERCHES.find((item) => item.el() === under.el);
            const perch = p || { id: "ledge", label: "Dropped here", spots: [] };
            const rect = under.el.getBoundingClientRect();
            S.anchor = { el: under.el, spot: ["left", B.x - rect.left], inset: wordInset(under.el), perch };
            toSpace("page");
            yield* land(1);
            if (bounced > 1.35) {
              sparkles(3);
              yield* hold("ouch", 900);
              yield* hold("recover", 320);
              B.pose = "rest";
            }
            S.dropped = S.anchor;
            return;
          }
        }
      }
      if (B.y > innerHeight + 96) return;
      yield;
    }
  }
  const release = (event) => {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const old = drag;
    drag = null;
    if (!old.on) return;
    layer.classList.remove("is-dragging");
    if (hit.hasPointerCapture?.(old.id)) hit.releasePointerCapture(old.id);
    suppressClick = performance.now() + 350;
    const now = performance.now();
    const track = old.track.filter((p) => now - p.t < 110);
    const first = track[0];
    const last = track[track.length - 1];
    const dt = first ? Math.max(16, last.t - first.t) : 1;
    const vx = first ? clamp((last.x - first.x) / dt, -1.5, 1.5) : 0;
    const vy = first ? clamp((last.y - first.y) / dt, -1.5, 1.2) : 0;
    S.dropped = null;
    run("fall", fall(vx, vy), () => {
      const spot = S.dropped;
      if (spot) return settleIn(spot);
      return leave("bottom");
    });
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  addEventListener("blur", () => release());

  const REACTIONS = {
    wave: { label: "Wave", *go() { sparkles(2); yield* hold("wave", 1000, (q, t) => { B.rot = 2.5 * Math.sin(t / 110) * arc(q); }); } },
    dodge: { label: "Sidestep", *go() { yield* hold("dodge", 620, (q) => { B.ox = -16 * arc(q); }); } },
    startle: { label: "Startled hop", *go() { jolt(-0.005); yield* hold("recoil", 640, (q) => { B.lift = 22 * arc(q * 1.7) * (q < 0.59 ? 1 : 0); }); } },
    swat: { label: "Swat", *go() { yield* hold("crouch", 90); poke(); yield* hold("swat", 520); } },
    kick: { label: "High kick", *go() { yield* hold("crouch", 90); poke(); jolt(-0.003); yield* hold("kick", 540); } },
    backflip: {
      label: "Backflip",
      *go() {
        yield* hold("crouch", 120, (q) => { squash = 0.13 * q; });
        jolt(-0.006);
        yield* wait(640, (q) => {
          B.pose = q < 0.16 ? "launch" : q < 0.84 ? "tuck" : "launch";
          B.lift = 58 * 4 * q * (1 - q);
          B.spin = -360 * smooth(clamp((q - 0.1) / 0.78, 0, 1));
        });
        B.spin = 0;
        B.lift = 0;
        yield* land(1);
      },
    },
    juggle: { label: "Juggling", *go() { yield* wait(2200, (q, t) => juggle(t)); } },
    moonwalk: {
      label: "Moonwalk",
      *go() {
        for (const [from, to] of [[0, -26], [-26, 0]]) {
          B.flip = to < from ? -1 : 1;
          yield* wait(720, (q, t) => {
            B.ox = mix(from, to, smooth(q));
            const step = Math.floor(t / 180) % 2;
            B.pose = step ? "crouch" : "rest";
            B.rot = step ? -3 : 3;
          });
        }
        B.flip = 1;
        B.ox = 0;
        B.rot = 0;
        yield* hold("wave", 400);
      },
    },
    confetti: { label: "Party popper", *go() { yield* hold("crouch", 120); confetti(); jolt(-0.005); yield* hold("launch", 420, (q) => { B.lift = 24 * arc(q); }); B.lift = 0; yield* hold("wave", 700); } },
    surprise: { label: "Jack in the box", *go() { jolt(-0.004); yield* hold("surprise", 1300); } },
    tumble: { label: "Tumble", *go() { sparkles(3); jolt(0.006); yield* hold("ouch", 900); yield* hold("recover", 340); } },
    nap: { label: "Nap", *go() { const until = clock + 5200; yield* nap(() => clock > until); } },
  };
  let poked = null;
  function poke() {
    const at = poked || onScreen();
    const ring = document.createElement("span");
    ring.className = "cp-poke";
    ring.style.left = `${at.x}px`;
    ring.style.top = `${at.y}px`;
    document.body.append(ring);
    ring.animate([{ opacity: 0.9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(2)" }], { duration: 420, easing: "ease-out" }).onfinish = () => ring.remove();
  }
  let lastReaction = "";
  let lastPoke = 0;
  function react(name) {
    if (!live() || busy()) return;
    const asleep = B.pose === "sleep";
    lastActive = performance.now();
    if (asleep) return;
    const options = ["wave", "dodge", "startle", "swat", "kick", "backflip", "juggle", "moonwalk", "confetti"].filter((n) => n !== lastReaction);
    const chosen = name || pick(options);
    lastReaction = chosen;
    actor.dataset.reaction = chosen;
    statusEl.textContent = REACTIONS[chosen].label;
    interrupt(REACTIONS[chosen].go());
  }
  hit.addEventListener("click", (event) => {
    event.stopPropagation();
    const now = performance.now();
    if (now < suppressClick || now - lastPoke < 500) return;
    lastPoke = now;
    if (calmMotion.matches) {
      B.pose = "wave";
      render();
      setTimeout(() => { B.pose = "rest"; render(); }, 900);
      return;
    }
    poked = event.detail ? { x: event.clientX, y: event.clientY } : null;
    react();
  });

  /* ==========================================================================
     The page talks to him
     ========================================================================== */
  addEventListener("portfolio:section", (event) => {
    S.want = clamp(event.detail.index, 0, Math.max(0, orbs.length - 1));
    if (S.mode === "rail" && live()) soon(performance.now() - lastScroll < 200 ? 110 : 40);
    if (S.mode === "rail" && live() && S.want !== S.orb) {
      clearTimeout(decideTimer);
      decideTimer = setTimeout(() => { if (S.mode === "rail" && S.want !== S.orb && !held) travel(S.want); else decide(); }, 120);
    }
    if (!live()) still();
  });
  addEventListener("portfolio:hero-shot", (event) => {
    if (!live() || S.anchor?.perch?.id !== "hero" || S.mode !== "perch") return;
    const perch = perchById("hero");
    const el = perch.el();
    if (!el) return;
    // The card is pulled out from under him, so he jumps and comes down on the new one.
    const anchor = { el, spot: S.anchor.spot, inset: 1, perch };
    held = null;
    run("move", (function* () {
      yield* leap(anchor, { above: 58, flips: Math.random() < 0.4 ? -1 : 0 });
    })(), () => {
      S.anchor = anchor;
      run("perch", (function* () {
        yield* perch.shot(event.detail.id);
        yield* inhabit(anchor);
      })());
    });
  });
  addEventListener("portfolio:diagram-sim", (event) => {
    if (!live()) return;
    if (S.mode === "perch" && S.anchor?.perch?.sim === event.detail.kind) cues.push(event.detail);
  });
  addEventListener("portfolio:email-copied", () => {
    if (!live()) return;
    const mail = () => {
      const perch = S.anchor?.perch;
      if (S.mode === "perch" && perch?.id === "contact") interrupt(perch.mail());
      else throwPlaneFromButton();
    };
    if (S.mode === "perch" && S.anchor?.perch?.id === "contact") mail();
    else throwPlaneFromButton();
  });
  function throwPlaneFromButton() {
    const at = $("[data-email-at]")?.getBoundingClientRect();
    if (!at) return;
    const keep = { x: B.x, y: B.y, space: B.space };
    Object.assign(B, { x: at.left + at.width / 2, y: at.top + 60, space: "rail" });
    throwPlane();
    Object.assign(B, keep);
  }
  addEventListener("portfolio:back-to-top", () => {
    if (!live() || S.mode === "drag" || S.mode === "fall") return;
    if (B.hidden) return;
    // Up and away on a balloon, wherever he happens to be.
    straighten();
    toSpace("rail");
    S.anchor = null;
    delete actor.dataset.stage;
    const from = { x: B.x, y: B.y };
    run("ride", (function* () {
      yield* hold("crouch", 90);
      yield* wait(1500, (q, t) => {
        B.pose = "balloon-pull";
        B.x = from.x + 9 * Math.sin(t / 260) * clamp(t / 400, 0, 1);
        B.y = from.y - (from.y + 40) * easeIn(q) * 1.02;
        B.rot = -4 * Math.sin(t / 260);
      });
    })(), () => {
      leave("top");
    });
  });
  addEventListener("portfolio:exp-view-change", () => { if (ready) soon(700); });

  let filmOpen = false;
  let cameo = null;
  addEventListener("portfolio:film", (event) => {
    filmOpen = event.detail.open;
    if (calmMotion.matches) return;
    if (filmOpen) {
      // He watches too, from the top edge of the player.
      cameo = document.createElement("span");
      cameo.className = "cp-cameo";
      cameo.setAttribute("aria-hidden", "true");
      event.detail.film.prepend(cameo);
      setSprite(cameo, "popcorn-watch");
      let munch = false;
      cameo.timer = setInterval(() => {
        munch = !munch;
        setSprite(cameo, munch ? "popcorn-munch" : "popcorn-watch");
      }, 1700);
    } else if (cameo) {
      clearInterval(cameo.timer);
      cameo.remove();
      cameo = null;
      soon(300);
    }
  });

  document.querySelectorAll("[data-about-cue]").forEach((el) => {
    const go = () => {
      if (!live() || !canHover.matches || S.mode !== "perch" || S.anchor?.perch?.id !== "about") return;
      if (el.dataset.aboutCue === "grill") {
        if (!held) interrupt(perchById("about").grill());
      } else fx("cp-glyph", "♥", -24, -44, float(-6, -30), 1000, { color: "#ff7b72" });
    };
    el.addEventListener("pointerenter", go);
  });

  /* ---------- the visitor ---------- */
  let lastY = 0;
  addEventListener("scroll", () => {
    const now = performance.now();
    if (now - lastScroll > 260) scrollSince = now;
    lastScroll = now;
    lastActive = now;
    if (S.mode === "off" && Math.abs(scrollY - lastY) > 2) S.from = scrollY > lastY ? "top" : "bottom";
    lastY = scrollY;
    if (!live()) return;
    if (!raf) wake();
    if (!busy()) soon();
  }, { passive: true });
  addEventListener("keydown", active, { passive: true });
  addEventListener("touchstart", active, { passive: true });
  let resizeTimer = 0;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!live()) return still();
      hit.disabled = false;
      if (S.mode === "rail" && !railReady()) leave("top");
      else if (S.mode === "perch") {
        // The layout may have moved under him: check that his spot still works.
        const same = survey().find((c) => c.perch === S.anchor?.perch);
        if (same) S.anchor.spot = same.spot;
        else if (S.anchor?.perch.id !== "ledge") leave("top");
      }
      soon(80);
    }, 160);
  }, { passive: true });
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hiddenAt = performance.now();
      cancelAnimationFrame(raf);
      raf = 0;
      release();
    } else {
      lastActive = performance.now();
      lastReal = performance.now();
      wake();
      soon(200);
      if (performance.now() - hiddenAt > 15000 && !busy() && !B.hidden && live()) react("wave");
    }
  });
  calmMotion.addEventListener("change", () => (live() ? decide() : still()));
  wide.addEventListener("change", () => { if (live()) leave("top"); else still(); });

  /* ==========================================================================
     Drawing
     ========================================================================== */
  function setSprite(el, pose) {
    const i = Math.max(0, POSES.indexOf(pose));
    el.style.backgroundImage = `url("${SHEET}")`;
    el.style.backgroundPosition = `${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%`;
  }
  let drawnPose = "";
  let drawnGaze = "";
  function gazeNow() {
    if (B.pose !== "rest" || B.lift || B.behind || !pointer.seen || !canHover.matches || (S.mode !== "rail" && S.mode !== "perch")) return "";
    const at = onScreen();
    const dx = pointer.x - at.x;
    const dy = pointer.y - (at.y - 48);
    return dy > 110 && Math.abs(dx) < 260 ? "look-down" : dx < -56 ? "look-left" : dx > 18 ? "look-right" : "";
  }
  function render() {
    layer.classList.toggle("on-page", B.space === "page");
    layer.classList.toggle("is-off", B.hidden);
    if (B.hidden) {
      dropStaleProps();
      return;
    }
    const k = size();
    const resting = (S.mode === "perch" || S.mode === "rail") && !B.ox;
    const x = resting ? Math.round(B.x) : B.x;
    const y = resting ? Math.round(B.y) : B.y;
    actor.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${k})`;
    if (B.pose !== drawnPose) {
      // a change of pose always carries a little weight
      if (drawnPose && !B.lift && !B.depth) jolt(0.0007);
      setSprite(spriteEl, B.pose);
      drawnPose = B.pose;
      actor.dataset.pose = B.pose;
    }
    const gaze = gazeNow();
    if (gaze !== drawnGaze) {
      if (gaze) setSprite(gazeEl, gaze);
      bodyEl.classList.toggle("is-gazing", Boolean(gaze));
      drawnGaze = gaze;
    }
    const breath = B.lift > 0 || B.depth || B.spin ? 0 : 0.011 * Math.sin(clock / 760);
    const sy = 1 - squash + breath;
    const sx = (1 + squash * 0.8 - breath * 0.5) * B.flip;
    const drop = (FOOT_GAP[B.pose] || 0) + B.depth - B.lift;
    clipEl.classList.toggle("is-behind", B.behind);
    // spin turns around his middle, rot leans from the feet
    bodyEl.style.transform = `translate(${B.ox.toFixed(2)}px, ${drop.toFixed(2)}px) rotate(${B.rot.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})${B.spin ? ` translateY(-32px) rotate(${(B.spin * B.flip).toFixed(1)}deg) translateY(32px)` : ""}`;
    bodyEl.style.opacity = String(B.alpha);
    bodyEl.style.clipPath = B.wipe ? `inset(${(28 + B.wipe * 72).toFixed(1)}% -20px 0 -20px)` : "";
    hit.style.transform = `translate(${B.ox.toFixed(1)}px, ${(-Math.max(-SIT, B.lift)).toFixed(1)}px)`;
    const grounded = S.anchor && !B.behind && B.alpha > 0.5;
    const near = clamp(1 - B.lift / 60, 0.25, 1);
    shadowEl.style.opacity = grounded && B.lift > -4 ? (0.8 * near).toFixed(2) : "0";
    shadowEl.style.transform = `translateX(${B.ox.toFixed(1)}px) scale(${near.toFixed(2)})`;
    dropStaleProps();
  }

  function tick(real) {
    raf = -1; // busy: a script that starts another one mid-frame must not start a second loop
    const dt = paused ? 0 : clamp(real - lastReal, 0, 50) * speed;
    lastReal = real;
    if (!live()) return still();
    clock += dt;
    watch();
    if (dt) {
      stamp += 1;
      // On a card or an orb his position is simply the position of that surface.
      if (S.anchor) {
        const p = pointOf(S.anchor);
        B.space = p.space;
        B.x = p.x;
        B.y = p.y;
      }
      advance();
      settleSpring(dt);
    }
    render();
    // Off stage there is nothing to animate, so nothing runs.
    raf = S.mode !== "off" || overlay || performance.now() - lastScroll < 1200 ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (raf || document.hidden) return;
    lastReal = performance.now();
    raf = requestAnimationFrame(tick);
  }

  // Reduced motion: he is there, he just stands still.
  function still() {
    cancelAnimationFrame(raf);
    raf = 0;
    script = null;
    straighten();
    squash = 0;
    B.pose = "rest";
    B.flip = 1;
    if (SNAPSHOT) B.hidden = true;
    else if (railReady()) {
      Object.assign(B, { space: "rail", x: railX(), y: orbY(S.want), hidden: false });
    } else {
      const perch = perchById("contact");
      const el = perch.el();
      if (!el) B.hidden = true;
      else {
        const p = pointOf({ el, spot: perch.spots[0], inset: perch.inset() });
        Object.assign(B, { ...p, hidden: false, pose: "sit-dangle", lift: -SIT });
      }
    }
    stamp += 1;
    render();
  }

  /* ==========================================================================
     Lab: every move, scene and reaction on a button (local only, see scripts/review-ui)
     ========================================================================== */
  function announceState() {
    actor.dispatchEvent(new CustomEvent("companionstate", { bubbles: true, detail: window.__companionLab.getState() }));
  }
  window.__companionLab = {
    listMoves: () => Object.entries(MOVES).map(([name, m]) => ({ name, label: m.label, dir: m.dir, enter: m.enter || "" })),
    listScenes: () => PERCHES.map((p) => ({ id: p.id, label: p.label, section: p.at })),
    listReactions: () => Object.entries(REACTIONS).map(([name, r]) => ({ name, label: r.label })),
    listPoses: () => [...POSES],
    getState: () => ({ action: actor.dataset.move || S.mode, mode: S.mode, pose: B.pose, stage: actor.dataset.stage || "", phase: S.mode, videoTime: actor.dataset.videoTime || "", current: S.orb, wanted: S.want, speed, paused, ...onScreen(), space: B.space, hidden: B.hidden, lift: B.lift, depth: B.depth, ox: B.ox }),
    setSpeed(value) { speed = clamp(Number(value) || 1, 0.1, 2.5); },
    setPaused(value) { paused = Boolean(value); wake(); },
    survey: () => survey().map((c) => ({ id: c.perch.id, spot: c.spot })),
    setDebugOutlines(on) {
      document.querySelectorAll(".cp-outline").forEach((el) => el.classList.remove("cp-outline"));
      if (on) PERCHES.forEach((p) => p.el()?.classList.add("cp-outline"));
    },
    forcePose(name) {
      run(S.mode === "off" ? "rail" : S.mode, (function* () {
        straighten();
        for (;;) {
          B.pose = POSES.includes(name) ? name : "rest";
          yield;
        }
      })());
    },
    goHome() { if (railReady()) leave("top"); },
    snapHome(index = 0) {
      straighten();
      S.orb = S.want = clamp(Number(index) || 0, 0, orbs.length - 1);
      S.anchor = { orb: S.orb };
      B.space = "rail";
      B.hidden = false;
      B.pose = "rest";
      run("rail", inhabitRail());
    },
    playMove(name, enter = false, to = null) {
      let target = Number(to);
      if (to === null) {
        // start from a sensible orb for the direction this move belongs to
        const { dir, max = 999 } = MOVES[name];
        const up = dir === "up" || (dir === "both" && S.orb > 2);
        this.snapHome(up ? 4 : 1);
        target = max < 200 ? S.orb + (up ? -1 : 1) : up ? 1 : 4;
      }
      S.want = target;
      if (enter) {
        const fromTop = MOVES[name].enter !== "bottom";
        const a = fromTop ? headerH() - 4 : innerHeight + 74;
        run("move", alongRail(name, a, orbY(target), target, true), settleOnRail);
      } else travel(target, name);
    },
    playReaction: (name) => react(name),
    playScene(id, { scroll = true } = {}) {
      const perch = perchById(id);
      if (!perch) return false;
      if (id === "timeline") $('[data-exp-view="timeline"]')?.click();
      if (id === "roles") $('[data-exp-view="roles"]')?.click();
      const el = perch.el();
      if (!el) return false;
      if (scroll) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.42), behavior: "instant" });
      S.visits[id] = 0;
      leave("top");
      clearTimeout(decideTimer);
      setTimeout(() => {
        const spot = survey().find((c) => c.perch === perch);
        goTo({ el, spot: spot?.spot || perch.spots[0], inset: perch.inset ? perch.inset() : 1, perch });
      }, 700);
      return true;
    },
    demoScrollCarry() {
      this.playScene("showtracker");
      setTimeout(() => window.scrollBy({ top: 320, behavior: "smooth" }), 3200);
      setTimeout(() => window.scrollBy({ top: 440, behavior: "smooth" }), 5200);
    },
  };

  /* ---------- hello ---------- */
  let ready = false;
  // He is the last thing to load: the page is complete before his drawings are even requested.
  const pageReady = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => addEventListener("load", resolve, { once: true }));
  pageReady.then(() => {
    const sheet = new Image();
    sheet.src = SHEET;
    return sheet.decode().catch(() => {});
  }).then(() => {
    S.want = S.orb = Math.max(0, orbs.findIndex((a) => a.classList.contains("active")));
    layer.classList.add("is-ready");
    hit.disabled = false;
    hit.title = canHover.matches ? "Click him, or pick him up and drop him somewhere" : "";
    if (!live()) return still();
    // Let the page arrive first.
    setTimeout(() => {
      ready = true;
      S.since = performance.now();
      decide();
    }, LAB ? 100 : 1100);
  });
})();
