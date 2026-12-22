/* The pass. Place an order at the table, watch it reach the kitchen, press Done.
   Everything on the page works without this file except the demo itself. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const main = $("main");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  /* ---------- the illustrated me: same drawings, one pose at a time ---------- */
  const poses = main.dataset.poses.split(",");
  const people = Object.fromEntries(
    $$("[data-me]").map((el) => {
      const sprite = $("i", el);
      const bubble = $(".me-say", el);
      let timer = 0;
      return [
        el.dataset.me,
        {
          el,
          pose(name) {
            if (el.dataset.pose === name) return;
            const i = poses.indexOf(name);
            el.dataset.pose = name;
            sprite.style.backgroundPosition = `${((i % 7) / 6) * 100}% ${(Math.floor(i / 7) / 4) * 100}%`;
          },
          hop() {
            if (calm.matches) return;
            el.classList.remove("hop");
            void el.offsetWidth;
            el.classList.add("hop");
          },
          say(text, ms = 2200) {
            if (!bubble) return;
            clearTimeout(timer);
            if (text) bubble.textContent = text;
            bubble.classList.add("on");
            timer = setTimeout(() => bubble.classList.remove("on"), ms);
          },
        },
      ];
    }),
  );

  /* ---------- the demo ---------- */
  const pass = $("[data-pass]");
  const list = $("[data-tickets]", pass);
  const form = $("[data-order]", pass);
  const place = $("[data-place]", pass);
  const placeLabel = $("[data-place-label]", pass);
  const lagBox = $("[data-lag-box]", pass);
  const lag = $("[data-lag]", pass);
  const bell = $("[data-bell]", pass);
  const servedEl = $("[data-served]", pass);
  const status = $("[data-say]", pass);
  const buttons = $$("[data-dish]", pass);
  const me = people.counter;
  const cart = new Map();
  let number = 412;
  let served = 0;
  let theirs = false; // true once the visitor takes over from the example orders
  let busy = false;
  let moodTimer = 0;

  const mood = (pose, ms = 1400) => {
    clearTimeout(moodTimer);
    me.pose(pose);
    moodTimer = setTimeout(() => me.pose("rest"), ms);
  };
  const showCart = () => {
    let count = 0;
    buttons.forEach((button) => {
      const qty = cart.get(button.dataset.dish) || 0;
      count += qty;
      button.classList.toggle("on", qty > 0);
      $("[data-qty]", button).textContent = qty || "+";
      button.setAttribute("aria-label", `${button.dataset.name}${button.dataset.note ? `, ${button.dataset.note}` : ""}${qty ? `, ${qty} in the order` : ""}`);
    });
    place.disabled = !count;
    placeLabel.textContent = count ? `Place order, ${count} ${count === 1 ? "dish" : "dishes"}` : "Place order";
  };
  const add = (id) => {
    cart.set(id, ((cart.get(id) || 0) % 9) + 1);
    const button = buttons.find((el) => el.dataset.dish === id);
    button.classList.add("bump");
    setTimeout(() => button.classList.remove("bump"), 90);
    showCart();
  };

  // How many tickets the screen has room for depends on its width.
  const room = () => getComputedStyle(list).gridTemplateColumns.split(" ").length;
  const paint = (ticket) => {
    const age = Number($("[data-age]", ticket).dataset.age);
    $("[data-age]", ticket).textContent = `${Math.floor(age / 60)}:${String(age % 60).padStart(2, "0")}`;
    ticket.classList.toggle("warm", age >= 20 && age < 45);
    ticket.classList.toggle("late", age >= 45);
  };
  const ring = () => {
    bell.classList.remove("ding");
    void bell.offsetWidth;
    bell.classList.add("ding");
  };
  async function done(ticket, quiet = false) {
    if (ticket.dataset.gone) return;
    ticket.dataset.gone = "1";
    if (!calm.matches) await ticket.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-26px) scale(.94)", opacity: 0 }], { duration: 240, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }).finished.catch(() => {});
    const places = $$(".tk", list).map((el) => [el, el.getBoundingClientRect().left]);
    ticket.remove();
    if (!calm.matches) places.forEach(([el, left]) => {
      const shift = left - el.getBoundingClientRect().left;
      if (el.isConnected && shift) el.animate([{ transform: `translateX(${shift}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
    });
    served += 1;
    servedEl.textContent = served;
    if (quiet) return;
    ring();
    me.hop();
    mood("launch", 420);
    setTimeout(() => mood("wave", 1300), 430);
    me.say("Order up!", 1500);
  }
  function arrive(lines) {
    while ($$(".tk:not([data-gone])", list).length >= room()) done($(".tk:not([data-gone])", list), true);
    const ticket = document.createElement("li");
    ticket.className = "tk";
    ticket.innerHTML = `<p class="tk-top"><b>#${number}</b><span data-age="0">0:00</span></p><ul></ul><button type="button" class="tk-done">Done</button>`;
    lines.slice(0, 3).forEach(([qty, name, note]) => {
      const li = document.createElement("li");
      const count = document.createElement("b");
      const what = document.createElement("span");
      count.textContent = qty;
      what.textContent = name;
      if (note) {
        const em = document.createElement("em");
        em.textContent = note;
        what.append(em);
      }
      li.append(count, what);
      $("ul", ticket).append(li);
    });
    number += 1;
    list.append(ticket);
    if (!calm.matches) ticket.animate([{ transform: "translateY(-16px)", opacity: 0, filter: "brightness(2.2)" }, { transform: "none", opacity: 1, filter: "none" }], { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
    return ticket;
  }
  // The strip of paper that carries the order across.
  const FLIGHT = 430;
  async function fly() {
    if (calm.matches) return;
    const from = place.getBoundingClientRect();
    const into = list.getBoundingClientRect();
    const free = Math.min($$(".tk:not([data-gone])", list).length, room() - 1);
    const cell = into.width / room();
    const slip = document.createElement("span");
    slip.className = "slip";
    slip.textContent = `#${number}`;
    document.body.append(slip);
    const x0 = from.left + from.width / 2 - 46;
    const y0 = from.top - 30;
    const x1 = into.left + cell * free + cell / 2 - 46;
    const y1 = into.top + 30;
    const lift = Math.min(y0, y1) - 46;
    const flight = slip.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(.5) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 40}px) scale(1) rotate(-4deg)`, opacity: 1, offset: 0.24 },
        { transform: `translate(${(x0 + x1) / 2}px, ${lift}px) rotate(7deg)`, opacity: 1, offset: 0.64 },
        { transform: `translate(${x1}px, ${y1}px) scale(.8) rotate(0deg)`, opacity: 0.9 },
      ],
      { duration: FLIGHT, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" },
    );
    // The ticket does not wait for the paper: a slow device may draw fewer frames, but the order still lands on time.
    await wait(FLIGHT - 30);
    flight.finished.catch(() => {}).then(() => slip.remove());
  }
  async function send(byVisitor, start = performance.now()) {
    if (busy || !cart.size) return;
    busy = true;
    const lines = [...cart].map(([id, qty]) => {
      const { name, note } = buttons.find((el) => el.dataset.dish === id).dataset;
      return [qty, name, note];
    });
    const sentAs = number;
    me.pose("look-left");
    await fly();
    arrive(lines);
    // Not a made-up figure: this is how long this order took, from the tap to the screen.
    const seconds = ((performance.now() - start) / 1000).toFixed(2);
    lag.textContent = `${seconds} s`;
    lagBox.classList.remove("swing");
    void lagBox.offsetWidth;
    lagBox.classList.add("swing");
    cart.clear();
    showCart();
    place.classList.add("sent");
    place.disabled = true;
    placeLabel.textContent = "Sent to the kitchen";
    mood("look-left", 900);
    if (byVisitor) status.textContent = `Order ${sentAs} reached the kitchen in ${seconds} seconds.`;
    await wait(1250);
    place.classList.remove("sent");
    busy = false;
    showCart();
  }
  const takeOver = () => { theirs = true; };
  buttons.forEach((button) => button.addEventListener("click", () => {
    takeOver();
    if (busy) return;
    add(button.dataset.dish);
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    takeOver();
    // Counted from the tap itself, not from when the page got round to it.
    send(true, event.timeStamp || undefined);
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest(".tk-done");
    if (!button) return;
    takeOver();
    const ticket = button.closest(".tk");
    // Keep the keyboard where it was: on the next ticket's button, or back at the menu.
    const next = (ticket.nextElementSibling || ticket.previousElementSibling)?.querySelector(".tk-done") || buttons[0];
    if (document.activeElement === button && button.matches(":focus-visible")) next.focus({ preventScroll: true });
    done(ticket);
  });
  bell.addEventListener("click", () => {
    ring();
    me.hop();
    mood("launch", 420);
    me.say(list.children.length ? "Coming!" : "All caught up.", 1300);
  });
  setInterval(() => {
    if (document.hidden || !visible) return;
    $$(".tk:not([data-gone]) [data-age]", list).forEach((el) => {
      el.dataset.age = Number(el.dataset.age) + 1;
      paint(el.closest(".tk"));
    });
  }, 1000);
  let visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.2 }).observe(pass);

  // Two example orders show how it works, then it is the visitor's turn.
  async function example() {
    if (calm.matches) return;
    await wait(1500);
    me.pose("wave");
    me.say("Hi, I’m Ebrar.", 2400);
    await wait(2300);
    if (!theirs) me.pose("rest");
    for (const dishes of [["skewers", "skewers", "lemonade"], ["soup", "flatbread"]]) {
      for (const id of dishes) {
        while (!visible || document.hidden) await wait(400);
        if (theirs) return;
        add(id);
        await wait(420);
      }
      await wait(260);
      if (theirs) return;
      await send(false);
      await wait(2300);
      if (theirs) return;
      const first = $(".tk:not([data-gone])", list);
      if (first) await done(first);
      await wait(3200);
    }
    if (!theirs) {
      me.pose("wave");
      me.say("Your turn.", 2600);
      await wait(2600);
      if (!theirs) me.pose("rest");
    }
  }
  showCart();
  example();

  /* ---------- tickets catch on the rail, one over the other ---------- */
  const orders = $$(".order");
  const heights = [];
  const rail = $(".rail");
  const printer = $("[data-printer]");
  const now = $("[data-now]");
  const shifts = $$(".shifts > li");
  function measure() {
    const h = rail.offsetHeight;
    orders.forEach((el, i) => { heights[i] = el.offsetHeight; });
    // A ticket taller than the window first scrolls to its last line, then waits there.
    orders.forEach((el, i) => el.style.setProperty("--stick", `${Math.min(h + i * 9, innerHeight - el.offsetHeight - 14)}px`));
  }
  let queued = false;
  let printTimer = 0;
  let lastY = scrollY;
  function onScroll() {
    queued = false;
    const tops = orders.map((el) => el.getBoundingClientRect().top);
    const covers = orders.map((el, i) => (i + 1 < orders.length ? clamp(1 - (tops[i + 1] - tops[i]) / Math.min(heights[i], innerHeight), 0, 1) : 0));
    orders.forEach((el, i) => {
      const stick = parseFloat(el.style.getPropertyValue("--stick"));
      if (!el.classList.contains("hung") && tops[i] <= Math.max(stick, rail.offsetHeight) + 90) el.classList.add("hung");
      // A long ticket is drawn up behind the rail, so it never hangs out below the shorter one on top of it.
      let length = heights[i];
      for (let k = i; k + 1 < orders.length; k += 1) length -= Math.max(0, tops[i] + length - (tops[k + 1] + heights[k + 1]) + 6) * covers[k] ** 3;
      const pull = Math.round(heights[i] - length);
      if (el.cover === covers[i] && el.pull === pull) return;
      el.cover = covers[i];
      el.pull = pull;
      el.firstElementChild.style.setProperty("--cover", covers[i].toFixed(3));
      el.firstElementChild.style.setProperty("--pull", pull);
    });
    const slot = printer.getBoundingClientRect();
    if (Math.abs(slot.bottom - innerHeight) < 2 && scrollY > lastY) {
      printer.classList.add("printing");
      clearTimeout(printTimer);
      printTimer = setTimeout(() => printer.classList.remove("printing"), 180);
    }
    lastY = scrollY;
    // The big year follows the line that is being read.
    if (slot.top < innerHeight * 2) {
      const line = innerHeight * 0.56;
      const row = shifts.findLast((el) => el.getBoundingClientRect().top < line) || shifts[0];
      if (now.dataset.year !== row.dataset.year || now.lastElementChild.textContent !== $("h3", row).textContent) {
        now.dataset.year = row.dataset.year;
        now.lastElementChild.textContent = $("h3", row).textContent;
        roll(Number(row.dataset.year));
      }
    }
  }
  const year = $("b", now);
  let rolling = 0;
  function roll(to) {
    const from = Number(year.textContent);
    clearInterval(rolling);
    if (calm.matches || from === to) {
      year.textContent = to;
      return;
    }
    let at = from;
    rolling = setInterval(() => {
      at += Math.sign(to - at);
      year.textContent = at;
      if (at === to) clearInterval(rolling);
    }, 70);
  }
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(onScroll);
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => { measure(); queue(); });
  measure();
  onScroll();
  document.fonts?.ready.then(() => { measure(); queue(); });

  /* ---------- sections: rise into place, light up their tab ---------- */
  const tabs = $$(".tabs a, .menu-card a[href^='#']");
  if ("IntersectionObserver" in window) {
    const rise = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      rise.unobserve(entry.target);
    }), { rootMargin: "0px 0px -9% 0px" });
    $$("[data-rise]").forEach((el) => rise.observe(el));
    const here = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const link = tabs.filter((a) => a.hash === `#${entry.target.id}`);
      link.forEach((a) => {
        a.classList.toggle("on", entry.isIntersecting);
        if (entry.isIntersecting) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }), { rootMargin: "-42% 0px -56% 0px" });
    $$("section[id]").forEach((el) => here.observe(el));
    const meet = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      meet.unobserve(entry.target);
      if (entry.target === people.yuna?.el) setTimeout(() => people.yuna.say("", 3200), 500);
    }), { threshold: 0.9 });
    if (people.yuna) meet.observe(people.yuna.el);
  } else $$("[data-rise]").forEach((el) => el.classList.add("in"));

  const menu = $(".menu");
  menu.addEventListener("click", (event) => { if (event.target.closest("a")) menu.open = false; });
  document.addEventListener("click", (event) => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });

  /* ---------- the order pad writes the email ---------- */
  const pad = $("[data-pad]");
  pad.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(pad);
    const items = data.getAll("Help with");
    const when = data.get("When");
    const name = (data.get("Name") || "").trim();
    const subject = items.length ? `New order: ${items.join(", ")}` : when === "Just saying hello" ? "Just saying hello" : "New order";
    const body = ["Hi Ebrar,", "", items.length ? `I’d like help with:\n${items.map((item) => `- ${item}`).join("\n")}` : "", when ? `When: ${when.toLowerCase()}` : "", "", "A bit about the product and the team:", "", "", name].filter((line, i, all) => line || all[i - 1]).join("\n");
    people.pad.pose("release");
    people.pad.say("", 2600);
    if (!calm.matches) {
      pad.classList.add("tear");
      await wait(720);
    }
    location.href = `${pad.action.split("?")[0]}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    await wait(700);
    // A fresh sheet for the next one.
    pad.classList.remove("tear");
    if (!calm.matches) pad.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
    pad.reset();
    people.pad.pose("wave");
  });
  addEventListener("portfolio:email-copied", () => { people.pad.hop(); people.pad.say("", 2200); });

  window.__pass = { send: () => { takeOver(); add("skewers"); return send(true); }, state: () => ({ tickets: list.children.length, served, theirs, busy, pose: me.el.dataset.pose }) };
})();
