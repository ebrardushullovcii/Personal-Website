(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasHover = window.matchMedia("(hover: hover)").matches;
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");

  /* ---------- navigation ---------- */
  let syncTopBtn = () => {};
  if (toggle && nav) {
    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    header?.after(backdrop);
    const backgroundRegions = [document.querySelector("main"), document.querySelector("footer")].filter(Boolean);
    const setOpen = (open, { restoreFocus = false } = {}) => {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      backgroundRegions.forEach((region) => { region.inert = open; });
      syncTopBtn();
      if (open) {
        requestAnimationFrame(() => nav.querySelector("a")?.focus?.());
      } else if (restoreFocus) {
        toggle.focus?.();
      }
    };
    const close = (opts) => setOpen(false, opts);
    toggle.addEventListener("click", () => {
      const open = !document.body.classList.contains("nav-open");
      setOpen(open);
    });
    backdrop.addEventListener("click", () => close({ restoreFocus: true }));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("nav-open")) close({ restoreFocus: true });
    });
    const desktopBp = window.matchMedia("(min-width: 861px)");
    const closeIfDesktop = () => {
      if (desktopBp.matches && document.body.classList.contains("nav-open")) close();
    };
    desktopBp.addEventListener?.("change", closeIfDesktop);
    window.addEventListener("resize", closeIfDesktop, { passive: true });
  }

  const onScroll = () => header?.classList.toggle("scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Active section per nav group: the last target whose top has passed 40% of the viewport.
  const navGroups = [...document.querySelectorAll("[data-nav], .site-nav")].map((group) => ({
    links: [...group.querySelectorAll("a[href^='#']")].map((link) => ({ link, target: document.querySelector(link.getAttribute("href")) })).filter((item) => item.target),
  }));
  if (navGroups.length) {
    let navTick = false;
    const updateNav = () => {
      navTick = false;
      const line = window.scrollY + window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      for (const group of navGroups) {
        let active = null;
        for (const item of group.links) {
          if (item.target.offsetTop <= line) active = item;
        }
        if (atBottom) active = group.links[group.links.length - 1];
        group.links.forEach((item) => {
          const on = item === active;
          item.link.classList.toggle("active", on);
          if (on) item.link.setAttribute("aria-current", "true");
          else item.link.removeAttribute("aria-current");
        });
      }
    };
    const requestNav = () => {
      if (!navTick) {
        navTick = true;
        requestAnimationFrame(updateNav);
      }
    };
    updateNav();
    window.addEventListener("scroll", requestNav, { passive: true });
    window.addEventListener("resize", requestNav);
    window.addEventListener("load", updateNav);
  }

  /* ---------- reveal on scroll ---------- */
  const revealed = document.querySelectorAll(".reveal, .reveal-words");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealed.forEach((el) => el.classList.add("in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    revealed.forEach((el) => observer.observe(el));
  }

  /* ---------- experience ledger progress line ---------- */
  const ledger = document.getElementById("ledger");
  const progress = ledger?.querySelector(".ledger-progress");
  if (ledger && progress && !reduceMotion) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = ledger.getBoundingClientRect();
      const covered = Math.min(Math.max(window.innerHeight * 0.72 - rect.top, 0), rect.height);
      progress.style.height = `${covered}px`;
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
  } else if (progress) {
    progress.style.height = "100%";
  }

  /* ---------- tilt on product screenshots ---------- */
  if (hasHover && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
        el.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((el) => {
    const label = el.querySelector("[data-copy-label]");
    const textEl = el.querySelector(".big-email-text");
    const defaultCopyHint = "Copy email address";
    const fallbackCopy = (text) => {
      const input = document.createElement("textarea");
      input.value = text;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      let ok = false;
      try { ok = Boolean(document.execCommand("copy")); } catch { ok = false; }
      input.remove();
      return ok;
    };
    const copyText = (text) => {
      if (navigator.clipboard?.writeText) {
        return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
      }
      return Promise.resolve(fallbackCopy(text));
    };
    let resetTimer = null;
    let didFallbackSelect = false;
    el.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey) return;
      copyText(el.dataset.copy).then((ok) => {
        clearTimeout(resetTimer);
        didFallbackSelect = false;
        if (ok) {
          el.classList.add("copied");
          if (label) label.textContent = "Copied to clipboard ✓";
          window.dispatchEvent(new CustomEvent("portfolio:email-copied", { detail: { element: el } }));
        } else {
          el.classList.remove("copied");
          if (label) label.textContent = "Press Ctrl/⌘+C to copy";
          if (textEl && window.getSelection) {
            const range = document.createRange();
            range.selectNodeContents(textEl);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
            didFallbackSelect = true;
          }
        }
        resetTimer = setTimeout(() => {
          el.classList.remove("copied");
          if (label) label.textContent = defaultCopyHint;
          if (didFallbackSelect && textEl && window.getSelection) {
            const sel = window.getSelection();
            if (sel?.anchorNode && textEl.contains(sel.anchorNode)) sel.removeAllRanges();
          }
          didFallbackSelect = false;
        }, 2200);
      });
    });
  });

  /* ---------- back-to-top links + floating mid-scroll button + companion cue ---------- */
  const scrollToTop = (event) => {
    if (event) event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    if (location.hash) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch {}
    }
    window.dispatchEvent(new CustomEvent("portfolio:back-to-top"));
  };
  document.querySelectorAll('a[href="#top"], [data-back-to-top]').forEach((el) => {
    el.addEventListener("click", scrollToTop);
  });
  const floatTopBtn = document.querySelector("[data-back-to-top]");
  const siteFooter = document.querySelector(".site-footer");
  if (floatTopBtn) {
    floatTopBtn.hidden = false;
    syncTopBtn = () => {
      const footerInView = siteFooter ? siteFooter.getBoundingClientRect().top <= window.innerHeight - 20 : false;
      const nearFooter = footerInView || window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 90;
      const navOpen = document.body.classList.contains("nav-open");
      const show = window.scrollY > 460 && !nearFooter && !navOpen;
      floatTopBtn.classList.toggle("is-visible", show);
      floatTopBtn.setAttribute("aria-hidden", String(!show));
      floatTopBtn.tabIndex = show ? 0 : -1;
    };
    syncTopBtn();
    window.addEventListener("scroll", syncTopBtn, { passive: true });
    window.addEventListener("resize", syncTopBtn, { passive: true });
  }

  /* ---------- experience view switcher (timeline vs role list) ---------- */
  const expTabs = [...document.querySelectorAll("[data-exp-view]")];
  const expPanels = [...document.querySelectorAll("[data-exp-panel]")];
  if (expTabs.length && expPanels.length) {
    const setExpView = (view, { focus = false } = {}) => {
      expTabs.forEach((tab) => {
        const active = tab.dataset.expView === view;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      expPanels.forEach((panel) => {
        const show = panel.dataset.expPanel === view;
        panel.hidden = !show;
        panel.classList.toggle("is-active", show);
      });
      if (view === "timeline") {
        window.dispatchEvent(new CustomEvent("portfolio:timeline-opened"));
      }
      window.dispatchEvent(new CustomEvent("portfolio:exp-view-change", { detail: { view } }));
      if (focus) {
        const activeTab = expTabs.find((t) => t.dataset.expView === view);
        activeTab?.focus();
      }
    };
    const defaultView = window.matchMedia("(max-width: 860px)").matches ? "roles" : "timeline";
    setExpView(defaultView);
    expTabs.forEach((tab) => {
      tab.addEventListener("click", () => setExpView(tab.dataset.expView));
    });
  }

  /* ---------- hero collage: interactive selector + scroll parallax + pointer tilt ---------- */
  document.querySelectorAll(".collage").forEach((collage) => {
    const scene = collage.querySelector(".collage-scene");
    const shots = [...collage.querySelectorAll(".shot")];
    const tabs = [...collage.querySelectorAll("[data-select-shot]")];
    const selectShot = (index, { play = false } = {}) => {
      const idx = Math.max(0, Math.min(shots.length - 1, Number(index) || 0));
      collage.dataset.activeShot = String(idx);
      shots.forEach((shot, i) => {
        const active = i === idx;
        shot.classList.toggle("is-lead", active);
        const video = shot.querySelector(".shot-loop");
        if (video) {
          if (active && play && !reduceMotion) {
            playClip(video);
            if (video.readyState >= 2) shot.classList.add("playing");
          } else if (!active) {
            pauseClip(video);
            shot.classList.remove("playing");
          }
        }
      });
      tabs.forEach((tab, i) => {
        const active = i === idx;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      window.dispatchEvent(new CustomEvent("portfolio:hero-shot", { detail: { index: idx, id: shots[idx]?.dataset.proj || "" } }));
    };
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectShot(tab.dataset.selectShot, { play: true }));
      if (hasHover) {
        tab.addEventListener("pointerenter", () => selectShot(tab.dataset.selectShot, { play: true }));
      }
    });
    shots.forEach((shot, i) => {
      if (hasHover) {
        shot.addEventListener("pointerenter", () => {
          if (Number(collage.dataset.activeShot) !== i) selectShot(i, { play: true });
        });
      }
    });

    if (!scene || reduceMotion) return;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollOffset = 0;
    let raf = null;
    const render = () => {
      raf = null;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      scene.style.transform = `rotateX(${(-currentY * 3.5).toFixed(2)}deg) rotateY(${(currentX * 5).toFixed(2)}deg)`;
      shots.forEach((shot) => {
        const depth = Number(shot.dataset.depth || 0.5);
        shot.style.setProperty("--py", `${(-scrollOffset * depth * 0.1).toFixed(1)}px`);
      });
      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    if (hasHover) {
      collage.addEventListener("pointermove", (event) => {
        const rect = collage.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - 0.5;
        targetY = (event.clientY - rect.top) / rect.height - 0.5;
        schedule();
      });
      collage.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        schedule();
      });
    }
    const onScroll = () => {
      const rect = collage.getBoundingClientRect();
      scrollOffset = Math.max(-400, Math.min(400, rect.top - window.innerHeight * 0.3));
      schedule();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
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
    let selectedId = null;
    const nameOf = (id) => cards.find((card) => card.dataset.id === id)?.dataset.name || "";
    const updateStepper = (id) => {
      const index = order.indexOf(id);
      stepButtons.forEach((button) => {
        const target = index + Number(button.dataset.step);
        button.disabled = index === -1 || target < 0 || target >= order.length;
      });
      stepNames.forEach((el) => {
        const target = index + Number(el.dataset.stepName);
        el.textContent = index === -1 || target < 0 || target >= order.length ? "" : nameOf(order[target]);
      });
      if (stepCount) stepCount.textContent = index === -1 ? "" : `${index + 1} / ${order.length}`;
    };
    // Bring the selected bar or card into the visible part of the rail.
    const reveal = (trigger) => {
      const left = trigger.offsetLeft;
      const right = left + trigger.offsetWidth;
      const viewL = rail.scrollLeft + 72;
      const viewR = rail.scrollLeft + rail.clientWidth - 72;
      if (left >= viewL && right <= viewR) return;
      rail.scrollTo({ left: Math.max(0, left - rail.clientWidth * 0.3), behavior });
    };
    const select = (id, { scroll = false, animate = true, focusRail = false } = {}) => {
      if (id === selectedId) return;
      selectedId = id;
      cards.forEach((card) => {
        const show = card.dataset.id === id;
        if (show && card.hidden && animate && !reduceMotion) {
          card.hidden = false;
          card.classList.add("enter");
          void card.offsetHeight;
          card.classList.remove("enter");
        } else {
          card.hidden = !show;
        }
      });
      triggers.forEach((trigger) => {
        const on = trigger.dataset.detail === id;
        trigger.classList.toggle("selected", on);
        trigger.setAttribute("aria-pressed", String(on));
        if (on && animate && !reduceMotion) {
          trigger.classList.remove("flash");
          void trigger.offsetWidth;
          trigger.classList.add("flash");
        }
        if (on && focusRail) reveal(trigger);
      });
      updateStepper(id);
      if (scroll) detail.scrollIntoView({ behavior, block: "nearest" });
    };
    stepButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const index = order.indexOf(selectedId) + Number(button.dataset.step);
        if (index < 0 || index >= order.length) return;
        interacted();
        select(order[index], { focusRail: true });
      });
    });
    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => select(trigger.dataset.detail, { scroll: window.innerWidth < 900 }));
      trigger.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select(trigger.dataset.detail, { scroll: window.innerWidth < 900 });
        }
      });
    });

    const nowLeft = () => {
      const ratio = rail.clientWidth < 600 ? 0.915 : 0.80;
      return Math.max(0, parseFloat(now?.style.left || "0") - rail.clientWidth * ratio);
    };
    rail.scrollTo({ left: nowLeft(), behavior: "auto" });
    const interacted = () => chronoEl.classList.add("touched");
    const current = triggers.find((trigger) => trigger.classList.contains("current"));
    if (current) select(current.dataset.detail, { animate: false });

    rail.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
          interacted();
          return;
        }
        const max = rail.scrollWidth - rail.clientWidth;
        if ((rail.scrollLeft <= 0 && event.deltaY < 0) || (rail.scrollLeft >= max - 1 && event.deltaY > 0)) return;
        event.preventDefault();
        interacted();
        rail.scrollLeft += event.deltaY;
      },
      { passive: false },
    );

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    rail.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startLeft = rail.scrollLeft;
      rail.classList.add("dragging");
    });
    rail.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      if (moved) {
        rail.scrollLeft = startLeft - dx;
        interacted();
      }
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("dragging");
      if (moved) {
        const swallow = (event) => {
          event.stopPropagation();
          event.preventDefault();
        };
        rail.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => rail.removeEventListener("click", swallow, { capture: true }), 0);
      }
    };
    ["pointerup", "pointercancel", "pointerleave"].forEach((type) => rail.addEventListener(type, endDrag));

    chronoEl.querySelectorAll("[data-scroll]").forEach((button) => {
      button.addEventListener("click", () => {
        interacted();
        rail.scrollBy({ left: Number(button.dataset.scroll) * rail.clientWidth * 0.7, behavior });
      });
    });
    chronoEl.querySelector("[data-jump='now']")?.addEventListener("click", () => {
      interacted();
      rail.scrollTo({ left: nowLeft(), behavior });
      if (current) select(current.dataset.detail);
    });
    rail.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        interacted();
        rail.scrollBy({ left: (event.key === "ArrowRight" ? 1 : -1) * 400, behavior });
      }
    });

    const bars = [...rail.querySelectorAll(".bar:not(.is-short)")];
    const shortBars = [...rail.querySelectorAll(".bar.is-short")];
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const ratio = max > 0 ? rail.scrollLeft / max : 0;
      if (thumb) {
        const width = Math.max(8, (rail.clientWidth / rail.scrollWidth) * 100);
        thumb.style.width = `${width}%`;
        thumb.style.left = `${ratio * (100 - width)}%`;
      }
      edgeL?.classList.toggle("on", rail.scrollLeft > 8);
      edgeR?.classList.toggle("on", rail.scrollLeft < max - 8);
      // Dynamically clamp each bar's sticky label width to its actual visible slice inside the rail!
      const stickyLeft = rail.clientWidth < 600 ? 22 : 40;
      const viewL = rail.scrollLeft + stickyLeft;
      const viewR = rail.scrollLeft + rail.clientWidth - 14;
      bars.forEach((bar) => {
        const bL = bar.offsetLeft;
        const bR = bL + bar.offsetWidth;
        const vis = Math.max(0, Math.min(bR, viewR) - Math.max(bL, viewL) - 12);
        bar.style.setProperty("--vis", `${Math.floor(vis)}px`);
        bar.classList.toggle("is-sliver", vis < 84);
      });
      // Also guard external short-bar labels from ever crossing under the left edge fade/chevron!
      shortBars.forEach((bar) => {
        const room = Math.max(0, bar.offsetLeft - 14 - viewL);
        bar.style.setProperty("--short-vis", `${Math.floor(room)}px`);
        bar.classList.toggle("is-sliver", room < 76);
      });
    };
    update();
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const onTimelineOpen = () => {
      requestAnimationFrame(() => {
        rail.scrollTo({ left: nowLeft(), behavior: "auto" });
        update();
      });
    };
    window.addEventListener("portfolio:timeline-opened", onTimelineOpen);
    chronoEl.closest("details")?.addEventListener("toggle", (event) => {
      if (!event.target.open) return;
      onTimelineOpen();
    });
    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        window.dispatchEvent(new CustomEvent("portfolio:timeline-select", { detail: { trigger, id: trigger.dataset.detail } }));
      });
    });

    // One-time nudge when the rail first comes into view, so the sideways scroll is discoverable.
    if (!reduceMotion && "IntersectionObserver" in window) {
      const nudge = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting || chronoEl.classList.contains("touched")) return;
          nudge.disconnect();
          const from = rail.scrollLeft;
          const start = performance.now();
          const step = (t) => {
            if (chronoEl.classList.contains("touched")) return;
            const p = Math.min(1, (t - start) / 1400);
            rail.scrollLeft = from - Math.sin(p * Math.PI) * 90;
            if (p < 1) requestAnimationFrame(step);
            else rail.scrollLeft = from;
          };
          setTimeout(() => requestAnimationFrame(step), 500);
        },
        { threshold: 0.6 },
      );
      nudge.observe(rail);
    }
    if (hint) setTimeout(() => hint.classList.add("seen"), 15000);
  });

  /* ---------- workflow maps: hover notes, simulations, and narrow-screen scroll ---------- */
  document.querySelectorAll(".diagram-frame").forEach((frame) => {
    const scroll = frame.querySelector(".diagram-scroll");
    const svg = frame.querySelector(".diagram");
    const noteEl = frame.querySelector("[data-diagram-note]");
    const simBtn = frame.querySelector("[data-diagram-sim]");
    if (svg && noteEl) {
      if ((!hasHover || window.innerWidth <= 600) && noteEl.dataset.default === "hover any node to inspect") {
        noteEl.dataset.default = "tap any node to inspect";
        noteEl.textContent = "tap any node to inspect";
      }
      const nodes = [...frame.querySelectorAll(".dg-node, .dg-mnode")];
      const edges = [...svg.querySelectorAll(".dg-edge")];
      const resetNote = () => {
        if (frame.dataset.simRunning === "1") return;
        nodes.forEach((n) => n.classList.remove("is-hover"));
        edges.forEach((e) => e.classList.remove("is-hot"));
        noteEl.textContent = noteEl.dataset.default || "workflow overview";
        noteEl.classList.remove("is-active");
      };
      const focusNode = (node) => {
        const id = node.dataset.node;
        nodes.forEach((n) => n.classList.toggle("is-hover", n.dataset.node === id));
        edges.forEach((e) => e.classList.toggle("is-hot", e.dataset.from === id || e.dataset.to === id));
        if (node.dataset.note) {
          noteEl.textContent = node.dataset.note;
          noteEl.classList.add("is-active");
        }
      };
      nodes.forEach((node) => {
        if (hasHover) {
          node.addEventListener("pointerenter", () => focusNode(node));
          node.addEventListener("pointerleave", resetNote);
        }
        node.addEventListener("click", () => focusNode(node));
        node.addEventListener("focus", () => focusNode(node));
        node.addEventListener("blur", resetNote);
      });
    }
    if (simBtn && svg && noteEl) {
      let simTimers = [];
      const clearSim = () => {
        simTimers.forEach(clearTimeout);
        simTimers = [];
        frame.dataset.simRunning = "0";
        frame.querySelectorAll(".dg-node, .dg-mnode").forEach((n) => n.classList.remove("is-pulse", "is-pass", "is-fail"));
        svg.querySelectorAll(".dg-edge").forEach((e) => e.classList.remove("is-hot"));
        simBtn.classList.remove("is-running");
      };
      const markNode = (id, cls) => frame.querySelectorAll(`[data-node="${id}"]`).forEach((n) => n.classList.add(cls));
      const markEdge = (from, to) => svg.querySelector(`.dg-edge[data-from="${from}"][data-to="${to}"]`)?.classList.add("is-hot");
      const runSim = () => {
        clearSim();
        const kind = simBtn.dataset.diagramSim;
        const orderNum = kind === "orderific" ? 400 + Math.floor(Math.random() * 90) : null;
        frame.dataset.simRunning = "1";
        simBtn.classList.add("is-running");
        window.dispatchEvent(new CustomEvent("portfolio:diagram-sim", { detail: { kind, frame, orderNum, ms: 340 } }));
        if (kind === "orderific") {
          noteEl.classList.add("is-active");
          markNode("app", "is-pulse");
          noteEl.textContent = `Order #${orderNum} placed at kiosk…`;
          simTimers.push(setTimeout(() => {
            markEdge("app", "svc");
            markNode("svc", "is-pulse");
            noteEl.textContent = `Order #${orderNum} queued → venue WebSocket fan-out…`;
          }, 260));
          simTimers.push(setTimeout(() => {
            markEdge("svc", "kds");
            markEdge("svc", "mgmt");
            markNode("kds", "is-pass");
            markNode("mgmt", "is-pass");
            noteEl.textContent = `Order #${orderNum} on kitchen display in 340 ms ✓`;
          }, 620));
          simTimers.push(setTimeout(() => {
            clearSim();
            noteEl.textContent = noteEl.dataset.default;
            noteEl.classList.remove("is-active");
          }, 3400));
        } else if (kind === "testingmill") {
          noteEl.classList.add("is-active");
          markNode("tpl", "is-pulse");
          noteEl.textContent = "Loading QA API templates & dataset…";
          simTimers.push(setTimeout(() => {
            markEdge("tpl", "api");
            markNode("api", "is-pulse");
            markEdge("api", "run");
            markNode("run", "is-pulse");
            noteEl.textContent = "Streaming batch run: 3 checks passed, 1 assertion failed…";
          }, 420));
          simTimers.push(setTimeout(() => {
            markEdge("run", "res");
            markNode("res", "is-fail");
            noteEl.textContent = "Failure detected in checkout flow → opening ticket…";
          }, 1050));
          simTimers.push(setTimeout(() => {
            markEdge("res", "tkt");
            markNode("tkt", "is-pulse");
            noteEl.textContent = "Failure ticket auto-created with run trace ✓";
          }, 1620));
          simTimers.push(setTimeout(() => {
            clearSim();
            noteEl.textContent = noteEl.dataset.default;
            noteEl.classList.remove("is-active");
          }, 4000));
        }
      };
      simBtn.addEventListener("click", runSim);
      frame.addEventListener("portfolio:trigger-sim", runSim);
    }
    if (!scroll) return;
    const buttons = [...frame.querySelectorAll("[data-diagram-scroll]")];
    const update = () => buttons.forEach((button) => {
      const atStart = scroll.scrollLeft <= 1;
      const atEnd = scroll.scrollLeft + scroll.clientWidth >= scroll.scrollWidth - 1;
      button.disabled = Number(button.dataset.diagramScroll) < 0 ? atStart : atEnd;
    });
    buttons.forEach((button) => button.addEventListener("click", () => {
      scroll.scrollLeft += Number(button.dataset.diagramScroll) * scroll.clientWidth;
      update();
    }));
    scroll.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------- product clips: shelf loops play in view, collage loops play on hover ---------- */
  const snapshotMode = new URLSearchParams(location.search).get("snapshot") === "1";
  if (snapshotMode) {
    document.documentElement.classList.add("snapshot-mode");
    document.querySelectorAll(".reveal, .reveal-words").forEach((el) => el.classList.add("in"));
  }
  const setVideoSources = (video, { webm, mp4 }) => {
    video.textContent = "";
    if (webm) {
      const s = document.createElement("source");
      s.src = webm;
      s.type = "video/webm";
      video.appendChild(s);
    }
    if (mp4) {
      const s = document.createElement("source");
      s.src = mp4;
      s.type = "video/mp4";
      video.appendChild(s);
    }
  };
  const loadClip = (video) => {
    if (video.dataset.loaded) return;
    if (!video.dataset.src && !video.dataset.webm) return;
    video.dataset.loaded = "1";
    video.preload = "auto";
    setVideoSources(video, { webm: video.dataset.webm, mp4: video.dataset.src });
    video.load();
  };
  const playClip = (video) => {
    video.dataset.wantPlay = "1";
    loadClip(video);
    const started = video.play();
    if (started && started.catch) started.catch(() => {});
  };
  const pauseClip = (video) => {
    delete video.dataset.wantPlay;
    video.pause();
  };
  if (!reduceMotion && !snapshotMode) {
    const shelfClips = [...document.querySelectorAll(".shelf-loop")];
    if (shelfClips.length && "IntersectionObserver" in window) {
      shelfClips.forEach((video) => {
        const container = video.closest(".shelf-media");
        let retries = 0;
        let stallTimer = null;
        const reveal = () => {
          if (video.readyState >= 2) container?.classList.add("playing");
        };
        const clearStall = () => {
          if (stallTimer) {
            clearTimeout(stallTimer);
            stallTimer = null;
          }
        };
        const retryIfWanted = () => {
          if (video.dataset.wantPlay && video.paused) {
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
          }
        };
        video.addEventListener("playing", () => {
          clearStall();
          retries = 0;
          reveal();
        });
        video.addEventListener("timeupdate", () => {
          if (video.currentTime > 0.02) {
            clearStall();
            reveal();
          }
        });
        video.addEventListener("loadeddata", retryIfWanted);
        video.addEventListener("canplay", retryIfWanted);
        video.addEventListener("stalled", () => {
          if (!video.dataset.wantPlay || retries >= 2 || stallTimer) return;
          stallTimer = setTimeout(() => {
            stallTimer = null;
            if (!video.dataset.wantPlay || video.readyState >= 3) return;
            retries += 1;
            const at = video.currentTime;
            video.load();
            if (at > 0) video.currentTime = at;
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
          }, 2500);
        });
        if (hasHover && container) {
          container.addEventListener("pointerenter", () => {
            if (video.paused) playClip(video);
          });
        }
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
      const watcher = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) playClip(entry.target);
            else pauseClip(entry.target);
          }),
        { rootMargin: "80px 0px", threshold: 0.15 },
      );
      shelfClips.forEach((video) => {
        preloader.observe(video);
        watcher.observe(video);
      });
    }
    document.querySelectorAll(".shot").forEach((shot) => {
      const video = shot.querySelector(".shot-loop");
      if (!video) return;
      const showIfWanted = () => {
        if (video.dataset.wantPlay && video.readyState >= 2) shot.classList.add("playing");
      };
      video.addEventListener("playing", showIfWanted);
      video.addEventListener("loadeddata", () => {
        if (video.dataset.wantPlay && video.paused) {
          const p = video.play();
          if (p && p.catch) p.catch(() => {});
        }
        showIfWanted();
      });
      if (hasHover) {
        shot.addEventListener("pointerenter", () => playClip(video));
        shot.addEventListener("pointerleave", () => {
          pauseClip(video);
          shot.classList.remove("playing");
        });
      }
    });
  }

  /* ---------- product films in a dialog (links fall back to the plain video file) ---------- */
  const film = document.getElementById("film");
  if (film && typeof film.showModal === "function") {
    const filmVideo = film.querySelector(".film-video");
    const filmTitle = film.querySelector("#film-title");
    document.querySelectorAll("[data-film]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        filmTitle.textContent = link.dataset.title || "Product film";
        const mp4 = link.getAttribute("href");
        const webm = link.dataset.webm || "";
        if (filmVideo.dataset.activeHref !== mp4) {
          filmVideo.dataset.activeHref = mp4;
          filmVideo.poster = link.dataset.poster || "";
          setVideoSources(filmVideo, { webm, mp4 });
          filmVideo.load();
        }
        filmVideo.muted = false;
        filmVideo.volume = 1;
        filmVideo.currentTime = 0;
        document.documentElement.classList.add("film-open");
        film.showModal();
        const started = filmVideo.play();
        if (started && started.catch) started.catch(() => {});
      });
    });
    film.querySelector(".film-close").addEventListener("click", () => film.close());
    film.addEventListener("click", (event) => {
      if (event.target === film) film.close();
    });
    film.addEventListener("close", () => {
      filmVideo.pause();
      document.documentElement.classList.remove("film-open");
    });
  }

  /* ---------- warm up canvas mode after the page has settled ---------- */
  const canvasLink = document.querySelector(".canvas-link");
  if (canvasLink && window.matchMedia("(min-width: 861px)").matches && !reduceMotion) {
    const warm = () => {
      ["/canvas/", "/canvas/styles.css", "/canvas/app.js"].forEach((href) => {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = href;
        link.as = href.endsWith(".css") ? "style" : href.endsWith(".js") ? "script" : "document";
        document.head.appendChild(link);
      });
    };
    if (document.readyState === "complete") setTimeout(warm, 1500);
    else window.addEventListener("load", () => setTimeout(warm, 1500), { once: true });
  }
})();
