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

  /* one job, from post to paid. The visitor picks the offer; after a while it picks itself */
  function job(el) {
    const t = timers();
    const post = $("[data-post]", el);
    const offers = $$("[data-offer]", el);
    const steps = $$("[data-steps] li", el);
    const note = $("[data-note]", el);
    const JOBS = [
      ["Hang three shelves and a mirror", "Saturday morning", [90, 75, 110]],
      ["Build a wardrobe and a bed frame", "Friday evening", [140, 160, 125]],
      ["Pick up a sofa and bring it home", "Today", [85, 70, 95]],
    ];
    let which = 0;
    const reach = (n) => steps.forEach((li, i) => li.classList.toggle("on", i <= n));
    const name = (button) => $("b", button).textContent;
    const fill = () => {
      const [title, when, prices] = JOBS[which];
      $("[data-title]", el).textContent = title;
      $("[data-when]", el).textContent = when;
      offers.forEach((button, i) => {
        $("em", button).textContent = `CHF ${prices[i]}`;
        button.setAttribute("aria-label", `Pick ${name(button)}, CHF ${prices[i]}`);
      });
    };
    const settle = (picked, state) => {
      el.dataset.state = state;
      offers.forEach((button, i) => { button.classList.toggle("picked", i === picked); button.disabled = state !== "choosing"; });
    };
    const pick = (i) => {
      t.clear();
      settle(i, "booked");
      reach(2);
      note.textContent = `Nordri holds ${$("em", offers[i]).textContent} until the job is done.`;
      t.after(2300, () => { reach(3); note.textContent = "The job is done."; });
      t.after(3900, () => { reach(4); note.textContent = `${name(offers[i])} has been paid.`; });
    };
    const run = () => {
      t.clear();
      fill();
      settle(-1, "posting");
      post.classList.remove("in");
      offers.forEach((button) => button.classList.remove("in"));
      reach(-1);
      note.textContent = "";
      t.after(120, () => { post.classList.add("in"); reach(0); });
      offers.forEach((button, i) => t.after(1000 + i * 620, () => { button.classList.add("in"); reach(1); }));
      t.after(2500, () => { settle(-1, "choosing"); note.textContent = "Pick an offer."; });
      t.after(8200, () => pick(1));
    };
    offers.forEach((button, i) => button.addEventListener("click", () => { if (el.dataset.state === "choosing") pick(i); }));
    $("[data-run]", el).addEventListener("click", () => { which = (which + 1) % JOBS.length; run(); });
    return { start: run, stop() { t.clear(); which = 0; fill(); post.classList.add("in"); offers.forEach((button) => button.classList.add("in")); settle(1, "paid"); reach(4); note.textContent = `${name(offers[1])} has been paid.`; } };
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

  const kinds = { lookup, orders, tests, figma, models, job, grill };
  return (el) => kinds[el.dataset.exhibit]?.(el) || null;
})();
