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
