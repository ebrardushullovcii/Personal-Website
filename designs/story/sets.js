// The sets he rides past, drawn as inline SVG on one shared ground line (the bottom edge of every viewBox).
// Parts that react to scrolling read --b, which runs from 0 to 1 while the chapter is on stage.
const S = 'fill="#15151b" stroke="#6b675f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const D = 'fill="none" stroke="#4a4741" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const A = 'fill="none" stroke="#ffb454" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const svg = (w, h, inner, cls = "") => `<svg class="set ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
const at = (from, extra = "") => `style="--at:${from}${extra ? `;${extra}` : ""}"`;

/* 2016: a call centre. Many voices, one real problem. */
export const callCentre = () => {
  const bubble = (x, y, w, h, tail, from, real = false) => `
    <g class="pop${real ? " real" : " noise"}" ${at(from)}>
      <path d="M${x + 12} ${y}H${x + w - 12}Q${x + w} ${y} ${x + w} ${y + 12}V${y + h - 12}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${tail + 16}L${tail} ${y + h + 14}L${tail + 2} ${y + h}H${x + 12}Q${x} ${y + h} ${x} ${y + h - 12}V${y + 12}Q${x} ${y} ${x + 12} ${y}Z" class="bub"/>
      ${real ? `<text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" class="hand">the real problem</text>` : `<path d="M${x + 16} ${y + 18}H${x + w - 20}M${x + 16} ${y + 31}H${x + w - 42}" class="scribble"/>`}
    </g>`;
  return svg(560, 440, `
    <path d="M96 250V440M470 250V440" ${D}/>
    <rect x="70" y="196" width="430" height="110" rx="10" ${S} opacity=".5"/>
    <path d="M90 214H480M90 232H480M90 250H480M90 268H480" stroke="#2a2830" stroke-width="2" stroke-dasharray="2 9"/>
    <rect x="40" y="318" width="480" height="16" rx="5" ${S}/>
    <path d="M70 334V440M490 334V440M70 392H490" ${S}/>
    <g><path d="M150 318l12-34h92l12 34Z" ${S}/><path d="M180 296h10M196 296h10M212 296h10M180 306h10M196 306h10M212 306h10" stroke="#8d877d" stroke-width="3" stroke-linecap="round"/>
      <g class="ring"><path d="M140 276q4-22 34-22h68q30 0 34 22l-26 4q-4-12-16-12h-52q-12 0-16 12Z" fill="#1d1c22" stroke="#ffb454" stroke-width="2.4" stroke-linejoin="round"/></g></g>
    <g><path d="M382 318v-30a34 34 0 0 1 68 0v30" ${S}/><rect x="372" y="284" width="20" height="30" rx="8" ${S}/><rect x="440" y="284" width="20" height="30" rx="8" ${S}/><path d="M382 314q2 14 24 12" ${A}/></g>
    <rect x="310" y="298" width="40" height="20" rx="3" ${S}/><path d="M318 305h24M318 311h16" stroke="#8d877d" stroke-width="2"/>
    ${bubble(20, 96, 132, 50, 118, 0.02)}${bubble(176, 40, 150, 50, 230, 0.12)}${bubble(396, 60, 138, 50, 430, 0.2)}${bubble(20, 10, 120, 48, 96, 0.28)}
    ${bubble(196, 124, 190, 58, 262, 0.46, true)}`, "set-call");
};

/* 2017: a help desk. Tickets get answered one by one. */
export const helpDesk = () => svg(520, 400, `
    <path d="M60 60H420V262H60Z" ${S} rx="8"/><path d="M60 88H420" ${D}/><circle cx="76" cy="74" r="4" fill="#ff7b72"/><circle cx="90" cy="74" r="4" fill="#ffb454"/><circle cx="104" cy="74" r="4" fill="#7fe0b0"/>
    ${[0, 1, 2, 3, 4].map((i) => `<g class="ticket" ${at((0.1 + i * 0.13).toFixed(2))}><rect x="78" y="${102 + i * 31}" width="324" height="23" rx="5" fill="#1d1d25" stroke="#3a3842"/><circle cx="94" cy="${113.5 + i * 31}" r="6" class="tick-ring"/><path d="M91 ${113.5 + i * 31}l2.500 3 5-6" class="tick"/><path d="M112 ${113.5 + i * 31}h${[150, 116, 170, 96, 134][i]}" class="line"/><rect x="356" y="${107 + i * 31}" width="34" height="13" rx="6.500" class="state"/></g>`).join("")}
    <path d="M210 262 200 292H280L270 262" ${S}/>
    <rect x="20" y="292" width="470" height="16" rx="5" ${S}/><path d="M48 308V400M462 308V400M48 360H462" ${S}/>
    <rect x="432" y="214" width="46" height="78" rx="6" ${S}/><circle cx="455" cy="232" r="4" class="led"/><path d="M444 250h22M444 260h22M444 270h22" stroke="#4a4741" stroke-width="2"/>
    <g><path d="M30 292v-26h30v26M60 272h9v12h-9" ${S}/><path class="steam" d="M38 258q-6-9 0-17t0-17M50 258q-6-9 0-17t0-17" ${D}/></g>
    <path d="M462 214q26-2 26-40" ${D}/>`, "set-desk");

/* 2019: he types, and a street of small businesses switches its lights on. */
export const street = () => {
  const shop = (x, w, h, label, icon, from) => `<g class="shop" ${at(from)} transform="translate(${x} ${400 - h})">
      <rect width="${w}" height="${h}" rx="4" ${S}/><path d="M-6 34H${w + 6}L${w - 4} 12H4Z" class="awning"/><rect x="10" y="44" width="${w - 20}" height="${h - 74}" rx="3" class="window"/>
      <g transform="translate(${w / 2} ${44 + (h - 74) / 2})" class="goods">${icon}</g><text x="${w / 2}" y="${h - 11}" text-anchor="middle" class="sign">${label}</text></g>`;
  return svg(640, 400, `
    ${shop(6, 112, 176, "TILL", '<rect x="-20" y="-6" width="40" height="24" rx="3"/><path d="M-14-6v-14h28v14M-10-13h20M-12 4h4M-2 4h4M8 4h4M-12 11h4M-2 11h4M8 11h4"/>', 0.12)}
    ${shop(132, 112, 208, "STOCK", '<rect x="-26" y="2" width="24" height="22"/><rect x="2" y="2" width="24" height="22"/><rect x="-12" y="-22" width="24" height="22"/><path d="M-14 2v8M14 2v8M0-22v8"/>', 0.26)}
    ${shop(258, 112, 164, "INVOICE", '<path d="M-16-26h32v48l-6-5-5 5-5-5-5 5-5-5-6 5ZM-9-14H9M-9-5H9M-9 4H3"/>', 0.4)}
    ${shop(384, 118, 196, "REPAIR", '<path d="M-28 12h56v-9l-8-3-8-12h-24l-8 12-8 3Z"/><circle cx="-14" cy="14" r="6"/><circle cx="14" cy="14" r="6"/><path d="M-22 26h44"/>', 0.54)}
    ${shop(516, 112, 178, "FUEL", '<rect x="-18" y="-22" width="24" height="44" rx="3"/><rect x="-13" y="-16" width="14" height="10"/><path d="M6-10h5q5 0 5 5v14q0 4 4 4t4-4v-20l-7-7"/>', 0.68)}`, "set-street");
};

/* 2021: the pass in a restaurant kitchen. The buttons grow, the noise goes away. */
export const kitchen = () => svg(620, 440, `
    <path d="M20 40H600" ${S}/><path d="M60 40V14M560 40V14" ${D}/>
    ${[96, 520].map((x) => `<g><path d="M${x} 40v34" ${D}/><path d="M${x - 24} 96q0-22 24-22t24 22Z" ${S}/><path class="heat" d="M${x - 22} 98 ${x - 46} 330H${x + 46}L${x + 22} 98Z" fill="url(#heat)"/></g>`).join("")}
    <defs><linearGradient id="heat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".34"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></linearGradient></defs>
    <path d="M200 40v22M420 40v22" ${D}/>
    <rect x="156" y="62" width="308" height="196" rx="12" ${S} stroke="#8d877d"/>
    <rect x="168" y="74" width="284" height="172" rx="6" fill="#0c0c10"/>
    ${[0, 1].map((i) => `<g transform="translate(${180 + i * 134} 86)"><rect width="126" height="148" rx="6" fill="#1a1a21" stroke="#3a3842"/><rect width="126" height="26" rx="6" fill="${i ? "#2a2030" : "#33260f"}"/><text x="10" y="18" class="kds">#${412 + i}</text>
      <path d="M10 42h74M10 56h58" stroke="#d8d2c6" stroke-width="5" stroke-linecap="round"/>
      <path class="clutter" d="M10 70h96M10 79h84M10 88h104M10 97h62M94 42h22M94 56h18" stroke="#6b675f" stroke-width="3" stroke-linecap="round"/>
      <g class="bump" style="transform-origin:63px 122px"><rect x="8" y="104" width="110" height="36" rx="7"/><path d="m52 122 8 8 15-16"/></g></g>`).join("")}
    <rect x="20" y="330" width="580" height="18" rx="4" ${S} stroke="#8d877d"/><path d="M44 348V440M576 348V440M44 396H576" ${S}/>
    <g><ellipse cx="96" cy="322" rx="40" ry="8" ${S}/><path d="M72 318q24-26 48 0" fill="#3a2416" stroke="#c87a3a" stroke-width="2"/></g>
    <g><ellipse cx="520" cy="322" rx="40" ry="8" ${S}/><path d="M498 316h44M504 309h32" stroke="#7fa36a" stroke-width="5" stroke-linecap="round"/></g>
    <g ${D}><path d="M286 330v-14h48v14"/><circle cx="310" cy="312" r="3"/></g>
    <path d="M40 110v60m-10-46q10 10 20 0M580 110v54m-9 0h18l-3 34h-12z" ${D}/>`, "set-kitchen");

/* 2023: the same platform, working. A ticket leaves the phone and lands on the kitchen screen. */
export const platform = () => svg(640, 400, `
    <g><rect x="14" y="196" width="92" height="172" rx="16" ${S} stroke="#8d877d"/><rect x="24" y="214" width="72" height="128" rx="5" fill="#0c0c10"/><path d="M34 230h34M34 242h50" stroke="#d8d2c6" stroke-width="4" stroke-linecap="round"/><rect x="34" y="256" width="52" height="30" rx="5" fill="#2a2119" stroke="#5d4526"/><rect x="34" y="306" width="52" height="24" rx="7" fill="#ffb454"/><path d="M50 318h20" stroke="#2b1a00" stroke-width="3" stroke-linecap="round"/><path d="M50 355h20" stroke="#6b675f" stroke-width="3" stroke-linecap="round"/><path d="M60 368V400" ${S}/><path d="M34 400H86" ${S}/></g>
    <path id="w1" d="M106 270C170 270 170 180 250 180" class="wire"/><path id="w2" d="M390 180C450 180 440 150 500 150" class="wire"/><path id="w3" d="M390 200C450 200 440 290 500 290" class="wire"/>
    <g><rect x="250" y="136" width="140" height="96" rx="12" ${S} stroke="#ffb454"/><path d="M250 160V208" stroke="#ffb454" stroke-width="5"/><path d="M272 168h70M272 186h96M272 204h52" stroke="#8d877d" stroke-width="4" stroke-linecap="round"/><circle cx="368" cy="156" r="5" class="led"/><path d="M320 232V400M280 400H360" ${S}/></g>
    <g><rect x="500" y="88" width="130" height="118" rx="10" ${S} stroke="#8d877d"/>${[0, 1, 2].map((i) => `<g class="pop" ${at((0.12 + i * 0.2).toFixed(2))}><rect x="${510 + i * 38}" y="100" width="34" height="94" rx="4" class="slip"/><path d="M${516 + i * 38} 116h22M${516 + i * 38} 128h16" stroke="#0c2018" stroke-width="3" stroke-linecap="round"/><path d="m${520 + i * 38} 170 5 6 9-11" stroke="#0c2018" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join("")}<path d="M565 206v28" ${S}/></g>
    <g><rect x="500" y="246" width="130" height="92" rx="10" ${S} stroke="#8d877d"/><path class="bars" d="M520 322v-20M540 322v-36M560 322v-28M580 322v-46M600 322v-58" stroke="#ffb454" stroke-width="10" stroke-linecap="round"/><path d="M565 338V400M530 400H600" ${S}/></g>
    <g class="bead"><rect x="-17" y="-9" width="34" height="18" rx="5"/></g><g class="bead two"><rect x="-17" y="-9" width="34" height="18" rx="5"/></g><g class="bead three"><rect x="-17" y="-9" width="34" height="18" rx="5"/></g>`, "set-platform");

/* now: home, charcoal and an armchair */
export const home = () => svg(560, 380, `
    <path class="lights" d="M0 60Q140 120 280 70T560 60" ${D}/>${[40, 100, 160, 220, 280, 340, 400, 460, 520].map((x, i) => `<circle cx="${x}" cy="${[78, 95, 98, 88, 76, 66, 62, 62, 62][i]}" r="6" class="bulb" ${at((i * 0.05).toFixed(2))}/>`).join("")}
    <g><path d="M70 236h130l-16 44h-98Z" ${S} stroke="#8d877d"/><ellipse cx="135" cy="236" rx="65" ry="12" fill="#1a0f0a" stroke="#8d877d" stroke-width="2"/><ellipse cx="135" cy="236" rx="50" ry="7" class="coals"/><path d="M86 230h98M96 226h78" stroke="#8d877d" stroke-width="2"/><path d="M96 280 78 380M174 280l18 100M88 330h94" ${S}/><path d="M112 226q10-9 24 0M142 225q9-8 22 1" stroke="#b0633a" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path class="steam" d="M112 210q-10-16 0-32t0-32M140 206q-10-16 0-32t0-32M166 210q-10-16 0-32t0-32" stroke="#8d877d" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></g>
    <g><rect x="420" y="250" width="96" height="130" rx="6" ${S}/><path d="M420 292h96M420 336h96" ${D}/><path d="M432 290v-28h12v28M448 290v-34h9v34M462 290l8-30 9 3-6 27M432 334v-26h16v26M456 334v-20h40v20" ${D} stroke="#8d877d"/><rect x="438" y="352" width="60" height="16" rx="8" ${D}/><circle cx="452" cy="360" r="3" fill="#7fe0b0"/><circle cx="484" cy="360" r="3" fill="#ff7b72"/></g>`, "set-home");

/* the end of the line: a mailbox */
export const mailbox = () => svg(300, 330, `
    <path d="M150 190V330M118 330H182" ${S} stroke-width="3"/>
    <path d="M60 190v-52a42 42 0 0 1 42-42h112a42 42 0 0 1 42 42v52Z" ${S} stroke="#ffb454" stroke-width="2.600"/><path d="M144 190v-52a42 42 0 0 0-84 0v52Z" fill="#0c0c10" stroke="#ffb454" stroke-width="2.600"/>
    <g class="letter"><rect x="74" y="140" width="58" height="38" rx="3" fill="#f2efe9"/><path d="m74 143 29 20 29-20" fill="none" stroke="#b9a98c" stroke-width="2.400"/></g>
    <g class="flag"><path d="M214 150v-62" stroke="#ff7b72" stroke-width="5" stroke-linecap="round"/><path d="M214 88h34v22h-34Z" fill="#ff7b72"/></g>`, "set-mail");
