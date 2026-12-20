/* Art-directed illustrated companion engine:
   28 orb-to-orb travel moves, 17 scroll-persistent contextual page scenes (video-synced),
   14 reactions/physics/easter eggs, 34 illustrated chibi poses, and local Lab API. */
(function initCompanion() {
  const nav = document.querySelector('.dotnav');
  const actor = nav?.querySelector('.orb-companion');
  if (!actor) return;

  const params = new URLSearchParams(location.search);
  const snapshotMode = params.get('snapshot') === '1';
  const labParam = params.get('lab') === '1';
  const reviewAction = params.get('companion-review');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 861px)');
  const hover = matchMedia('(hover: hover)');

  function ensureMobileCameo() {
    if (desktop.matches) return;
    const contactIntro = document.querySelector('#contact .intro');
    if (contactIntro && !document.querySelector('.companion-mobile-cameo')) {
      const wrap = document.createElement('button');
      wrap.type = 'button';
      wrap.className = 'companion-mobile-cameo';
      wrap.setAttribute('aria-label', 'Say hello to the companion');
      wrap.innerHTML = '<img src="/assets/companion/wave.png" alt="" width="54" height="48" loading="lazy" />';
      const mobilePoses = ['wave', 'launch', 'yuna-pet', 'popcorn-munch', 'blaster-aim', 'sit-dangle'];
      let idx = 0;
      wrap.addEventListener('click', () => {
        idx = (idx + 1) % mobilePoses.length;
        const img = wrap.querySelector('img');
        if (img) img.src = `/assets/companion/${mobilePoses[idx]}.png`;
        wrap.classList.remove('is-happy');
        void wrap.offsetWidth;
        wrap.classList.add('is-happy');
        setTimeout(() => wrap.classList.remove('is-happy'), 420);
      });
      contactIntro.after(wrap);
    }
  }
  ensureMobileCameo();

  const image = actor.querySelector('img');
  const sprite = actor.querySelector('.companion-sprite');
  const shadow = actor.querySelector('.companion-shadow');
  const fxLayer = actor.querySelector('.companion-fx');
  const attentionLayer = image.cloneNode();
  attentionLayer.className = 'companion-attention';
  sprite.append(attentionLayer);

  const hit = actor.querySelector('.companion-hit');
  const status = actor.querySelector('.companion-status');
  const ring = actor.querySelector('.companion-ring');
  const tether = actor.querySelector('.companion-tether');
  const propsSvg = tether.parentNode;
  const edge = actor.querySelector('.companion-edge');
  const balloon = actor.querySelector('.companion-balloon');

  // Extra SVG props inside the companion SVG layer
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  defs.innerHTML = '<linearGradient id="companionWaveGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff0be"/><stop offset="50%" stop-color="#ffb454"/><stop offset="100%" stop-color="#7fe0b0"/></linearGradient>';
  propsSvg.prepend(defs);

  const hook = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  hook.setAttribute('r', '3');
  hook.classList.add('companion-rope-hook');
  propsSvg.append(hook);

  const wavePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  wavePath.classList.add('companion-wave-path');
  propsSvg.append(wavePath);

  const zipPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  zipPath.classList.add('companion-zipline-path');
  propsSvg.append(zipPath);

  const grappleLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  grappleLine.classList.add('companion-grapple-line');
  propsSvg.append(grappleLine);

  const grappleHook = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  grappleHook.setAttribute('r', '4');
  grappleHook.classList.add('companion-grapple-hook');
  propsSvg.append(grappleHook);

  const backSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  backSvg.setAttribute('class', 'companion-props-back');
  backSvg.setAttribute('aria-hidden', 'true');
  backSvg.setAttribute('width', '1');
  backSvg.setAttribute('height', '1');
  actor.prepend(backSvg);

  const slingBand = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  slingBand.classList.add('companion-sling-band');
  backSvg.append(slingBand);

  const ribbonA = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ribbonA.classList.add('companion-ribbon-a');
  propsSvg.append(ribbonA);

  const ribbonB = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ribbonB.classList.add('companion-ribbon-b');
  propsSvg.append(ribbonB);

  const gustPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  gustPath.classList.add('companion-gust-path');
  propsSvg.append(gustPath);

  const portals = document.createElement('span');
  portals.className = 'companion-portals';
  portals.setAttribute('aria-hidden', 'true');
  portals.innerHTML = '<span class="companion-portal"><i class="portal-back"></i><i class="portal-front"></i></span><span class="companion-portal"><i class="portal-back"></i><i class="portal-front"></i></span>';
  nav.append(portals);
  const portalRings = [...portals.children];

  const plane = document.createElement('span');
  plane.className = 'companion-plane';
  plane.setAttribute('aria-hidden', 'true');
  plane.innerHTML = '<svg viewBox="0 0 52 20"><path fill="#eec878" d="M1 5 51 1 29 19 19 10Z"/><path fill="#fff0c1" d="M1 5 51 1 19 10Z"/><path fill="none" stroke="#b5843e" stroke-width="1" d="m19 10 32-9-22 18"/></svg>';
  actor.append(plane);

  const board = document.createElement('span');
  board.className = 'companion-board';
  board.setAttribute('aria-hidden', 'true');
  board.innerHTML = '<svg viewBox="0 0 56 16"><rect x="3" y="4" width="50" height="6" rx="3" fill="#463222" stroke="#ffb454" stroke-width="1.4"/><line x1="12" y1="7" x2="44" y2="7" stroke="#ffcd85" stroke-width="1.2" opacity=".7"/><circle cx="15" cy="13" r="3" fill="#f2efe9" stroke="#221e1a" stroke-width="1"/><circle cx="41" cy="13" r="3" fill="#f2efe9" stroke="#221e1a" stroke-width="1"/></svg>';
  actor.append(board);

  const chute = document.createElement('span');
  chute.className = 'companion-chute';
  chute.setAttribute('aria-hidden', 'true');
  // 100% opaque scalloped canopy; grip handle at (48, 82) aligns right inside grab.png's raised right fist (+30px, -65px)!
  chute.innerHTML = '<svg viewBox="0 0 96 86"><path d="M8 38 C12 6, 84 6, 88 38 Q78 32 68 38 Q58 32 48 38 Q38 32 28 38 Q18 32 8 38 Z" fill="#1a1a22" stroke="#ffb454" stroke-width="1.8"/><path d="M28 38 C31 10, 65 10, 68 38 Q58 32 48 38 Q38 32 28 38 Z" fill="#ffb454"/><path d="M42 38 C44 13, 52 13, 54 38 Q48 34 42 38 Z" fill="#fff2cc"/><line x1="12" y1="36" x2="43" y2="81" stroke="#e4c586" stroke-width="1.25"/><line x1="30" y1="36" x2="46" y2="81" stroke="#e4c586" stroke-width="1.25"/><line x1="66" y1="36" x2="50" y2="81" stroke="#e4c586" stroke-width="1.25"/><line x1="84" y1="36" x2="53" y2="81" stroke="#e4c586" stroke-width="1.25"/><rect x="41" y="79" width="14" height="4" rx="2" fill="#ffb454" stroke="#3a2810" stroke-width="0.8"/></svg>';
  actor.append(chute);

  const tramp = document.createElement('span');
  tramp.className = 'companion-tramp';
  tramp.setAttribute('aria-hidden', 'true');
  tramp.innerHTML = '<svg viewBox="0 0 52 18"><ellipse cx="26" cy="7" rx="23" ry="5" fill="#1e1e26" stroke="#ffb454" stroke-width="1.6"/><ellipse cx="26" cy="7" rx="15" ry="2.8" fill="#ffb454" opacity=".25"/><line x1="8" y1="9" x2="5" y2="17" stroke="#a69c8f" stroke-width="1.6"/><line x1="44" y1="9" x2="47" y2="17" stroke="#a69c8f" stroke-width="1.6"/><line x1="26" y1="12" x2="26" y2="17" stroke="#a69c8f" stroke-width="1.4"/></svg>';
  actor.append(tramp);

  // Cannon aims LEFT-OUTWARD into open canvas (never at the right browser wall!), barrel & muzzle flash rotate dynamically
  const cannon = document.createElement('span');
  cannon.className = 'companion-cannon';
  cannon.setAttribute('aria-hidden', 'true');
  cannon.innerHTML = '<svg viewBox="0 0 60 44"><defs><radialGradient id="cannonFlashGrad"><stop offset="0%" stop-color="#fff8d6"/><stop offset="45%" stop-color="#ffb454"/><stop offset="100%" stop-color="#ffb454" stop-opacity="0"/></radialGradient></defs><g class="cannon-barrel"><circle class="cannon-flash" cx="2" cy="22" r="13" fill="url(#cannonFlashGrad)" opacity="0"/><path d="M12 13 L42 15 C46 15.5 48 18 48 22 C48 26 46 28.5 42 29 L12 31 Z" fill="#23232c" stroke="#ffb454" stroke-width="1.5"/><rect x="6" y="11" width="7" height="22" rx="2.5" fill="#e5a342" stroke="#fff0c1" stroke-width="1"/><circle cx="48" cy="22" r="3" fill="#ffb454"/></g><path d="M24 31 L42 31 L45 38 L21 38 Z" fill="#3a2c1e" stroke="#c89246" stroke-width="1.2"/><circle cx="33" cy="34" r="7.5" fill="#27211a" stroke="#ffcd85" stroke-width="1.6"/><circle cx="33" cy="34" r="2.5" fill="#ffb454"/></svg>';
  actor.append(cannon);
  const cannonBarrel = cannon.querySelector('.cannon-barrel');
  const cannonFlash = cannon.querySelector('.cannon-flash');

  const pogo = document.createElement('span');
  pogo.className = 'companion-pogo';
  pogo.setAttribute('aria-hidden', 'true');
  // Prominent front-layered pogo stick with clear T-handle, chrome shaft, footpegs, coiled amber spring & orb-contact rubber tip!
  pogo.innerHTML = '<svg viewBox="0 0 32 58"><rect x="4" y="3" width="24" height="4.5" rx="2.2" fill="#ffb454" stroke="#3a2810" stroke-width="0.9"/><line x1="16" y1="7.5" x2="16" y2="33" stroke="#e4ded4" stroke-width="3.4" stroke-linecap="round"/><rect x="7" y="29" width="18" height="4" rx="2" fill="#ffb454" stroke="#3a2810" stroke-width="0.9"/><path d="M11.5 34 L20.5 37.5 L11.5 41 L20.5 44.5 L11.5 48 L16 51.5" fill="none" stroke="#ffb454" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="51.5" width="10" height="5" rx="2.5" fill="#f5f1ea" stroke="#3a2810" stroke-width="0.9"/></svg>';
  actor.append(pogo);

  const hoverboard = document.createElement('span');
  hoverboard.className = 'companion-hoverboard';
  hoverboard.setAttribute('aria-hidden', 'true');
  hoverboard.innerHTML = '<svg viewBox="0 0 64 22"><ellipse cx="32" cy="17" rx="22" ry="4" fill="rgba(127,224,176,0.34)"/><path d="M8 9 Q32 4 56 9 Q60 11 55 13 Q32 16 9 13 Q4 11 8 9 Z" fill="#1d1e26" stroke="#7fe0b0" stroke-width="1.5"/><line x1="16" y1="10.5" x2="48" y2="10.5" stroke="#ffb454" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="14.5" r="2.6" fill="#7fe0b0"/><circle cx="48" cy="14.5" r="2.6" fill="#7fe0b0"/></svg>';
  actor.append(hoverboard);

  const ufo = document.createElement('span');
  ufo.className = 'companion-ufo';
  ufo.setAttribute('aria-hidden', 'true');
  ufo.innerHTML = '<svg viewBox="0 0 84 148"><polygon class="ufo-beam-cone" points="28,32 56,32 76,144 8,144" fill="url(#ufoBeamGrad)" opacity="0.72"/><defs><linearGradient id="ufoBeamGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7fe0b0" stop-opacity="0.55"/><stop offset="55%" stop-color="#ffb454" stop-opacity="0.24"/><stop offset="100%" stop-color="#ffb454" stop-opacity="0"/></linearGradient></defs><path d="M26 22 C28 8, 56 8, 58 22 Z" fill="rgba(127,224,176,0.32)" stroke="#7fe0b0" stroke-width="1.4"/><ellipse cx="42" cy="24" rx="30" ry="8.5" fill="#22232c" stroke="#ffb454" stroke-width="1.5"/><circle cx="24" cy="24" r="2.2" fill="#ffcd85"/><circle cx="42" cy="26" r="2.4" fill="#7fe0b0"/><circle cx="60" cy="24" r="2.2" fill="#ffcd85"/></svg>';
  actor.append(ufo);
  const ufoBeamCone = ufo.querySelector('.ufo-beam-cone');

  const slingshot = document.createElement('span');
  slingshot.className = 'companion-slingshot';
  slingshot.setAttribute('aria-hidden', 'true');
  // Wide 72px-apart walnut Y-fork strictly BEHIND body (z-index: 1); elastic bands sit in backSvg (z-index: 2) behind sprite (z-index: 3)
  slingshot.innerHTML = '<svg viewBox="0 0 84 64"><path d="M42 62 L42 38 M42 38 L6 10 M42 38 L78 10" fill="none" stroke="#6b4523" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 62 L42 38 M42 38 L6 10 M42 38 L78 10" fill="none" stroke="#c89246" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="6" cy="10" r="4" fill="#ffb454" stroke="#3a2810" stroke-width="1"/><circle cx="78" cy="10" r="4" fill="#ffb454" stroke="#3a2810" stroke-width="1"/></svg>';
  actor.prepend(slingshot);

  const umbrella = document.createElement('span');
  umbrella.className = 'companion-umbrella';
  umbrella.setAttribute('aria-hidden', 'true');
  // Shaft & J-hook sit at x=39 inside left:-9px/w:78px -> exact x=+30px raised grab fist (completely clear of eye/face!)
  umbrella.innerHTML = '<svg viewBox="0 0 78 68"><path d="M6 34 C12 6, 66 6, 72 34 Q61 28 50 34 Q39 28 28 34 Q17 28 6 34 Z" fill="#1a1a22" stroke="#ffb454" stroke-width="1.8"/><path d="M28 34 C31 11, 47 11, 50 34 Q39 28 28 34 Z" fill="#2c2834" stroke="#ffcd85" stroke-width="1.1"/><line x1="39" y1="8" x2="39" y2="59" stroke="#e4c586" stroke-width="2.1" stroke-linecap="round"/><path d="M39 59 C39 65, 31 65, 31 60" fill="none" stroke="#ffb454" stroke-width="2.3" stroke-linecap="round"/></svg>';
  actor.append(umbrella);

  const comet = document.createElement('span');
  comet.className = 'companion-comet';
  comet.setAttribute('aria-hidden', 'true');
  comet.innerHTML = '<svg viewBox="0 0 90 40"><defs><linearGradient id="cometGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff8d6" stop-opacity="0.95"/><stop offset="45%" stop-color="#ffb454" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffb454" stop-opacity="0"/></linearGradient></defs><path d="M12 20 Q46 5 88 18 Q46 35 12 20 Z" fill="url(#cometGrad)"/><circle cx="15" cy="20" r="8" fill="#fff6d2" opacity="0.85"/></svg>';
  actor.append(comet);

  const scanline = document.createElement('span');
  scanline.className = 'companion-scanline';
  scanline.setAttribute('aria-hidden', 'true');
  actor.append(scanline);

  const clouds = document.createElement('span');
  clouds.className = 'companion-clouds';
  clouds.setAttribute('aria-hidden', 'true');
  const cloudSvg = '<svg viewBox="0 0 58 28"><path d="M14 24 H44 C51 24 54 19 52 14 C50 9 44 8 40 10 C38 4 28 3 23 8 C17 6 10 10 10 16 C6 17 6 24 14 24 Z" fill="rgba(242,239,233,0.9)" stroke="#ffb454" stroke-width="1.2"/></svg>';
  clouds.innerHTML = `<i>${cloudSvg}</i><i>${cloudSvg}</i><i>${cloudSvg}</i>`;
  nav.append(clouds);

  const boomer = document.createElement('span');
  boomer.className = 'companion-boomer';
  boomer.setAttribute('aria-hidden', 'true');
  boomer.innerHTML = '<svg viewBox="0 0 28 28"><path d="M5 6 C14 3, 23 11, 22 23 C17 21, 14 15, 13 13 C11 12, 7 11, 5 6 Z" fill="#ffb454" stroke="#fff0be" stroke-width="1.3"/></svg>';
  actor.append(boomer);

  const chefHat = document.createElement('span');
  chefHat.className = 'companion-chef-hat';
  chefHat.setAttribute('aria-hidden', 'true');
  chefHat.innerHTML = '<svg viewBox="0 0 38 30"><path d="M8 22 C4 20, 4 11, 11 10 C12 4, 26 4, 27 10 C34 11, 34 20, 30 22 Z" fill="#f7f4ee" stroke="#c8bfb0" stroke-width="1.2"/><rect x="9" y="21" width="20" height="6" rx="2" fill="#ede7dc" stroke="#c8bfb0" stroke-width="1"/></svg>';
  actor.append(chefHat);

  const brazier = document.createElement('span');
  brazier.className = 'companion-brazier';
  brazier.setAttribute('aria-hidden', 'true');
  brazier.innerHTML = '<svg viewBox="0 0 38 26"><path d="M5 10 H33 L29 19 H9 Z" fill="#26262e" stroke="#969088" stroke-width="1.2"/><ellipse cx="19" cy="10" rx="13" ry="3.2" fill="#ff7438"/><ellipse cx="19" cy="9.5" rx="8" ry="1.8" fill="#ffd97d"/><line x1="11" y1="19" x2="8" y2="25" stroke="#969088" stroke-width="1.5"/><line x1="27" y1="19" x2="30" y2="25" stroke="#969088" stroke-width="1.5"/></svg>';
  actor.append(brazier);

  const juggleOrbs = document.createElement('span');
  juggleOrbs.className = 'companion-juggle-orbs';
  juggleOrbs.setAttribute('aria-hidden', 'true');
  juggleOrbs.innerHTML = '<i></i><i></i><i></i>';
  actor.append(juggleOrbs);

  const steps = document.createElement('span');
  steps.className = 'companion-stars';
  steps.setAttribute('aria-hidden', 'true');
  steps.innerHTML = '<i></i><i></i>';
  nav.append(steps);

  const links = [...nav.querySelectorAll('a')];
  const poses = [
    'rest', 'crouch', 'launch', 'tuck', 'land', 'wings', 'balloon', 'wave',
    'grab', 'compress', 'push', 'balloon-pull', 'balloon-arrive', 'release',
    'look-left', 'look-right', 'look-down', 'typing-a', 'typing-b', 'surprise',
    'ouch', 'recover', 'swat', 'kick', 'dodge', 'recoil',
    'sit-dangle', 'blaster-aim', 'blaster-fire', 'popcorn-watch', 'popcorn-munch',
    'inspect', 'sleep', 'yuna-pet',
  ];
  const assetVersion = document.querySelector('script[src^="/app.js"]')?.getAttribute('src')?.split('?')[1] ?? 'pose-v5';
  const cache = Object.fromEntries(poses.map((name) => {
    const img = new Image();
    img.src = `/assets/companion/${name}.png?${assetVersion}`;
    return [name, img];
  }));

  // 28 Distinct Orb-to-Orb Travel Moves (3x+ the original 9!)
  const actions = [
    { name: 'springboard', label: 'Springboard Jump', weight: 2.8, duration: 1260, cooldown: 3600, short: true },
    { name: 'edge-vault', label: 'Edge Vault', weight: 2.4, duration: 1800, cooldown: 5800 },
    { name: 'rope-climb', label: 'Rope Climb', weight: 2.2, duration: 2300, cooldown: 7500 },
    { name: 'orb-wrap', label: 'Orb Orbit Wrap', weight: 2.1, duration: 1480, cooldown: 5600, short: true },
    { name: 'paper-plane', label: 'Paper Plane Glide', weight: 2.0, duration: 2100, cooldown: 9000 },
    { name: 'skateboard', label: 'Skateboard Kickflip', weight: 2.4, duration: 1850, cooldown: 6800 },
    { name: 'jetpack', label: 'Brass Jetpack Boost', weight: 2.2, duration: 1750, cooldown: 9500 },
    { name: 'parachute', label: 'Parachute Drift', weight: 2.1, duration: 2350, cooldown: 9500 },
    { name: 'trampoline', label: 'Trampoline Flip', weight: 2.2, duration: 1950, cooldown: 8200 },
    { name: 'zipline', label: 'Diagonal Zipline', weight: 2.2, duration: 1750, cooldown: 8000 },
    { name: 'boomerang-dash', label: 'Boomerang Catch', weight: 2.0, duration: 2000, cooldown: 9200 },
    { name: 'wave-surf', label: 'Sine-Wave Surf', weight: 2.1, duration: 1850, cooldown: 8600 },
    { name: 'afterimage-dash', label: 'Afterimage Blink', weight: 2.0, duration: 1280, cooldown: 8500 },
    { name: 'cannon-launch', label: 'Aimed Cannon Shot', weight: 2.2, duration: 1920, cooldown: 9800 },
    { name: 'grapple-swing', label: 'Grappling Hook Swing', weight: 2.4, duration: 1880, cooldown: 8200 },
    { name: 'pogo-bounce', label: 'Pogo Stick Hop', weight: 2.3, duration: 1920, cooldown: 8400 },
    { name: 'hoverboard', label: 'Glow Hoverboard', weight: 2.4, duration: 1780, cooldown: 8000 },
    { name: 'ufo-beam', label: 'Mini UFO Beam', weight: 2.1, duration: 2350, cooldown: 11500 },
    { name: 'slingshot', label: 'Elastic Slingshot', weight: 2.3, duration: 1850, cooldown: 8800 },
    { name: 'ribbon-spiral', label: 'Twin Ribbon Helix', weight: 2.1, duration: 1950, cooldown: 9200 },
    { name: 'cloud-hop', label: 'Stepping Clouds', weight: 2.3, duration: 2100, cooldown: 9000 },
    { name: 'meteor-drop', label: 'Comet Arc Dive', weight: 2.2, duration: 1620, cooldown: 9400 },
    { name: 'umbrella-gust', label: 'Umbrella Breeze', weight: 2.3, duration: 2180, cooldown: 9400 },
    { name: 'teleport-scan', label: 'Hologram Scan Blink', weight: 2.1, duration: 1680, cooldown: 9600 },
    { name: 'balloon', label: 'Golden Balloon Float', weight: 1.5, duration: 2150, cooldown: 13000 },
    { name: 'star-steps', label: 'Star Stepping Stones', weight: 1.4, duration: 2200, cooldown: 11000 },
    { name: 'portal', label: 'Twin Portals', weight: 1.2, duration: 2050, cooldown: 13500 },
    { name: 'wings', label: 'Feathered Wings Swoop', weight: 1.1, duration: 1780, cooldown: 15000 },
  ];

  // Virtual clock for /__lab speed & pause controls
  let speed = 1;
  let paused = false;
  let debugOutlines = false;
  let simNow = performance.now();
  let lastReal = performance.now();
  function advanceClock(realNow) {
    const dt = Math.min(64, Math.max(0, realNow - lastReal));
    lastReal = realNow;
    if (!paused) simNow += dt * speed;
    return simNow;
  }
  function syncClock(realNow = performance.now()) {
    const dt = Math.min(60000, Math.max(0, realNow - lastReal));
    lastReal = realNow;
    if (!paused) simNow += dt * speed;
    return simNow;
  }

  const used = new Map();
  const bags = { normal: [], catchup: [] };
  const visitedStages = new Map();
  let previous = '', lastCompleted = '', travelId = 0;
  let impactTimer = 0, impactEffect = null, drag = null, toss = null, suppressClickUntil = 0;
  let reaction = null, lastReaction = '', lastClick = -Infinity, gaze = 'rest';
  let idleScene = null, idleTimer = 0, previousScene = '';
  let stageVisit = null;
  let balloonRide = null;
  let forcedPose = null;
  let lastActivityAt = simNow;
  let idleDeadline = simNow + 2400;
  let touching = false;
  let drawn = { y: 0, x: 0, pose: 'rest', lift: 0 };
  let lastTargetChange = -Infinity, fastScrollAt = -Infinity, clickGrace = -Infinity;
  let previousScroll = scrollY, scrollTime = performance.now();
  let current = 0, wanted = 0, trip = null, frame = 0, restUntil = 0, lastPose = '', idleStart = simNow, debounce = 0;
  let heroGreeted = false;
  let filmCameo = null;

  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const mix = (a, b, t) => a + (b - a) * t;
  // Exact world-space fist coordinates of grab.png (+30.2, -64.8 from sprite bottom at y=-11-lift) under any rotation & mirror!
  function rotatedFist(x, angleDeg, sx = 1, lift = 0) {
    const dx = 30.2 * sx;
    const dy = -64.8;
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: x + dx * Math.cos(rad) - dy * Math.sin(rad),
      y: dx * Math.sin(rad) + dy * Math.cos(rad) - 11 - lift,
    };
  }
  const navRect = () => nav.getBoundingClientRect();
  const railCenter = () => navRect().right - 22;
  const position = (index) => {
    const orb = links[index].querySelector('.dot');
    const rect = orb.getBoundingClientRect();
    return rect.top - navRect().top + rect.height / 2;
  };

  function emitState() {
    actor.dispatchEvent(new CustomEvent('companionstate', {
      bubbles: true,
      detail: {
        action: actor.dataset.action || 'rest',
        pose: drawn.pose,
        stage: stageVisit?.id || '',
        phase: stageVisit?.phase || (trip ? 'travel' : 'rail'),
        anchor: actor.dataset.anchor || '',
        videoTime: actor.dataset.videoTime || '',
        current, wanted, speed, paused,
        x: Math.round(drawn.x),
        y: Math.round(drawn.y),
      },
    }));
  }

  function shuffle(pool) {
    return pool.map((action) => {
      const sample = new Uint32Array(1);
      crypto.getRandomValues(sample);
      return { action, key: -Math.log((sample[0] + 1) / 4294967297) / action.weight };
    }).sort((a, b) => a.key - b.key).map((entry) => entry.action.name);
  }

  function choose(now, catchup = false, index = wanted, startY = position(current), physicalEntry = false) {
    catchup ||= reviewAction === 'hurry' || (now - fastScrollAt < 650 && now > clickGrace);
    const review = actions.find((action) => action.name === (reviewAction === 'tether-swing' ? 'rope-climb' : reviewAction));
    if (review && !catchup) return { ...review, mode: 'normal' };
    const distance = Math.abs(position(index) - startY), mode = catchup ? 'catchup' : 'normal';
    const safe = catchup
      ? actions.filter((a) => ['springboard', 'wings', 'paper-plane', 'portal', 'orb-wrap', 'jetpack', 'afterimage-dash', 'skateboard', 'hoverboard', 'meteor-drop', 'teleport-scan'].includes(a.name) && (!physicalEntry || a.name !== 'portal'))
      : actions;
    const goingUp = position(index) < startY - 12;
    let eligible = safe.filter((a) => (!a.short || distance < 115 || (catchup && a.name === 'springboard')) && (!goingUp || a.name !== 'parachute') && (innerHeight > 650 || !['edge-vault', 'balloon', 'rope-climb', 'parachute', 'ufo-beam'].includes(a.name)));
    const fresh = eligible.filter((a) => a.name !== previous && a.name !== lastCompleted);
    if (fresh.length) eligible = fresh;
    else if (eligible.some((a) => a.name !== previous)) eligible = eligible.filter((a) => a.name !== previous);
    let pending = bags[mode].filter((name) => eligible.some((a) => a.name === name));
    if (!pending.length) {
      bags[mode] = shuffle(safe);
      pending = bags[mode].filter((name) => eligible.some((a) => a.name === name));
    }
    const ready = pending.filter((name) => now - (used.get(name) ?? -Infinity) > actions.find((a) => a.name === name).cooldown);
    const name = (ready.length ? ready : pending)[0];
    bags[mode].splice(bags[mode].indexOf(name), 1);
    const chosen = actions.find((a) => a.name === name);
    return { ...chosen, mode, duration: catchup ? Math.min(900, Math.round(chosen.duration * 0.55)) : chosen.duration };
  }

  function travelEvent(phase, reason = '') {
    if (!trip) return;
    actor.dispatchEvent(new CustomEvent('companiontravel', {
      bubbles: true,
      detail: { id: trip.id, phase, action: trip.action.name, mode: trip.action.mode, from: trip.from, to: trip.to, elapsed: Math.round(simNow - trip.start), reason, origin: trip.origin ?? 'orb' },
    }));
  }

  function cancelTrip(reason) {
    if (trip) { travelEvent('cancelled', reason); trip = null; }
  }

  function beginTrip(index, action, startY, startX = 0) {
    cancelTrip('retarget');
    const now = simNow;
    trip = { id: ++travelId, from: current, to: index, start: now, startY, startX, action, executed: false, fxMarks: new Set() };
    previous = action.name;
    used.set(action.name, now);
    actor.dataset.action = action.name;
    actor.dataset.travelMode = action.mode;
    delete actor.dataset.stage;
    travelEvent('selected');
  }

  function pose(name) {
    const resolved = cache[name] ? name : 'rest';
    actor.classList.toggle('companion-looking', resolved === 'rest' && !motion.matches && desktop.matches && !stageVisit && !trip && !forcedPose);
    if (resolved === lastPose) return;
    image.src = cache[resolved].src;
    lastPose = resolved;
    actor.dataset.pose = resolved;
  }

  function paint(y, x = 0, angle = 0, sx = 1, sy = 1, name = 'rest', lift = 0, impact = 0) {
    if (forcedPose) name = forcedPose;
    const propLocked = Boolean(trip);
    if (!propLocked && reaction && stageVisit && simNow - reaction.start < reaction.duration) {
      name = reaction.name;
      sx *= reaction.facing;
    }
    drawn = { y, x, pose: name, lift };
    actor.style.transform = `translateY(${y}px)`;
    sprite.style.transform = `translate(${x}px, ${-lift}px) rotate(${angle}deg) scale(${sx}, ${sy})`;
    hit.style.transform = sprite.style.transform;
    if (fxLayer) fxLayer.style.transform = `translate(${x}px, ${-lift}px)`;
    if (shadow) {
      const grounded = !['wings', 'balloon-pull', 'grab'].includes(name) && sprite.style.opacity !== '0';
      const s = clamp(1 - lift / 58, 0.3, 1.05);
      const wide = ['popcorn-watch', 'popcorn-munch', 'yuna-pet'].includes(name) ? 1.38 : 1;
      shadow.style.opacity = grounded ? String(Number((0.72 * s).toFixed(2))) : '0';
      shadow.style.transform = `translateX(${x}px) scale(${(s * wide).toFixed(2)}, ${s.toFixed(2)})`;
    }
    pose(name);
    ring.style.opacity = String(impact * 0.45);
    ring.style.transform = `translate(-50%,-50%) scale(${1 + (1 - impact) * 0.65})`;
  }

  function clearProps() {
    tether.style.opacity = '0';
    hook.style.opacity = '0';
    wavePath.style.opacity = '0';
    zipPath.style.opacity = '0';
    grappleLine.style.opacity = '0';
    grappleHook.style.opacity = '0';
    slingBand.style.opacity = '0';
    ribbonA.style.opacity = '0';
    ribbonB.style.opacity = '0';
    gustPath.style.opacity = '0';
    edge.style.opacity = '0';
    balloon.style.opacity = '0';
    plane.style.opacity = '0';
    board.style.opacity = '0';
    chute.style.opacity = '0';
    tramp.style.opacity = '0';
    cannon.style.opacity = '0';
    pogo.style.opacity = '0';
    hoverboard.style.opacity = '0';
    ufo.style.opacity = '0';
    slingshot.style.opacity = '0';
    umbrella.style.opacity = '0';
    comet.style.opacity = '0';
    scanline.style.opacity = '0';
    clouds.style.opacity = '0';
    boomer.style.opacity = '0';
    chefHat.style.opacity = '0';
    brazier.style.opacity = '0';
    juggleOrbs.style.opacity = '0';
    actor.dataset.depth = 'front';
    portals.style.opacity = '0';
    steps.style.opacity = '0';
    sprite.style.clipPath = '';
    sprite.style.opacity = '1';
    hit.style.visibility = '';
    links.forEach((link) => {
      const dot = link.querySelector('.dot');
      dot.style.removeProperty('transform');
      dot.style.removeProperty('transition');
    });
  }

  function clearFx() { if (fxLayer) fxLayer.innerHTML = ''; }

  function spawnFx(className, html, styles, keyframes, duration) {
    if (!fxLayer || motion.matches) return null;
    const el = document.createElement('span');
    el.className = className;
    if (html) el.innerHTML = html;
    Object.assign(el.style, styles);
    fxLayer.append(el);
    const anim = el.animate(keyframes, { duration: Math.max(80, duration / speed), easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    anim.onfinish = () => el.remove();
    return el;
  }

  function spawnGhost(poseName, ox, oy) {
    if (!actor || motion.matches) return;
    const g = document.createElement('span');
    g.className = 'companion-ghost';
    g.innerHTML = `<img src="${cache[poseName]?.src || cache.launch.src}" alt="" />`;
    g.style.transform = `translate(${ox}px, ${oy}px)`;
    actor.append(g);
    const a = g.animate([{ opacity: 0.48, transform: `translate(${ox}px, ${oy}px) scale(0.96)` }, { opacity: 0, transform: `translate(${ox}px, ${oy}px) scale(0.84)` }], { duration: Math.max(120, 380 / speed), fill: 'forwards' });
    a.onfinish = () => g.remove();
  }

  function dipElement(el) {
    if (!el || motion.matches) return;
    el.classList.remove('companion-dip');
    void el.offsetWidth;
    el.classList.add('companion-dip');
    setTimeout(() => el.classList.remove('companion-dip'), 400);
  }

  /* ---------- Diegetic VFX Helpers ---------- */
  function fireBlasterVfx(big = false) {
    // Exact measured barrel muzzle of blaster-fire.png: (-25.5px, -69.5px); shoots diagonally DOWN-LEFT into the ClipVault gameplay screen!
    const mx = -28;
    const my = -68;
    const deg = -26;
    const rad = (Math.abs(deg) * Math.PI) / 180;
    const len = big ? 220 : 175;
    spawnFx('companion-muzzle', '', { left: `${mx}px`, top: `${my}px` }, [
      { opacity: 1, transform: 'translate(-50%,-50%) scale(0.45)' },
      { opacity: 1, transform: `translate(-50%,-50%) scale(${big ? 1.75 : 1.3})`, offset: 0.32 },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(2.05)' },
    ], 260);
    spawnFx('companion-tracer', '', { left: `${mx - len}px`, top: `${my - 1}px`, width: `${len}px` }, [
      { opacity: 0.95, transform: `rotate(${deg}deg) translateX(22px) scaleX(0.24)` },
      { opacity: 1, transform: `rotate(${deg}deg) translateX(-28px) scaleX(1)`, offset: 0.38 },
      { opacity: 0, transform: `rotate(${deg}deg) translateX(-115px) scaleX(0.42)` },
    ], 310);
    const hitDist = len + 65;
    const ix = mx - Math.cos(rad) * hitDist;
    const iy = my + Math.sin(rad) * hitDist;
    spawnFx('companion-impact', '', { left: `${ix.toFixed(1)}px`, top: `${iy.toFixed(1)}px` }, [
      { opacity: 0, transform: 'translate(-50%,-50%) scale(0.3)' },
      { opacity: 0.95, transform: `translate(-50%,-50%) scale(${big ? 1.5 : 1.1})`, offset: 0.44 },
      { opacity: 0, transform: `translate(-50%,-50%) scale(${big ? 2.15 : 1.6})` },
    ], 360);
    spawnSparkBurst(big ? 6 : 3, my + 2, mx + 4, big ? '#7fe0b0' : '#ffcd85');
  }

  function slamHotkeyVfx() {
    spawnFx('companion-keycap', 'HOTKEY', { left: '-28px', top: '-22px' }, [
      { opacity: 0, transform: 'translate(-50%,-50%) scale(0.6)' },
      { opacity: 1, transform: 'translate(-50%,-72%) scale(1.08)', offset: 0.25 },
      { opacity: 1, transform: 'translate(-50%,-82%) scale(1)', offset: 0.72 },
      { opacity: 0, transform: 'translate(-50%,-115%) scale(0.92)' },
    ], 950);
  }

  function spawnPopcornKernel() {
    const dx = -12 + Math.random() * 24;
    spawnFx('companion-pop-kernel', '', { left: `${-6 + Math.random() * 14}px`, top: '-48px' }, [
      { opacity: 0, transform: 'translate(0, 0) scale(0.6)' },
      { opacity: 1, transform: `translate(${dx * 0.5}px, -24px) scale(1.05)`, offset: 0.45 },
      { opacity: 0, transform: `translate(${dx}px, -6px) scale(0.8)` },
    ], 680);
  }

  function spawnZzz() {
    spawnFx('companion-zzz', 'z', { left: '16px', top: '-68px' }, [
      { opacity: 0, transform: 'translate(0, 0) scale(0.65)' },
      { opacity: 0.95, transform: 'translate(10px, -18px) scale(1)', offset: 0.45 },
      { opacity: 0, transform: 'translate(22px, -40px) scale(1.25)' },
    ], 1650);
  }

  function spawnSparkles(count = 2, color = '#ffcd85') {
    for (let i = 0; i < count; i++) {
      // Always place sparkles outside his head/face silhouette (either left or right halo)
      const side = i % 2 === 0 ? -1 : 1;
      const ox = side * (26 + Math.random() * 14);
      spawnFx('companion-spark', '✦', { left: `${ox}px`, top: `${-82 - Math.random() * 14}px`, color }, [
        { opacity: 0, transform: 'translateY(6px) scale(0.5)' },
        { opacity: 1, transform: 'translateY(-14px) scale(1.08)', offset: 0.45 },
        { opacity: 0, transform: 'translateY(-30px) scale(0.7)' },
      ], 920 + i * 160);
    }
  }

  function spawnSmokePuff(ox = 0, oy = -36) {
    for (let i = 0; i < 3; i++) {
      spawnFx('companion-smoke', '', { left: `${ox - 10 + i * 10}px`, top: `${oy}px` }, [
        { opacity: 0, transform: 'translate(0, 0) scale(0.5)' },
        { opacity: 0.65, transform: `translate(${(i - 1) * 8}px, -26px) scale(1.4)`, offset: 0.5 },
        { opacity: 0, transform: `translate(${(i - 1) * 14}px, -60px) scale(2.1)` },
      ], 1350 + i * 160);
    }
  }

  function spawnJetFlame() {
    for (const dx of [-10, 10]) {
      spawnFx('companion-flame', '', { left: `${dx - 6}px`, top: '-12px' }, [
        { opacity: 0.95, transform: 'translateY(0) scale(0.85, 1)' },
        { opacity: 0.6, transform: 'translateY(18px) scale(1.25, 1.4)', offset: 0.5 },
        { opacity: 0, transform: 'translateY(34px) scale(0.5, 0.8)' },
      ], 260);
    }
  }

  function spawnSparkBurst(count = 4, oy = -14, ox = 0, color = '#ffefba') {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 16 + Math.random() * 16;
      spawnFx('companion-spark-dot', '', { left: `${ox}px`, top: `${oy}px`, background: color }, [
        { opacity: 1, transform: 'translate(0, 0) scale(1)' },
        { opacity: 0, transform: `translate(${Math.cos(a) * dist}px, ${Math.sin(a) * dist}px) scale(0.2)` },
      ], 380);
    }
  }

  function spawnConfettiBurst(count = 14) {
    const colors = ['#ffb454', '#7fe0b0', '#f2efe9', '#ff7b72', '#ffd56b'];
    for (let i = 0; i < count; i++) {
      const spread = -54 + (108 * i) / Math.max(1, count - 1) + (Math.random() * 14 - 7);
      const peakY = -64 - Math.random() * 44;
      const fallY = 24 + Math.random() * 34;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 260);
      spawnFx('companion-confetti', '', {
        left: `${Math.random() * 10 - 5}px`,
        top: '-54px',
        background: colors[i % colors.length],
      }, [
        { opacity: 1, transform: 'translate(0, 0) rotate(0deg) scale(0.7)' },
        { opacity: 1, transform: `translate(${spread * 0.65}px, ${peakY}px) rotate(${rot * 0.45}deg) scale(1.1)`, offset: 0.36 },
        { opacity: 0.95, transform: `translate(${spread}px, ${peakY * 0.2}px) rotate(${rot * 0.78}deg) scale(1)`, offset: 0.72 },
        { opacity: 0, transform: `translate(${spread * 1.12}px, ${fallY}px) rotate(${rot}deg) scale(0.7)` },
      ], 1250 + Math.random() * 350);
    }
  }

  function spawnDataMote(ox = 0, oy = -42, dy = -34, color = '#ffcd85') {
    spawnFx('companion-spark-dot', '', { left: `${ox}px`, top: `${oy}px`, background: color }, [
      { opacity: 0.95, transform: 'translate(0, 0) scale(1.1)' },
      { opacity: 0.7, transform: `translate(${(Math.random() - 0.5) * 16}px, ${dy * 0.5}px) scale(0.8)`, offset: 0.55 },
      { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 22}px, ${dy}px) scale(0.2)` },
    ], 420);
  }

  function spawnCheck(text = '✓') {
    const side = Math.random() > 0.5 ? 1 : -1;
    spawnFx('companion-check', text, { left: `${side * (28 + Math.random() * 10)}px`, top: '-78px' }, [
      { opacity: 0, transform: 'translateY(4px) scale(0.6)' },
      { opacity: 1, transform: 'translateY(-18px) scale(1.05)', offset: 0.4 },
      { opacity: 0, transform: 'translateY(-38px) scale(0.9)' },
    ], 950);
  }

  function spawnCodeChip(label) {
    spawnFx('companion-code-chip', label, { left: '-98px', top: '-78px' }, [
      { opacity: 0, transform: 'translateY(8px) scale(0.75)' },
      { opacity: 1, transform: 'translateY(-14px) scale(1)', offset: 0.35 },
      { opacity: 0, transform: 'translateY(-36px) scale(0.92)' },
    ], 1150);
  }

  function spawnVolt() {
    const side = Math.random() > 0.5 ? 1 : -1;
    spawnFx('companion-volt', '⚡', { left: `${side * (28 + Math.random() * 12)}px`, top: '-76px' }, [
      { opacity: 0, transform: 'translateY(6px) scale(0.5)' },
      { opacity: 1, transform: 'translateY(-16px) scale(1.15)', offset: 0.4 },
      { opacity: 0, transform: 'translateY(-34px) scale(0.8)' },
    ], 820);
  }

  function spawnNote() {
    const glyph = Math.random() > 0.5 ? '♪' : '♫';
    spawnFx('companion-note', glyph, { left: `${28 + Math.random() * 14}px`, top: '-82px' }, [
      { opacity: 0, transform: 'translate(0, 6px) rotate(-10deg) scale(0.6)' },
      { opacity: 1, transform: 'translate(8px, -16px) rotate(10deg) scale(1.1)', offset: 0.45 },
      { opacity: 0, transform: 'translate(-4px, -38px) rotate(-8deg) scale(0.85)' },
    ], 1150);
  }

  function spawnSwattedBug() {
    spawnFx('companion-bug', '', { left: '-26px', top: '-46px' }, [
      { opacity: 0, transform: 'translate(-20px, 14px) scale(0.5)' },
      { opacity: 1, transform: 'translate(-4px, -4px) scale(1.15)', offset: 0.35 },
      { opacity: 0.9, transform: 'translate(58px, 34px) scale(0.85)', offset: 0.78 },
      { opacity: 0, transform: 'translate(84px, 52px) scale(0.3)' },
    ], 920);
  }

  function spawnKitchenTicket(orderNum = 408, ms = 340) {
    // Spawn cleanly to the LEFT of his head so his face stays 100% clear!
    spawnFx('companion-ticket', `#${orderNum} · ${ms}ms ✓`, { left: '-128px', top: '-68px' }, [
      { opacity: 0, transform: 'translate(-18px, 10px) rotate(-4deg) scale(0.82)' },
      { opacity: 1, transform: 'translate(0px, -6px) rotate(0deg) scale(1)', offset: 0.28 },
      { opacity: 1, transform: 'translate(0px, -10px) rotate(0deg) scale(1)', offset: 0.78 },
      { opacity: 0, transform: 'translate(0px, -24px) scale(0.92)' },
    ], 2100);
    spawnFx('companion-bell', '', { left: '34px', top: '-22px' }, [
      { opacity: 0, transform: 'scale(0.5)' },
      { opacity: 1, transform: 'scale(1.15) rotate(-8deg)', offset: 0.25 },
      { opacity: 1, transform: 'scale(1) rotate(6deg)', offset: 0.55 },
      { opacity: 0, transform: 'scale(0.85) translateY(-6px)' },
    ], 1150);
    spawnSparkles(2);
  }

  function launchEmailPaperPlane() {
    if (motion.matches) return;
    const fly = document.createElement('span');
    fly.className = 'companion-plane';
    fly.style.position = 'fixed';
    fly.style.width = '66px';
    fly.style.height = '28px';
    fly.style.left = `${railCenter() + drawn.x + 24}px`;
    fly.style.top = `${navRect().top + drawn.y - 72}px`;
    fly.style.zIndex = '60';
    fly.style.opacity = '1';
    fly.style.filter = 'drop-shadow(0 0 14px rgba(255, 214, 118, 0.92))';
    fly.innerHTML = '<svg viewBox="0 0 60 24"><path fill="#ffd56b" d="M2 6 58 2 34 22 22 12Z"/><path fill="#fff8de" d="M2 6 58 2 22 12Z"/><path fill="#e39a2b" d="M22 12 34 22 28 15Z"/><path fill="none" stroke="#a66412" stroke-width="1.2" d="m22 12 36-10-24 20"/></svg>';
    document.body.append(fly);
    const anim = fly.animate([
      { opacity: 1, transform: 'translate(0, 0) rotate(-18deg) scale(1.05)' },
      { opacity: 1, transform: 'translate(148px, -88px) rotate(-24deg) scale(1.25)', offset: 0.48 },
      { opacity: 1, transform: 'translate(240px, -138px) rotate(-20deg) scale(1.12)', offset: 0.72 },
      { opacity: 0, transform: 'translate(360px, -210px) rotate(-14deg) scale(0.85)' },
    ], { duration: 1450, easing: 'cubic-bezier(0.16, 0.85, 0.35, 1)', fill: 'forwards' });
    anim.onfinish = () => fly.remove();
  }

  function paintJuggleOrbs(x, elapsed) {
    juggleOrbs.style.opacity = '1';
    const orbs = [...juggleOrbs.children];
    orbs.forEach((orb, idx) => {
      const a = (elapsed / 260) + (idx * Math.PI * 2) / 3;
      const ox = x + Math.cos(a) * 26;
      const oy = -58 - Math.sin(a) * 22 - Math.abs(Math.sin(a)) * 14;
      orb.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    });
  }

  /* ---------- 17 Contextual Scroll-Persistent Page Scenes ---------- */
  const STAGES = [
    {
      id: 'hero-welcome',
      label: 'Hero · Greeting & Dangle',
      section: '#hero',
      duration: 9500,
      findTarget() {
        // Always perch on the open top-left of Orderific card (clear dark sky, never collides with ShowTracker pill)
        const card = document.querySelector('#collage .shot-1 .shot-card');
        if (!card) return null;
        const r = card.getBoundingClientRect();
        return { element: card, px: r.left + 84, py: r.top + 8, flip: 1 };
      },
      update(v, elapsed) {
        if (elapsed < 1200) return { pose: 'wave', angle: -2 * Math.sin((elapsed / 1200) * Math.PI * 2) };
        if (v.pulseBlaster && simNow < v.pulseBlaster) {
          const left = v.pulseBlaster - simNow;
          return left > 320 ? { pose: 'blaster-aim', angle: -1 } : { pose: 'blaster-fire', angle: 5, lift: 3 };
        }
        if (v.pulseSurprise && simNow < v.pulseSurprise) return { pose: 'surprise', angle: 0 };
        return { pose: 'sit-dangle', angle: Math.sin(elapsed / 650) * 1.4, lift: -16 };
      },
    },
    {
      id: 'hero-tour',
      label: 'Hero · Card-to-Card Hop',
      section: '#hero',
      duration: 9500,
      findTarget(v) {
        const idx = v?.tourStep === 1 ? 2 : 0;
        const shots = [...document.querySelectorAll('#collage .shot .shot-card')];
        const card = shots[idx] || shots[0];
        if (!card) return null;
        const r = card.getBoundingClientRect();
        return { element: card, px: r.right - 56, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.tourStep = 0; v.hopped = false; },
      update(v, elapsed) {
        if (elapsed > 3600 && !v.hopped) {
          v.hopped = true;
          v.tourStep = 1;
          spawnSparkles(2);
          return { pose: 'launch', lift: 18 };
        }
        if (elapsed > 3600 && elapsed < 4200) return { pose: 'tuck', lift: 22 * Math.sin(((elapsed - 3600) / 600) * Math.PI) };
        if (elapsed > 4200 && elapsed < 5200) return { pose: 'wave', angle: 0 };
        return { pose: 'sit-dangle', angle: Math.sin(elapsed / 650) * 1.4, lift: -16 };
      },
    },
    {
      id: 'orderific-kitchen',
      label: 'Orderific · Kitchen Ticket & Bell',
      section: '#orderific',
      duration: 11000,
      findTarget() {
        const frame = document.querySelector('[data-diagram-stage="orderific"]');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        return { element: frame, px: r.right - 76, py: r.top + 10, flip: 1 };
      },
      onLand(v) {
        v.ticketFired = false;
        v.frameEl = document.querySelector('[data-diagram-stage="orderific"]');
      },
      update(v, elapsed) {
        if (elapsed > 1400 && !v.ticketFired) {
          v.ticketFired = true;
          v.frameEl?.dispatchEvent(new CustomEvent('portfolio:trigger-sim'));
        }
        if (elapsed > 2000 && elapsed < 3100) return { pose: 'surprise', angle: 0 };
        if (elapsed > 3100 && elapsed < 4200) return { pose: 'wave', angle: 0 };
        return { pose: 'sit-dangle', angle: Math.sin(elapsed / 700) * 1.3, lift: -16 };
      },
    },
    {
      id: 'testingmill-bug',
      label: 'TestingMill · Laptop & Bug Swat',
      section: '#testingmill',
      duration: 11500,
      findTarget() {
        const frame = document.querySelector('[data-diagram-stage="testingmill"]');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        return { element: frame, px: r.right - 88, py: r.top + 10, flip: 1 };
      },
      onLand(v) {
        v.lastCheck = 0;
        v.bugFired = false;
        v.frameEl = document.querySelector('[data-diagram-stage="testingmill"]');
      },
      update(v, elapsed) {
        if (elapsed < 2600) {
          if (elapsed - v.lastCheck > 750) { v.lastCheck = elapsed; spawnCheck(); }
          return { pose: Math.floor(elapsed / 320) % 2 ? 'typing-a' : 'typing-b', angle: 0 };
        }
        if (!v.bugFired) {
          v.bugFired = true;
          v.frameEl?.dispatchEvent(new CustomEvent('portfolio:trigger-sim'));
          spawnSwattedBug();
        }
        if (elapsed < 3150) return { pose: 'surprise', angle: 0 };
        if (elapsed < 3850) return { pose: 'swat', angle: -4 };
        if (elapsed < 4700) return { pose: 'recover', angle: 0 };
        if (elapsed < 5600) return { pose: 'wave', angle: 0 };
        return { pose: Math.floor(elapsed / 360) % 2 ? 'typing-a' : 'typing-b', angle: 0 };
      },
    },
    {
      id: 'figma-components',
      label: 'Figma → Next.js · Code Chips',
      section: '#figma-to-next',
      duration: 10500,
      findTarget() {
        const frame = document.querySelector('[data-diagram-stage="figma-to-next"]');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        return { element: frame, px: r.right - 82, py: r.top + 10, flip: 1 };
      },
      onLand(v) { v.lastChip = 0; v.chips = ['<Card />', '<Grid />', 'props{}', 'TS ✓']; v.chipIdx = 0; },
      update(v, elapsed) {
        if (elapsed < 2600) return { pose: 'inspect', angle: Math.sin(elapsed / 500) * 3 };
        if (elapsed - v.lastChip > 1300) {
          v.lastChip = elapsed;
          spawnCodeChip(v.chips[v.chipIdx++ % v.chips.length]);
        }
        return { pose: Math.floor(elapsed / 330) % 2 ? 'typing-a' : 'typing-b', angle: 0 };
      },
    },
    {
      id: 'ai-gpu-serve',
      label: 'Self-Hosted AI · GPU Token Sparks',
      section: '#ai-infrastructure',
      duration: 10500,
      findTarget() {
        const frame = document.querySelector('[data-diagram-stage="ai-infrastructure"]');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        return { element: frame, px: r.right - 74, py: r.top + 10, flip: 1 };
      },
      onLand(v) { v.lastVolt = 0; },
      update(v, elapsed) {
        if (elapsed - v.lastVolt > 1050) { v.lastVolt = elapsed; spawnVolt(); }
        if (elapsed > 2800 && elapsed < 3900) return { pose: 'surprise', angle: 0 };
        return { pose: Math.floor(elapsed / 300) % 2 ? 'typing-a' : 'typing-b', angle: 0 };
      },
    },
    {
      id: 'clipvault-blaster',
      label: 'ClipVault · 5K Ace Blaster Sync',
      section: '[data-product="clipvault"]',
      duration: 16500,
      findTarget() {
        const media = document.querySelector('[data-product-stage="clipvault"]');
        if (!media) return null;
        const r = media.getBoundingClientRect();
        return { element: media, px: r.right - 56, py: r.top + 15, flip: 1 };
      },
      onLand(v) {
        v.video = document.querySelector('[data-product="clipvault"] .shelf-loop');
        v.fired = new Set();
        v.introFired = new Set();
        const curT = v.video && !v.video.paused && v.video.readyState >= 2 ? (v.video.currentTime % 12) : 0;
        // If landing outside the 0–3.1s VALORANT gunfight window, fire an immediate 2-shot opening salvo so the gun animation ALWAYS plays right away!
        v.doOpeningSalvo = curT >= 2.9;
        v.lastT = -1;
      },
      update(v, elapsed) {
        const useVideo = v.video && !v.video.paused && v.video.readyState >= 2 && Number.isFinite(v.video.currentTime);
        const t = useVideo ? (v.video.currentTime % 12) : ((elapsed / 1000) % 12);
        if (t < v.lastT - 1) v.fired.clear();
        v.lastT = t;
        actor.dataset.videoTime = t.toFixed(2);
        // Manual bonus shot pulse (e.g. clicking ClipVault while perched)
        if (v.bonusShotUntil && simNow < v.bonusShotUntil) {
          return { pose: 'blaster-fire', angle: 6, lift: 4 };
        }
        // Immediate opening 2-shot blaster volley if landing mid-loop
        if (v.doOpeningSalvo && elapsed < 1950) {
          if (elapsed >= 320 && elapsed <= 620) {
            if (!v.introFired.has('i1')) { v.introFired.add('i1'); fireBlasterVfx(false); }
            return { pose: 'blaster-fire', angle: 4, lift: 2 };
          }
          if (elapsed >= 1020 && elapsed <= 1420) {
            if (!v.introFired.has('i2')) { v.introFired.add('i2'); fireBlasterVfx(true); }
            return { pose: 'blaster-fire', angle: 7, lift: 5 };
          }
          return { pose: 'blaster-aim', angle: -1.5 * Math.sin(elapsed / 140) };
        }
        // Exact ClipVault 2.0.1 VALORANT Sheriff 5K Ace shot sync (0.72s, 1.92s, 2.62s ACE!)
        const cues = [
          { key: 's1', at: 0.72, end: 1.04, big: false },
          { key: 's2', at: 1.92, end: 2.24, big: false },
          { key: 's3', at: 2.62, end: 3.06, big: true },
        ];
        for (const c of cues) {
          if (t >= c.at && t <= c.end) {
            if (!v.fired.has(c.key)) { v.fired.add(c.key); fireBlasterVfx(c.big); }
            return { pose: 'blaster-fire', angle: c.big ? 7 : 3.5, lift: c.big ? 5 : 2.5 };
          }
        }
        if (t < 3.70) return { pose: 'blaster-aim', angle: -1.8 * Math.sin(t * 5.5) };
        if (t >= 3.92 && t < 4.72) {
          if (!v.fired.has('hk')) { v.fired.add('hk'); slamHotkeyVfx(); dipElement(v.element); }
          return { pose: t < 4.28 ? 'land' : 'recover', angle: 0 };
        }
        if (t >= 4.72 && t < 6.0) return { pose: 'blaster-aim', angle: -1 };
        if (t >= 6.0 && t < 9.5) {
          if (t >= 8.0 && t <= 8.34) {
            if (!v.fired.has('s4')) { v.fired.add('s4'); fireBlasterVfx(false); }
            return { pose: 'blaster-fire', angle: 4, lift: 2 };
          }
          return t >= 7.6 && t < 8.7 ? { pose: 'blaster-aim', angle: -1.2 } : { pose: 'inspect', angle: Math.sin(elapsed / 650) * 2.4 };
        }
        if (t >= 9.65 && t < 11.7) {
          if (!v.fired.has('exp')) { v.fired.add('exp'); spawnSparkles(3, '#7fe0b0'); }
          return { pose: t < 10.35 ? 'launch' : 'wave', lift: t < 10.35 ? 10 : 0 };
        }
        return { pose: 'blaster-aim', angle: Math.sin(elapsed / 500) * 1.2 };
      },
    },
    {
      id: 'clipvault-hype',
      label: 'ClipVault · 5K Clutch Celebration',
      section: '[data-product="clipvault"]',
      duration: 9500,
      findTarget() {
        const media = document.querySelector('[data-product-stage="clipvault"]');
        if (!media) return null;
        const r = media.getBoundingClientRect();
        return { element: media, px: r.left + 84, py: r.top + 8, flip: -1 };
      },
      onLand(v) { v.lastBurst = 0; },
      update(v, elapsed) {
        if (elapsed - v.lastBurst > 1600) {
          v.lastBurst = elapsed;
          spawnCodeChip('5K ACE ★');
          spawnSparkles(2, '#7fe0b0');
        }
        const phase = Math.floor(elapsed / 950) % 4;
        if (phase === 0) return { pose: 'kick', angle: -4 };
        if (phase === 1) return { pose: 'launch', lift: 14 * Math.sin(((elapsed % 950) / 950) * Math.PI) };
        if (phase === 2) return { pose: 'wave', angle: 0 };
        return { pose: 'sit-dangle', lift: -16 };
      },
    },
    {
      id: 'showtracker-popcorn',
      label: 'ShowTracker · Couch & Popcorn Sync',
      section: '[data-product="showtracker"]',
      duration: 14500,
      findTarget() {
        const media = document.querySelector('[data-product-stage="showtracker"]');
        if (!media) return null;
        const r = media.getBoundingClientRect();
        return { element: media, px: r.right - 74, py: r.top + 16, flip: 1 };
      },
      onLand(v) {
        v.video = document.querySelector('[data-product="showtracker"] .shelf-loop');
        v.lastKernel = 0;
      },
      update(v, elapsed) {
        const useVideo = v.video && !v.video.paused && v.video.readyState >= 2;
        const t = useVideo ? (v.video.currentTime % 12) : ((elapsed / 1000) % 12);
        actor.dataset.videoTime = t.toFixed(2);
        const intense = t >= 6.8 && t <= 10.2;
        const munching = (Math.floor(elapsed / 900) % 3) === 1;
        if (munching && elapsed - v.lastKernel > 1800) { v.lastKernel = elapsed; spawnPopcornKernel(); }
        return {
          pose: munching ? 'popcorn-munch' : 'popcorn-watch',
          angle: intense ? -3.5 : Math.sin(elapsed / 900) * 1.2,
          sx: intense ? 1.04 : 1,
          sy: intense ? 1.04 : 1,
          lift: 0,
        };
      },
    },
    {
      id: 'showtracker-vibe',
      label: 'ShowTracker · Soundtrack Chill',
      section: '[data-product="showtracker"]',
      duration: 10000,
      findTarget() {
        const media = document.querySelector('[data-product-stage="showtracker"]');
        if (!media) return null;
        const r = media.getBoundingClientRect();
        return { element: media, px: r.left + 72, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.lastNote = 0; },
      update(v, elapsed) {
        if (elapsed - v.lastNote > 1100) { v.lastNote = elapsed; spawnNote(); }
        return { pose: 'sit-dangle', angle: Math.sin(elapsed / 320) * 3.5, lift: -16 };
      },
    },
    {
      id: 'nestor-inspect',
      label: 'Nestor · Magnifying Glass Sync',
      section: '[data-product="nestor"]',
      duration: 12000,
      findTarget() {
        const media = document.querySelector('[data-product-stage="nestor"]');
        if (!media) return null;
        const r = media.getBoundingClientRect();
        return { element: media, px: r.right - 64, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.video = document.querySelector('[data-product="nestor"] .shelf-loop'); },
      update(v, elapsed) {
        const useVideo = v.video && !v.video.paused && v.video.readyState >= 2;
        const t = useVideo ? (v.video.currentTime % 12) : ((elapsed / 1000) % 12);
        actor.dataset.videoTime = t.toFixed(2);
        if (t >= 5.9 && t <= 6.8) return { pose: 'surprise', angle: 0 };
        if (t >= 9.0 && t <= 10.2) return { pose: 'wave', angle: 0 };
        return { pose: 'inspect', angle: Math.sin(elapsed / 700) * 3.5 };
      },
    },
    {
      id: 'timeline-skate',
      label: 'Experience · Timeline Skateboard',
      section: '#experience',
      duration: 11000,
      findTarget() {
        const panel = document.querySelector('[data-exp-panel="timeline"]');
        if (!panel || panel.hidden) return null;
        // Perch cleanly on the open center-left top bezel of .chrono — zero overlap on 2026 OR the switcher pills!
        const frame = panel.querySelector('.chrono');
        if (!frame) return null;
        const r = frame.getBoundingClientRect();
        return { element: frame, px: r.left + r.width * 0.52, py: r.top + 8, flip: 1 };
      },
      update(v, elapsed, tx) {
        const slide = Math.sin(elapsed / 950) * 32;
        board.style.opacity = '1';
        board.style.transform = `translate(${tx + slide}px, -4px) rotate(${Math.cos(elapsed / 950) * 3}deg)`;
        return { pose: Math.abs(Math.cos(elapsed / 950)) > 0.6 ? 'crouch' : 'push', ox: slide, angle: Math.cos(elapsed / 950) * 4, lift: 4 };
      },
    },
    {
      id: 'method-laptop',
      label: 'How I Work · Coding Sprint',
      section: '.work-method',
      duration: 10000,
      findTarget() {
        const step = document.querySelector('.method-steps li:nth-child(2)') || document.querySelector('.work-method');
        if (!step) return null;
        const r = step.getBoundingClientRect();
        return { element: step, px: r.right - 48, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.lastCheck = 0; },
      update(v, elapsed) {
        if (elapsed - v.lastCheck > 1250) { v.lastCheck = elapsed; spawnCheck(Math.random() > 0.5 ? '✓' : '⚙'); }
        return { pose: Math.floor(elapsed / 310) % 2 ? 'typing-a' : 'typing-b', angle: 0 };
      },
    },
    {
      id: 'skills-juggle',
      label: 'Skills · Orb Juggling Show',
      section: '.skills-block',
      duration: 10500,
      findTarget() {
        const row = document.querySelector('.skill-row') || document.querySelector('.skills-block');
        if (!row) return null;
        const r = row.getBoundingClientRect();
        return { element: row, px: r.right - 56, py: r.top + 8, flip: 1 };
      },
      update(v, elapsed, tx) {
        paintJuggleOrbs(tx, elapsed);
        return { pose: Math.floor(elapsed / 420) % 2 ? 'launch' : 'wave', angle: Math.sin(elapsed / 320) * 2.5 };
      },
    },
    {
      id: 'about-yuna',
      label: 'About · Petting Yuna',
      section: '#about',
      duration: 12500,
      findTarget() {
        const facts = document.querySelector('[data-about-stage="facts"]');
        if (!facts) return null;
        const r = facts.getBoundingClientRect();
        return { element: facts, px: r.right - 72, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.lastSpark = 0; },
      update(v, elapsed) {
        if (elapsed - v.lastSpark > 1750) { v.lastSpark = elapsed; spawnSparkles(2, '#ffcd85'); }
        return { pose: 'yuna-pet', angle: Math.sin(elapsed / 620) * 1.4 };
      },
    },
    {
      id: 'about-grill',
      label: 'About · Charcoal Grill & Smoke',
      section: '#about',
      duration: 10000,
      findTarget() {
        const facts = document.querySelector('[data-about-stage="facts"]');
        if (!facts) return null;
        const r = facts.getBoundingClientRect();
        return { element: facts, px: r.right - 68, py: r.top + 8, flip: 1 };
      },
      onLand(v) { v.lastSmoke = 0; },
      update(v, elapsed, tx) {
        brazier.style.opacity = '1';
        brazier.style.transform = `translate(${tx}px, 0px)`;
        if (elapsed - v.lastSmoke > 1150) { v.lastSmoke = elapsed; spawnSmokePuff(-30, -34); }
        if (elapsed > 2600 && elapsed < 3600) return { pose: 'surprise', angle: -3 };
        return { pose: elapsed > 3600 && elapsed < 4800 ? 'wave' : 'crouch', angle: 0 };
      },
    },
    {
      id: 'contact-email',
      label: 'Contact · @ Perch & Paper Plane',
      section: '#contact',
      duration: 12500,
      findTarget() {
        const at = document.querySelector('[data-email-at]');
        if (!at) return null;
        const r = at.getBoundingClientRect();
        return { element: at, px: r.left + r.width / 2, py: r.top + 22, flip: 1 };
      },
      update(v, elapsed) {
        if (v.planeUntil && simNow < v.planeUntil) return { pose: 'wave', angle: -3 };
        return { pose: 'sit-dangle', angle: Math.sin(elapsed / 660) * 1.4, lift: -16 };
      },
    },
  ];

  function stageById(id) { return STAGES.find((s) => s.id === id); }

  function isRectVisible(r) {
    return r.width > 40 && r.height > 20 && r.top > 148 && r.top < innerHeight - 85 && r.right > 80 && r.left < innerWidth - 60;
  }

  function startStage(stageDef, { manual = false } = {}) {
    if (!stageDef || motion.matches || !desktop.matches || snapshotMode) return false;
    const t = stageDef.findTarget();
    if (!t || !t.element) return false;
    const r = t.element.getBoundingClientRect();
    if (!manual && !isRectVisible(r)) return false;

    cancelTrip('stage');
    releaseDrag();
    toss = null;
    idleScene = null;
    reaction = null;
    balloonRide = null;
    forcedPose = null;
    clearProps();
    clearFx();

    const n = navRect();
    stageVisit = {
      id: stageDef.id,
      def: stageDef,
      element: t.element,
      phase: 'flight',
      start: simNow,
      flightDuration: 680,
      stayDuration: manual ? Math.max(stageDef.duration, 13000) : stageDef.duration,
      fromX: drawn.x,
      fromY: drawn.y,
      targetX: t.px - (n.right - 22),
      targetY: t.py - n.top,
      landedAt: 0,
      leavingAt: 0,
      manual,
    };
    visitedStages.set(stageDef.id, simNow);
    actor.dataset.action = 'stage-perch';
    actor.dataset.stage = stageDef.id;
    actor.dataset.anchor = stageDef.id;
    status.textContent = stageDef.label;
    wake();
    emitState();
    return true;
  }

  function leaveStage(edgeSide = 0) {
    if (!stageVisit) return;
    const n = navRect();
    const y = edgeSide ? (edgeSide < 0 ? -n.top - 16 : innerHeight - n.top + 92) : drawn.y;
    const x = edgeSide ? clamp(drawn.x, -85, 16) : drawn.x;
    stageVisit = null;
    delete actor.dataset.stage;
    actor.dataset.anchor = '';
    delete actor.dataset.videoTime;
    clearProps();
    clearFx();
    beginTrip(wanted, choose(simNow, true, wanted, y, Boolean(edgeSide)), y, x);
    trip.origin = edgeSide ? 'viewport-edge' : 'page-element';
    wake();
    emitState();
  }

  function findBestVisibleStage() {
    const now = simNow;
    const candidates = [];
    for (const def of STAGES) {
      if (['about-grill', 'hero-tour', 'clipvault-hype', 'showtracker-vibe'].includes(def.id)) continue;
      const last = visitedStages.get(def.id) ?? -Infinity;
      if (now - last < 12000) continue;
      const t = def.findTarget();
      if (!t || !t.element) continue;
      const r = t.element.getBoundingClientRect();
      if (!isRectVisible(r)) continue;
      const dist = Math.abs((r.top + r.height * 0.35) - innerHeight * 0.45);
      candidates.push({ def, dist });
    }
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0]?.def || null;
  }

  function copyRects() {
    return [...document.querySelectorAll('main h1,main h2,main h3,main p')].flatMap((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return [...range.getClientRects()];
    });
  }

  function settle() {
    releaseDrag();
    toss = null;
    balloonRide = null;
    clearImpact();
    clearFx();
    cancelAnimationFrame(frame);
    frame = 0;
    cancelTrip('settle');
    reaction = null;
    idleScene = null;
    stageVisit = null;
    delete actor.dataset.stage;
    actor.dataset.anchor = '';
    current = wanted;
    clearProps();
    paint(position(current), 0, 0, 1, 1, forcedPose || 'rest');
    actor.dataset.action = 'rest';
    emitState();
  }

  function hurry(index) {
    clearImpact();
    clearFx();
    clearProps();
    toss = null;
    stageVisit = null;
    balloonRide = null;
    idleScene = null;
    reaction = null;
    delete actor.dataset.stage;
    actor.dataset.anchor = '';
    beginTrip(index, choose(simNow, true, index, drawn.y), drawn.y, drawn.x);
    wake();
  }

  function scheduleIdle(delay) {
    if (!frame) syncClock();
    clearTimeout(idleTimer);
    if (delay !== undefined) idleDeadline = Math.max(idleDeadline, simNow + delay);
    if (motion.matches || !desktop.matches || snapshotMode || !actor.classList.contains('ready')) return;
    idleTimer = setTimeout(startIdle, Math.max(200, (idleDeadline - simNow) / Math.max(0.2, speed)));
  }

  function browsingActivity() {
    if (!frame) syncClock();
    clearImpact();
    lastActivityAt = simNow;
    idleDeadline = simNow + 900;
    if (idleScene) {
      const wasSleeping = idleScene.name === 'sleep';
      idleScene = null;
      clearProps();
      clearFx();
      if (wasSleeping) {
        reaction = { name: 'recoil', start: simNow, duration: 540, facing: 1 };
        actor.dataset.action = 'wake';
      } else {
        actor.dataset.action = 'rest';
        paint(position(current));
      }
      wake();
    }
    scheduleIdle();
  }

  function clearImpact() {
    clearTimeout(impactTimer);
    impactEffect?.remove();
    impactEffect = null;
  }

  function strikeImpact(point, direction, showCursor) {
    clearImpact();
    const effect = document.createElement('span');
    impactEffect = effect;
    effect.className = 'companion-click-impact';
    effect.setAttribute('aria-hidden', 'true');
    effect.style.left = `${point.x}px`;
    effect.style.top = `${point.y}px`;
    effect.innerHTML = '<i class="click-impact-ring"></i>' + (showCursor ? '<svg class="click-impact-pointer" viewBox="0 0 20 26"><path d="M2 2v19l5-5 4 8 3-2-4-8h7Z"/></svg>' : '');
    document.body.append(effect);
    const life = motion.matches ? 160 : 420;
    effect.querySelector('.click-impact-ring').animate([{ opacity: 0.8, transform: 'scale(.45)' }, { opacity: 0, transform: `scale(${motion.matches ? 1 : 1.8})` }], { duration: life, easing: 'ease-out' });
    const cursor = effect.querySelector('svg');
    if (cursor) {
      cursor.animate([
        { opacity: 0.85, transform: `translate(${direction * 4}px,0) rotate(0deg)` },
        { opacity: 0.7, transform: `translate(${direction * 42}px,-12px) rotate(${direction * 12}deg)`, offset: 0.6 },
        { opacity: 0, transform: `translate(${direction * 66}px,4px) rotate(${direction * 22}deg)` },
      ], { duration: life, easing: 'cubic-bezier(.16,.7,.3,1)', fill: 'forwards' });
    }
    setTimeout(() => { effect.remove(); if (impactEffect === effect) impactEffect = null; }, life + 20);
  }

  /* ---------- 18 Travel Move Renderers ---------- */
  function ropeClimb(a, b, q) {
    const anchor = Math.min(a, b) - 110;
    let x, y, angle = 0, name;
    if (q < 0.16) { const p = ease(q / 0.16); x = -34 * p; y = a; name = 'grab'; }
    else if (q < 0.86) {
      const phase = ((q - 0.16) / 0.70) * 4, step = Math.min(3, Math.floor(phase)), part = phase - step;
      x = -34; y = mix(a, b, (step + ease(part)) / 4); angle = 1.5 * Math.sin(part * Math.PI * 2); name = part < 0.48 ? 'grab' : 'compress';
    } else {
      const p = (q - 0.86) / 0.14; x = -34 * (1 - ease(p)); y = b - 8 * Math.sin(p * Math.PI); name = p < 0.70 ? 'launch' : 'land';
    }
    paint(y, x, angle, 1, 1, name);
    const gx = name === 'compress' ? 22.1 : 30.2, gy = name === 'compress' ? -61.9 : -64.8;
    const r = angle * Math.PI / 180, hx = x + gx * Math.cos(r) - gy * Math.sin(r), hy = gx * Math.sin(r) + gy * Math.cos(r) - 11;
    const release = q > 0.86 ? (q - 0.86) / 0.14 : 0, alpha = q < 0.12 ? q / 0.12 : 1 - release;
    hook.setAttribute('cx', '-10'); hook.setAttribute('cy', String(anchor - y)); hook.style.opacity = String(alpha);
    tether.style.opacity = String(alpha);
    const endY = release ? mix(hy, anchor - y, ease(release)) : hy;
    tether.setAttribute('d', `M -10 ${anchor - y} L ${hx} ${endY}` + (release ? '' : ` M ${hx} ${hy} Q ${hx + 2 * Math.sin(q * Math.PI * 4)} ${mix(hy, b - y + 14, 0.6)} -10 ${b - y + 14}`));
  }

  function portalTravel(a, b, q, startX = 0) {
    let x, y, name;
    const reach = Math.min(60, Math.abs(startX) + 54);
    if (q < 0.34) { const p = ease(q / 0.34); x = startX - reach * p; y = a; name = p < 0.3 ? 'grab' : 'tuck'; actor.dataset.portalPhase = 'enter'; }
    else if (q < 0.48) { x = startX - reach; y = a; name = 'tuck'; sprite.style.opacity = '0'; actor.dataset.portalPhase = 'inside'; }
    else { const p = ease(Math.min(1, (q - 0.48) / 0.45)); x = -54 * (1 - p); y = b; name = p < 0.45 ? 'launch' : 'land'; actor.dataset.portalPhase = 'exit'; }
    paint(y, x, 0, 1, 1, name);
    sprite.style.clipPath = `inset(0 0 0 ${(q < 0.48 ? 2 + startX : 16) - x}px)`;
    hit.style.visibility = 'hidden';
  }

  function planeTravel(a, b, q, startX = 0) {
    let x, y, angle = 0, name, alpha = 1, peel = 0;
    if (q < 0.16) { x = 0; y = a; name = 'compress'; alpha = ease(q / 0.16); }
    else if (q < 0.78) {
      const p = (q - 0.16) / 0.62;
      x = -26 * Math.sin(p * Math.PI);
      y = mix(a, b, ease(p)) - 8 * Math.sin(p * Math.PI);
      angle = -5 * Math.sin(p * Math.PI * 2);
      name = p < 0.15 ? 'grab' : p < 0.4 ? 'rest' : p < 0.58 ? 'wave' : p < 0.82 ? 'rest' : 'crouch';
    } else {
      const p = (q - 0.78) / 0.22; x = 0; y = b - 10 * Math.sin(p * Math.PI); name = p < 0.70 ? 'launch' : 'land'; alpha = 1 - p; peel = p;
    }
    x += startX * (1 - ease(q));
    paint(y, x, angle, 1, 1, name);
    plane.style.opacity = String(alpha);
    plane.style.transform = `translate(${x - 32 * peel}px,${-38 * peel}px) rotate(${angle - 15 * peel}deg) scale(${1 - 0.35 * peel})`;
  }

  function starTravel(a, b, q) {
    const xs = [0, -16, -26, 0], phase = Math.min(2.99999, q * 3), step = Math.floor(phase), part = phase - step;
    const start = mix(a, b, step / 3), end = mix(a, b, (step + 1) / 3);
    steps.style.opacity = '1';
    [...steps.children].forEach((star, index) => {
      star.style.left = `${nav.clientWidth - 22 + xs[index + 1]}px`;
      star.style.top = `${mix(a, b, (index + 1) / 3) - 5}px`;
      star.style.transform = `translate(-50%,-50%) scale(${q > (index + 1) / 3 ? Math.max(0.15, 1 - (q - (index + 1) / 3) * 1.8) : 0.75})`;
    });
    if (part < 0.17) {
      const sq = Math.sin((part / 0.17) * Math.PI);
      paint(start, xs[step], 0, 1 + 0.03 * sq, 1 - 0.04 * sq, 'crouch');
    }
    else if (part < 0.80) {
      const p = (part - 0.17) / 0.63;
      paint(mix(start, end, ease(p)), mix(xs[step], xs[step + 1], ease(p)), -3 * Math.sin(p * Math.PI), 1, 1, p < 0.25 ? 'launch' : p < 0.7 ? 'tuck' : 'launch', 10 * Math.sin(p * Math.PI));
    } else paint(end, xs[step + 1], 0, 1, 1, 'land');
  }

  function skateboardTravel(a, b, q, startX = 0) {
    const p = ease(q);
    const arc = Math.sin(q * Math.PI);
    const env = q < 0.14 ? ease(q / 0.14) : q > 0.86 ? ease((1 - q) / 0.14) : 1;
    const x = startX * (1 - p) - 24 * arc;
    const y = mix(a, b, p);
    const kickflip = q > 0.32 && q < 0.68 ? ((q - 0.32) / 0.36) * 360 : 0;
    const kickLift = kickflip ? 18 * Math.sin(((q - 0.32) / 0.36) * Math.PI) : 0;
    const lift = 5 * env + kickLift;
    const name = q < 0.15 ? 'crouch' : kickflip ? 'launch' : q > 0.85 ? 'land' : 'push';
    paint(y, x, -6 * Math.sin(q * Math.PI * 2), 1, 1, name, lift);
    board.style.opacity = String(env);
    board.style.transform = `translate(${x}px, ${-Math.max(0, lift - 6)}px) rotate(${kickflip ? kickflip : -8 * Math.sin(q * Math.PI)}deg)`;
    if (q > 0.78 && !trip.fxMarks.has('sk')) { trip.fxMarks.add('sk'); spawnSparkBurst(4, -8); }
  }

  function jetpackTravel(a, b, q, startX = 0) {
    const p = ease(q);
    const arc = Math.sin(q * Math.PI);
    const x = startX * (1 - p) - 22 * arc;
    const y = mix(a, b, p);
    const name = q < 0.14 ? 'crouch' : q > 0.88 ? 'land' : 'launch';
    paint(y, x, -10 * arc, 1, 1, name, 14 * arc);
    const stepKey = `jp-${Math.floor(q * 8)}`;
    if (q > 0.1 && q < 0.84 && !trip.fxMarks.has(stepKey)) {
      trip.fxMarks.add(stepKey);
      spawnJetFlame();
    }
  }

  function parachuteTravel(a, b, q) {
    // Flip sx=-1 (LEFT raised fist) & glide inward left so canopy NEVER clips right viewport scrollbar!
    // Canopy transform-origin sits right on the grip bar (48, 81) and tracks rotatedFist() to 0.0px!
    const topSafe = -navRect().top + 168;
    const apexY = Math.max(topSafe, Math.min(a, b) - 52);
    const glideEndY = mix(apexY, b, 0.90);
    const glideEndX = -14;
    if (q < 0.24) {
      const p = q / 0.24;
      const ep = 1 - Math.pow(1 - p, 2.2);
      const x = -28 * Math.sin(p * Math.PI * 0.5);
      const y = mix(a, apexY, ep);
      paint(y, x, -8 * Math.sin(p * Math.PI), -1, 1, p < 0.35 ? 'launch' : 'tuck', 6 * Math.sin(p * Math.PI));
      chute.style.opacity = '0';
    } else if (q < 0.78) {
      const p = (q - 0.24) / 0.54;
      const openP = Math.min(1, (q - 0.24) / 0.12);
      const billow = openP < 1 ? ease(openP) * (1 + 0.14 * Math.sin(openP * Math.PI)) : 1;
      const damp = 1 - p;
      // Smoothly glides inside open left space and arrives continuously at (glideEndX, glideEndY, tilt=0, lift=3)!
      const baseLeft = mix(-28, glideEndX, ease(p));
      const sway = Math.sin(p * Math.PI * 2) * 14 * damp;
      const x = Math.min(-10, baseLeft + sway);
      const bodyTilt = -Math.sin(p * Math.PI * 2) * 5.5 * damp;
      const y = mix(apexY, glideEndY, ease(p));
      const glideLift = 3 * ease(openP);
      paint(y, x, bodyTilt, -1, 1, 'grab', glideLift);
      const fist = rotatedFist(x, bodyTilt, -1, glideLift);
      if (!trip.fxMarks.has('pop')) {
        trip.fxMarks.add('pop');
        spawnSparkBurst(5, fist.y - 24, fist.x, '#fff2cc');
      }
      chute.style.opacity = String(Math.min(1, openP * 1.4));
      chute.style.transform = `translate(${fist.x.toFixed(1)}px, ${fist.y.toFixed(1)}px) rotate(${bodyTilt.toFixed(1)}deg) scale(${0.28 + 0.72 * billow}, ${0.32 + 0.68 * billow})`;
    } else if (q < 0.92) {
      // Continuous release window: zero position/lift jump! Canopy detaches cleanly UP-LEFT & fades to 0 BEFORE switching to land!
      const p = (q - 0.78) / 0.14;
      const ep = ease(p);
      const x = mix(glideEndX, 0, ep);
      const y = mix(glideEndY, b, ep);
      const lift = 3 * (1 - ep);
      paint(y, x, 0, -1, 1, 'grab', lift);
      const releaseFist = rotatedFist(glideEndX, 0, -1, 3);
      const driftX = releaseFist.x - 56 * ep;
      const driftY = releaseFist.y + (glideEndY - y) - 46 * ep;
      chute.style.opacity = String(Math.max(0, 1 - p * 1.25));
      chute.style.transform = `translate(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px) rotate(${(-24 * ep).toFixed(1)}deg) scale(${1 - 0.28 * ep}, ${1 - 0.34 * ep})`;
    } else {
      // Canopy is already 0% opacity; stay in 'land' so tick()'s shared landing block owns the single clean land -> rest settle!
      paint(b, 0, 0, 1, 1, 'land', 0);
      chute.style.opacity = '0';
    }
  }

  function trampolineTravel(a, b, q) {
    const tOpacity = q < 0.08 ? ease(q / 0.08) : q < 0.44 ? 1 : Math.max(0, 1 - (q - 0.44) / 0.18);
    tramp.style.opacity = String(tOpacity);
    if (q < 0.21) {
      const p = q / 0.21;
      const comp = p < 0.36 ? Math.sin((p / 0.36) * Math.PI) : 0;
      const hop = p >= 0.36 ? Math.sin(((p - 0.36) / 0.64) * Math.PI) : 0;
      paint(a, 0, 0, 1 + 0.08 * comp, 1 - 0.08 * comp, hop > 0.2 ? 'launch' : 'crouch', 18 * hop);
      tramp.style.transform = `translate(0, 0) scaleY(${(1 - 0.22 * comp).toFixed(3)})`;
    } else if (q < 0.42) {
      const p = (q - 0.21) / 0.21;
      const comp = p < 0.38 ? Math.sin((p / 0.38) * Math.PI) : 0;
      const hop = p >= 0.38 ? Math.sin(((p - 0.38) / 0.62) * Math.PI) : 0;
      paint(a, 0, 0, 1 + 0.11 * comp, 1 - 0.11 * comp, hop > 0.18 ? 'launch' : 'crouch', 28 * hop);
      tramp.style.transform = `translate(0, 0) scaleY(${(1 - 0.30 * comp).toFixed(3)})`;
    } else {
      const p = (q - 0.42) / 0.58;
      const arc = Math.sin(p * Math.PI);
      const y = mix(a, b, ease(p));
      const x = -24 * arc;
      paint(y, x, -360 * ease(p), 1, 1, p < 0.78 ? 'tuck' : 'land', 28 * arc);
      tramp.style.transform = `translate(0, ${(a - y).toFixed(1)}px) scaleY(1)`;
    }
  }

  function ziplineTravel(a, b, q) {
    const p = ease(q);
    // Anchor wire straight through his grabbed hands from start orb to target orb!
    const x = -24 * Math.sin(p * Math.PI);
    const y = mix(a, b, p);
    const alpha = q < 0.12 ? q / 0.12 : q > 0.88 ? 1 - (q - 0.88) / 0.12 : 1;
    const tilt = -6 * Math.sin(p * Math.PI);
    paint(y, x, tilt, 1, 1, q < 0.1 ? 'crouch' : q > 0.88 ? 'land' : 'grab', 4 * Math.sin(q * Math.PI));
    zipPath.style.opacity = String(alpha);
    const midX = -32;
    const midY = (a + b) / 2 - y - 62;
    zipPath.setAttribute('d', `M 6 ${a - y - 64} Q ${midX} ${midY} 2 ${b - y - 64}`);
    const k = `zp-${Math.floor(q * 6)}`;
    if (q > 0.15 && q < 0.84 && !trip.fxMarks.has(k)) { trip.fxMarks.add(k); spawnSparkBurst(2, -64, x, '#ffcd85'); }
  }

  function boomerangTravel(a, b, q) {
    boomer.style.opacity = String(q < 0.06 ? q / 0.06 : q > 0.9 ? 1 - (q - 0.9) / 0.1 : 1);
    const spin = q * 1080;
    if (q < 0.28) {
      const p = ease(q / 0.28);
      const bx = -48 * p;
      const by = -28 * p;
      paint(a, 0, -6 * Math.sin(p * Math.PI), 1, 1, p < 0.5 ? 'swat' : 'launch');
      boomer.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) rotate(${spin.toFixed(1)}deg)`;
    } else {
      const p = ease((q - 0.28) / 0.72);
      const arc = Math.sin(p * Math.PI);
      const x = -36 * arc;
      const y = mix(a, b, p);
      paint(y, x, -10 * arc, 1, 1, p < 0.78 ? 'tuck' : 'land', 14 * arc);
      const bx = mix(-48, 0, p) - 18 * arc;
      const by = mix(-28, -18, p) - 18 * arc;
      boomer.style.transform = `translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) rotate(${spin.toFixed(1)}deg)`;
    }
  }

  function waveSurfTravel(a, b, q) {
    const p = ease(q);
    const env = Math.sin(q * Math.PI);
    const x = -22 * Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI);
    const y = mix(a, b, p);
    const alpha = q < 0.12 ? q / 0.12 : q > 0.88 ? 1 - (q - 0.88) / 0.12 : 1;
    paint(y, x, -8 * Math.cos(p * Math.PI * 2) * env, 1, 1, q < 0.12 ? 'crouch' : q > 0.88 ? 'land' : 'push', 6 * env);
    wavePath.style.opacity = String(alpha);
    const midY = (a + b) / 2 - y;
    wavePath.setAttribute('d', `M 0 ${a - y} C -30 ${mix(a - y, midY, 0.5)}, -30 ${midY}, 0 ${midY} C 30 ${midY}, 30 ${mix(midY, b - y, 0.5)}, 0 ${b - y}`);
  }

  function afterimageTravel(a, b, q, startX = 0) {
    const p = ease(q);
    const env = Math.sin(q * Math.PI);
    const x = startX * (1 - p) - 28 * Math.sin(q * Math.PI * 3) * env;
    const y = mix(a, b, p);
    const tilt = -9 * Math.cos(q * Math.PI * 3) * env;
    const name = q < 0.16 ? 'crouch' : q > 0.84 ? 'land' : 'launch';
    paint(y, x, tilt, 1, 1, name, 8 * env);
    const gKey = `gh-${Math.floor(q * 5)}`;
    if (q > 0.12 && q < 0.82 && !trip.fxMarks.has(gKey)) {
      trip.fxMarks.add(gKey);
      spawnGhost(name, x, 0);
    }
  }

  function cannonTravel(a, b, q) {
    // Barrel always points LEFT-OUTWARD into open space; true high-velocity ballistic exit (zero muzzle stall!)
    const goingDown = b > a;
    const aimDeg = goingDown ? 26 : 48;
    const cAlpha = q < 0.08 ? ease(q / 0.08) : q < 0.40 ? 1 : Math.max(0, 1 - (q - 0.40) / 0.18);
    cannon.style.opacity = String(cAlpha);
    const curAim = q < 0.16 ? mix(12, aimDeg, ease(q / 0.16)) : aimDeg;
    const recoil = q > 0.22 && q < 0.38 ? 8 * Math.sin(((q - 0.22) / 0.16) * Math.PI) : 0;
    if (cannonBarrel) {
      cannonBarrel.setAttribute('transform', `rotate(${curAim.toFixed(1)} 32 22) translate(${recoil.toFixed(1)} 0)`);
    }
    if (cannonFlash) {
      const fAlpha = q > 0.21 && q < 0.34 ? Math.sin(((q - 0.21) / 0.13) * Math.PI) : 0;
      cannonFlash.setAttribute('opacity', fAlpha.toFixed(2));
    }
    const rad = (aimDeg * Math.PI) / 180;
    const tipX = -24 * Math.cos(rad);
    const compEndX = tipX * 0.55;
    const compEndLift = 6;
    if (q < 0.22) {
      const p = ease(q / 0.22);
      paint(a, mix(0, compEndX, p), 0, 1 - 0.28 * p, 1 - 0.28 * p, 'tuck', compEndLift * p);
      cannon.style.transform = `translate(0, 0)`;
    } else {
      const p = (q - 0.22) / 0.78;
      // Fast ease-out ballistic curve starting from EXACT compression transform (0.0px & 0.0deg discontinuity at q=0.22!)
      const u = 1 - Math.pow(1 - p, 1.85);
      const topSafe = -navRect().top + 150;
      const sx = compEndX, sy = a - compEndLift;
      const cx = -104;
      const cy = Math.max(topSafe, Math.min(a, b) - 120);
      const ex = 0, ey = b;
      const omt = 1 - u;
      const x = omt * omt * sx + 2 * omt * u * cx + u * u * ex;
      const y = omt * omt * sy + 2 * omt * u * cy + u * u * ey;
      const scalePop = p < 0.14 ? mix(0.72, 1, ease(p / 0.14)) : 1;
      const spin = -24 * Math.sin(p * Math.PI);
      const poseName = p < 0.82 ? 'tuck' : 'land';
      paint(y, x, spin, scalePop, scalePop, poseName, 0);
      cannon.style.transform = `translate(0, ${a - y}px)`;
    }
  }

  /* ---------- 10 Brand-New Silky-Smooth Travel Moves ---------- */
  function grappleSwingTravel(a, b, q) {
    // Anchors on the rail strictly ABOVE his highest raised fist on ALL 30 directed orb pairs (1-orb to 5-orb, up & down)!
    // Picks the closest real rail orb strictly above (min(a,b) - 96px) when available, else rail-axis cap at min(a,b) - 104px.
    // Guaranteed inward-left arc (x <= 0 strictly), rope ALWAYS points upward from fist to hook, 0.0px continuity at q=0.16 & q=0.86!
    const fRest = rotatedFist(0, 0, -1, 0);
    const startHandY = a + fRest.y;
    const endHandY = b + fRest.y;
    const span = Math.abs(b - a);
    const swingDepth = Math.min(70, Math.max(38, span * 0.24));
    const pivotX = 0;
    const minEnd = Math.min(a, b);
    const upperOrbs = links.map((_, i) => position(i)).filter((oy) => oy <= minEnd - 96);
    const pivotY = upperOrbs.length ? upperOrbs[upperOrbs.length - 1] : (minEnd - 104);
    if (q < 0.16) {
      const p = ease(q / 0.16);
      paint(a, 0, 0, -1, 1, 'grab', 0);
      const hx = mix(fRest.x, pivotX, p);
      const hy = mix(fRest.y, pivotY - a, p);
      grappleLine.style.opacity = '1';
      grappleHook.style.opacity = String(p);
      grappleLine.setAttribute('d', `M ${fRest.x.toFixed(1)} ${fRest.y.toFixed(1)} L ${hx.toFixed(1)} ${hy.toFixed(1)}`);
      grappleHook.setAttribute('cx', hx.toFixed(1));
      grappleHook.setAttribute('cy', hy.toFixed(1));
    } else if (q < 0.86) {
      const p = ease((q - 0.16) / 0.70);
      const swingOut = Math.sin(p * Math.PI);
      const handTargetX = fRest.x - swingDepth * swingOut;
      const handTargetY = mix(startHandY, endHandY, p) + 16 * swingOut;
      const swingTilt = clamp((b >= a ? 1 : -1) * 12 * Math.sin(p * Math.PI * 2), -12, 12);
      const f0 = rotatedFist(0, swingTilt, -1, 0);
      const x = Math.min(0, handTargetX - f0.x);
      const y = handTargetY - f0.y;
      paint(y, x, swingTilt, -1, 1, 'grab', 0);
      const fist = rotatedFist(x, swingTilt, -1, 0);
      const ropeAlpha = p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1;
      grappleLine.style.opacity = String(ropeAlpha);
      grappleHook.style.opacity = String(ropeAlpha);
      grappleLine.setAttribute('d', `M ${fist.x.toFixed(1)} ${fist.y.toFixed(1)} L ${pivotX} ${(pivotY - y).toFixed(1)}`);
      grappleHook.setAttribute('cx', String(pivotX));
      grappleHook.setAttribute('cy', (pivotY - y).toFixed(1));
      if (p > 0.45 && !trip.fxMarks.has('gp')) { trip.fxMarks.add('gp'); spawnSparkBurst(3, pivotY - y, pivotX, '#ffcd85'); }
    } else {
      grappleLine.style.opacity = '0';
      grappleHook.style.opacity = '0';
      paint(b, 0, 0, 1, 1, 'land', 0);
    }
  }

  function pogoTravel(a, b, q) {
    // Bounce squarely ON real rail orbs ONLY; grounded spring compression (x=0, hopArc=0) happens ON the orb before launch!
    // Uses compact 'crouch' (grounded compression) & 'tuck' (airborne hop) poses — NEVER arms-up rope-climb 'compress.png'!
    const allYs = links.map((_, i) => position(i));
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const mids = allYs.filter((v) => v > lo + 8 && v < hi - 8);
    if (b < a) mids.reverse();
    const stops = [a, ...mids, b];
    const hops = Math.max(1, stops.length - 1);
    const phase = Math.min(hops - 0.0001, q * hops);
    const idx = Math.floor(phase);
    const part = phase - idx;
    const startY = stops[idx];
    const endY = stops[idx + 1];
    const compFrac = 0.24;
    const squash = part < compFrac ? Math.sin((part / compFrac) * Math.PI) : 0;
    const airP = part < compFrac ? 0 : (part - compFrac) / (1 - compFrac);
    const hopArc = Math.sin(airP * Math.PI);
    const mountEnv = q < 0.14 ? ease(q / 0.14) : q > 0.86 ? ease((1 - q) / 0.14) : 1;
    const x = -22 * hopArc;
    const y = mix(startY, endY, ease(airP));
    const pogoLift = 26 * hopArc;
    const charLift = pogoLift + 16 * (1 - 0.30 * squash) * mountEnv;
    const tilt = -9 * Math.cos(airP * Math.PI) * hopArc;
    const poseName = q > 0.90 ? 'land' : squash > 0.16 ? 'crouch' : 'tuck';
    paint(y, x, tilt, 1 + 0.05 * squash, 1 - 0.06 * squash, poseName, charLift);
    pogo.style.opacity = String(mountEnv);
    pogo.style.transform = `translate(${x.toFixed(1)}px, ${(-pogoLift).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scaleY(${(1 - 0.28 * squash).toFixed(2)})`;
    const hk = `pg-${idx}`;
    if (part < 0.14 && !trip.fxMarks.has(hk)) { trip.fxMarks.add(hk); spawnSparkBurst(4, -9, 0, '#ffb454'); }
  }

  function hoverboardTravel(a, b, q, startX = 0) {
    const p = ease(q);
    const arc = Math.sin(q * Math.PI);
    const env = q < 0.14 ? ease(q / 0.14) : q > 0.86 ? ease((1 - q) / 0.14) : 1;
    const x = startX * (1 - p) - 26 * arc + 10 * Math.sin(q * Math.PI * 2) * arc;
    const y = mix(a, b, p);
    const lean = -10 * Math.cos(q * Math.PI * 2) * arc;
    const hoverBob = (10 + 3 * Math.sin(q * Math.PI * 6)) * env;
    paint(y, x, lean, 1, 1, q < 0.12 ? 'crouch' : q > 0.88 ? 'land' : 'push', hoverBob);
    hoverboard.style.opacity = String(env);
    hoverboard.style.transform = `translate(${x}px, ${-hoverBob + 6}px) rotate(${lean * 0.85}deg)`;
    const hk = `hb-${Math.floor(q * 8)}`;
    if (q > 0.12 && q < 0.86 && !trip.fxMarks.has(hk)) { trip.fxMarks.add(hk); spawnDataMote(x, -hoverBob + 2, 12, '#7fe0b0'); }
  }

  function ufoBeamTravel(a, b, q) {
    // Saucer hovers cleanly ABOVE his hair (ufoY=-156 -> saucer bottom -124px vs head top -111px), zero balloon sprite!
    // Exact C0 continuity in position, tilt, lift & beam opacity across q=0.22 and q=0.78!
    let x = 0, y = a, ufoX = 0, ufoY = -156, ufoTilt = 0, bodyTilt = 0, beamAlpha = 0, ufoAlpha = 1, lift = 0, poseName = 'rest';
    if (q < 0.22) {
      const p = ease(q / 0.22);
      ufoAlpha = p;
      ufoX = mix(-58, 0, p);
      ufoY = mix(-196, -156, p);
      ufoTilt = mix(14, -12, p);
      const beamFrac = Math.max(0, (p - 0.45) / 0.55);
      beamAlpha = 0.85 * beamFrac;
      lift = 12 * beamFrac;
      bodyTilt = -12 * 0.35 * beamFrac;
      poseName = beamFrac > 0.2 ? 'launch' : 'surprise';
    } else if (q < 0.78) {
      const p = ease((q - 0.22) / 0.56);
      const arc = Math.sin(p * Math.PI);
      x = -24 * arc;
      y = mix(a, b, p);
      ufoX = x;
      ufoY = -156 - 6 * arc;
      ufoTilt = -12 * Math.cos(p * Math.PI);
      bodyTilt = ufoTilt * 0.35;
      beamAlpha = 0.85;
      lift = 12 + 4 * Math.sin(p * Math.PI * 4);
      poseName = 'tuck';
      const uk = `uf-${Math.floor(p * 6)}`;
      if (!trip.fxMarks.has(uk)) { trip.fxMarks.add(uk); spawnDataMote(x, -42, -26, '#7fe0b0'); }
    } else {
      const p = ease((q - 0.78) / 0.22);
      y = b;
      beamAlpha = Math.max(0, 0.85 * (1 - p * 2.2));
      const dropP = Math.min(1, p * 1.5);
      lift = 12 * (1 - dropP);
      ufoX = mix(0, -68, p);
      ufoY = mix(-156, -204, p);
      ufoTilt = mix(12, -18, p);
      bodyTilt = 12 * 0.35 * (1 - dropP);
      ufoAlpha = 1 - p;
      poseName = p < 0.5 ? 'launch' : 'land';
    }
    paint(y, x, bodyTilt, 1, 1, poseName, lift);
    ufo.style.opacity = String(ufoAlpha);
    ufo.style.transform = `translate(${ufoX.toFixed(1)}px, ${ufoY.toFixed(1)}px) rotate(${ufoTilt.toFixed(1)}deg)`;
    if (ufoBeamCone) ufoBeamCone.style.opacity = String((beamAlpha * 0.75).toFixed(3));
  }

  function slingshotTravel(a, b, q) {
    const forkAlpha = q < 0.1 ? q / 0.1 : q < 0.52 ? 1 : Math.max(0, 1 - (q - 0.52) / 0.2);
    slingshot.style.opacity = String(forkAlpha);
    if (q < 0.32) {
      const p = ease(q / 0.32);
      const pullX = -4 * p;
      const pullY = 18 * p;
      paint(a + pullY, pullX, 5 * p, 1 - 0.05 * p, 1 - 0.05 * p, 'crouch', 0);
      slingshot.style.transform = `translate(0, ${-pullY}px)`;
      slingBand.style.opacity = String(forkAlpha);
      // Wide prongs at (-36, -54) & (+36, -54) cradle his waist from BEHIND body (zero strokes crossing his chest/face!)
      slingBand.setAttribute('d', `M -36 ${-54 - pullY} L ${pullX - 10} -28 L ${pullX + 10} -28 L 36 ${-54 - pullY}`);
    } else {
      if (!trip.fxMarks.has('snap')) { trip.fxMarks.add('snap'); spawnSparkBurst(6, -42, -6, '#ffcd85'); }
      const p = (q - 0.32) / 0.68;
      const ep = 1 - Math.pow(1 - p, 1.9);
      const arc = Math.sin(p * Math.PI);
      const blend = Math.min(1, p / 0.14);
      const x = mix(-4, 0, ep) - 56 * arc;
      const y = mix(a + 18, b, ep) - 34 * arc;
      const sc = mix(0.95, 1, ease(blend));
      const ang = mix(5, 0, ease(blend)) - 16 * arc;
      paint(y, x, ang, sc, sc, p < 0.18 ? 'launch' : p < 0.82 ? 'tuck' : 'land', 0);
      const dy = a - y;
      slingshot.style.transform = `translate(0, ${dy}px)`;
      const vib = Math.sin(p * Math.PI * 10) * Math.exp(-p * 5) * 16;
      slingBand.style.opacity = String(forkAlpha);
      slingBand.setAttribute('d', `M -36 ${dy - 54} Q 0 ${dy - 54 + vib} 36 ${dy - 54}`);
    }
  }

  function ribbonSpiralTravel(a, b, q) {
    const p = ease(q);
    const turns = 2.5 * Math.PI;
    const env = Math.sin(q * Math.PI);
    const x = -24 * Math.sin(p * turns) * env;
    const z = Math.cos(p * turns);
    const scale = 1 + 0.1 * z * env;
    const y = mix(a, b, p);
    actor.dataset.depth = z < -0.25 ? 'behind' : 'front';
    paint(y, x, -8 * z * env, scale, scale, q < 0.14 ? 'launch' : q > 0.86 ? 'land' : 'tuck', 6 * env);
    const alpha = q < 0.12 ? q / 0.12 : q > 0.88 ? 1 - (q - 0.88) / 0.12 : 0.85;
    ribbonA.style.opacity = String(alpha);
    ribbonB.style.opacity = String(alpha * 0.8);
    let dA = '', dB = '';
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const py = mix(a, b, f) - y - 24;
      const px = -26 * Math.sin(f * turns) * Math.sin(f * Math.PI);
      dA += (i === 0 ? 'M ' : 'L ') + `${px.toFixed(1)} ${py.toFixed(1)} `;
      dB += (i === 0 ? 'M ' : 'L ') + `${(-px * 0.85).toFixed(1)} ${py.toFixed(1)} `;
    }
    ribbonA.setAttribute('d', dA);
    ribbonB.setAttribute('d', dB);
    const rk = `rb-${Math.floor(q * 6)}`;
    if (q > 0.1 && q < 0.88 && !trip.fxMarks.has(rk)) { trip.fxMarks.add(rk); spawnDataMote(x, -36, -12, '#ffcd85'); }
  }

  function cloudHopTravel(a, b, q) {
    const xs = [0, -24, -36, -18, 0];
    const phase = Math.min(3.9999, q * 4);
    const idx = Math.floor(phase);
    const part = phase - idx;
    const startY = mix(a, b, idx / 4);
    const endY = mix(a, b, (idx + 1) / 4);
    clouds.style.opacity = String(q < 0.1 ? q / 0.1 : q > 0.9 ? 1 - (q - 0.9) / 0.1 : 1);
    [...clouds.children].forEach((cl, ci) => {
      const stepPos = (ci + 1) / 4;
      const cx = nav.clientWidth - 22 + xs[ci + 1];
      const cy = mix(a, b, stepPos) - 13;
      const hitNow = idx === ci + 1 && part < 0.25 ? Math.sin((part / 0.25) * Math.PI) : 0;
      const fade = q > stepPos + 0.26 ? Math.max(0.15, 1 - (q - stepPos - 0.26) * 2.5) : 1;
      cl.style.left = `${cx}px`;
      cl.style.top = `${cy}px`;
      cl.style.opacity = String(fade);
      cl.style.transform = `translate(-50%, -50%) scale(${1 + 0.16 * hitNow}, ${1 - 0.22 * hitNow})`;
    });
    const arc = Math.sin(part * Math.PI);
    const x = mix(xs[idx], xs[idx + 1], ease(part));
    const y = mix(startY, endY, ease(part));
    paint(y, x, -4 * arc, 1, 1, part < 0.18 ? 'crouch' : part < 0.78 ? 'launch' : 'land', 18 * arc);
  }

  function meteorDropTravel(a, b, q, startX = 0) {
    const p = ease(q);
    const env = Math.sin(q * Math.PI);
    const arc = Math.sin(p * Math.PI);
    const x = startX * (1 - p) - 46 * arc;
    const y = mix(a, b, p) - 24 * arc;
    const dx = -46 * Math.PI * Math.cos(p * Math.PI);
    const dy = (b - a) - 24 * Math.PI * Math.cos(p * Math.PI);
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
    paint(y, x, clamp(dx * 0.08, -16, 16) * env, 1, 1, q < 0.14 ? 'launch' : q > 0.86 ? 'land' : 'tuck', 0);
    const cAlpha = q < 0.12 ? q / 0.12 : q > 0.88 ? 1 - (q - 0.88) / 0.12 : 1;
    comet.style.opacity = String(cAlpha);
    comet.style.transform = `translate(${x}px, -36px) rotate(${deg.toFixed(1)}deg)`;
    const mk = `mt-${Math.floor(q * 8)}`;
    if (q > 0.1 && q < 0.85 && !trip.fxMarks.has(mk)) { trip.fxMarks.add(mk); spawnSparkBurst(2, -34, x, '#fff2cc'); }
    if (q > 0.86 && !trip.fxMarks.has('mimp')) { trip.fxMarks.add('mimp'); spawnSparkBurst(6, -6, 0, '#ffb454'); }
  }

  function umbrellaGustTravel(a, b, q) {
    // Flip sx=-1 (LEFT raised fist) & bias inward left so umbrella canopy NEVER clips right viewport scrollbar!
    // Keep 'grab' for the ENTIRE visible umbrella duration; close & fade umbrella to 0 BEFORE switching to 'land'!
    const p = ease(q);
    const arch = Math.sin(q * Math.PI);
    const sway = -24 * arch + Math.sin(p * Math.PI * 2) * 14 * arch;
    const x = Math.min(0, sway);
    const bodyTilt = -Math.cos(p * Math.PI * 2) * 5 * arch;
    const y = mix(a, b, p);
    const lift = 8 * arch;
    const open = q < 0.14 ? ease(q / 0.14) : q < 0.76 ? 1 : q < 0.88 ? 1 - ease((q - 0.76) / 0.12) : 0;
    const isLanding = q >= 0.88;
    paint(y, x, isLanding ? 0 : bodyTilt, isLanding ? 1 : -1, 1, isLanding ? 'land' : 'grab', lift);
    const fist = rotatedFist(x, isLanding ? 0 : bodyTilt, -1, lift);
    umbrella.style.opacity = String(open);
    umbrella.style.transform = `translate(${fist.x.toFixed(1)}px, ${fist.y.toFixed(1)}px) rotate(${(bodyTilt * 1.1).toFixed(1)}deg) scale(${0.45 + 0.55 * open}, ${0.5 + 0.5 * open})`;
    const gAlpha = arch * 0.72;
    gustPath.style.opacity = String(gAlpha);
    const gy = -12 + 12 * Math.sin(q * Math.PI * 3);
    gustPath.setAttribute('d', `M ${(x - 34).toFixed(1)} ${(gy + 16).toFixed(1)} C ${(x - 12).toFixed(1)} ${(gy + 26).toFixed(1)}, ${(x + 14).toFixed(1)} ${(gy + 14).toFixed(1)}, ${(x + 18).toFixed(1)} ${(gy - 4).toFixed(1)}`);
  }

  function teleportScanTravel(a, b, q, startX = 0) {
    if (q < 0.32) {
      const p = ease(q / 0.32);
      const sx = startX * (1 - p);
      paint(a, sx, 0, 1, 1, 'rest');
      sprite.style.clipPath = `inset(${(p * 100).toFixed(1)}% 0 0 0)`;
      scanline.style.opacity = String(q < 0.05 ? q / 0.05 : 1);
      scanline.style.transform = `translate(${sx.toFixed(1)}px, ${(-92 + p * 84).toFixed(1)}px) scaleX(1)`;
      const sk = `ts1-${Math.floor(p * 4)}`;
      if (!trip.fxMarks.has(sk)) { trip.fxMarks.add(sk); spawnDataMote(sx, -92 + p * 84, -26, '#ffcd85'); }
    } else if (q < 0.64) {
      const p = ease((q - 0.32) / 0.32);
      const y = mix(a, b, p);
      paint(y, 0, 0, 1, 1, 'rest');
      sprite.style.opacity = '0';
      const narrow = 1 - 0.45 * Math.sin(p * Math.PI);
      scanline.style.opacity = String((0.85 + 0.15 * Math.cos(p * Math.PI * 2)).toFixed(3));
      scanline.style.transform = `translate(0px, -8px) scaleX(${narrow.toFixed(3)})`;
      const sk = `ts2-${Math.floor(p * 5)}`;
      if (!trip.fxMarks.has(sk)) { trip.fxMarks.add(sk); spawnDataMote(0, -8, (b > a ? -16 : 16), '#7fe0b0'); }
    } else {
      const p = ease((q - 0.64) / 0.36);
      paint(b, 0, 0, 1, 1, p > 0.72 ? 'land' : 'rest');
      sprite.style.opacity = '1';
      sprite.style.clipPath = `inset(${((1 - p) * 100).toFixed(1)}% 0 0 0)`;
      scanline.style.opacity = String((1 - Math.max(0, (p - 0.85) / 0.15)).toFixed(3));
      scanline.style.transform = `translate(0px, ${(-8 - p * 82).toFixed(1)}px) scaleX(1)`;
    }
  }

  function startIdle() {
    if (!frame) syncClock();
    if (simNow < idleDeadline) { scheduleIdle(); return; }
    if (trip || reaction || stageVisit || drag || toss || balloonRide || touching || wanted !== current || motion.matches || !desktop.matches || document.hidden || snapshotMode) {
      scheduleIdle(450);
      return;
    }
    const now = simNow;
    if (now - lastActivityAt > 30000) {
      idleScene = { name: 'sleep', start: now, duration: 16000, lastZzz: 0 };
      actor.dataset.action = 'sleep';
      wake();
      return;
    }
    const best = findBestVisibleStage();
    if (best) {
      startStage(best);
      return;
    }
    const pool = ['typing', 'surprise', 'juggle'];
    const name = pool[(pool.indexOf(previousScene) + 1) % pool.length];
    previousScene = name;
    idleScene = { name, start: now, duration: name === 'typing' ? 4000 : name === 'juggle' ? 3600 : 2200 };
    actor.dataset.action = name;
    wake();
  }

  /* ---------- Main Tick Loop ---------- */
  function tick(realNow) {
    const now = advanceClock(realNow);
    if (motion.matches || !desktop.matches || document.hidden || snapshotMode) {
      settle();
      return;
    }
    if (drag?.active) {
      const n = navRect();
      paint(drag.y - n.top, drag.x - (n.right - 22), drag.angle, 1, 1, 'grab', 4);
      frame = requestAnimationFrame(tick);
      return;
    }
    if (toss) {
      animateToss(now);
      frame = requestAnimationFrame(tick);
      return;
    }
    if (balloonRide) {
      const q = Math.min(1, (now - balloonRide.start) / balloonRide.duration);
      const eq = ease(q);
      const a = balloonRide.startY, b = position(0);
      const baseX = (balloonRide.startX || 0) * (1 - eq);
      const baseLift = (balloonRide.startLift || 0) * (1 - eq);
      const sway = 4 * Math.sin(q * Math.PI * 3) * Math.sin(q * Math.PI);
      const x = baseX - 14 * Math.sin(q * Math.PI) + sway;
      paint(mix(a, b, eq), x, -3 * Math.sin(q * Math.PI * 2), 1, 1, q < 0.78 ? 'balloon-pull' : q < 0.92 ? 'balloon-arrive' : 'release', baseLift + 8 * Math.sin(q * Math.PI));
      if (q === 1) {
        balloonRide = null;
        current = wanted;
        actor.dataset.action = 'rest';
        paint(position(current));
        scheduleIdle(4500);
      }
      frame = requestAnimationFrame(tick);
      return;
    }
    if (reaction && now - reaction.start >= reaction.duration) {
      reaction = null;
      actor.dataset.reaction = '';
      clearProps();
    }

    // Active Scroll-Persistent Page Stage
    if (stageVisit) {
      const v = stageVisit;
      const t = v.def.findTarget(v);
      if (!t || !t.element) {
        leaveStage(0);
        frame = requestAnimationFrame(tick);
        return;
      }
      const n = navRect();
      const targetX = t.px - (n.right - 22);
      const targetY = t.py - n.top;
      const rect = t.element.getBoundingClientRect();

      if (v.phase === 'flight') {
        const q = Math.min(1, (now - v.start) / v.flightDuration);
        const p = ease(q), arc = Math.sin(p * Math.PI);
        const poseName = q < 0.14 ? 'crouch' : q < 0.35 ? 'launch' : q < 0.8 ? 'tuck' : 'land';
        paint(mix(v.fromY, targetY, p), mix(v.fromX, targetX, p), -5 * arc, 1, 1, poseName, 32 * arc);
        if (q === 1) {
          v.phase = 'stay';
          v.landedAt = now;
          dipElement(t.element);
          if (v.def.onLand) v.def.onLand(v);
          emitState();
        }
        frame = requestAnimationFrame(tick);
        return;
      }

      if (v.phase === 'stay') {
        clearProps();
        const elapsed = now - v.landedAt;
        // Trigger edge return BEFORE his visible head ever reaches the 72px sticky header!
        const edgeSide = rect.top < 144 ? -1 : rect.top > innerHeight + 28 ? 1 : 0;
        if (edgeSide !== 0) {
          v.phase = 'edge-react';
          v.leavingAt = now;
          v.edgeSide = edgeSide;
        } else if (elapsed >= v.stayDuration) {
          leaveStage(0);
          frame = requestAnimationFrame(tick);
          return;
        }
        const out = v.def.update ? v.def.update(v, elapsed, targetX) : { pose: 'sit-dangle', lift: -16 };
        paint(targetY, targetX + (out.ox || 0), out.angle || 0, (out.sx || 1) * (t.flip || 1), out.sy || 1, out.pose || 'sit-dangle', out.lift || 0);
        frame = requestAnimationFrame(tick);
        return;
      }

      if (v.phase === 'edge-react') {
        clearProps();
        const elapsed = now - v.leavingAt;
        if (rect.top >= 152 && rect.top <= innerHeight - 60) {
          v.phase = 'stay';
          frame = requestAnimationFrame(tick);
          return;
        }
        // Keep his entire silhouette strictly below the 72px sticky header while kicking off!
        const clampedY = clamp(targetY, -n.top + 158, innerHeight - n.top - 12);
        paint(clampedY, targetX, elapsed < 180 ? -5 : 4, 1, 1, elapsed < 220 ? 'recoil' : 'push', elapsed > 220 ? 8 : 0);
        if (elapsed >= 320) leaveStage(0);
        frame = requestAnimationFrame(tick);
        return;
      }
    }

    if (reaction && !trip) {
      clearProps();
      const elapsed = now - reaction.start;
      const q = elapsed / reaction.duration;
      if (reaction.name === 'backflip') {
        const arc = Math.sin(q * Math.PI);
        paint(position(current), 0, -360 * ease(q), 1, 1, q < 0.14 ? 'crouch' : q < 0.8 ? 'tuck' : 'land', 34 * arc);
      } else if (reaction.name === 'juggle') {
        paintJuggleOrbs(0, elapsed);
        paint(position(current), 0, Math.sin(elapsed / 280) * 2.5, 1, 1, Math.floor(elapsed / 360) % 2 ? 'launch' : 'wave');
      } else if (reaction.name === 'moonwalk') {
        const glide = q < 0.42 ? -24 * ease(q / 0.42) : q < 0.82 ? mix(-24, 0, ease((q - 0.42) / 0.4)) : 0;
        const step = Math.floor(elapsed / 210) % 2;
        const tilt = q < 0.82 ? (step ? -4 : 4) : 0;
        paint(position(current), glide, tilt, q < 0.42 ? -1 : 1, 1, q > 0.82 ? 'wave' : step ? 'push' : 'crouch', step && q < 0.82 ? 2 : 0);
      } else if (reaction.name === 'confetti-pop') {
        const hop = Math.sin(Math.min(1, q * 1.8) * Math.PI);
        paint(position(current), 0, -4 * hop, 1, 1, q < 0.18 ? 'crouch' : q < 0.5 ? 'launch' : 'wave', 22 * hop);
      } else {
        paint(position(current), 0, 0, reaction.facing, 1, q < 0.16 ? 'crouch' : q < 0.72 ? reaction.name : q < 0.88 ? 'recover' : 'rest');
      }
      frame = requestAnimationFrame(tick);
      return;
    }

    if (idleScene && wanted === current) {
      const elapsed = now - idleScene.start;
      clearProps();
      if (idleScene.name === 'sleep') {
        if (elapsed - (idleScene.lastZzz || 0) > 1700) { idleScene.lastZzz = elapsed; spawnZzz(); }
        paint(position(current), 0, Math.sin(elapsed / 1200) * 1.5, 1, 1 + 0.025 * Math.sin(elapsed / 700), 'sleep');
      } else if (idleScene.name === 'juggle') {
        paintJuggleOrbs(0, elapsed);
        paint(position(current), 0, Math.sin(elapsed / 320) * 2, 1, 1, Math.floor(elapsed / 380) % 2 ? 'launch' : 'wave');
      } else {
        paint(position(current), 0, 0, 1, 1, elapsed < 160 ? 'crouch' : elapsed > idleScene.duration - 180 ? 'recover' : idleScene.name === 'typing' ? (Math.floor(elapsed / 360) % 2 ? 'typing-a' : 'typing-b') : 'surprise');
      }
      if (elapsed >= idleScene.duration) {
        idleScene = null;
        idleStart = now;
        clearProps();
        actor.dataset.action = 'rest';
        scheduleIdle(6000 + Math.random() * 3500);
      }
      frame = requestAnimationFrame(tick);
      return;
    }

    if (!trip && wanted !== current && now >= restUntil) {
      beginTrip(wanted, choose(now));
    }

    if (trip) {
      if (!trip.executed) { trip.executed = true; travelEvent('executed'); }
      const { from, to, start, action } = trip;
      const t = Math.min(1, (now - start) / action.duration), a = trip.startY ?? position(from), b = position(to), down = b > a;
      clearProps();
      if (action.name === 'portal') {
        const open = t < 0.13 ? ease(t / 0.13) : t > 0.86 ? 1 - ease((t - 0.86) / 0.14) : 1;
        portals.style.opacity = String(open);
        portals.style.setProperty('--portal-open', String(open));
        portalRings[0].style.right = `${58 - clamp(trip.startX ?? 0, -24, 10)}px`;
        portalRings[0].style.top = `${a - 45}px`;
        portalRings[1].style.right = '52px';
        portalRings[1].style.top = `${b - 45}px`;
      }
      const source = links[from].querySelector('.dot');
      if (action.mode === 'catchup') {
        if (t < 0.82) {
          const p = t / 0.82, ep = ease(p), arc = Math.sin(p * Math.PI);
          const x = (trip.startX ?? 0) * (1 - ep);
          if (action.name === 'portal') portalTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'paper-plane') planeTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'skateboard') skateboardTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'hoverboard') hoverboardTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'meteor-drop') meteorDropTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'teleport-scan') teleportScanTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'jetpack') jetpackTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'afterimage-dash') afterimageTravel(a, b, p, trip.startX ?? 0);
          else if (action.name === 'wings') paint(mix(a, b, ep), x - 14 * arc, -3 * arc, 1, 1, p < 0.12 ? 'launch' : p > 0.9 ? 'land' : 'wings', 6 * arc);
          else if (action.name === 'orb-wrap') { actor.dataset.depth = p > 0.15 && p < 0.45 ? 'behind' : 'front'; paint(mix(a, b, ep), x + 14 * Math.sin(p * Math.PI * 2), 0, 1, 1, p < 0.3 ? 'push' : p > 0.7 ? 'land' : 'launch', 5 * arc); }
          else paint(mix(a, b, ep), x - 8 * arc, -3 * arc, 1, 1, p < 0.2 ? 'launch' : p < 0.6 ? 'tuck' : 'land', 9 * arc);
        } else {
          const p = (t - 0.82) / 0.18;
          paint(b, 0, 0, 1 + 0.05 * Math.sin(p * Math.PI), 1 - 0.05 * Math.sin(p * Math.PI), p < 0.6 ? 'land' : 'rest');
        }
      } else if (t < 0.13) {
        const q = ease(t / 0.13);
        const bell = Math.sin(q * Math.PI);
        paint(a, 0, -3 * bell, 1 + 0.08 * bell, 1 - 0.08 * bell, q < 0.15 ? 'rest' : 'crouch');
        if (action.name === 'springboard') { source.style.transition = 'none'; source.style.transform = `scale(${1 + 0.22 * bell},${1 - 0.18 * bell})`; }
      } else if (t < 0.82) {
        const q = (t - 0.13) / 0.69;
        if (action.name === 'edge-vault') {
          if (q < 0.23) { const p = ease(q / 0.23); paint(a, 12 * p, 0, 1, 1, 'grab', 3 * p); edge.style.opacity = String(p); edge.style.top = '-77px'; }
          else if (q < 0.40) { const p = ease((q - 0.23) / 0.17); paint(a - 3 - 2 * p, 12 + 9 * p, 0, 1, 1, 'compress'); edge.style.opacity = '1'; edge.style.top = `${-74 + 2 * p}px`; }
          else { const p = (q - 0.4) / 0.6; const travel = down ? p * p : 1 - (1 - p) * (1 - p); paint(mix(a - 5, b, travel), 21 * (1 - p) - 15 * Math.sin(Math.PI * p), -6 * Math.sin(Math.PI * p), 1, 1, p < 0.34 ? 'push' : p < 0.74 ? 'tuck' : 'launch', 22 * Math.sin(Math.PI * p)); }
        } else if (action.name === 'springboard') {
          const travel = down ? q * q : 1 - (1 - q) * (1 - q);
          paint(mix(a, b, travel), -6 * Math.sin(Math.PI * q), -4 * Math.sin(Math.PI * q), 1 - 0.025 * Math.sin(Math.PI * q), 1 + 0.04 * Math.sin(Math.PI * q), q < 0.25 ? 'launch' : q < 0.68 ? 'tuck' : 'launch', 24 * Math.sin(Math.PI * q));
        } else if (action.name === 'rope-climb') ropeClimb(a, b, q);
        else if (action.name === 'portal') portalTravel(a, b, q);
        else if (action.name === 'paper-plane') planeTravel(a, b, q);
        else if (action.name === 'star-steps') starTravel(a, b, q);
        else if (action.name === 'skateboard') skateboardTravel(a, b, q);
        else if (action.name === 'jetpack') jetpackTravel(a, b, q);
        else if (action.name === 'parachute') parachuteTravel(a, b, q);
        else if (action.name === 'trampoline') trampolineTravel(a, b, q);
        else if (action.name === 'zipline') ziplineTravel(a, b, q);
        else if (action.name === 'boomerang-dash') boomerangTravel(a, b, q);
        else if (action.name === 'wave-surf') waveSurfTravel(a, b, q);
        else if (action.name === 'afterimage-dash') afterimageTravel(a, b, q);
        else if (action.name === 'cannon-launch') cannonTravel(a, b, q);
        else if (action.name === 'grapple-swing') grappleSwingTravel(a, b, q);
        else if (action.name === 'pogo-bounce') pogoTravel(a, b, q);
        else if (action.name === 'hoverboard') hoverboardTravel(a, b, q);
        else if (action.name === 'ufo-beam') ufoBeamTravel(a, b, q);
        else if (action.name === 'slingshot') slingshotTravel(a, b, q);
        else if (action.name === 'ribbon-spiral') ribbonSpiralTravel(a, b, q);
        else if (action.name === 'cloud-hop') cloudHopTravel(a, b, q);
        else if (action.name === 'meteor-drop') meteorDropTravel(a, b, q);
        else if (action.name === 'umbrella-gust') umbrellaGustTravel(a, b, q);
        else if (action.name === 'teleport-scan') teleportScanTravel(a, b, q);
        else if (action.name === 'orb-wrap') {
          const y = mix(a, b, ease(q)), depth = Math.sin(q * Math.PI * 2), x = 18 * Math.sin(q * Math.PI * 2), size = 1 - 0.13 * Math.max(0, depth);
          actor.dataset.depth = q > 0.10 && q < 0.48 ? 'behind' : 'front';
          paint(y, x, -5 * Math.sin(q * Math.PI), size, size, q < 0.26 ? 'push' : q < 0.72 ? 'tuck' : 'launch', 10 * Math.sin(Math.PI * q));
        } else if (action.name === 'balloon') {
          const y = mix(a, b, ease(q)), sway = 3 * Math.sin(q * Math.PI * 2) * Math.sin(q * Math.PI);
          paint(y, -5 * Math.sin(Math.PI * q) + sway, -3 * Math.sin(q * Math.PI * 2), 1, 1, q < 0.72 ? 'balloon-pull' : 'balloon-arrive', 4 * Math.sin(Math.PI * q));
        } else {
          const arc = Math.sin(Math.PI * q);
          paint(mix(a, b, ease(q)), -17 * arc, -5 * Math.sin(q * Math.PI * 2), 1, 1 + 0.02 * Math.sin(q * Math.PI * 8), q < 0.12 || q > 0.91 ? 'launch' : 'wings', 10 * arc);
        }
      } else {
        const q = (t - 0.82) / 0.18;
        const squash = Math.sin(q * Math.PI) * Math.exp(-2 * q);
        paint(b, 0, 2 * squash, 1 + 0.11 * squash, 1 - 0.1 * squash, q < 0.45 ? 'land' : action.name === 'balloon' && q < 0.85 ? 'release' : 'rest', 0, q < 0.40 ? 1 - q / 0.40 : 0);
        if (action.name === 'balloon' && q > 0.24) {
          const release = (q - 0.24) / 0.76;
          balloon.style.opacity = String(1 - release);
          balloon.style.transform = `translate(${8 * release}px,${-50 * release}px) scale(${1 - 0.2 * release})`;
        }
      }
      if (t === 1) {
        travelEvent('completed');
        lastCompleted = action.name;
        current = to;
        trip = null;
        clearProps();
        actor.dataset.action = 'rest';
        restUntil = now + 260;
        idleStart = now;
        paint(position(current));
        emitState();
        scheduleIdle(520);
      }
    } else {
      const idle = now - idleStart;
      paint(position(current));
      if (now >= restUntil && wanted === current && idle > 1150 && !forcedPose) {
        frame = 0;
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame) {
      syncClock();
      frame = requestAnimationFrame(tick);
    }
  }

  function target(index, manual = false) {
    if (!frame) syncClock();
    const now = simNow, changed = index !== wanted;
    if (!manual && now < clickGrace && trip) return;
    if (manual && !changed && (stageVisit || toss)) {
      if (stageVisit) leaveStage(0); else hurry(index);
      return;
    }
    if (!changed) return;
    wanted = index;
    idleScene = null;
    reaction = null;
    const rough = now - fastScrollAt < 650 && now > clickGrace;
    if (drag?.active || toss || balloonRide) { lastTargetChange = now; scheduleIdle(); return; }
    if (stageVisit && !manual) { lastTargetChange = now; scheduleIdle(); return; }
    if (stageVisit && manual) { leaveStage(0); lastTargetChange = now; return; }
    if (trip && trip.to !== index && (manual || rough || now - lastTargetChange < 350)) hurry(index);
    lastTargetChange = now;
    if (motion.matches || !desktop.matches) settle(); else wake();
    scheduleIdle();
  }

  function activeTarget() { target(Math.max(0, links.findIndex((link) => link.classList.contains('active')))); }

  new MutationObserver((records) => {
    if (!records.some((record) => links.includes(record.target))) return;
    clearTimeout(debounce);
    debounce = setTimeout(activeTarget, 90);
  }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });

  nav.addEventListener('click', (event) => {
    const index = links.indexOf(event.target.closest('a'));
    if (index >= 0) { clickGrace = simNow + 1500; target(index, true); }
  });

  /* ---------- Interactive Page Event Listeners ---------- */
  window.addEventListener('portfolio:hero-shot', (e) => {
    if (stageVisit?.id === 'hero-welcome') {
      if (e.detail?.id === 'clipvault') {
        stageVisit.pulseBlaster = simNow + 640;
        setTimeout(() => { if (stageVisit?.id === 'hero-welcome') fireBlasterVfx(false); }, 320 / speed);
      } else {
        stageVisit.pulseSurprise = simNow + 720;
      }
    }
  });

  // Hovering/clicking any featured product card invites him straight onto that product's signature scene!
  const productStageMap = [
    ['[data-product-stage="clipvault"]', 'clipvault-blaster'],
    ['[data-product-stage="showtracker"]', 'showtracker-popcorn'],
    ['[data-product-stage="nestor"]', 'nestor-inspect'],
  ];
  productStageMap.forEach(([sel, stageId]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const invite = () => {
      if (!desktop.matches || motion.matches || snapshotMode || drag?.active || toss || balloonRide) return;
      if (stageVisit?.id === stageId) {
        if (stageId === 'clipvault-blaster') {
          stageVisit.bonusShotUntil = simNow + 340;
          fireBlasterVfx(true);
        }
        return;
      }
      if (!isRectVisible(el.getBoundingClientRect())) return;
      startStage(stageById(stageId), { manual: true });
    };
    if (hover.matches) el.addEventListener('pointerenter', invite);
    el.addEventListener('click', invite);
  });

  window.addEventListener('portfolio:diagram-sim', (e) => {
    const kind = e.detail?.kind;
    if (!desktop.matches || motion.matches || snapshotMode) return;
    if (kind === 'orderific') {
      const orderNum = e.detail?.orderNum || 408;
      const ms = e.detail?.ms || 340;
      if (stageVisit?.id === 'orderific-kitchen') {
        stageVisit.ticketFired = true;
        setTimeout(() => { if (stageVisit?.id === 'orderific-kitchen') spawnKitchenTicket(orderNum, ms); }, 620 / speed);
      } else if (startStage(stageById('orderific-kitchen'), { manual: true })) {
        stageVisit.ticketFired = true;
        setTimeout(() => { if (stageVisit?.id === 'orderific-kitchen') spawnKitchenTicket(orderNum, ms); }, 620 / speed);
      }
    } else if (kind === 'testingmill') {
      if (stageVisit?.id === 'testingmill-bug') spawnSwattedBug();
      else if (startStage(stageById('testingmill-bug'), { manual: true })) {
        stageVisit.bugFired = true;
        setTimeout(() => { if (stageVisit?.id === 'testingmill-bug') spawnSwattedBug(); }, 900 / speed);
      }
    }
  });

  window.addEventListener('portfolio:timeline-select', () => {
    if (!desktop.matches || motion.matches || snapshotMode) return;
    startStage(stageById('timeline-skate'), { manual: true });
  });

  window.addEventListener('portfolio:exp-view-change', (e) => {
    if (e.detail?.view === 'roles' && stageVisit?.id === 'timeline-skate') {
      // Cleanly return to rail immediately without lingering flames over the role list copy!
      settle();
    }
  });

  window.addEventListener('portfolio:email-copied', () => {
    if (!desktop.matches || motion.matches || snapshotMode) return;
    if (stageVisit?.id === 'contact-email') {
      stageVisit.planeUntil = simNow + 1300;
      launchEmailPaperPlane();
      spawnSparkles(2, '#7fe0b0');
    } else {
      startStage(stageById('contact-email'), { manual: true });
      setTimeout(() => {
        if (stageVisit?.id === 'contact-email') stageVisit.planeUntil = simNow + 1300;
        launchEmailPaperPlane();
        spawnSparkles(2, '#7fe0b0');
      }, 650 / speed);
    }
  });

  window.addEventListener('portfolio:back-to-top', () => {
    if (!desktop.matches || motion.matches || snapshotMode) return;
    cancelTrip('balloon-ride');
    stageVisit = null;
    idleScene = null;
    delete actor.dataset.stage;
    actor.dataset.anchor = '';
    clearProps();
    clearFx();
    balloonRide = { start: simNow, startY: drawn.y, startX: drawn.x || 0, startLift: drawn.lift || 0, duration: 1550 };
    actor.dataset.action = 'balloon-ride';
    wake();
  });

  const aboutCues = [...document.querySelectorAll('[data-about-cue]')];
  const syncAboutCueA11y = () => {
    const interactive = desktop.matches && !motion.matches;
    aboutCues.forEach((el) => {
      if (interactive) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      } else {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
      }
    });
  };
  syncAboutCueA11y();
  desktop.addEventListener?.('change', syncAboutCueA11y);
  motion.addEventListener?.('change', syncAboutCueA11y);
  aboutCues.forEach((el) => {
    const trigger = () => {
      if (!desktop.matches || motion.matches || snapshotMode) return;
      startStage(stageById(el.dataset.aboutCue === 'grill' ? 'about-grill' : 'about-yuna'), { manual: true });
    };
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
    if (hover.matches) el.addEventListener('pointerenter', () => {
      const want = el.dataset.aboutCue === 'grill' ? 'about-grill' : 'about-yuna';
      if (stageVisit?.id === want) {
        if (el.dataset.aboutCue === 'grill') spawnSmokePuff(-30, -34);
        else spawnSparkles(2);
      } else trigger();
    });
  });

  const filmDialog = document.getElementById('film');
  if (filmDialog) {
    const syncFilmCameo = () => {
      if (filmDialog.open && !motion.matches) {
        if (!filmCameo) {
          filmCameo = document.createElement('span');
          filmCameo.className = 'film-companion-cameo';
          filmCameo.setAttribute('aria-hidden', 'true');
          filmCameo.innerHTML = '<img src="/assets/companion/popcorn-watch.png" alt="" width="84" height="72" />';
          Object.assign(filmCameo.style, {
            position: 'absolute', right: '68px', top: '-64px', zIndex: '10', pointerEvents: 'none',
            filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.65))',
          });
          filmDialog.append(filmCameo);
          let munch = false;
          filmCameo._timer = setInterval(() => {
            munch = !munch;
            const img = filmCameo?.querySelector('img');
            if (img) img.src = cache[munch ? 'popcorn-munch' : 'popcorn-watch'].src;
          }, 1500);
        }
      } else if (filmCameo) {
        clearInterval(filmCameo._timer);
        filmCameo.remove();
        filmCameo = null;
      }
    };
    new MutationObserver(syncFilmCameo).observe(filmDialog, { attributes: true, attributeFilter: ['open'] });
  }

  /* ---------- Browsing & Resize Listeners ---------- */
  addEventListener('scroll', () => {
    const now = performance.now();
    if (Math.abs(scrollY - previousScroll) / Math.max(16, now - scrollTime) > 1.6) fastScrollAt = simNow;
    previousScroll = scrollY;
    scrollTime = now;
    browsingActivity();
  }, { passive: true });
  addEventListener('wheel', () => { clickGrace = -Infinity; browsingActivity(); }, { passive: true });
  addEventListener('touchstart', () => { touching = true; clickGrace = -Infinity; browsingActivity(); }, { passive: true });
  addEventListener('touchmove', browsingActivity, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, (e) => { touching = e.touches.length > 0; browsingActivity(); }, { passive: true });
  document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) browsingActivity(); }, { capture: true });
  addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) && !e.target.closest('input,textarea,select,button,[contenteditable]')) { clickGrace = -Infinity; browsingActivity(); } });
  addEventListener('resize', () => {
    ensureMobileCameo();
    hit.disabled = !desktop.matches || innerHeight < 461;
    if (releaseDrag()?.active) suppressClickUntil = performance.now() + 600;
    toss = null;
    browsingActivity();
    if (trip || ['drag', 'toss', 'drop-perch'].includes(actor.dataset.action)) hurry(wanted);
    else paint(position(current));
    wake();
  });
  motion.addEventListener('change', () => { settle(); wake(); scheduleIdle(); });
  desktop.addEventListener('change', () => { ensureMobileCameo(); hit.disabled = !desktop.matches || innerHeight < 461; settle(); wake(); scheduleIdle(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { settle(); clearTimeout(idleTimer); }
    else {
      wake();
      if (!motion.matches && desktop.matches && !snapshotMode) {
        reaction = { name: 'wave', start: simNow, duration: 900, facing: 1 };
        actor.dataset.action = 'welcome-back';
      }
      scheduleIdle(3000);
    }
  });

  /* ---------- Drag & Toss Physics with Glowing Drop Ledges ---------- */
  const dropSelector = '.shot-card, .shelf-media, main .diagram-frame, main .big-email, main .btn';
  let highlightedDrops = [];
  function showDropTargets(on) {
    highlightedDrops.forEach((el) => el.classList.remove('companion-drop-glow'));
    highlightedDrops = [];
    if (!on) return;
    [...document.querySelectorAll(dropSelector)].forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 64 && r.height > 22 && r.top > 72 && r.top < innerHeight - 40) {
        el.classList.add('companion-drop-glow');
        highlightedDrops.push(el);
      }
    });
  }

  function releaseDrag() {
    const old = drag; drag = null;
    showDropTargets(false);
    if (old && hit.hasPointerCapture(old.id)) hit.releasePointerCapture(old.id);
    hit.style.removeProperty('cursor');
    return old;
  }

  function dropAnchor(x, y) {
    const copy = copyRects();
    return [...document.querySelectorAll(dropSelector)].map((element) => {
      const r = element.getBoundingClientRect();
      const hang = element.matches('.btn');
      const grip = clamp(x, r.left + 26, r.right - 26);
      const px = hang ? grip - 30.2 : grip;
      const py = hang ? r.bottom + 75.8 : r.top + 10;
      return { element, x: px, y: py, hang, offset: px - r.left, distance: Math.hypot(x - px, y - py), rect: r };
    })
      .filter((a) => a.rect.width > 64 && a.rect.height > 22 && a.rect.top > 85 && a.rect.top < innerHeight - 50 && a.distance < 170 && Number(getComputedStyle(a.element).opacity) > 0.92)
      .filter((a) => !copy.some((c) => c.width && c.height && c.right > a.x - 28 && c.left < a.x + 28 && c.bottom > a.y - 78 && c.top < a.y - 6))
      .sort((a, b) => a.distance - b.distance)[0];
  }

  function returnFromToss(side = 0) {
    const n = navRect();
    const y = side ? (side < 0 ? -n.top - 20 : innerHeight - n.top + 94) : drawn.y;
    const x = side ? clamp(drawn.x, -80, 20) : drawn.x;
    toss = null;
    actor.dataset.anchor = '';
    beginTrip(wanted, choose(simNow, true, wanted, y, Boolean(side)), y, x);
    wake();
  }

  function animateToss(now) {
    clearProps();
    const n = navRect(), center = n.right - 22;
    if (toss.stage === 'flight') {
      const q = Math.min(1, (now - toss.start) / toss.duration), p = ease(q), arc = Math.sin(q * Math.PI);
      paint(mix(toss.from.y, toss.to.y, p) - toss.lift * arc - n.top, mix(toss.from.x, toss.to.x, p) - center, toss.angle * arc, 1, 1, q < 0.15 ? 'release' : q < 0.55 ? 'launch' : q < 0.85 ? 'land' : 'recover');
      if (q === 1) {
        toss.stage = 'perch'; toss.start = now;
        if (toss.anchor) {
          dipElement(toss.anchor.element);
          actor.dataset.action = 'drop-perch';
          actor.dataset.anchor = toss.anchor.element.matches('.btn') ? 'button' : toss.anchor.element.matches('.shelf-media,.shot-card') ? 'card' : 'frame';
        } else {
          actor.dataset.action = 'tumble';
          actor.dataset.anchor = 'miss';
          spawnSparkles(3, '#ffcd85');
        }
      }
    } else {
      let x = toss.to.x, y = toss.to.y;
      if (toss.anchor) {
        const r = toss.anchor.element.getBoundingClientRect();
        x = r.left + clamp(toss.anchor.offset, toss.anchor.hang ? -6.2 : 24, r.width - (toss.anchor.hang ? 54.2 : 24));
        y = toss.anchor.hang ? r.bottom + 75.8 : r.top + 10;
        const elapsed = now - toss.start;
        const perchedPose = toss.anchor.hang ? 'grab' : elapsed < 200 ? 'recover' : 'sit-dangle';
        paint(y - n.top, x - center, Math.sin(elapsed / 700) * 1.2, 1, 1, perchedPose, perchedPose === 'sit-dangle' ? -16 : 0);
        const side = y < 22 ? -1 : y - 78 > innerHeight ? 1 : 0;
        if (side || elapsed > 12000) returnFromToss(side);
      } else {
        const elapsed = now - toss.start;
        paint(y - n.top, x - center, 0, 1, 1, elapsed < 520 ? 'ouch' : 'recover');
        if (elapsed > 860) returnFromToss(0);
      }
    }
  }

  function describeControls() {
    hit.title = motion.matches ? 'Click or press Space to say hello.' : 'Click to play. Drag to pick him up and drop him onto any card or button.';
  }
  describeControls();
  motion.addEventListener('change', describeControls);

  hit.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || motion.matches || !desktop.matches || hit.disabled) return;
    const n = navRect();
    drag = {
      id: event.pointerId, originX: event.clientX, originY: event.clientY,
      fromX: n.right - 22 + drawn.x, fromY: n.top + drawn.y,
      x: n.right - 22 + drawn.x, y: n.top + drawn.y, angle: 0, active: false,
      samples: [{ x: event.clientX, y: event.clientY, time: performance.now() }],
    };
  });

  addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.originX, dy = event.clientY - drag.originY;
    if (!drag.active && Math.hypot(dx, dy) > 6) {
      drag.active = true; hit.setPointerCapture(drag.id);
      cancelTrip('drag'); stageVisit = null; delete actor.dataset.stage;
      toss = null; balloonRide = null; idleScene = null; reaction = null;
      clearProps(); clearFx(); clearImpact(); clearTimeout(idleTimer);
      showDropTargets(true);
      actor.dataset.action = 'drag'; hit.style.cursor = 'grabbing';
      status.textContent = 'Picked up. Release over a card, diagram, or button to perch him there.';
    }
    if (!drag.active) return;
    event.preventDefault();
    drag.x = clamp(drag.fromX + dx, -70, innerWidth + 70);
    drag.y = clamp(drag.fromY + dy, 20, innerHeight + 90);
    drag.angle = clamp(dx * 0.025, -9, 9);
    const now = performance.now();
    drag.samples.push({ x: event.clientX, y: event.clientY, time: now });
    drag.samples = drag.samples.filter((sample) => now - sample.time < 120);
    wake();
  }, { passive: false });

  addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const old = releaseDrag();
    if (!old.active) return;
    event.preventDefault();
    suppressClickUntil = performance.now() + 600;
    const first = old.samples[0], last = old.samples[old.samples.length - 1], dt = Math.max(16, last.time - first.time);
    const damping = clamp(1 - (performance.now() - last.time) / 100, 0, 1);
    const vx = clamp((last.x - first.x) / dt, -1.1, 1.1) * damping, vy = clamp((last.y - first.y) / dt, -0.9, 0.9) * damping, strength = Math.hypot(vx, vy);
    const x = clamp(old.x + vx * 190, -45, innerWidth + 45), y = clamp(old.y + vy * 150 + Math.min(30, strength * 25), 90, innerHeight + 94);
    const anchor = dropAnchor(x, y);
    toss = { from: { x: old.x, y: old.y }, to: anchor ? { x: anchor.x, y: anchor.y } : { x, y }, anchor, start: simNow, duration: 480, lift: 12 + Math.min(25, strength * 20), angle: clamp(vx * 12, -12, 12), stage: 'flight' };
    actor.dataset.action = 'toss';
    status.textContent = anchor?.hang ? 'He grabs the button edge and hangs out.' : anchor ? 'He lands and hangs out there as you scroll.' : 'Ouch! He tumbles and hops back.';
    idleDeadline = simNow + 4500;
    wake();
    scheduleIdle();
  }, { passive: false });

  function cancelPickup() {
    const old = releaseDrag();
    if (old?.active) {
      suppressClickUntil = performance.now() + 600;
      idleDeadline = simNow + 3500;
      if (motion.matches || !desktop.matches) settle(); else { hurry(wanted); scheduleIdle(); }
    }
  }
  addEventListener('pointercancel', cancelPickup);
  hit.addEventListener('lostpointercapture', () => { if (drag?.active) cancelPickup(); });
  addEventListener('blur', cancelPickup);

  hit.addEventListener('click', (event) => {
    event.stopPropagation();
    const now = performance.now();
    if (now < suppressClickUntil) { event.preventDefault(); return; }
    if (now - lastClick < 700) return;
    lastClick = now;
    const choices = ['swat', 'kick', 'dodge', 'recoil', 'backflip', 'juggle', 'wave', 'moonwalk', 'confetti-pop'].filter((name) => name !== lastReaction);
    const name = choices[Math.floor(Math.random() * choices.length)];
    lastReaction = name;
    const box = hit.getBoundingClientRect(), facing = event.detail && event.clientX > box.left + box.width / 2 ? -1 : 1;
    const attack = ['swat', 'kick'].includes(name) && !trip && !stageVisit;
    const point = { x: event.detail ? event.clientX : box.left + box.width / 2 - 14, y: event.detail ? event.clientY : box.top + box.height * 0.35 };
    status.textContent = { swat: 'Playful swat.', kick: 'Kung-fu kick.', dodge: 'Smooth sidestep.', recoil: 'Surprised hop!', backflip: 'Midair backflip!', juggle: 'Orb juggling trick!', wave: 'Friendly wave!', moonwalk: 'Smooth moonwalk slide!', 'confetti-pop': 'Party popper burst!' }[name];
    clearImpact();
    if (motion.matches) {
      if (attack) strikeImpact(point, -facing, false);
      pose('wave'); setTimeout(() => pose('rest'), 700); return;
    }
    idleScene = null;
    idleDeadline = simNow + 3500;
    const duration = name === 'juggle' ? 2100 : name === 'moonwalk' ? 1650 : name === 'confetti-pop' ? 1450 : name === 'backflip' ? 880 : 680;
    reaction = { name: trip || stageVisit ? 'recoil' : name, start: simNow, duration, facing };
    if (name === 'backflip' || name === 'wave') spawnSparkles(3);
    if (name === 'moonwalk') spawnSparkles(2, '#7fe0b0');
    if (name === 'confetti-pop') spawnConfettiBurst(16);
    if (attack) impactTimer = setTimeout(() => strikeImpact(point, -facing, hover.matches && event.detail > 0 && event.pointerType !== 'touch'), 120);
    actor.dataset.reaction = name;
    wake();
    scheduleIdle();
  });

  let lookTime = 0;
  addEventListener('pointermove', (event) => {
    if (!hover.matches || motion.matches || !desktop.matches || performance.now() - lookTime < 90) return;
    lookTime = performance.now();
    const r = navRect(), x = r.right - 22, y = r.top + drawn.y - 48;
    const dx = event.clientX - x, dy = event.clientY - y;
    gaze = dy > 100 ? 'look-down' : dx < -60 ? 'look-left' : dx > 18 ? 'look-right' : 'rest';
    attentionLayer.src = cache[gaze].src;
    attentionLayer.style.transform = `translate(${dx < -60 ? -0.35 : dx > 18 ? 0.35 : 0}px,${dy > 100 ? 0.35 : dy < -95 ? -0.25 : 0}px) rotate(${dy > 100 ? 1 : dy < -95 ? -1 : dx < -60 ? -1.5 : dx > 18 ? 1.5 : 0}deg)`;
    actor.dataset.gaze = gaze;
  }, { passive: true });

  /* ---------- Public Lab & Verification API ---------- */
  function setOutlines(on) {
    debugOutlines = Boolean(on);
    document.querySelectorAll('.companion-debug-outline').forEach((el) => el.classList.remove('companion-debug-outline'));
    if (!debugOutlines) return;
    STAGES.forEach((s) => { const t = s.findTarget(); t?.element?.classList.add('companion-debug-outline'); });
  }

  window.__companionLab = {
    listMoves: () => actions.map((a) => ({ name: a.name, label: a.label, duration: a.duration })),
    listScenes: () => STAGES.map((s) => ({ id: s.id, label: s.label, section: s.section })),
    listReactions: () => [
      { name: 'swat', label: 'Swat Cursor' },
      { name: 'kick', label: 'Kung-Fu Kick' },
      { name: 'dodge', label: 'Sidestep Dodge' },
      { name: 'recoil', label: 'Surprised Hop' },
      { name: 'backflip', label: '360° Backflip' },
      { name: 'juggle', label: 'Orb Juggling' },
      { name: 'moonwalk', label: 'Smooth Moonwalk' },
      { name: 'confetti-pop', label: 'Party Popper' },
      { name: 'wave', label: 'Happy Wave' },
      { name: 'ouch', label: 'Tumble & Stars' },
      { name: 'surprise', label: 'Startled Double-Take' },
      { name: 'recover', label: 'Heroic Dust-Off' },
      { name: 'sleep', label: 'Cozy Nap (Zzz)' },
      { name: 'balloon-ride', label: 'Back-to-Top Balloon' },
    ],
    listPoses: () => [...poses],
    getState: () => ({
      action: actor.dataset.action || 'rest',
      pose: drawn.pose,
      stage: stageVisit?.id || '',
      phase: stageVisit?.phase || (trip ? 'travel' : 'rail'),
      videoTime: actor.dataset.videoTime || '',
      current, wanted, speed, paused,
    }),
    setSpeed(mult) { speed = clamp(Number(mult) || 1, 0.2, 2.5); emitState(); },
    setPaused(val) { paused = Boolean(val); lastReal = performance.now(); if (!paused) wake(); emitState(); },
    setDebugOutlines: setOutlines,
    forcePose(name) {
      forcedPose = name && cache[name] ? name : null;
      if (forcedPose) {
        cancelTrip('lab'); stageVisit = null; idleScene = null; clearProps(); clearFx();
        paint(position(current), 0, 0, 1, 1, forcedPose);
      } else settle();
      emitState();
    },
    goHome() {
      forcedPose = null;
      if (stageVisit) leaveStage(0); else hurry(wanted);
    },
    snapHome(orbIdx = 0) {
      forcedPose = null;
      cancelTrip('lab');
      stageVisit = null;
      idleScene = null;
      reaction = null;
      clearProps();
      clearFx();
      current = wanted = Math.max(0, Math.min(links.length - 1, Number(orbIdx) || 0));
      paint(position(current), 0, 0, 1, 1, 'rest');
      actor.dataset.action = 'rest';
      emitState();
    },
    playMove(name, catchup = false, targetOrb = null) {
      forcedPose = null; stageVisit = null; idleScene = null; reaction = null;
      clearProps(); clearFx();
      const found = actions.find((a) => a.name === name) || actions[0];
      const next = targetOrb !== null && Number.isFinite(Number(targetOrb)) ? Math.max(0, Math.min(links.length - 1, Number(targetOrb))) : (current + 2) % links.length;
      wanted = next;
      const act = { ...found, mode: catchup ? 'catchup' : 'normal', duration: catchup ? Math.round(found.duration * 0.5) : found.duration };
      beginTrip(next, act, drawn.y, drawn.x);
      wake();
      emitState();
    },
    playReaction(name) {
      forcedPose = null; clearFx(); clearProps();
      if (name === 'sleep') {
        cancelTrip('lab'); stageVisit = null;
        idleScene = { name: 'sleep', start: simNow, duration: 10000, lastZzz: -2000 };
        actor.dataset.action = 'sleep';
        wake(); emitState(); return;
      }
      if (name === 'balloon-ride') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.dispatchEvent(new CustomEvent('portfolio:back-to-top'));
        return;
      }
      cancelTrip('lab'); stageVisit = null;
      const duration = name === 'juggle' ? 2800 : name === 'moonwalk' ? 1850 : name === 'confetti-pop' ? 1550 : name === 'ouch' ? 1100 : name === 'backflip' ? 920 : 900;
      reaction = { name: (cache[name] || ['backflip', 'juggle', 'moonwalk', 'confetti-pop'].includes(name)) ? name : 'wave', start: simNow, duration, facing: 1 };
      if (['ouch', 'backflip', 'wave', 'surprise', 'recover'].includes(name)) spawnSparkles(3, '#ffcd85');
      if (name === 'moonwalk') spawnSparkles(2, '#7fe0b0');
      if (name === 'confetti-pop') spawnConfettiBurst(16);
      actor.dataset.action = name;
      actor.dataset.reaction = name;
      wake(); emitState();
    },
    playScene(id, { scroll = true } = {}) {
      forcedPose = null;
      const def = stageById(id);
      if (!def) return false;
      if (id === 'timeline-skate') document.querySelector('[data-exp-view="timeline"]')?.click();
      const anchor = document.querySelector(def.section);
      if (scroll && anchor) {
        const top = anchor.getBoundingClientRect().top + window.scrollY - 196;
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      }
      if (['clipvault-blaster', 'clipvault-hype', 'showtracker-popcorn', 'showtracker-vibe', 'nestor-inspect'].includes(id)) {
        const vid = anchor?.querySelector('video.shelf-loop');
        if (vid) {
          if (!vid.dataset.loaded && vid.dataset.src) {
            vid.dataset.loaded = '1';
            const s = document.createElement('source'); s.src = vid.dataset.src; s.type = 'video/mp4';
            vid.append(s); vid.load();
          }
          vid.currentTime = 0;
          vid.play?.().catch?.(() => {});
          anchor.querySelector('.shelf-media')?.classList.add('playing');
        }
      }
      requestAnimationFrame(() => startStage(def, { manual: true }));
      return true;
    },
    demoScrollCarry() {
      this.playScene('showtracker-popcorn', { scroll: true });
      setTimeout(() => window.scrollBy({ top: 320, behavior: 'smooth' }), 1800);
      setTimeout(() => window.scrollBy({ top: 440, behavior: 'smooth' }), 3700);
    },
  };

  Promise.all(Object.values(cache).map((img) => img.decode().catch(() => {}))).then(() => {
    current = wanted = Math.max(0, links.findIndex((link) => link.classList.contains('active')));
    actor.classList.add('ready');
    actor.dataset.action = 'rest';
    hit.disabled = !desktop.matches || innerHeight < 461;
    paint(position(current));

    if (!desktop.matches || motion.matches || snapshotMode) {
      if (desktop.matches && (motion.matches || snapshotMode)) {
        actor.classList.add('ready');
        paint(position(current), 0, 0, 1, 1, 'rest');
      }
      return;
    }

    wake();
    if (!labParam && !reviewAction && scrollY < 160 && !heroGreeted) {
      heroGreeted = true;
      setTimeout(() => {
        if (scrollY < 160 && !drag && !trip && !stageVisit) startStage(stageById('hero-welcome'));
        else scheduleIdle(600);
      }, 950);
    } else {
      scheduleIdle(1200);
    }
  });
})();
