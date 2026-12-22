/* The ride. Scroll position is turned into a place on one long road; everything on stage follows from that place.
   Scrolling back rides him back. Standing still lets each scene play out on its own. */
(() => {
  const story = document.querySelector("[data-story]");
  if (!story || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $ = (s, el = document) => el.querySelector(s);
  const root = document.documentElement;
  const stage = $(".stage", story);
  const track = $(".ride-track", story);
  const chapters = [...story.querySelectorAll(".ch")];
  const rider = $(".rider", story);
  const riderBody = $(".rider-body", story);
  const sprite = $(".rider-body i", story);
  const board = $(".rider-board", story);
  const shadow = $(".rider-shadow", story);
  const fxBox = $(".rider-fx", story);
  const sayEl = $(".rider-say", story);
  const soil = $(".soil", story);
  const ahead = $(".road-ahead", story);
  const done = $(".road-done", story);
  const far = $(".far", story);
  const skies = [...story.querySelectorAll(".sky i")];
  const stars = $(".stars", story);
  const sun = $(".sun", story);
  const moon = $(".moon", story);
  const miles = [...story.querySelectorAll(".miles a")];
  const milesFill = $(".miles-line i", story);
  const hint = $(".hint", story);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const arc = (t) => Math.sin(clamp(t, 0, 1) * Math.PI);
  const last = chapters.length - 1;

  /* ---------- sprites: same sheet and order as the companion ---------- */
  const POSES = ["rest", "crouch", "launch", "tuck", "land", "wave", "sit-dangle", "look-left", "look-right", "look-down", "grab", "compress", "push", "recover", "recoil", "dodge", "swat", "kick", "ouch", "surprise", "release", "typing-a", "typing-b", "inspect", "blaster-aim", "blaster-fire", "popcorn-watch", "popcorn-munch", "sleep", "yuna-pet", "wings", "balloon", "balloon-pull", "balloon-arrive"];
  const FOOT = { "blaster-aim": 2, "blaster-fire": 2, inspect: 2, sleep: 2, "yuna-pet": 2, "popcorn-watch": 1, "popcorn-munch": 1 };
  let pose = "";
  const strike = (name) => {
    if (name === pose) return;
    pose = name;
    const i = POSES.indexOf(name);
    sprite.style.backgroundPosition = `${((i % 7) / 6) * 100}% ${(Math.floor(i / 7) / 4) * 100}%`;
  };

  /* ---------- the road ---------- */
  let W, H, K, STEP, GY, R, phone, stops, roads, dwell, travel, starts, total, room, lights;
  let years = [];
  let drawnFor = "";
  // The height that stays visible while a phone's address bar comes and goes.
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;visibility:hidden;width:0;height:100vh;height:100svh";
  document.body.append(probe);
  const cos = (x, c, w) => (Math.abs(x - c) >= w ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (x - c)) / w));
  function measure() {
    // A phone on its side is too low for a stage, so it gets the stacked chapters.
    const rides = probe.offsetHeight >= 480;
    root.classList.toggle("riding", rides);
    if (!rides) {
      W = H = 0;
      story.style.height = "";
      chapters.forEach((ch) => { ch.style.transform = ""; });
      story.querySelectorAll(".ch-stats").forEach((el) => el.classList.add("in"));
      return;
    }
    W = stage.clientWidth;
    H = stage.clientHeight;
    phone = W < 861;
    const tablet = phone && W > 599;
    const compact = phone && H < 620;
    root.classList.toggle("tablet", tablet);
    root.classList.toggle("compact", compact);
    K = phone ? clamp(H / 640, 0.92, tablet ? 1.55 : 1.2) : clamp(H / 560, 1.25, 1.75);
    STEP = W * (phone ? 1.85 : 1.56);
    GY = Math.round(H - (phone ? (compact ? 76 : tablet ? 118 : 92) : clamp(H * 0.17, 104, 160)));
    R = phone ? 42 : clamp(H * 0.082, 48, 78);
    // On phones the words come first. The set, the sun and the moon share what is left under them.
    const words = chapters.map((ch) => {
      const copy = $(".ch-copy", ch);
      return copy.offsetTop + copy.offsetHeight;
    });
    room = words.map((y) => GY - y);
    chapters.forEach((ch, i) => ch.style.setProperty("--room", `${Math.max(0, Math.round(room[i] - 20))}px`));
    stops = chapters.map((ch, i) => i * STEP + W * (phone ? (i === 0 ? (room[0] > 112 * K ? 0.5 : 0.84) : i === last ? 0.24 : tablet ? 0.17 : 0.215) : Number(ch.dataset.x)));
    roads = chapters.slice(0, -1).map((ch, i) => ({ type: ch.dataset.road, c: i * STEP + W + (STEP - W) / 2, w: Math.min((STEP - W) * 0.62, phone ? 230 : 380) }));
    // How much scrolling each stop and each stretch of road takes.
    dwell = chapters.map((ch, i) => H * (i === 0 ? 0.3 : i === last ? 0.42 : ch.classList.contains("ch-product") ? 0.55 : 0.65));
    travel = H * 0.95;
    starts = [];
    total = 0;
    dwell.forEach((d, i) => {
      starts[i] = total;
      total += d + (i < last ? travel : 0);
    });
    story.style.height = `${total + H}px`;
    stage.style.setProperty("--floor", `${H - GY}px`);
    chapters.forEach((ch, i) => { ch.style.transform = `translate3d(${i * STEP}px, 0, 0)`; });
    years = chapters.flatMap((ch, i) => (i && $(".ch-year", ch) ? { el: $(".ch-year", ch), i, fill: -1 } : []));
    years.forEach(({ el, i }) => {
      el.style.left = `${roads[i - 1].c - i * STEP}px`;
      el.style.fontSize = "";
    });
    const sets = chapters.map((ch) => $(".ch-set", ch).offsetHeight);
    years.forEach((year) => {
      year.width = year.el.offsetWidth;
      year.size = parseFloat(getComputedStyle(year.el).fontSize);
    });
    // Each numeral lives between two stops, so it has to fit between two screens.
    years.forEach((year) => {
      const fit = Math.min(1, ((STEP - W) * 0.96) / year.width);
      if (fit < 1) year.el.style.fontSize = `${year.size * fit}px`;
      year.width *= fit;
      year.from = roads[year.i - 1].c - year.width / 2;
    });
    // The sun climbs from 2017 to 2023, sets for the after-hours projects, and comes up again at the end.
    const height = [-0.2, -0.12, 0.02, 0.2, 0.5, 0.66, -0.3, -0.34, -0.3, 0.44];
    const stars = [1, 0.9, 0.7, 0.35, 0, 0, 0.85, 0.7, 0.35, 0];
    lights = chapters.map((ch, i) => {
      const sky = Number(ch.dataset.sky);
      const gap = GY - sets[i] - words[i];
      const between = words[i] + gap / 2;
      const designed = GY - H * (phone ? 0.5 : 0.62) * height[sky];
      const night = sky > 5 && sky < 9;
      return {
        sky,
        stars: stars[sky],
        // On wide screens it rises to the left of him in 2019, not right behind his head.
        sunX: W * (i === last ? 0.7 : i === 3 && !phone ? 0.345 : 0.3 + i * 0.05),
        sunY: !phone ? designed : height[sky] > 0.3 && gap > 64 ? between : Math.max(designed, words[i] + 46),
        moon: night && (!phone || gap > 74) ? 1 : 0,
        moonX: W * (1.02 - i * 0.03),
        moonY: phone ? between : H * 0.17,
      };
    });
    if (drawnFor !== `${W}x${H}`) drawSkyline();
    drawnFor = `${W}x${H}`;
    placeLamps();
    drawn = -1;
  }
  // Height of the road above (negative) or below its base line at a point.
  function bump(x) {
    let y = 0;
    for (const { type, c, w } of roads) {
      if (x < c - w || x > c + w) continue;
      if (type === "dip") y += R * cos(x, c, w);
      else if (type === "hill") y -= R * 0.9 * cos(x, c, w);
      else {
        // a kicker, a gap, and a softer ramp to land on
        const lip = c - w * 0.26;
        const land = c + w * 0.3;
        if (x <= lip) y -= R * 0.86 * Math.pow((x - (c - w)) / (lip - (c - w)), 2.1);
        else if (x >= land) y -= R * 0.72 * Math.pow(1 - (x - land) / (c + w - land), 1.7);
      }
    }
    return y;
  }
  // Is he in the air here? Returns how far through the jump, or null.
  function flight(x) {
    for (const { type, c, w } of roads) {
      if (type !== "jump") continue;
      const a = c - w * 0.26;
      const b = c + w * 0.3;
      if (x > a && x < b) {
        const t = (x - a) / (b - a);
        return { t, y: mix(-R * 0.86, -R * 0.72, t) - R * 1.5 * 4 * t * (1 - t) };
      }
    }
    return null;
  }

  // Stop scrolling over a gap and he still finishes the jump: the picture drifts on to the ramp, the page stays put.
  function settle(s, way) {
    const { i, t } = locate(s);
    if (!t) return s;
    const place = (k) => mix(stops[i], stops[i + 1], smooth(k));
    if (!flight(place(t))) return s;
    const { c, w } = roads[i];
    const goal = way > 0 ? c + w * 0.3 + 16 : c - w * 0.26 - 16;
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 16; k += 1) {
      const middle = (lo + hi) / 2;
      if (place(middle) < goal) lo = middle;
      else hi = middle;
    }
    return starts[i] + dwell[i] + travel * lo;
  }

  /* ---------- scenery that is quicker to grow than to draw ---------- */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const DEPTH = 0.3;
  function drawSkyline() {
    seed = 7;
    const width = last * STEP * DEPTH + W + 40;
    const h = Math.min(300, H * 0.4);
    const dubai = [4 * STEP * DEPTH + W * 0.35, 4 * STEP * DEPTH + W * 1.05];
    let d = `M0 ${h}`;
    let windows = "";
    for (let x = 0; x < width; ) {
      const there = x > dubai[0] && x < dubai[1];
      const w = there ? 16 + rnd() * 22 : 26 + rnd() * 52;
      const top = there ? h - (90 + rnd() * (h - 120)) : h - (18 + rnd() * h * 0.3);
      d += `V${top.toFixed(0)}${there && rnd() > 0.45 ? `L${(x + w / 2).toFixed(0)} ${(top - 34 - rnd() * 26).toFixed(0)}L${(x + w).toFixed(0)} ${top.toFixed(0)}` : `H${(x + w).toFixed(0)}`}`;
      for (let wy = top + 10; wy < h - 8; wy += 13) for (let wx = x + 6; wx < x + w - 6; wx += 10) if (rnd() > 0.8) windows += `M${wx.toFixed(0)} ${wy.toFixed(0)}h3v4h-3z`;
      x += w + (rnd() > 0.8 ? 14 : 0);
    }
    far.innerHTML = `<svg width="${width.toFixed(0)}" height="${h}" viewBox="0 0 ${width.toFixed(0)} ${h}"><path class="city" d="${d}V${h}Z"/><path class="windows" d="${windows}"/></svg>`;
  }
  let lamps = [];
  function placeLamps() {
    lamps.forEach((lamp) => lamp.el.remove());
    lamps = [];
    roads.forEach(({ c, w }) => {
      const reach = phone ? w * 0.72 : (STEP - W) / 2 + 46;
      for (const x of [c - reach, c + reach]) {
        const el = document.createElement("span");
        el.className = "lamp";
        el.style.transform = `translate3d(${x}px, ${GY + bump(x)}px, 0)`;
        track.append(el);
        lamps.push({ el, x });
      }
    });
  }

  /* ---------- small effects ---------- */
  const puff = (className, text, x, y, frames, ms) => {
    const el = document.createElement("span");
    el.className = className;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    fxBox.append(el);
    el.animate(frames, { duration: ms, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }).onfinish = () => el.remove();
  };
  const dust = () => {
    for (let i = 0; i < 6; i += 1) puff("dust", "", 0, -2, [{ opacity: 0.8, transform: "none" }, { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 90}px, ${-6 - Math.random() * 26}px) scale(2)` }], 520);
  };
  const rise = (text, x, color) => puff(`glyph ${color || ""}`, text, x, -84, [{ opacity: 0, transform: "translateY(6px) scale(.6)" }, { opacity: 1, transform: "translateY(-10px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-30px) scale(.9)" }], 1100);
  const confetti = () => {
    const colors = ["#ffb454", "#7fe0b0", "#f2efe9", "#ff7b72", "#9bb4dc"];
    for (let i = 0; i < 26; i += 1) {
      const x = -90 + (180 * i) / 25;
      const spin = (Math.random() - 0.5) * 900;
      const el = document.createElement("span");
      el.className = "bit";
      el.style.background = colors[i % 5];
      el.style.top = "-60px";
      fxBox.append(el);
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 1, transform: `translate(${x * 0.7}px, ${-90 - Math.random() * 60}px) rotate(${spin / 2}deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${x * 1.2}px, 46px) rotate(${spin}deg)` }], { duration: 1500 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" }).onfinish = () => el.remove();
    }
  };
  let sayTimer = 0;
  const say = (text, ms = 2400) => {
    clearTimeout(sayTimer);
    if (phone && room[Math.max(0, active)] < 124 * K) return;
    sayEl.textContent = text;
    sayEl.classList.add("on");
    sayTimer = setTimeout(() => sayEl.classList.remove("on"), ms);
  };

  /* ---------- what he does at each stop. t: ms since he arrived, b: scene progress ---------- */
  const alternate = (a, b, t, ms) => strike(Math.floor(t / ms) % 2 ? a : b);
  const scenes = {
    wave: (t) => {
      strike(t % 7000 < 1700 ? "wave" : t % 7000 < 4600 ? "rest" : "look-right");
      return { rot: t % 7000 < 1700 ? 2.4 * Math.sin(t / 120) : 0 };
    },
    listen: (t, b) => {
      if (b < 0.46) alternate("look-left", "look-right", t, 520);
      else strike(b < 0.75 ? "release" : "rest");
      return { rot: b < 0.46 ? 1.6 * Math.sin(t / 90) : 0 };
    },
    type: (t, b) => {
      if (b < 0.86) alternate("typing-a", "typing-b", t, 280);
      else strike(t % 9000 < 6500 ? "rest" : "wave");
      return {};
    },
    code: (t, b) => {
      if (b < 0.88) alternate("typing-a", "typing-b", t, 210);
      else strike(t % 6000 < 1400 ? "launch" : "look-right");
      return { lift: b >= 0.88 && t % 6000 < 1400 ? 16 * Math.abs(Math.sin(t / 230)) : 0 };
    },
    inspect: (t, b) => {
      strike(b < 0.9 || t % 8000 < 5500 ? "inspect" : "rest");
      return { flip: -1, ox: 8 * Math.sin(t / 900), rot: -2 * Math.sin(t / 700) };
    },
    cheer: (t) => {
      const k = t % 6400;
      strike(k < 900 ? "launch" : k < 2600 ? "wave" : "look-right");
      return { lift: k < 900 ? 30 * Math.abs(Math.sin((k / 900) * Math.PI)) : 0 };
    },
    blaster: (t) => {
      const video = $('[data-product="clipvault"] .shelf-loop', story);
      const now = video && !video.paused && video.readyState >= 2 ? video.currentTime % 12 : (t / 1000) % 12;
      const shot = [0.72, 1.92, 2.62, 8].find((at) => now >= at && now < at + 0.3);
      if (shot && scenes.lastShot !== shot) {
        scenes.lastShot = shot;
        puff("flash", "", 30, -60, [{ opacity: 1, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.8)" }], 240);
      }
      if (!shot) scenes.lastShot = 0;
      strike(shot ? "blaster-fire" : now > 9.7 && now < 11.4 ? "wave" : "blaster-aim");
      return { flip: -1, rot: shot ? -5 : 1.2 * Math.sin(t / 300) };
    },
    popcorn: (t) => {
      strike(t % 4200 > 2900 ? "popcorn-munch" : "popcorn-watch");
      return { flip: -1, rot: 0.8 * Math.sin(t / 900) };
    },
    yuna: (t) => {
      strike("yuna-pet");
      if (t - (scenes.heart || -9e9) > 2300 || t < scenes.heart) {
        scenes.heart = t;
        rise("♥", -40, "coral");
      }
      return { rot: Math.sin(t / 640) };
    },
    send: (t) => {
      if (scenes.sentAt && performance.now() - scenes.sentAt < 1300) strike("release");
      else strike(t % 6000 < 1500 ? "wave" : "rest");
      return { rot: t % 6000 < 1500 ? 2 * Math.sin(t / 120) : 0 };
    },
  };

  /* ---------- from scroll to a place on the road ---------- */
  const top = () => story.offsetTop;
  function locate(s) {
    for (let i = last; i >= 0; i -= 1) {
      if (s < starts[i]) continue;
      const into = s - starts[i];
      if (into <= dwell[i] || i === last) return { i, stay: clamp(into / dwell[i], 0, 1), t: 0 };
      return { i, stay: 1, t: clamp((into - dwell[i]) / travel, 0, 1) };
    }
    return { i: 0, stay: 0, t: 0 };
  }
  let shownS = Math.max(0, scrollY - top());
  let drawn = -1;
  let active = -1;
  let arrivedAt = 0;
  let previousX = 0;
  let facing = -1;
  let wasFlying = false;
  let speed = 0;
  let clock = performance.now();
  let pageS = shownS;
  let movedAt = clock;
  let way = 1;
  const beats = chapters.map(() => 0);
  let celebrated = false;

  function enter(i) {
    active = i;
    arrivedAt = performance.now();
    chapters.forEach((ch, k) => ch.classList.toggle("is-on", k === i));
    chapters[i].classList.add("seen");
    miles.forEach((a, k) => {
      a.classList.toggle("on", k === i);
      a.classList.toggle("past", k < i);
      if (k === i) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
    const stats = $(".ch-stats", chapters[i]);
    if (stats && !stats.classList.contains("in")) {
      setTimeout(() => {
        stats.classList.add("in");
        dispatchEvent(new CustomEvent("portfolio:count", { detail: { box: stats } }));
      }, 420);
    }
    if (i === 0 && !scenes.greeted) {
      scenes.greeted = true;
      setTimeout(() => active === 0 && say("Hi, I’m Ebrar."), 700);
    }
    if (chapters[i].id === "today") setTimeout(() => active === i && say("This is Yuna."), 900);
    if (i === last && !celebrated) {
      celebrated = true;
      setTimeout(confetti, 260);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!W) return;
    const dt = clamp(now - clock, 0, 60);
    clock = now;
    const page = clamp(scrollY - top(), 0, total);
    if (Math.abs(page - pageS) > 0.5) {
      way = page > pageS ? 1 : -1;
      pageS = page;
      movedAt = now;
    }
    const still = now - movedAt;
    const goal = still > 160 ? settle(page, way) : page;
    const outside = scrollY > top() + total + H * 0.9;
    if (outside || document.hidden) return;
    // A little inertia, so a notch of the wheel becomes a glide.
    shownS += (goal - shownS) * (1 - Math.exp(-dt / 110));
    if (Math.abs(goal - shownS) < 0.4) shownS = goal;
    const at = locate(shownS);
    const s = smooth(at.t);
    const next = Math.min(at.i + 1, last);
    const x = mix(stops[at.i], stops[next], s);
    const cam = mix(at.i * STEP, next * STEP, s);
    const near = at.t > 0.5 ? next : at.i;
    if (near !== active) enter(near);

    /* scene progress: scrolling pushes it, standing still lets it play */
    const riding = at.t > 0 && at.t < 1;
    const lived = riding ? 0 : (now - arrivedAt - 350) / 4200;
    beats[active] = clamp(Math.max(beats[active], riding ? 0 : at.stay, riding ? 0 : lived), 0, 1);
    chapters[active].style.setProperty("--b", beats[active].toFixed(3));

    /* camera */
    track.style.transform = `translate3d(${-cam.toFixed(2)}px, 0, 0)`;
    far.style.transform = `translate3d(${(-cam * DEPTH).toFixed(2)}px, 0, 0)`;

    /* rider */
    const v = (x - previousX) / Math.max(1, dt);
    previousX = x;
    speed += (v - speed) * 0.2;
    if (Math.abs(speed) > 0.05) facing = speed > 0 ? -1 : 1;
    const mount = riding ? smooth(clamp(at.t / 0.09, 0, 1)) * smooth(clamp((1 - at.t) / 0.09, 0, 1)) : 0;
    const air = flight(x);
    const y = GY + (air ? air.y : bump(x));
    const slope = air ? mix(-0.32, 0.3, air.t) : (bump(x + 6) - bump(x - 6)) / 12;
    let act = { flip: 1, rot: 0, ox: 0, lift: 0 };
    if (mount > 0) {
      const hop = at.t < 0.09 || at.t > 0.91 ? 26 * arc(mount) : 0;
      if (air) strike(air.t < 0.28 ? "launch" : air.t < 0.78 ? "tuck" : "crouch");
      else if (mount < 1) strike("launch");
      else if (still > 900) strike(still % 5200 < 3600 ? "rest" : way > 0 ? "look-right" : "look-left");
      else if (Math.abs(slope) > 0.09 || Math.abs(speed) < 0.06) strike("crouch");
      else strike(Math.floor(x / 120) % 3 === 0 ? "push" : "crouch");
      act = { flip: facing, rot: 0, ox: 0, lift: 13 * mount + hop / K };
      if (wasFlying && !air) dust();
    } else act = { flip: 1, rot: 0, ox: 0, lift: 0, ...scenes[chapters[active].dataset.pose](now - arrivedAt, beats[active]) };
    wasFlying = Boolean(air);
    const tilt = (Math.atan(slope) * 180) / Math.PI * mount;
    rider.style.transform = `translate3d(${(x - cam).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${K.toFixed(3)})`;
    const breath = mount ? 0 : 0.011 * Math.sin(now / 760);
    riderBody.style.transform = `translate(${act.ox || 0}px, ${((FOOT[pose] || 0) - (act.lift || 0)).toFixed(2)}px) rotate(${(act.rot || 0).toFixed(2)}deg) scale(${((act.flip || 1) * (1 - breath * 0.5)).toFixed(3)}, ${(1 + breath).toFixed(3)})`;
    // off the board it waits beside him; in the air it does a kickflip
    const parked = 1 - mount;
    const spin = air ? 360 * smooth(clamp((air.t - 0.12) / 0.66, 0, 1)) * -facing : 0;
    board.style.transform = `translate(${((phone ? -52 : -64) * parked).toFixed(2)}px, ${(air ? -10 * arc(air.t) : 0).toFixed(2)}px) rotate(${spin.toFixed(1)}deg)`;
    shadow.style.transform = `translateY(${air ? ((bump(x) - air.y) / K).toFixed(1) : 0}px) scale(${air ? 0.7 : 1})`;
    shadow.style.opacity = air ? "0.25" : "0.7";

    /* road: only the visible part is ever drawn */
    if (Math.abs(cam - drawn) > 0.3 || drawn < 0) {
      drawn = cam;
      let before = "";
      let after = "";
      let ground = "";
      const seg = phone ? 8 : 10;
      let gapB = false;
      let gapA = false;
      for (let px = -20; px <= W + 20; px += seg) {
        const wx = cam + px;
        const gap = flight(wx);
        const py = GY + bump(wx);
        ground += `${ground ? "L" : "M"}${px} ${(gap ? GY + 26 : py).toFixed(1)}`;
        if (gap) {
          gapB = gapA = true;
          continue;
        }
        before += `${!before || gapB ? "M" : "L"}${px} ${py.toFixed(1)}`;
        gapB = false;
        if (wx >= x - seg) {
          after += `${!after || gapA ? "M" : "L"}${px} ${py.toFixed(1)}`;
          gapA = false;
        }
      }
      soil.setAttribute("d", `${ground}V${H}H-20Z`);
      done.setAttribute("d", before);
      ahead.setAttribute("d", after || "M0 0");
    }

    /* light */
    const here = lights[at.i];
    const there = lights[next];
    skies.forEach((el, i) => {
      const a = i === here.sky ? 1 : i === there.sky ? s : 0;
      el.style.opacity = a.toFixed(3);
      el.style.visibility = a ? "visible" : "hidden";
    });
    stars.style.opacity = mix(here.stars, there.stars, s).toFixed(3);
    sun.style.transform = `translate3d(${mix(here.sunX, there.sunX, s).toFixed(1)}px, ${mix(here.sunY, there.sunY, s).toFixed(1)}px, 0)`;
    const up = mix(here.moon, there.moon, s);
    moon.style.opacity = up.toFixed(3);
    moon.style.transform = `translate3d(${mix(here.moonX, there.moonX, s).toFixed(1)}px, ${(mix(here.moonY, there.moonY, s) + (1 - up) * 60).toFixed(1)}px, 0)`;
    lamps.forEach((lamp) => lamp.el.classList.toggle("lit", lamp.x < x));
    years.forEach((year) => {
      const fill = Math.round(clamp((x - year.from) / year.width, 0, 1) * 1000) / 10;
      if (fill === year.fill) return;
      year.fill = fill;
      year.el.style.setProperty("--fill", fill);
    });

    /* the road map */
    const progress = (at.i + s) / last;
    milesFill.style.transform = `scaleX(${progress.toFixed(4)})`;
    hint.classList.toggle("gone", shownS > H * 0.24);
  }

  /* ---------- getting around ---------- */
  const spotOf = (i) => (W ? top() + starts[i] + dwell[i] * (i === 0 ? 0 : 0.3) : chapters[i].getBoundingClientRect().top + scrollY - 64);
  const go = (i, smoothly = true) => scrollTo({ top: spotOf(clamp(i, 0, last)), behavior: smoothly ? "smooth" : "instant" });
  // Stacked: the chapter under the middle of the screen.
  const nearest = () => chapters.findLastIndex((ch) => ch.getBoundingClientRect().top < innerHeight / 2);
  const indexOf = (hash) => chapters.findIndex((ch) => `#${ch.id}` === hash);
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    const i = hash === "#top" ? 0 : indexOf(hash);
    if (i < 0) return;
    event.preventDefault();
    go(i);
    history.replaceState(null, "", i ? hash : location.pathname);
  });
  addEventListener("keydown", (event) => {
    if (event.target.closest("input,textarea,dialog") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      go((W ? active : nearest()) + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  // Tabbing into a chapter rides there, instead of letting the browser drag the stage sideways.
  track.addEventListener("focusin", (event) => {
    const i = chapters.indexOf(event.target.closest(".ch"));
    if (W && i >= 0 && i !== active) go(i);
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

  addEventListener("portfolio:email-copied", () => {
    scenes.sentAt = performance.now();
    chapters[last].classList.add("mail-sent");
    if (!W) return;
    // He says it once the plane has left.
    setTimeout(() => say("Talk soon.", 2000), 620);
    const box = rider.getBoundingClientRect();
    const goal = $(".set-mail", story)?.getBoundingClientRect();
    if (!goal) return;
    const plane = document.createElement("span");
    plane.className = "paper";
    plane.innerHTML = '<svg viewBox="0 0 60 24"><path fill="#ffd56b" d="M2 6 58 2 34 22 22 12Z"/><path fill="#fff8de" d="M2 6 58 2 22 12Z"/><path fill="#e39a2b" d="M22 12 34 22 28 15Z"/></svg>';
    plane.style.left = `${box.left - 10}px`;
    plane.style.top = `${box.top - 96 * K}px`;
    document.body.append(plane);
    const dx = goal.left + goal.width * 0.3 - box.left;
    const dy = goal.top + goal.height * 0.45 - (box.top - 96 * K);
    plane.animate([{ transform: "translate(0,0) rotate(-14deg)" }, { transform: `translate(${dx * 0.5}px, ${dy - 90}px) rotate(-4deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) rotate(24deg) scale(.5)`, opacity: 1, offset: 0.96 }, { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0 }], { duration: 1150, easing: "ease-in-out", fill: "forwards" }).onfinish = () => plane.remove();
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
      // Rotating a phone keeps you in the same chapter.
      if (W) scrollTo({ top: top() + starts[here.i] + dwell[here.i] * here.stay + travel * here.t, behavior: "instant" });
      else if (rode) chapters[here.i].scrollIntoView({ behavior: "instant" });
    }, 120);
  });

  const sheet = new Image();
  sheet.src = story.dataset.sheet;
  sprite.style.backgroundImage = `url("${story.dataset.sheet}")`;
  measure();
  // Text that changes font changes height, and the scenery is fitted around the text.
  if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(measure);
  sheet.decode().catch(() => {}).then(() => {
    rider.classList.add("ready");
    const i = indexOf(location.hash);
    if (i > 0) go(i, false);
    shownS = W ? clamp(scrollY - top(), 0, total) : 0;
    previousX = W ? stops[0] : 0;
    arrivedAt = performance.now();
    requestAnimationFrame(frame);
  });
  window.__ride = { go: (i) => go(i, false), count: chapters.length, at: () => ({ ...locate(shownS), active, pose, beats: beats.map((b) => +b.toFixed(2)) }) };
})();
