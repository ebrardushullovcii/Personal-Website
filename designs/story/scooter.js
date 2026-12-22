// The electric scooter for after hours, drawn from the measurements of a real one: 10 inch wheels, sprung at both ends, motor in
// the back wheel. Only the stem is shorter, to fit him. Coordinates are those of the measurements; the page works in the units of
// his pictures (224 wide), so every group is placed and scaled by K.
import { line, n, shape } from "./lines.js";

const K = 0.165;
export const FRONT = { x: 151.4, y: 188.8 };
export const BACK = { x: FRONT.x - 546 * K, y: 189.1 };
const base = `translate(${n(FRONT.x - 643 * K, 2)} ${n(FRONT.y - 676 * K, 2)}) scale(${K})`;
const head = `translate(${n(139.75 - 511.5 * K, 2)} ${n(143.1 - 150 * K, 2)}) scale(${K})`;

const defs = `<defs>
  <linearGradient id="e-shell" x2="0" y2="1"><stop stop-color="#c3cad6"/><stop offset=".3" stop-color="#8d96a5"/><stop offset="1" stop-color="#565e6c"/></linearGradient>
  <linearGradient id="e-arm" x2="0" y2="1"><stop stop-color="#b9c1ce"/><stop offset=".45" stop-color="#868f9e"/><stop offset="1" stop-color="#5b6371"/></linearGradient>
  <linearGradient id="e-deck" x2="0" y2="1"><stop stop-color="#3a404c"/><stop offset=".48" stop-color="#4b5260"/><stop offset=".5" stop-color="#a3acbb"/><stop offset=".86" stop-color="#808998"/><stop offset=".88" stop-color="#23272f"/><stop offset="1" stop-color="#1a1d24"/></linearGradient>
  <linearGradient id="e-chamfer" gradientUnits="userSpaceOnUse" x1="430" y1="0" x2="552" y2="0"><stop stop-color="#14161c" stop-opacity="0"/><stop offset=".5" stop-color="#14161c" stop-opacity=".72"/><stop offset="1" stop-color="#14161c" stop-opacity=".5"/></linearGradient>
  <linearGradient id="e-neck" gradientUnits="userSpaceOnUse" x1="515" y1="560" x2="566" y2="590"><stop stop-color="#4b5260"/><stop offset=".22" stop-color="#b6bfcc"/><stop offset=".6" stop-color="#7a8393"/><stop offset="1" stop-color="#2b303a"/></linearGradient>
  <linearGradient id="e-stem" gradientUnits="userSpaceOnUse" x1="568" y1="470" x2="616" y2="458"><stop stop-color="#5d6574"/><stop offset=".28" stop-color="#bcc4d1"/><stop offset=".55" stop-color="#6b7382"/><stop offset="1" stop-color="#23272f"/></linearGradient>
  <linearGradient id="e-tube" gradientUnits="userSpaceOnUse" x1="482" y1="112" x2="516" y2="104"><stop stop-color="#14161b"/><stop offset=".34" stop-color="#6a7282"/><stop offset=".56" stop-color="#2b303a"/><stop offset="1" stop-color="#0c0e12"/></linearGradient>
  <linearGradient id="e-fork" gradientUnits="userSpaceOnUse" x1="604" y1="650" x2="652" y2="640"><stop stop-color="#98a1b0"/><stop offset=".45" stop-color="#7a8393"/><stop offset="1" stop-color="#2a2f39"/></linearGradient>
  <radialGradient id="e-motor"><stop stop-color="#a7b0be"/><stop offset=".7" stop-color="#7d8696"/><stop offset="1" stop-color="#4d5462"/></radialGradient>
</defs>`;

const amber = (d, width = 9) => `<path d="${d}" stroke="#8a5d1d" stroke-width="${width + 4}" stroke-linecap="round"/><path d="${d}" stroke="#ffbe5c" stroke-width="${width}" stroke-linecap="round" class="scoot-amber"/>`;

/* everything behind his hands: mudguards, deck, neck, folding joint, fork */
export const scooterBack = () => `<svg class="scoot-back" viewBox="0 0 224 204" width="224" height="204" aria-hidden="true">${defs}
  <g transform="${base}" fill="none" stroke-linejoin="round">
    <path d="M30 627 4 666 11 670C22 662 34 648 40 640Z" fill="#4b5260"/>
    <path d="${shape([[20, 599], [26, 593], [60, 591], [97, 588], [118, 591], [138, 599], [153, 610], [166, 625], [173, 638]], [[173, 638], [150, 641], [132, 648], [118, 658], [108, 662]], [[108, 662], [102, 655], [114, 646], [125, 634], [128, 620], [122, 610], [97, 603]], [[97, 603], [76, 606], [54, 616], [38, 630]], [[38, 630], [28, 632], [21, 625], [20, 599]])}" fill="url(#e-shell)"/>
    <path d="${line([[26, 596], [60, 594], [97, 591], [118, 594], [138, 602], [152, 613]])}" stroke="#eef2f8" stroke-opacity=".75" stroke-width="4"/>
    <path d="M19 600h7v26h-5l-3-4z" fill="#ff4d4d" class="scoot-tail"/>
    <path d="M137 587h18M146 588l12 22" stroke="#6a7282" stroke-width="6" stroke-linecap="round"/>
    <path d="M118 655 170 634 176 652 140 672Z" fill="#15181e"/><path d="M134 652 142 668M146 647 154 664" stroke="#5d6574" stroke-width="5"/><path d="M155 638 167 657" stroke="#ffbe5c" stroke-width="7"/>
    <path d="${shape([[168, 624], [175, 617], [196, 617], [214, 624], [236, 630], [400, 630], [545, 630]], [[545, 630], [550, 634], [544, 641], [525, 653]], [[525, 653], [512, 672], [500, 688]], [[500, 688], [350, 689], [200, 689]], [[200, 689], [196, 668], [178, 645], [168, 624]])}" fill="url(#e-deck)"/>
    <path d="M430 632H549L525 653 500 688H430Z" fill="url(#e-chamfer)"/><path d="M176 619.500H196C212 626 224 632 238 632H546" stroke="#aab3c1" stroke-width="3"/><path d="M182 636H545" stroke="#0e1014" stroke-width="3" opacity=".55"/>
    <path d="M200 662h52q12 2 12 13t-12 12h-52" stroke="#4b5260" stroke-width="3"/><path d="M218 664h12M242 664h12" stroke="#14161c" stroke-width="5"/><g fill="#14161c"><circle cx="207" cy="647" r="3"/><circle cx="229" cy="647" r="3"/><circle cx="440" cy="650" r="3"/><circle cx="478" cy="647" r="3"/><circle cx="520" cy="646" r="3"/></g>
    <path d="${shape([[72, 680], [77, 668], [90, 663]], [[90, 663], [186, 658]], [[186, 658], [197, 663], [201, 674], [197, 686], [188, 691]], [[188, 691], [92, 698]], [[92, 698], [78, 693], [72, 680]])}" fill="url(#e-arm)" stroke="#23272f" stroke-width="4"/>${amber("M84 682 124 679.500")}
    <path d="M570 548C560 590 588 616 602 634" stroke="#0e1014" stroke-width="4"/>
    <path d="${shape([[497, 631], [530, 575], [552, 538], [572, 503], [579, 480]], [[579, 480], [600, 500], [593, 535]], [[593, 535], [580, 551], [560, 588], [533, 631]])}" fill="url(#e-neck)"/><path d="M558 552l8 6" stroke="#14161c" stroke-width="7" stroke-linecap="round"/>
    <path d="M601 602C584 612 569 634 562 667L573 659C582 640 596 624 610 616Z" fill="#4b5260"/><path d="M642 592C660 591 674 597 685 602L672 609 647 609Z" fill="#5d6574"/>
    <path d="${shape([[568, 424], [592, 420]], [[592, 420], [604, 452], [617, 500], [629, 541]], [[629, 541], [595, 549]], [[595, 549], [586, 520], [578, 482], [568, 455]])}" fill="url(#e-stem)"/>
    <path d="M560 428h34v10h-34z" fill="#0e1014"/><path d="${shape([[568, 440], [558, 446], [559, 454], [572, 456]])}" fill="#8d96a5"/><path d="${shape([[588, 402], [597, 377], [600, 395], [609, 425], [612, 438], [604, 446], [594, 436]])}" fill="#8d96a5"/><circle cx="601" cy="440" r="4" fill="#14161c"/><circle cx="565" cy="449" r="3" fill="#14161c"/>
    <path d="M594 548 629 541 642 586 600 594Z" fill="#23272f"/><path d="M595 553 630 546M597 560 632 553M598 567 634 560M600 574 636 567M601 581 639 574" stroke="#77808f" stroke-width="3"/><path d="M598 547 626 541" stroke="#ffbe5c" stroke-width="3"/>
    <path d="${shape([[600, 590], [622, 580], [640, 584]], [[640, 584], [646, 604], [655, 645], [659, 674]], [[659, 674], [656, 690], [644, 698], [630, 693], [624, 680]], [[624, 680], [612, 640], [601, 610], [600, 590]])}" fill="url(#e-fork)"/>${amber("M632 640 641 675")}
  </g>
  <g transform="${head}" fill="none"><path d="M492 98 521 212" stroke="#0c0e12" stroke-width="24"/><path d="M485 100 513 212" stroke="#5d6574" stroke-width="3" opacity=".7"/></g>
</svg>`;

/* the top of the stem with its display and lamp: it passes in front of his far hand */
export const scooterFront = () => `<svg class="scoot-front" viewBox="0 0 224 204" width="224" height="204" aria-hidden="true"><g transform="${head}" fill="none" stroke-linejoin="round">
    <path d="${shape([[467, 21], [505, 10], [541, 2]], [[541, 2], [545, 20], [531, 35], [505, 43]], [[505, 43], [508, 58], [512, 70], [505, 80]], [[505, 80], [514, 112], [523, 150]], [[523, 150], [500, 156]], [[500, 156], [483, 88], [467, 21]])}" fill="url(#e-tube)"/><path d="M468 21 541 3" stroke="#8d96a5" stroke-width="3"/><path d="M476 17 524 6 526 12 478 24Z" fill="#ffcf86" class="scoot-screen"/>
    <path d="M511 114h12l3 34h-12z" fill="#1a1d24"/><path d="M521 119q7 2 7 14t-5 14z" fill="#fff4d6"/>
    <path d="M506 128C512 88 534 48 560 28" stroke="#4b5260" stroke-width="4"/><path d="M541 14 582 27" stroke="#23272f" stroke-width="8" stroke-linecap="round"/><circle cx="526" cy="25" r="13" fill="#3a404c" stroke="#77808f" stroke-width="3"/><circle cx="526" cy="25" r="5" fill="#c3cad6"/>
  </g></svg>`;

/* wheels, in the same measurements around their own centre */
const tyre = `<circle r="74" fill="#14161b"/><circle r="72" fill="none" stroke="#474e5b" stroke-width="3" opacity=".7"/><circle r="60" fill="#23272f"/>`;
const ring = `<circle r="53" fill="none" stroke="#ffbe5c" stroke-width="5"/>`;
export const wheelBack = () => `<svg viewBox="-76 -76 152 152" width="${n(152 * K)}" height="${n(152 * K)}" aria-hidden="true">${tyre}${ring}<circle r="49" fill="url(#e-motor)"/><g stroke="#3a404c" stroke-width="3" fill="none"><path d="M-17-38-10-18M30 26 16 14M-34 18-18 10"/><circle r="26"/></g><g fill="#2b303a">${[20, 92, 164, 236, 308].map((a) => `<circle cx="${n(Math.cos(a / 57.3) * 39)}" cy="${n(Math.sin(a / 57.3) * 39)}" r="4"/>`).join("")}</g><circle r="12" fill="#5b6371"/></svg>`;
export const wheelFront = () => `<svg viewBox="-76 -76 152 152" width="${n(152 * K)}" height="${n(152 * K)}" aria-hidden="true">${tyre}${ring}<circle r="49" fill="#0b0d11"/><g stroke="#8d96a5" stroke-width="5" stroke-linecap="round">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M-5-18V-47M5-18V-47"/>`).join("")}</g><circle r="20" fill="#7d8696" stroke="#3a404c" stroke-width="3"/><circle r="7" fill="#23272f"/></svg>`;

