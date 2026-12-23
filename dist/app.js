// Progressive enhancement for the site and the canvas. Every block checks that its markup exists.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasHover = window.matchMedia("(hover: hover)").matches;
  const compact = window.matchMedia("(max-width: 860px)");
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const emit = (name, detail = {}) => window.dispatchEvent(new CustomEvent(`portfolio:${name}`, { detail }));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // One scroll listener and one frame for everything that follows the page.
  const followers = [];
  let followFrame = 0;
  const follow = (fn) => {
    followers.push(fn);
    fn();
  };
  const requestFollow = () => {
    if (followFrame) return;
    followFrame = requestAnimationFrame(() => {
      followFrame = 0;
      followers.forEach((fn) => fn());
    });
  };
  window.addEventListener("scroll", requestFollow, { passive: true });
  window.addEventListener("resize", requestFollow, { passive: true });
  window.addEventListener("load", requestFollow);

  /* ---------- menu ---------- */
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    header?.after(backdrop);
    const background = [document.querySelector("main"), document.querySelector("footer")].filter(Boolean);
    const isOpen = () => document.body.classList.contains("nav-open");
    const setOpen = (open, { restoreFocus = false } = {}) => {
      if (open === isOpen()) return;
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      background.forEach((region) => { region.inert = open; });
      if (open) requestAnimationFrame(() => nav.querySelector("a")?.focus({ preventScroll: true, focusVisible: false }));
      else if (restoreFocus) toggle.focus();
      emit("menu", { open });
      requestFollow();
    };
    toggle.addEventListener("click", () => setOpen(!isOpen()));
    backdrop.addEventListener("click", () => setOpen(false, { restoreFocus: true }));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false, { restoreFocus: true });
    });
    compact.addEventListener("change", () => {
      if (!compact.matches) setOpen(false);
    });
  }

  if (header) follow(() => header.classList.toggle("scrolled", window.scrollY > 12));

  /* ---------- where am I: nav highlight, section rail, progress between orbs ---------- */
  const groups = [...document.querySelectorAll("[data-nav], .site-nav")]
    .map((el) => ({
      el,
      pill: el.querySelector(".nav-pill"),
      active: undefined,
      links: [...el.querySelectorAll("a[href^='#']")]
        .map((link) => ({ link, target: document.querySelector(link.getAttribute("href")) }))
        .filter((item) => item.target),
    }))
    .filter((group) => group.links.length);
  if (groups.length) {
    const placePill = (group) => {
      if (!group.pill) return;
      const link = group.active?.link;
      if (link) {
        const first = !group.pill.classList.contains("on");
        if (first) group.pill.style.transition = "none";
        group.el.style.setProperty("--pill-x", `${link.offsetLeft}px`);
        group.el.style.setProperty("--pill-w", `${link.offsetWidth}px`);
        if (first) {
          void group.pill.offsetWidth;
          group.pill.style.transition = "";
        }
      }
      group.pill.classList.toggle("on", Boolean(link));
    };
    follow(() => {
      const y = window.scrollY;
      const lead = window.innerHeight * 0.4;
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      const atBottom = y >= max - 2;
      for (const group of groups) {
        // The scroll position at which each section takes over; the first one starts at the very top.
        const starts = group.links.map((item, index) => {
          const top = item.target.getBoundingClientRect().top + y;
          return index === 0 && top < window.innerHeight * 0.5 ? 0 : Math.min(top - lead, max);
        });
        let index = -1;
        starts.forEach((start, i) => { if (y >= start) index = i; });
        if (atBottom) index = starts.length - 1;
        const active = group.links[index] || null;
        if (active !== group.active) {
          group.active = active;
          group.links.forEach((item, i) => {
            const on = item === active;
            item.link.classList.toggle("active", on);
            item.link.classList.toggle("passed", i < index);
            if (on) item.link.setAttribute("aria-current", "true");
            else item.link.removeAttribute("aria-current");
          });
          placePill(group);
          if (group.el.matches("[data-nav]")) emit("section", { index: Math.max(0, index) });
        }
        if (group.el.matches("[data-nav]")) {
          const next = starts[index + 1] ?? max;
          const within = index < 0 ? 0 : clamp((y - starts[index]) / Math.max(1, next - starts[index]), 0, 1);
          const progress = atBottom ? 1 : (Math.max(0, index) + (index < starts.length - 1 ? within : 0)) / (starts.length - 1);
          group.el.style.setProperty("--rail", clamp(progress, 0, 1).toFixed(4));
        }
      }
    });
    window.addEventListener("resize", () => groups.forEach(placePill), { passive: true });
    document.fonts?.ready.then(() => groups.forEach(placePill));
  }

  /* ---------- numbers count up to the real value ---------- */
  const countUp = (box) => {
    box.querySelectorAll(".display-num").forEach((value, row) => {
      let previous = 0;
      [...value.querySelectorAll("[data-n]")].forEach((el, index) => {
        const to = Number(el.dataset.n);
        const compares = Boolean(value.querySelector(".inline-arrow"));
        const from = compares && index ? previous : 0;
        previous = to;
        if (to < 5) return;
        el.style.cssText = `display:inline-block;min-width:${String(to).length}ch;text-align:right`;
        el.textContent = String(from);
        const startAt = performance.now() + row * 90 + (compares && index ? 900 : 120);
        const span = 1000;
        const step = (now) => {
          const t = clamp((now - startAt) / span, 0, 1);
          el.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 4))));
          if (t < 1) requestAnimationFrame(step);
          else el.removeAttribute("style");
        };
        requestAnimationFrame(step);
      });
    });
  };

  window.addEventListener("portfolio:count", (event) => { if (!reduceMotion) countUp(event.detail.box); });

  /* ---------- reveal on scroll ---------- */
  const snapshotMode = new URLSearchParams(location.search).get("snapshot") === "1";
  if (snapshotMode) root.classList.add("snapshot-mode");
  const revealed = [...document.querySelectorAll(".reveal, .reveal-words, .reveal-items, .reveal-media, .chrono")];
  const show = (el, { animate = true } = {}) => {
    el.classList.add("in");
    if (el.matches(".diagram-frame")) setTimeout(() => el.classList.add("drawn"), animate ? 2400 : 0);
    if (el.matches(".chrono")) setTimeout(() => el.classList.add("settled"), animate ? 2600 : 0);
    if (animate && el.matches(".outcomes")) countUp(el);
  };
  if (reduceMotion || snapshotMode || !("IntersectionObserver" in window)) {
    revealed.forEach((el) => show(el, { animate: false }));
  } else {
    const phone = window.matchMedia("(max-width: 860px)").matches;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          show(entry.target);
          forget(entry.target);
        }),
      // On a phone a block may be taller than the screen, so it starts the moment its first pixel arrives.
      phone ? { rootMargin: "0px 0px 6% 0px" } : { rootMargin: "0px 0px -9% 0px", threshold: 0.06 },
    );
    // A flick crosses a screen faster than any fade. While scrolling fast, whatever comes next is simply there.
    const HURRY = 1.3; // px per ms
    const near = new Set();
    let speed = 0;
    let trail = [];
    const forget = (el) => {
      near.delete(el);
      observer.unobserve(el);
      scout.unobserve(el);
    };
    const atOnce = (el) => {
      el.classList.add("at-once");
      show(el, { animate: el.matches(".outcomes, .diagram-frame, .chrono") });
      forget(el);
    };
    const scout = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) near.delete(entry.target);
          else if (speed > HURRY) atOnce(entry.target);
          else near.add(entry.target);
        }),
      { rootMargin: "60% 0px 170% 0px" },
    );
    window.addEventListener("scroll", () => {
      // Measured over the last tenth of a second, so one uneven frame is not mistaken for a flick.
      const now = performance.now();
      trail = trail.filter(([at]) => now - at < 140);
      trail.push([now, window.scrollY]);
      const [at, y] = trail[0];
      speed = now - at > 50 ? Math.abs(window.scrollY - y) / (now - at) : 0;
      if (speed > HURRY) [...near].forEach(atOnce);
    }, { passive: true });
    revealed.forEach((el) => {
      observer.observe(el);
      scout.observe(el);
    });
  }

  /* ---------- lines that fill as you read: the career path and the role list ---------- */
  const pathEl = document.querySelector("[data-path]");
  if (pathEl) {
    const steps = [...pathEl.querySelectorAll(".path-step")];
    let best = reduceMotion ? 1 : 0;
    follow(() => {
      const rect = pathEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const upright = steps.length > 1 && steps[1].offsetLeft === steps[0].offsetLeft;
      const progress = upright ? (vh * 0.74 - rect.top) / rect.height : (vh * 0.9 - rect.top) / (vh * 0.46);
      best = Math.max(best, clamp(progress, 0, 1));
      pathEl.style.setProperty("--p", best.toFixed(4));
      steps.forEach((step, index) => {
        const at = upright ? step.offsetTop / rect.height : index / steps.length;
        step.classList.toggle("lit", best > 0 && best >= at - 0.004);
      });
    });
  }
  const roleList = document.querySelector("[data-role-list]");
  if (roleList) {
    follow(() => {
      const rect = roleList.getBoundingClientRect();
      if (!rect.height) return;
      roleList.style.setProperty("--p", reduceMotion ? "1" : clamp((window.innerHeight * 0.66 - rect.top) / rect.height, 0, 1).toFixed(4));
    });
  }

  /* ---------- copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((el) => {
    const label = el.querySelector("[data-copy-label]");
    const text = el.querySelector(".big-email-text");
    const idle = label?.textContent || "";
    const legacyCopy = (value) => {
      const input = document.createElement("textarea");
      input.value = value;
      input.setAttribute("readonly", "");
      input.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(input);
      input.select();
      let ok = false;
      try { ok = Boolean(document.execCommand("copy")); } catch { ok = false; }
      input.remove();
      return ok;
    };
    const copy = (value) =>
      navigator.clipboard?.writeText ? navigator.clipboard.writeText(value).then(() => true, () => legacyCopy(value)) : Promise.resolve(legacyCopy(value));
    let resetTimer = 0;
    el.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      copy(el.dataset.copy).then((ok) => {
        clearTimeout(resetTimer);
        el.classList.toggle("copied", ok);
        if (label) label.textContent = ok ? "Copied to clipboard ✓" : "Press Ctrl/⌘ + C to copy";
        if (ok) emit("email-copied", { element: el });
        else if (text) window.getSelection()?.selectAllChildren(text);
        resetTimer = setTimeout(() => {
          el.classList.remove("copied");
          if (label) label.textContent = idle;
        }, 2400);
      });
    });
  });

  /* ---------- back to top ---------- */
  const toTop = (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    if (location.hash) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch {}
    }
    emit("back-to-top");
  };
  document.querySelectorAll('a[href="#top"], [data-back-to-top]').forEach((el) => el.addEventListener("click", toTop));
  const topButton = document.querySelector("[data-back-to-top]");
  if (topButton) {
    topButton.hidden = false;
    const footer = document.querySelector(".site-footer");
    let mark = window.scrollY;
    let goingUp = false;
    follow(() => {
      const y = window.scrollY;
      // A real change of mind, not the few pixels a browser moves while content settles.
      mark = goingUp ? Math.min(mark, y) : Math.max(mark, y);
      if (goingUp ? y - mark > 30 : mark - y > 90) {
        goingUp = !goingUp;
        mark = y;
      }
      const nearEnd = (footer ? footer.getBoundingClientRect().top <= window.innerHeight + 40 : false) || y + window.innerHeight >= root.scrollHeight - 90;
      // On a phone it would sit on top of the text, so it only appears once you head back up.
      const show = y > window.innerHeight * 0.8 && !nearEnd && !document.body.classList.contains("nav-open") && (!compact.matches || goingUp);
      topButton.classList.toggle("is-visible", show);
      topButton.tabIndex = show ? 0 : -1;
      topButton.setAttribute("aria-hidden", String(!show));
    });
  }

  /* ---------- experience: timeline or role list ---------- */
  const expTabs = [...document.querySelectorAll("[data-exp-view]")];
  const expPanels = [...document.querySelectorAll("[data-exp-panel]")];
  if (expTabs.length && expPanels.length) {
    const switcher = expTabs[0].parentElement;
    const placePill = () => {
      const active = expTabs.find((tab) => tab.classList.contains("active"));
      if (!active) return;
      switcher.style.setProperty("--pill-x", `${active.offsetLeft}px`);
      switcher.style.setProperty("--pill-w", `${active.offsetWidth}px`);
    };
    const setView = (view, { user = false } = {}) => {
      expTabs.forEach((tab) => {
        const on = tab.dataset.expView === view;
        tab.classList.toggle("active", on);
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      expPanels.forEach((panel) => {
        const on = panel.dataset.expPanel === view;
        panel.hidden = !on;
        panel.classList.toggle("is-entering", on && user);
      });
      placePill();
      if (view === "timeline") emit("timeline-opened");
      emit("exp-view-change", { view, user });
      requestFollow();
    };
    setView(compact.matches ? "roles" : "timeline");
    expTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => setView(tab.dataset.expView, { user: true }));
      tab.addEventListener("keydown", (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = expTabs[(index + step + expTabs.length) % expTabs.length];
        setView(next.dataset.expView, { user: true });
        next.focus();
      });
    });
    window.addEventListener("resize", placePill, { passive: true });
    document.fonts?.ready.then(placePill);
  }

  /* ---------- video helpers shared by the deck and the shelf ---------- */
  const setSources = (video, { webm, mp4 }) => {
    video.textContent = "";
    [[webm, "video/webm"], [mp4, "video/mp4"]].forEach(([src, type]) => {
      if (!src) return;
      const source = document.createElement("source");
      source.src = src;
      source.type = type;
      video.appendChild(source);
    });
  };
  const loadClip = (video) => {
    if (video.dataset.loaded || (!video.dataset.src && !video.dataset.webm)) return;
    video.dataset.loaded = "1";
    video.preload = "auto";
    setSources(video, { webm: video.dataset.webm, mp4: video.dataset.src });
    video.load();
  };
  const tryPlay = (video) => video.play()?.catch?.(() => {});
  const playClip = (video) => {
    video.dataset.wantPlay = "1";
    loadClip(video);
    tryPlay(video);
  };
  const pauseClip = (video) => {
    delete video.dataset.wantPlay;
    video.pause();
  };
  const clipsAllowed = !reduceMotion && !snapshotMode;

  /* ---------- hero: a deck of products ---------- */
  document.querySelectorAll(".collage").forEach((collage) => {
    const scene = collage.querySelector(".collage-scene");
    const shots = [...collage.querySelectorAll(".shot")];
    const tabs = [...collage.querySelectorAll("[data-select-shot]")];
    if (!scene || !shots.length) return;
    let order = shots.map((_, index) => index); // order[0] is the card in front
    let quietScroll = 0;

    const videoOf = (shot) => shot.querySelector(".shot-loop");
    const paint = () => {
      shots.forEach((shot, index) => {
        const slot = order.indexOf(index);
        shot.dataset.slot = String(slot);
        shot.classList.toggle("is-lead", slot === 0);
      });
      tabs.forEach((tab, index) => {
        const on = index === order[0];
        tab.classList.toggle("active", on);
        tab.setAttribute("aria-pressed", String(on));
      });
      collage.dataset.activeShot = String(order[0]);
    };
    const select = (index, { play = true, scroll = true, tour = false } = {}) => {
      if (index === order[0]) return;
      const from = order[0];
      order = [index, ...order.filter((value) => value !== index)];
      paint();
      shots.forEach((shot, i) => {
        const video = videoOf(shot);
        if (!video || !clipsAllowed) return;
        if (i === index && play) playClip(video);
        else {
          pauseClip(video);
          shot.classList.remove("playing");
        }
      });
      if (compact.matches && scroll) {
        quietScroll = performance.now() + 700;
        scene.scrollTo({ left: shots[index].offsetLeft - parseFloat(getComputedStyle(scene).paddingLeft), behavior: reduceMotion ? "auto" : "smooth" });
      }
      emit("hero-shot", { index, from, id: shots[index].dataset.proj, tour });
    };
    paint();

    shots.forEach((shot, index) => {
      // A card at the back comes to the front first; only the front card opens the product.
      shot.addEventListener("click", (event) => {
        if (index === order[0] || compact.matches) return;
        event.preventDefault();
        stopTour();
        select(index);
      });
      shot.addEventListener("focus", () => {
        if (!shot.matches(":focus-visible")) return;
        stopTour();
        select(index);
      });
      const video = videoOf(shot);
      if (!video || !clipsAllowed) return;
      const reveal = () => {
        if (video.dataset.wantPlay && video.readyState >= 2) shot.classList.add("playing");
      };
      video.addEventListener("playing", reveal);
      video.addEventListener("loadeddata", () => {
        if (video.dataset.wantPlay && video.paused) tryPlay(video);
        reveal();
      });
    });
    tabs.forEach((tab, index) => {
      const pick = () => {
        stopTour();
        select(index);
      };
      tab.addEventListener("click", pick);
      if (hasHover) tab.addEventListener("pointerenter", pick);
    });

    // Swiping the row on touch keeps the tabs in step.
    let settle = 0;
    scene.addEventListener("scroll", () => {
      if (!compact.matches || performance.now() < quietScroll) return;
      clearTimeout(settle);
      settle = setTimeout(() => {
        const left = scene.scrollLeft + parseFloat(getComputedStyle(scene).paddingLeft);
        const atEnd = scene.scrollLeft >= scene.scrollWidth - scene.clientWidth - 4;
        const nearest = atEnd ? shots.length - 1 : shots.reduce((best, shot, i) => (Math.abs(shot.offsetLeft - left) < Math.abs(shots[best].offsetLeft - left) ? i : best), 0);
        select(nearest, { scroll: false });
      }, 90);
    }, { passive: true });

    // Out of view, nothing plays.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        const video = videoOf(shots[order[0]]);
        if (!video || !video.dataset.loaded || !clipsAllowed) return;
        if (entry.isIntersecting) playClip(video);
        else pauseClip(video);
      }).observe(collage);
    }

    // Once, and only if nobody touches it, the deck shows each product and returns to the first.
    const TOUR_MS = 5200;
    let tourTimer = 0;
    let tourOver = false;
    function stopTour() {
      tourOver = true;
      clearTimeout(tourTimer);
      collage.classList.remove("is-touring");
    }
    const saveData = navigator.connection?.saveData;
    if (clipsAllowed && hasHover && !saveData && !compact.matches && !new URLSearchParams(location.search).has("lab")) {
      let step = 0;
      const next = () => {
        if (tourOver || document.hidden || window.scrollY > 260 || compact.matches) return stopTour();
        step += 1;
        select(step % shots.length, { tour: true });
        if (step >= shots.length) return stopTour();
        tourTimer = setTimeout(next, TOUR_MS);
      };
      collage.style.setProperty("--tour", `${TOUR_MS}ms`);
      const begin = () => {
        tourTimer = setTimeout(() => {
          if (tourOver || window.scrollY > 260) return stopTour();
          collage.classList.add("is-touring");
          tourTimer = setTimeout(next, TOUR_MS);
        }, 3600);
      };
      if (document.readyState === "complete") begin();
      else window.addEventListener("load", begin, { once: true });
      ["pointerenter", "focusin"].forEach((type) => collage.addEventListener(type, stopTour, { once: true }));
      document.addEventListener("visibilitychange", () => { if (document.hidden) stopTour(); });
    }

    if (reduceMotion) return;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const tilt = () => {
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      scene.style.setProperty("--dx", `${(-y * 3).toFixed(3)}deg`);
      scene.style.setProperty("--dy", `${(x * 4.5).toFixed(3)}deg`);
      raf = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(tilt) : 0;
    };
    if (hasHover) {
      const aim = (nextX, nextY) => {
        targetX = nextX;
        targetY = nextY;
        if (!raf) raf = requestAnimationFrame(tilt);
      };
      collage.addEventListener("pointermove", (event) => {
        if (compact.matches) return;
        const rect = collage.getBoundingClientRect();
        aim((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
      });
      collage.addEventListener("pointerleave", () => aim(0, 0));
    }
    follow(() => {
      if (compact.matches || window.scrollY > window.innerHeight * 1.2) return;
      shots.forEach((shot) => shot.style.setProperty("--py", `${(window.scrollY * Number(shot.dataset.depth || 0.5) * 0.09).toFixed(1)}px`));
    });
  });

  /* ---------- horizontal chronology ---------- */
  document.querySelectorAll(".chrono").forEach((chronoEl) => {
    const rail = chronoEl.querySelector(".rail");
    const detail = chronoEl.querySelector(".detail");
    if (!rail || !detail) return;
    const cards = [...detail.querySelectorAll(".detail-card")];
    const triggers = [...rail.querySelectorAll("[data-detail]")];
    const thumb = chronoEl.querySelector(".scrub-thumb");
    const edgeL = chronoEl.querySelector(".rail-edge-l");
    const edgeR = chronoEl.querySelector(".rail-edge-r");
    const hint = chronoEl.querySelector(".chrono-hint");
    const now = rail.querySelector(".now");
    const behavior = reduceMotion ? "auto" : "smooth";
    const order = (detail.dataset.order || "").split(",").filter(Boolean);
    const stepButtons = [...chronoEl.querySelectorAll("[data-step]")];
    const stepNames = [...chronoEl.querySelectorAll("[data-step-name]")];
    const stepCount = chronoEl.querySelector("[data-step-count]");
    const nameOf = (id) => cards.find((card) => card.dataset.id === id)?.dataset.name || "";
    const interacted = () => chronoEl.classList.add("touched");
    let selectedId = null;

    const updateStepper = (id) => {
      const index = order.indexOf(id);
      const at = (step) => (index === -1 ? undefined : order[index + step]);
      stepButtons.forEach((button) => { button.disabled = !at(Number(button.dataset.step)); });
      stepNames.forEach((el) => { el.textContent = nameOf(at(Number(el.dataset.stepName))); });
      if (stepCount) stepCount.textContent = index === -1 ? "" : `${index + 1} / ${order.length}`;
    };
    // Bring the selected bar or card into the visible part of the rail.
    const bringIntoView = (trigger) => {
      const left = trigger.offsetLeft;
      if (left >= rail.scrollLeft + 72 && left + trigger.offsetWidth <= rail.scrollLeft + rail.clientWidth - 72) return;
      rail.scrollTo({ left: Math.max(0, left - rail.clientWidth * 0.3), behavior });
    };
    const select = (id, { scroll = false, animate = true, focusRail = false } = {}) => {
      if (id === selectedId) return;
      selectedId = id;
      cards.forEach((card) => {
        const on = card.dataset.id === id;
        card.hidden = !on;
        if (on && animate && !reduceMotion) {
          card.classList.add("enter");
          void card.offsetHeight;
          card.classList.remove("enter");
        }
      });
      triggers.forEach((trigger) => {
        const on = trigger.dataset.detail === id;
        trigger.classList.toggle("selected", on);
        trigger.setAttribute("aria-pressed", String(on));
        trigger.classList.remove("flash");
        if (!on) return;
        if (animate && !reduceMotion) {
          void trigger.offsetWidth;
          trigger.classList.add("flash");
        }
        if (focusRail) bringIntoView(trigger);
      });
      updateStepper(id);
      if (scroll) detail.scrollIntoView({ behavior, block: "nearest" });
    };
    stepButtons.forEach((button) =>
      button.addEventListener("click", () => {
        const id = order[order.indexOf(selectedId) + Number(button.dataset.step)];
        if (!id) return;
        interacted();
        select(id, { focusRail: true });
      }),
    );
    triggers.forEach((trigger) => {
      const choose = () => {
        select(trigger.dataset.detail, { scroll: window.innerWidth < 900 });
        emit("timeline-select", { trigger, id: trigger.dataset.detail });
      };
      trigger.addEventListener("click", choose);
      if (trigger.tagName !== "BUTTON") {
        trigger.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          choose();
        });
      }
    });

    const nowLeft = () => Math.max(0, parseFloat(now?.style.left || "0") - rail.clientWidth * (rail.clientWidth < 600 ? 0.9 : 0.82));
    const current = triggers.find((trigger) => trigger.classList.contains("current"));
    if (current) select(current.dataset.detail, { animate: false });

    // The page owns the vertical wheel. Sideways gestures, shift + wheel, drag, arrows and buttons move the rail.
    rail.addEventListener("wheel", (event) => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) interacted(); }, { passive: true });

    let drag = null;
    rail.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { x: event.clientX, left: rail.scrollLeft, moved: false, samples: [] };
    });
    window.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        rail.classList.add("dragging");
        interacted();
      }
      if (!drag.moved) return;
      rail.scrollLeft = drag.left - dx;
      drag.samples.push({ x: event.clientX, t: performance.now() });
      if (drag.samples.length > 6) drag.samples.shift();
    });
    const release = () => {
      if (!drag) return;
      const { moved, samples } = drag;
      drag = null;
      rail.classList.remove("dragging");
      if (!moved) return;
      const swallow = (event) => {
        event.stopPropagation();
        event.preventDefault();
      };
      rail.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => rail.removeEventListener("click", swallow, { capture: true }), 0);
      // Let go mid-swing and the rail glides to a stop, like it does on a phone.
      const first = samples[0];
      const last = samples[samples.length - 1];
      if (reduceMotion || !first || last.t - first.t < 8 || performance.now() - last.t > 60) return;
      let velocity = clamp((first.x - last.x) / (last.t - first.t), -3, 3);
      let previous = performance.now();
      const glide = (time) => {
        if (drag) return;
        const dt = Math.min(32, time - previous);
        previous = time;
        rail.scrollLeft += velocity * dt;
        velocity *= Math.pow(0.995, dt);
        if (Math.abs(velocity) > 0.02) requestAnimationFrame(glide);
      };
      requestAnimationFrame(glide);
    };
    ["pointerup", "pointercancel", "blur"].forEach((type) => window.addEventListener(type, release));

    chronoEl.querySelectorAll("[data-scroll]").forEach((button) =>
      button.addEventListener("click", () => {
        interacted();
        rail.scrollBy({ left: Number(button.dataset.scroll) * rail.clientWidth * 0.7, behavior });
      }),
    );
    chronoEl.querySelector("[data-jump='now']")?.addEventListener("click", () => {
      interacted();
      rail.scrollTo({ left: nowLeft(), behavior });
      if (current) select(current.dataset.detail);
    });
    rail.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step || event.target !== rail) return;
      event.preventDefault();
      interacted();
      rail.scrollBy({ left: step * 400, behavior });
    });

    const bars = [...rail.querySelectorAll(".bar:not(.is-short)")];
    const shortBars = [...rail.querySelectorAll(".bar.is-short")];
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      if (rail.clientWidth === 0) return;
      if (thumb) {
        const width = Math.max(8, (rail.clientWidth / rail.scrollWidth) * 100);
        thumb.style.width = `${width}%`;
        thumb.style.left = `${(max > 0 ? rail.scrollLeft / max : 0) * (100 - width)}%`;
      }
      edgeL?.classList.toggle("on", rail.scrollLeft > 8);
      edgeR?.classList.toggle("on", rail.scrollLeft < max - 8);
      // Each label is clamped to the slice of its bar that is actually on screen.
      const viewL = rail.scrollLeft + (rail.clientWidth < 600 ? 20 : 40);
      const viewR = rail.scrollLeft + rail.clientWidth - 14;
      bars.forEach((bar) => {
        const left = bar.offsetLeft;
        const visible = Math.max(0, Math.min(left + bar.offsetWidth, viewR) - Math.max(left, viewL) - 14);
        bar.style.setProperty("--vis", `${Math.floor(visible)}px`);
        bar.classList.toggle("is-sliver", visible < 84);
      });
      shortBars.forEach((bar) => {
        const room = Math.max(0, bar.offsetLeft - 14 - viewL);
        bar.style.setProperty("--short-vis", `${Math.floor(room)}px`);
        bar.classList.toggle("is-sliver", room < 76);
      });
    };
    const toNow = () => {
      rail.scrollTo({ left: nowLeft(), behavior: "auto" });
      update();
    };
    toNow();
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("portfolio:timeline-opened", () => {
      if (!chronoEl.classList.contains("touched")) requestAnimationFrame(toNow);
      else requestAnimationFrame(update);
    });

    // One small nudge when the rail first comes into view, so the sideways travel is discoverable.
    if (!reduceMotion && "IntersectionObserver" in window) {
      const nudge = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || chronoEl.classList.contains("touched")) return;
        nudge.disconnect();
        setTimeout(() => {
          if (chronoEl.classList.contains("touched")) return;
          const from = rail.scrollLeft;
          const start = performance.now();
          const step = (time) => {
            if (chronoEl.classList.contains("touched")) return;
            const p = clamp((time - start) / 1500, 0, 1);
            rail.scrollLeft = from - Math.sin(p * Math.PI) * 84;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }, 1700);
      }, { threshold: 0.6 });
      nudge.observe(rail);
    }
    if (hint) setTimeout(() => hint.classList.add("seen"), 15000);
  });

  /* ---------- system diagrams: inspect a node, or send something through ---------- */
  document.querySelectorAll(".diagram-frame").forEach((frame) => {
    const svg = frame.querySelector(".diagram");
    const note = frame.querySelector("[data-diagram-note]");
    const button = frame.querySelector("[data-diagram-sim]");
    if (!svg || !note) return;
    if (!hasHover) {
      note.dataset.default = "Tap a box to see what it does";
      note.textContent = note.dataset.default;
    }
    const nodes = [...frame.querySelectorAll(".dg-node, .dg-mnode")];
    const traces = [...svg.querySelectorAll(".dg-trace")];
    const arrows = [...frame.querySelectorAll(".dg-marrow")];
    const say = (text) => {
      note.textContent = text || note.dataset.default;
      note.classList.toggle("is-active", Boolean(text));
    };
    let running = 0;

    const inspect = (node) => {
      if (running) return;
      const id = node.dataset.node;
      nodes.forEach((el) => el.classList.toggle("is-hover", el.dataset.node === id));
      traces.forEach((el) => el.classList.toggle("is-hot", el.dataset.from === id || el.dataset.to === id));
      say(node.dataset.note);
    };
    const leave = () => {
      if (running) return;
      nodes.forEach((el) => el.classList.remove("is-hover"));
      traces.forEach((el) => el.classList.remove("is-hot"));
      say("");
    };
    nodes.forEach((node) => {
      if (hasHover) {
        node.addEventListener("pointerenter", () => inspect(node));
        node.addEventListener("pointerleave", leave);
      }
      node.addEventListener("click", () => inspect(node));
      node.addEventListener("focus", () => inspect(node));
      node.addEventListener("blur", leave);
    });

    // The ambient dots only move while the diagram is on screen.
    if ("IntersectionObserver" in window && svg.pauseAnimations) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations())).observe(frame);
    }
    if (!button) return;

    const NS = "http://www.w3.org/2000/svg";
    const clear = () => {
      nodes.forEach((el) => el.classList.remove("is-pulse", "is-pass", "is-fail", "is-hover"));
      traces.forEach((el) => el.classList.remove("is-hot"));
      arrows.forEach((el) => el.classList.remove("is-hot"));
      svg.querySelectorAll(".dg-packet").forEach((el) => el.remove());
      button.classList.remove("is-running");
    };
    const mark = (id, state) =>
      nodes.filter((el) => el.dataset.node === id).forEach((el) => {
        el.classList.remove("is-pulse", "is-pass", "is-fail");
        el.classList.add(`is-${state}`);
      });
    // A labelled packet that really travels the wire. `back` sends it the other way.
    const send = async (run, from, to, label, { ms = 460, kind = "", back = false } = {}) => {
      if (run !== running) return;
      const trace = traces.find((el) => el.dataset.from === from && el.dataset.to === to);
      if (!trace) return;
      if (!back) trace.classList.add("is-hot");
      arrows.filter((el) => el.dataset.after.split(" ").includes(from)).forEach((el) => {
        el.classList.remove("is-hot");
        void el.offsetWidth;
        el.classList.add("is-hot");
      });
      if (reduceMotion || !svg.getBoundingClientRect().width) return wait(ms);
      const length = trace.getTotalLength();
      const packet = document.createElementNS(NS, "g");
      packet.setAttribute("class", `dg-packet${kind ? ` is-${kind}` : ""}`);
      const width = label ? label.length * 6 + 12 : 8;
      packet.innerHTML = label
        ? `<rect x="${-width / 2}" y="-8" width="${width}" height="16" rx="5"></rect><text y="3.4"></text>`
        : `<rect x="-3.5" y="-3.5" width="7" height="7" rx="3.5"></rect>`;
      if (label) packet.querySelector("text").textContent = label;
      svg.appendChild(packet);
      await new Promise((resolve) => {
        const start = performance.now();
        const step = (time) => {
          const t = clamp((time - start) / ms, 0, 1);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const point = trace.getPointAtLength(length * (back ? 1 - eased : eased));
          const scale = Math.min(1, t * 6, (1 - t) * 6 + 0.2);
          packet.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) scale(${scale.toFixed(3)})`);
          if (t < 1 && run === running) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
      packet.remove();
    };

    let entry = 0;
    const SIMS = {
      async orderific(run, step) {
        const number = 400 + Math.floor(Math.random() * 90);
        const [from, where] = [["app", "at the kiosk"], ["pos", "by the floor staff"]][entry++ % 2];
        const label = `#${number}`;
        mark(from, "pulse");
        say(`Order ${label} placed ${where}`);
        step("start", { number });
        await wait(520);
        await send(run, from, "svc", label);
        if (run !== running) return;
        mark("svc", "pulse");
        say(`${label} is queued, then pushed over the venue’s WebSocket`);
        await wait(260);
        await Promise.all([send(run, "svc", "kds", label), send(run, "svc", "mgmt", label)]);
        if (run !== running) return;
        mark("kds", "pass");
        mark("mgmt", "pass");
        say(`${label} is on the kitchen screen in under a second`);
        step("ticket", { number });
        await wait(2800);
      },
      async testingmill(run, step) {
        mark("tpl", "pulse");
        say("QA picks a template and a dataset");
        step("start");
        await wait(480);
        await send(run, "tpl", "api", "suite");
        if (run !== running) return;
        mark("api", "pulse");
        await send(run, "api", "run", "batch");
        if (run !== running) return;
        mark("run", "pulse");
        say("The batch is running and results come in");
        for (const ok of [true, true, true, false]) {
          await send(run, "run", "res", ok ? "✓" : "✕", { ms: 330, kind: ok ? "pass" : "fail" });
          if (run !== running) return;
          mark("res", ok ? "pass" : "fail");
          if (!ok) step("fail");
        }
        say("One test failed, so a ticket opens");
        await wait(420);
        await send(run, "res", "tkt", "trace", { kind: "fail" });
        if (run !== running) return;
        mark("tkt", "pulse");
        say("The ticket has the trace of that run attached");
        step("ticket");
        await wait(2600);
      },
      async figma(run, step) {
        mark("fig", "pulse");
        say("Reading the nested frames from the Figma file");
        step("start");
        await wait(480);
        await send(run, "fig", "map", "frames");
        if (run !== running) return;
        mark("map", "pulse");
        say("Turning them into components");
        await wait(420);
        for (const name of ["<Page/>", "<Grid/>", "<Card/>"]) {
          await send(run, "map", "tree", name, { ms: 400 });
          if (run !== running) return;
          step("component", { name });
        }
        mark("tree", "pass");
        say("React and Next.js components, ready for a developer to finish");
        step("done");
        await wait(2600);
      },
      async serving(run, step) {
        mark("team", "pulse");
        say("A coding agent sends a request in the OpenAI format");
        step("start");
        await wait(480);
        await send(run, "team", "rt", "POST");
        if (run !== running) return;
        mark("rt", "pulse");
        say("LiteLLM picks a model server");
        await send(run, "rt", "gw", "POST", { ms: 360 });
        if (run !== running) return;
        mark("gw", "pulse");
        const target = ["m1", "m2"][entry++ % 2];
        await send(run, "gw", target, "POST", { ms: 360 });
        if (run !== running) return;
        mark(target, "pass");
        say(`${target === "m1" ? "vLLM on GPU node A" : "llama.cpp on GPU node B"} sends the answer back`);
        step("tokens");
        const hops = [["gw", target], ["rt", "gw"], ["team", "rt"]];
        const stream = async () => { for (const [a, b] of hops) await send(run, a, b, "", { ms: 300, kind: "pass", back: true }); };
        await Promise.all([0, 1, 2, 3, 4].map((i) => wait(i * 170).then(stream)));
        if (run !== running) return;
        mark("team", "pass");
        step("done");
        await wait(2200);
      },
    };
    let runs = 0;
    const simulate = async ({ auto = false } = {}) => {
      const kind = button.dataset.diagramSim;
      if (!SIMS[kind] || (auto && running)) return;
      clear();
      const run = (running = ++runs);
      button.classList.add("is-running");
      await SIMS[kind](run, (phase, detail = {}) => emit("diagram-sim", { kind, frame, phase, auto, ...detail }));
      if (run !== running) return;
      running = 0;
      clear();
      say("");
    };
    button.addEventListener("click", () => simulate());
    frame.addEventListener("portfolio:trigger-sim", () => {
      // Never talk over someone who is reading the diagram.
      if (!frame.matches(":hover") && !frame.contains(document.activeElement)) simulate({ auto: true });
    });
  });

  /* ---------- skills: where have I used this ---------- */
  const skillsNote = document.querySelector("[data-skills-note]");
  if (skillsNote) {
    if (!hasHover) {
      skillsNote.dataset.default = "Tap a tool to see where I have used it";
      skillsNote.textContent = skillsNote.dataset.default;
    }
    const chips = [...document.querySelectorAll(".skill[data-used]")];
    const reset = () => {
      chips.forEach((chip) => chip.classList.remove("is-on"));
      skillsNote.textContent = skillsNote.dataset.default;
      skillsNote.classList.remove("is-active");
    };
    const tell = (chip) => {
      reset();
      chip.classList.add("is-on");
      const name = document.createElement("strong");
      name.textContent = chip.textContent;
      skillsNote.replaceChildren(name, ` in ${chip.dataset.used}`);
      skillsNote.classList.add("is-active");
    };
    chips.forEach((chip) => {
      if (hasHover) {
        chip.addEventListener("pointerenter", () => tell(chip));
        chip.addEventListener("pointerleave", reset);
      }
      chip.addEventListener("click", () => tell(chip));
      chip.addEventListener("focus", () => tell(chip));
      chip.addEventListener("blur", reset);
    });
  }

  /* ---------- the clock where I am ---------- */
  const clocks = document.querySelectorAll("[data-local-time]");
  if (clocks.length && window.Intl) {
    let format;
    const tick = () => {
      try {
        format ||= new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Belgrade", timeZoneName: "short" });
        const parts = format.formatToParts(new Date());
        const part = (type) => parts.find((item) => item.type === type)?.value || "";
        clocks.forEach((clock) => { clock.textContent = `${part("hour")}:${part("minute")} ${part("timeZoneName")}`; });
      } catch {}
    };
    // Loading time zones is slow on phones, and the footer is a long way down.
    (window.requestIdleCallback || ((run) => setTimeout(run, 800)))(tick);
    setInterval(tick, 20000);
  }

  /* ---------- product clips play while they are in view ---------- */
  const shelfClips = [...document.querySelectorAll(".shelf-loop")];
  if (clipsAllowed && shelfClips.length && "IntersectionObserver" in window) {
    shelfClips.forEach((video) => {
      const container = video.closest(".shelf-media");
      let retries = 0;
      let stallTimer = 0;
      const clearStall = () => {
        clearTimeout(stallTimer);
        stallTimer = 0;
      };
      const reveal = () => {
        if (video.readyState >= 2) container?.classList.add("playing");
      };
      const resume = () => {
        if (video.dataset.wantPlay && video.paused) tryPlay(video);
      };
      video.addEventListener("playing", () => {
        clearStall();
        retries = 0;
        reveal();
      });
      video.addEventListener("timeupdate", () => {
        if (video.currentTime <= 0.02) return;
        clearStall();
        reveal();
      });
      video.addEventListener("loadeddata", resume);
      video.addEventListener("canplay", resume);
      video.addEventListener("stalled", () => {
        if (!video.dataset.wantPlay || retries >= 2 || stallTimer) return;
        stallTimer = setTimeout(() => {
          stallTimer = 0;
          if (!video.dataset.wantPlay || video.readyState >= 3) return;
          retries += 1;
          const at = video.currentTime;
          video.load();
          if (at > 0) video.currentTime = at;
          tryPlay(video);
        }, 2500);
      });
      if (hasHover && container) container.addEventListener("pointerenter", () => { if (video.paused) playClip(video); });
    });
    const preloader = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          loadClip(entry.target);
          preloader.unobserve(entry.target);
        }),
      { rootMargin: "700px 0px", threshold: 0.01 },
    );
    const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => (entry.isIntersecting ? playClip(entry.target) : pauseClip(entry.target))), { rootMargin: "80px 0px", threshold: 0.15 });
    shelfClips.forEach((video) => {
      // On the ride the clip belongs to a stop, and the ride says when somebody is there.
      if (root.classList.contains("riding") && video.closest("[data-story]")) {
        video.addEventListener("clip:load", () => loadClip(video));
        video.addEventListener("clip:play", () => playClip(video));
        video.addEventListener("clip:pause", () => pauseClip(video));
        return;
      }
      preloader.observe(video);
      watcher.observe(video);
    });
  }

  /* ---------- product films in a dialog (links fall back to the plain video file) ---------- */
  const film = document.getElementById("film");
  if (film && typeof film.showModal === "function") {
    const video = film.querySelector(".film-video");
    const title = film.querySelector("#film-title");
    document.querySelectorAll("[data-film]").forEach((link) =>
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        title.textContent = link.dataset.title || "Product film";
        const mp4 = link.getAttribute("href");
        if (video.dataset.activeHref !== mp4) {
          video.dataset.activeHref = mp4;
          video.poster = link.dataset.poster || "";
          setSources(video, { webm: link.dataset.webm, mp4 });
          video.load();
        }
        video.muted = false;
        video.volume = 1;
        video.currentTime = 0;
        root.classList.add("film-open");
        film.showModal();
        tryPlay(video);
        emit("film", { open: true, film });
      }),
    );
    film.querySelector(".film-close").addEventListener("click", () => film.close());
    film.addEventListener("click", (event) => {
      if (event.target === film) film.close();
    });
    film.addEventListener("close", () => {
      video.pause();
      root.classList.remove("film-open");
      emit("film", { open: false, film });
    });
  }

  /* ---------- warm up canvas mode after the page has settled ---------- */
  const canvasLink = document.querySelector(".canvas-link");
  if (canvasLink && window.matchMedia("(min-width: 861px)").matches && !navigator.connection?.saveData) {
    const warm = () =>
      ["/canvas/", "/canvas/styles.css", "/canvas/app.js"].forEach((href) => {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = href;
        link.as = href.endsWith(".css") ? "style" : href.endsWith(".js") ? "script" : "document";
        document.head.appendChild(link);
      });
    if (document.readyState === "complete") setTimeout(warm, 1500);
    else window.addEventListener("load", () => setTimeout(warm, 1500), { once: true });
  }
})();
