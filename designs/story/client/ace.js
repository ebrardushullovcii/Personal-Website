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
