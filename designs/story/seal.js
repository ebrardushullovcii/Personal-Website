// The car for the last stretch: a BYD Seal U, seen from the side. Drawn in a space of 1780 by 650 units, about 2.6 mm each,
// facing left like the measurements it was drawn from; the page turns it round. The paint is five custom properties.
import { back, line, n, shape } from "./lines.js";

/* ---------- the lines everything else hangs on ---------- */
const NOSE = [[18, 480], [15, 462], [15, 445], [16, 428], [17, 400], [17, 362], [16, 345], [18, 328], [24, 314], [40, 300], [58, 287], [78, 275]];
const HOOD = [[78, 275], [100, 264], [120, 254], [150, 243], [200, 227], [240, 217], [280, 210], [320, 204], [360, 199.5], [400, 196], [440, 193], [475, 192], [506, 194]];
const HOOD_CUT = [[214, 256], [260, 250], [300, 246], [350, 241], [400, 238], [450, 235.5], [500, 234], [537, 231]];
const PILLAR = [[512, 193], [560, 163], [600, 138], [640, 115], [700, 82], [740, 62.5], [780, 44], [820, 30], [860, 21.5], [900, 16.5], [950, 13], [1000, 11.5], [1050, 11.2], [1100, 12], [1200, 15.5], [1300, 22], [1400, 31], [1450, 36.5], [1482, 38], [1520, 42.5], [1560, 49], [1612, 57.5]];
const SCREEN = [[497, 190], [540, 164], [600, 128], [640, 105], [700, 74], [740, 54], [760, 44.5], [780, 37], [800, 30.5], [820, 25]];
const TRIM_TOP = [[546, 194], [590, 163], [640, 131], [700, 98], [760, 68], [800, 52.5], [840, 43], [880, 36], [920, 32.5], [990, 30.5], [1050, 30.5], [1100, 31.5], [1200, 37.5], [1300, 46], [1350, 53], [1400, 61], [1425, 66.5], [1445, 75], [1470, 92], [1489, 108]];
const TRIM_LOW = [[1480, 126.5], [1440, 135], [1400, 143], [1360, 151], [1320, 157], [1280, 163.5], [1200, 168], [1100, 174], [1000, 178.5], [900, 184], [800, 188], [700, 193], [620, 197.5], [546, 195]];
const GLASS_TOP = [[566, 188], [600, 167], [655, 134.5], [700, 109], [760, 79], [800, 64], [850, 51], [900, 43.5], [950, 40], [1000, 38.5], [1050, 39], [1100, 41], [1200, 47], [1300, 55], [1350, 63], [1400, 73], [1422, 81], [1442, 98], [1464, 121]];
const GLASS_LOW = [[1456, 126], [1420, 133], [1360, 146], [1320, 152.5], [1280, 158.5], [1200, 163], [1100, 168], [1000, 173], [900, 178.5], [800, 183], [700, 188], [640, 191], [566, 191]];
const WINDOW = shape([[640, 143.5], [672, 126], [700, 111], [760, 81.5], [800, 66.5], [850, 53.5], [900, 46], [962, 41.5]], [[962, 41.5], [950, 95], [933, 175.5]], [[933, 175.5], [800, 182], [700, 187], [650, 189]]);
const ARCH_FRONT = [[172, 483], [176, 460], [184, 428], [197, 392], [215, 360], [240, 333], [275, 316], [315, 306], [358, 302], [400, 306], [440, 318], [480, 341], [508, 373], [528, 415], [538, 455], [541, 489]];
const WELL_FRONT = [[198, 483], [201, 448], [216, 404], [242, 368], [280, 342], [318, 331], [358, 328], [400, 334], [440, 352], [475, 384], [498, 420], [510, 455], [516, 490]];
const ARCH_REAR = [[1236, 490], [1238, 465], [1246, 428], [1262, 390], [1285, 357], [1310, 335], [1340, 320], [1367, 313], [1412, 306], [1456, 309.5], [1500, 321], [1540, 342], [1572, 382], [1590, 420], [1598, 450], [1602, 470]];
const WELL_REAR = [[1260, 490], [1264, 450], [1278, 410], [1302, 375], [1335, 350], [1372, 337], [1412, 334], [1450, 337], [1488, 349], [1522, 370], [1550, 402], [1568, 440], [1576, 473]];
const SILL = [[541, 489], [556, 487], [600, 479], [640, 473], [760, 472], [900, 471.5], [1130, 473], [1170, 482], [1200, 491], [1236, 490]];
const DOOR_FRONT = [[546, 195], [540, 214], [537, 233], [535.5, 270], [535, 310], [537, 350], [540, 400], [546, 450], [553, 500], [555, 531]];
const DOOR_MID = [[996, 31], [990, 60], [980, 110], [972, 165], [968, 190], [963, 220], [958, 260], [955, 300], [953, 380], [954, 470], [954, 535]];
const DOOR_REAR = [[1360, 151], [1385, 170], [1400, 182], [1409, 193], [1411, 201], [1407, 222], [1395, 250], [1380, 285], [1367, 313]];
const TAIL = [[1528, 77], [1560, 97], [1600, 121], [1655, 149], [1686, 156]];
const TAILGATE = [[1686, 156], [1710, 165], [1728, 174], [1741, 184], [1741, 194], [1738, 207], [1749, 234], [1746, 250], [1755, 262], [1760, 285], [1759, 310], [1754, 332], [1752, 370], [1754, 400], [1763, 409], [1766, 420], [1765, 453]];
const CREASE = [[400, 243], [470, 238], [537, 232.5], [620, 229], [700, 226], [800, 223], [960, 219], [1080, 216], [1200, 213.5], [1240, 211], [1300, 205], [1360, 200], [1411, 197], [1500, 192.5], [1560, 192.5], [1620, 195], [1690, 199.5]];

/* ---------- panels ---------- */
const SIDE = shape(HOOD_CUT, back(DOOR_FRONT.slice(0, 3)), back(TRIM_LOW.slice(3)), DOOR_REAR, back(ARCH_REAR.slice(0, 8)), back(SILL), back(ARCH_FRONT), NOSE);
const REAR = shape(back(TRIM_LOW.slice(0, 4)), [[1480, 126.5], [1494, 123], [1496, 117.5], [1489, 108], [1470, 92], [1456, 84]], [[1456, 84], [1490, 79.5], [1528, 77]], TAIL, TAILGATE, back(ARCH_REAR.slice(7)), back(DOOR_REAR));
const ROOF = shape(PILLAR, [[1612, 57.5], [1560, 66], [1528, 72], [1456, 84]], back(TRIM_TOP.slice(0, 18)));
const BONNET = shape(HOOD, [[506, 194], [546, 195]], DOOR_FRONT.slice(0, 3), back(HOOD_CUT), [[214, 256], [190, 254.5], [150, 257], [110, 265], [78, 275]]);
const TRIM = shape(TRIM_TOP, [[1489, 108], [1496, 117.5], [1494, 123], [1480, 126.5]], TRIM_LOW);
const GLASS = shape(GLASS_TOP, [[1464, 121], [1462, 124.5], [1456, 126]], GLASS_LOW);

const stop = (at, colour, alpha = 1) => `<stop offset="${at}" style="stop-color:${colour}"${alpha < 1 ? ` stop-opacity="${alpha}"` : ""}/>`;
const paint = (index) => `var(--p${index})`;
const across = (id, x1, y1, x2, y2, stops, turn = "") => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${turn ? ` gradientTransform="${turn}"` : ""}>${stops.join("")}</linearGradient>`;

const handle = (dx, dy) => `<g transform="translate(${dx} ${dy})"><path d="M-46 4C-44-4-34-9-20-13 0-18 20-16 36-9 45-6 47-4 47-1 44 6 40 10 32 12 18 16-6 18-26 15-38 13-46 10-46 4Z" fill="${paint(4)}"/><path d="M-22 12C-14 5 20 5 28 9 20 20-8 22-22 12Z" fill="${paint(2)}"/><path d="M-45 3C-34-6 0-13 44-3 42 4 34 7 20 8-4 10-30 11-45 3Z" fill="url(#s-handle)"/></g>`;

export const shell = () => `<svg class="seal-shell" viewBox="0 0 1780 650" width="1780" height="650" aria-hidden="true"><defs>
  ${across("s-side", 900, 186, 900, 476, [stop(0, paint(2)), stop(0.05, paint(1)), stop(0.1, paint(0)), stop(0.128, paint(1)), stop(0.132, paint(4)), stop(0.17, paint(3)), stop(0.215, paint(1)), stop(0.27, paint(1)), stop(0.38, paint(2)), stop(0.6, paint(3)), stop(0.72, paint(2)), stop(0.84, paint(1)), stop(0.9, paint(2)), stop(0.97, paint(4)), stop(1, paint(4))], "rotate(-1.9 900 330)")}
  ${across("s-rear", 1560, 110, 1560, 470, [stop(0, paint(2)), stop(0.16, paint(2)), stop(0.215, paint(1)), stop(0.232, paint(2)), stop(0.236, paint(4)), stop(0.275, paint(3)), stop(0.32, paint(1)), stop(0.5, paint(2)), stop(0.7, paint(3)), stop(0.92, paint(3)), stop(1, paint(4))])}
  ${across("s-roof", 1050, 10, 1050, 46, [stop(0, paint(4)), stop(0.3, paint(3)), stop(1, paint(1))])}
  ${across("s-pillar", 640, 70, 700, 176, [stop(0, paint(0)), stop(0.32, paint(1)), stop(0.62, paint(2)), stop(1, paint(3), 0)])}
  ${across("s-bonnet", 330, 196, 338, 256, [stop(0, paint(0)), stop(0.16, paint(1)), stop(0.45, paint(2)), stop(0.72, paint(1)), stop(1, paint(3))])}
  ${across("s-nose", 16, 0, 230, 0, [stop(0, paint(3), 0.75), stop(0.1, paint(2), 0.5), stop(0.5, paint(1), 0.62), stop(1, paint(1), 0)])}
  ${across("s-chin", 0, 330, 0, 480, [stop(0, paint(3), 0), stop(0.5, paint(3), 0.55), stop(1, paint(4), 0.8)])}
  ${across("s-end", 1640, 0, 1766, 0, [stop(0, paint(4), 0), stop(0.62, paint(4), 0.6), stop(0.86, paint(2), 0.35), stop(1, paint(0), 0.7)])}
  ${across("s-lower", 0, 300, 0, 400, [stop(0, paint(4), 0.62), stop(0.6, paint(4), 0.26), stop(1, paint(4), 0)])}
  ${across("s-trim", 0, 30, 0, 200, [stop(0, "#fdfdfb"), stop(0.12, "#c9cdd3"), stop(0.4, "#8d949e"), stop(0.62, "#b9bfc7"), stop(0.8, "#f6f6f2"), stop(1, "#d6d9dc")])}
  ${across("s-rail", 0, 0, 0, 40, [stop(0, "#ffffff"), stop(0.4, "#d4d7da"), stop(1, "#8b929b")])}
  ${across("s-plastic", 0, 300, 0, 540, [stop(0, "#4a525d"), stop(0.25, "#333942"), stop(0.8, "#23272e"), stop(1, "#15181d")])}
  ${across("s-tint", 1140, 40, 1160, 172, [stop(0, "#39414c"), stop(0.5, "#262c35"), stop(1, "#171a20")])}
  ${across("s-gleam", 700, 50, 900, 190, [stop(0, "#dfe9f6", 0.5), stop(0.45, "#dfe9f6", 0.1), stop(1, "#dfe9f6", 0.02)])}
  ${across("s-screen", 520, 190, 800, 30, [stop(0, "#5f6b78", 0.9), stop(0.6, "#8c99a6", 0.85), stop(1, "#3b434d", 0.95)])}
  ${across("s-lamp", 60, 260, 190, 306, [stop(0, "#6f7a86"), stop(0.5, "#2d333b"), stop(1, "#13161a")])}
  ${across("s-handle", 0, -12, 0, 10, [stop(0, paint(3)), stop(0.35, paint(0)), stop(0.7, paint(2)), stop(1, paint(3))])}
  ${across("s-strip", 581, 486, 581, 498, [stop(0, "#e9ecef"), stop(0.5, "#aab0b8"), stop(1, "#5d646e")])}
  ${across("s-edge", 170, 0, 545, 0, [stop(0, "#aeb8c4", 0.95), stop(0.55, "#98a2af", 0.7), stop(1, "#98a2af", 0)])}${across("s-edge-2", 1236, 0, 1602, 0, [stop(0, "#98a2af", 0), stop(0.45, "#98a2af", 0.6), stop(1, "#aeb8c4", 0.7)])}
  <filter id="s-soft" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="s-glow" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="7"/></filter>
  <clipPath id="s-cut"><path d="${SIDE}"/><path d="${REAR}"/></clipPath>
  <clipPath id="s-lens"><path d="${shape([[52, 303], [76, 281], [112, 266], [150, 258], [190, 255], [213, 256.5]], [[213, 256.5], [195, 268], [170, 286], [146, 299]], [[146, 299], [100, 302.5], [60, 305]])}"/></clipPath>
</defs>
  <path d="${shape([[198, 470], [198, 533], [201, 558]], [[201, 558], [175, 555], [145, 542], [128, 526]], [[128, 526], [75, 523]], [[75, 523], [50, 513], [30, 500], [18, 488], [18, 474]])}" fill="url(#s-plastic)"/>
  <path d="${shape([[1560, 470], [1602, 466], [1765, 450]], [[1765, 450], [1764, 464], [1755, 476], [1742, 487], [1725, 494], [1700, 500]], [[1700, 500], [1640, 511], [1576, 521]], [[1576, 517], [1560, 517]])}" fill="url(#s-plastic)"/>
  <path d="${SIDE}" fill="url(#s-side)"/><path d="${REAR}" fill="url(#s-rear)"/>
  <g clip-path="url(#s-cut)">
    <path d="M0 240H230V500H0Z" fill="url(#s-nose)"/><path d="M0 330H180V490H0Z" fill="url(#s-chin)"/><path d="M1630 150H1780V480H1630Z" fill="url(#s-end)"/>
    <path d="M536 318C620 312 760 306 960 301.500 1060 299 1150 299 1180 301 1215 306 1232 330 1240 372L1240 410H540Z" fill="url(#s-lower)" transform="translate(0 0)"/>
    <path d="${line(CREASE)}L1690 214C1600 208 1500 206 1411 212 1300 222 1200 229 960 236 800 241 640 246 537 250 480 252 430 250 400 248Z" fill="${paint(4)}" opacity=".5" filter="url(#s-soft)"/>
    <path d="${line(CREASE.map(([x, y]) => [x, y - 9]))}" fill="none" stroke="${paint(0)}" stroke-width="9" opacity=".55" filter="url(#s-soft)"/>
    <path d="${line(CREASE)}" fill="none" stroke="${paint(4)}" stroke-width="2.200" opacity=".8"/>
    <path d="M560 440C700 428 860 424 952 424M957 424C1060 424 1150 428 1212 438" fill="none" stroke="${paint(0)}" stroke-width="13" opacity=".5" filter="url(#s-soft)"/>
    <path d="${line(ARCH_FRONT.map(([x, y]) => [358 + (x - 358) * 1.13, 501 + (y - 501) * 1.115]))}L541 489${line(back(ARCH_FRONT)).slice(1).replace(/^[\d. ]+/, "")}Z" fill="${paint(4)}" opacity=".45"/>
    <path d="${line(ARCH_REAR.map(([x, y]) => [1418 + (x - 1418) * 1.13, 501 + (y - 501) * 1.115]))}L1602 470${line(back(ARCH_REAR)).slice(1).replace(/^[\d. ]+/, "")}Z" fill="${paint(4)}" opacity=".45"/>
    <path d="M196 268C240 262 300 262 330 268 300 280 262 294 236 318 224 300 210 288 196 282Z" fill="${paint(0)}" opacity=".55" filter="url(#s-soft)"/>
    <path d="M1682 409C1688 392 1695 372 1698 362 1702 344 1706 326 1718 307 1726 302 1738 301 1745 300 1741 318 1737 338 1732 352 1738 370 1748 384 1752 392L1752 422 1694 427Z" fill="${paint(3)}" opacity=".75"/><path d="M1682 409C1690 388 1697 366 1700 350 1704 332 1708 318 1718 307" fill="none" stroke="${paint(0)}" stroke-width="2.200" opacity=".8"/>
  </g>
  <path d="${shape(SCREEN, back(PILLAR.slice(0, 8)))}" fill="url(#s-screen)"/>
  <path d="${ROOF}" fill="url(#s-roof)"/><path d="${shape(PILLAR.slice(0, 11), back(TRIM_TOP.slice(0, 9)))}" fill="url(#s-pillar)"/>
  <path d="${line(PILLAR.slice(0, 9))}" fill="none" stroke="${paint(0)}" stroke-width="2" opacity=".7"/>
  <path d="${BONNET}" fill="url(#s-bonnet)"/><path d="${line(HOOD)}" fill="none" stroke="${paint(0)}" stroke-width="2.600" opacity=".85"/>
  <path d="${line(HOOD_CUT)}" fill="none" stroke="#0a0c10" stroke-width="3"/>
  <path d="M476 193C480 188 486 185 490 187L494 191 508 190 506 195Z" fill="#101318"/>
  <path d="${shape([[1427, 22], [1437, 16], [1449, 12], [1463, 13]], [[1463, 13], [1460, 22], [1461, 32]], [[1461, 32], [1440, 28]])}" fill="${paint(3)}"/>
  <path d="${shape([[812, 31], [835, 17], [860, 11], [900, 6], [950, 3], [1000, 2], [1050, 1.5], [1100, 3], [1200, 8], [1300, 14.5], [1400, 23.5], [1450, 31], [1477, 38]], [[1477, 38], [1445, 35], [1400, 29], [1300, 19.5], [1200, 13], [1100, 8.5], [1050, 7.5], [1000, 7.5], [950, 9], [900, 12.5], [860, 18], [838, 23], [820, 31]])}" fill="url(#s-rail)"/><path d="${line([[840, 22.5], [900, 13], [1000, 8.2], [1100, 9.2], [1200, 13.5], [1300, 20], [1400, 29.5], [1450, 36]])}" fill="none" stroke="#2a3038" stroke-width="1.600" opacity=".7"/>
  <path d="${shape([[1456, 85], [1490, 79], [1528, 72], [1560, 66], [1590, 61.5], [1610, 59]], [[1610, 59], [1613, 61], [1609, 69], [1600, 72], [1582, 73], [1576, 78]], [[1576, 78], [1583, 88], [1600, 104], [1625, 124], [1650, 141], [1686, 156]], [[1686, 156], [1655, 149.5], [1600, 121], [1560, 97.5], [1530, 78.5]], [[1530, 78.5], [1462, 90]])}" fill="#0b0c10"/><path d="M1601 64l9-1.500-1 4-9 1.500z" fill="#f0453a"/><path d="${line([[1600, 100], [1625, 122], [1650, 139]])}" fill="none" stroke="#7d8794" stroke-width="2" opacity=".6"/>
  <path d="M1667 142l7-10q5-2 9 3l-5 11q-3 3-6 1z" fill="#0b0c10"/>
  <path d="${TRIM}${GLASS}" fill="url(#s-trim)" fill-rule="evenodd"/>
  <path d="${GLASS}${WINDOW}" fill="#0b0d11" fill-rule="evenodd"/>
  <path d="${shape([[968, 41], [993, 39]], [[993, 39], [984, 90], [972, 174]], [[972, 174], [939, 176]], [[939, 176], [955, 100], [968, 41]])}" fill="#1b1f26"/><path d="${shape([[1001, 39], [1022, 39.5]], [[1022, 39.5], [1010, 172]], [[1010, 172], [977, 173.5]], [[977, 173.5], [990, 95], [1001, 39]])}" fill="#1e222a"/>
  <path d="${shape([[1028, 41], [1100, 43], [1200, 49], [1265, 54]], [[1265, 54], [1279, 78], [1288, 103]], [[1288, 103], [1285, 156]], [[1285, 156], [1200, 161], [1100, 166], [1015, 170.5]], [[1015, 170.5], [1028, 41]])}" fill="url(#s-tint)"/><path d="M1030 81C1100 78 1180 82 1240 89 1250 100 1256 112 1255 126L1250 159 1040 168C1026 160 1021 148 1021 138Z" fill="#cfdcec" opacity=".09"/>
  <path d="${shape([[1313, 58], [1350, 65], [1400, 75], [1420, 83], [1440, 100], [1458, 121]], [[1458, 121], [1420, 131], [1365, 143]], [[1365, 143], [1313, 58]])}" fill="url(#s-tint)"/><path d="M1356 102C1374 104 1388 114 1392 128 1374 128 1362 118 1356 102Z" fill="#cfdcec" opacity=".12"/>
  <path d="M1267 53C1276 68 1286 90 1290 102L1286 157" fill="none" stroke="#dfe3e7" stroke-width="3.200"/>
  <path d="${WINDOW}" fill="url(#s-gleam)"/><path d="M742 184 838 58 866 52 776 182Z" fill="#fff" opacity=".1"/><path d="M800 181 890 48 902 46.500 816 180Z" fill="#fff" opacity=".07"/>
  <g fill="none" stroke="#0a0c10" stroke-width="3"><path d="${line(DOOR_FRONT)}"/><path d="${line(DOOR_MID)}"/><path d="${line([[1306, 47], [1332, 98], [1360, 151]], DOOR_REAR)}"/></g>
  <g fill="none" stroke="${paint(0)}" stroke-width="1.400" opacity=".7"><path d="${line(DOOR_FRONT.slice(2).map(([x, y]) => [x + 2.4, y]))}"/><path d="${line(DOOR_MID.slice(4).map(([x, y]) => [x + 2.4, y]))}"/><path d="${line(DOOR_REAR.map(([x, y]) => [x + 2.4, y]))}"/></g>
  <g fill="none" stroke="#1b2430" stroke-width="1.800" opacity=".8"><path d="M184 281 241 332"/><path d="${line([[1594, 239], [1580, 265], [1560, 300], [1539, 341]])}"/><circle cx="1515" cy="245" r="37.500"/></g><path d="M1479 236A37.500 37.500 0 0 1 1538 216" fill="none" stroke="${paint(0)}" stroke-width="1.400" opacity=".8"/>
  ${handle(893, 255)}${handle(1331, 236)}
  <path d="${shape(ARCH_FRONT, back(WELL_FRONT))}" fill="url(#s-plastic)"/><path d="${line(ARCH_FRONT)}" fill="none" stroke="url(#s-edge)" stroke-width="2.800"/>
  <path d="${shape(ARCH_REAR, back(WELL_REAR))}" fill="url(#s-plastic)"/><path d="${line(ARCH_REAR)}" fill="none" stroke="url(#s-edge-2)" stroke-width="2.600"/>
  <path d="${shape([[512, 489], [541, 489]], SILL, [[1236, 490], [1262, 490]], [[1262, 490], [1258, 536]], [[1258, 536], [900, 537], [516, 533]])}" fill="url(#s-plastic)"/><path d="M541 489 556 487 600 479 640 473H1130L1170 482 1200 491" fill="none" stroke="#000" stroke-width="3" opacity=".6"/>
  <path d="M581 495C592 490 604 486.500 640 486H1130C1156 487 1172 490 1190 494.500 1174 498 1156 498.500 1130 498.500H640C610 498.500 592 497.500 581 495Z" fill="url(#s-strip)"/>
  <path d="${shape([[25, 440], [30, 460], [38, 472], [55, 476]], [[55, 476], [100, 475], [116, 471], [129, 458]], [[129, 458], [122, 451], [112, 464], [100, 467]], [[100, 467], [50, 466], [37, 456]])}" fill="#0b0c10"/><path d="M20 443 28 462 38 474.500 56 478.500H104L119 473" fill="none" stroke="${paint(1)}" stroke-width="2" opacity=".8"/>
  <path d="${shape([[25, 346], [50, 341], [80, 339], [95, 340]], [[95, 340], [102, 345], [107, 353]], [[107, 353], [80, 348], [50, 346]])}" fill="${paint(4)}" opacity=".85"/>
  <path d="${shape([[110, 366], [115, 372], [118, 386], [124, 402], [134, 432], [134, 448], [127, 458]], [[127, 458], [122, 451], [116, 432], [109, 412], [112, 390]])}" fill="#0b0c10"/><path d="M117 416l10-3M118 423l11-3M120 430l11-3M121 437l12-2M122 444l11-1" stroke="#59616c" stroke-width="1.600"/>
  <path d="${shape([[64, 381], [80, 375], [98, 371], [113, 369]], [[113, 369], [117, 383]], [[117, 383], [95, 386], [72, 385]])}" fill="#0f1115"/><path d="M64 381 84 376.500 114 373.500 116 378.500 88 381Z" fill="#eef0f1"/>
  <path d="${shape([[74, 403], [90, 397], [106, 393], [120, 391]], [[120, 391], [124, 406]], [[124, 406], [104, 409], [82, 409]])}" fill="#0f1115"/><path d="M74 403 94 399 121 396 122 401 96 403.500Z" fill="#eef0f1"/>
  <g fill="#0f1115"><path d="M19 361h9l4 4-13 2z"/><path d="M20 377h14l5 5-19 3z"/><path d="M20 393h21l6 6-27 3z"/><path d="M20 410h24l6 7-30 2z"/></g><path d="M18 367 32 365.500M20 385 39 382.500M20 401.500 47 399M20 418.500 50 417" stroke="#dfe2e5" stroke-width="2"/>
  <path d="${shape([[50, 303], [75, 281], [110, 265], [150, 257], [190, 254], [216, 256]], [[216, 256], [200, 267], [183, 280], [160, 295], [141, 309], [128, 313], [100, 318.5], [66, 323]], [[66, 323], [57, 319], [53, 314], [60, 312.5]], [[60, 312.5], [100, 309], [130, 304.5], [143, 296]], [[143, 296], [100, 302], [56, 306]])}" fill="#0c0e12"/>
  <g clip-path="url(#s-lens)"><path d="M40 250H220V310H40Z" fill="url(#s-lamp)"/><path d="M112 282h54l-6 12h-44z" fill="#c9d1da" opacity=".8"/><path d="M116 279h50" stroke="#fff" stroke-width="2.400"/><path d="M84 288.500h18" stroke="#fff" stroke-width="3"/><path d="M168 292 206 260 214 262 178 296Z" fill="#20252c"/><path d="M60 300 140 293" stroke="#e9eef4" stroke-width="2"/><path d="M80 279C110 266 150 259 196 256" stroke="#fff" stroke-width="2" opacity=".55" fill="none"/></g>
  <path class="drl" d="M61 316.500 80 312.500 104 309.500 129 305.500 131 308 124 311.500 100 315 68 319.500Z" fill="#fdfeff"/>
  <path d="${shape([[588, 173], [590, 160], [600, 147], [617, 138], [640, 133], [655, 134.5], [668, 143], [675, 154], [677, 167]], [[677, 167], [640, 169.5], [600, 172]], [[600, 172], [603, 179], [614, 184]], [[614, 184], [600, 184], [592, 180]])}" fill="url(#s-mirror)"/><defs>${across("s-mirror", 0, 132, 0, 186, [stop(0, paint(1)), stop(0.35, paint(0)), stop(0.62, paint(2)), stop(1, paint(3))])}</defs>
  <path d="M655 134.500C666 138 674 150 678 167L671 167C668 153 662 142 655 134.500Z" fill="#14171c"/><path d="M598 172C620 168 650 166 677 165.500L677 169C650 170 625 172 604 175Z" fill="#14171c"/><path d="M606 171.500C628 169 650 167.500 668 167" stroke="#c9d2dc" stroke-width="1.600" fill="none"/>
  <path d="M600 176C620 172 645 171 652 172 650 179 642 185 630 186 616 186 604 183 600 176Z" fill="${paint(2)}"/><path d="M652 172 677 169 677 178C674 186 664 190 650 196L606 191 566 192 600 186 634 187Z" fill="#0f1216"/>
  <path d="${shape([[1569, 208], [1576, 205.5], [1620, 204], [1680, 203]], [[1680, 203], [1686, 207], [1732, 205]], [[1732, 205], [1735, 217], [1743, 225], [1749, 235], [1746, 249]], [[1746, 249], [1742, 254], [1720, 255.5], [1700, 255], [1650, 251], [1615, 247], [1600, 241.5], [1584, 228]])}" fill="#0d0a0c"/>
  <path d="M1606 221h70l10 20h-62z" fill="#5a0f16" opacity=".75"/>
  <g class="tail" fill="none" stroke-linejoin="round"><path d="M1587 213.500H1672C1680 214 1683 220 1688 231 1693 241 1700 245.500 1712 246H1726" stroke="#ff2d3c" stroke-width="16" opacity=".35" filter="url(#s-glow)"/><path d="M1587 213.500H1672C1680 214 1683 220 1688 231 1693 241 1700 245.500 1712 246H1726" stroke="#ff2438" stroke-width="7"/><path d="M1702 232.500h18M1728 233.500h13M1729 246h14" stroke="#ff2438" stroke-width="6"/></g><path d="M1694 214.500 1731 210.500" stroke="#9aa4b1" stroke-width="3" opacity=".5"/>
  <path d="${shape([[1692, 427], [1712, 424.5], [1750, 421]], [[1750, 421], [1753, 415], [1758, 427], [1756, 431]], [[1756, 431], [1735, 434], [1708, 435.5]])}" fill="#7d1219"/><path d="M1690 429C1696 435 1702 438.500 1710 438.500L1762 434" fill="none" stroke="${paint(0)}" stroke-width="2" opacity=".6"/>
</svg>`;

/* what is behind the doors: the wells, the far wheels, seats and steering wheel */
export const inside = () => `<svg class="seal-inside" viewBox="0 0 1780 650" width="1780" height="650" aria-hidden="true"><defs>${across("s-cabin", 0, 40, 0, 200, [stop(0, "#566273"), stop(0.55, "#8492a4"), stop(1, "#3a4350")])}${wheelPaint}</defs>
  <path d="${shape([[470, 540], [536, 533]], [[536, 533], [530, 560], [512, 588], [480, 612], [440, 622]])}" fill="#08090c"/><path d="${shape([[1256, 536], [1310, 540]], [[1310, 540], [1330, 620]], [[1330, 620], [1290, 604], [1264, 574]])}" fill="#08090c"/>
  <path d="${shape(WELL_FRONT, [[516, 490], [516, 560], [198, 560]])}" fill="#050609"/><path d="${shape(WELL_REAR, [[1576, 473], [1562, 560], [1258, 560]])}" fill="#050609"/><path d="M198 500H1560V528H198Z" fill="#050609"/>
  <path d="${WINDOW}" fill="url(#s-cabin)"/>
  <g clip-path="url(#s-look)"><path d="M905 200C898 160 900 120 908 92 912 78 930 72 944 76L972 82V200Z" fill="#1a1e25"/><path d="M916 70C914 56 926 48 940 50L962 52 956 84 920 86Z" fill="#20252d"/><path d="M640 200 660 176C700 170 740 172 772 182L780 200Z" fill="#15181e"/></g>
  <clipPath id="s-look"><path d="${WINDOW}"/></clipPath>
</svg>`;

/* the wheel in front of him */
export const helm = () => `<svg class="seal-helm" viewBox="0 0 1780 650" width="1780" height="650" aria-hidden="true"><clipPath id="s-helm"><path d="${WINDOW}"/></clipPath><g clip-path="url(#s-helm)" fill="none" stroke-linecap="round"><path d="M716 196C708 168 716 140 738 128" stroke="#0d0f13" stroke-width="13"/><path d="M714 190C708 166 716 142 736 130" stroke="#4b545f" stroke-width="2.600"/><path d="M718 170 690 192" stroke="#0d0f13" stroke-width="10"/></g></svg>`;

/* snow lying on the roof and the bonnet; the page gives it its colour */
const lay = (points, deep) => {
  const above = points.map(([x, y], i) => [x, y - deep * Math.sin((Math.PI * Math.min(1, (i + 0.35) / (points.length - 0.4))) ** 0.9) * (0.78 + 0.22 * Math.sin(i * 2.6))]);
  return shape([points[0], ...above.slice(1, -1), points.at(-1)], back(points));
};
export const snow = () => `<svg class="seal-snow" viewBox="0 0 1780 650" width="1780" height="650" aria-hidden="true"><defs><linearGradient id="s-snow" gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="0" y2="40"><stop stop-color="currentColor"/><stop offset="1" style="stop-color:var(--shade, #a9a3c4)"/></linearGradient><linearGradient id="s-snow-2" gradientUnits="userSpaceOnUse" x1="0" y1="186" x2="0" y2="236"><stop stop-color="currentColor"/><stop offset="1" style="stop-color:var(--shade, #a9a3c4)"/></linearGradient></defs>
  <path d="${lay([[836, 20], [870, 13], [910, 8], [960, 5], [1010, 4], [1060, 4], [1110, 6], [1170, 9], [1230, 12.5], [1290, 16.5], [1350, 21.5], [1410, 27.5], [1468, 37]], 21)}" fill="url(#s-snow)"/><path d="${lay([[196, 229], [226, 221.5], [262, 214], [300, 208], [340, 202], [380, 198], [420, 195], [456, 193.5], [484, 194]], 11)}" fill="url(#s-snow-2)"/></svg>`;

/* the post it was charging at. Measured in pixels from the front of the car, like the wheels. */
export const charger = () => `<svg viewBox="-560 -170 220 180" width="220" height="180" aria-hidden="true"><defs><linearGradient id="c-post"><stop stop-color="#5b6473"/><stop offset=".3" stop-color="#2e333e"/><stop offset="1" stop-color="#15181e"/></linearGradient></defs>
  <path d="M-540 0h42v-5h-42z" fill="#14161b"/><path d="M-536-4V-128Q-536-138-526-138H-512Q-502-138-502-128V-4Z" fill="url(#c-post)" stroke="#0d0f13" stroke-width="1.400"/><rect x="-530" y="-130" width="22" height="26" rx="3" fill="#0c0e12"/><path d="M-517.500-126-524-115.500h4.600l-1.700 7.500 7.600-10.800h-4.800l2.500-7.200z" fill="#7fe0b0"/>
  <rect x="-534.500" y="-134" width="2.600" height="126" rx="1.300" fill="#7fe0b0" class="charge-light"/><path d="M-527-94h16M-527-89h11" stroke="#59616e" stroke-width="1.800"/><path d="M-502-84h7v14h-7z" fill="#14161b"/>
  <g class="cable" fill="none" stroke-linecap="round"><path d="M-497-77C-484-30-446-18-428-58-420-78-420-96-410-106" stroke="#0b0c10" stroke-width="4.600"/><path d="M-497-78C-484-32-446-20-428.500-59" stroke="#5b6473" stroke-width="1" opacity=".7"/><path d="M-415-101-404-111" stroke="#1b1e26" stroke-width="8"/></g></svg>`;

/* ---------- a wheel: 235/50 R19 on five double spokes ---------- */
const polar = (angle, radius) => [n(Math.cos((angle * Math.PI) / 180) * radius), n(-Math.sin((angle * Math.PI) / 180) * radius)];
const around = (path) => [0, 72, 144, 216, 288].map((turn) => `<g transform="rotate(${turn})">${path}</g>`).join("");
const WIDE = shape([polar(150, 20), polar(139, 32), polar(128.7, 52), polar(122, 77), polar(117.7, 105)], [polar(117.7, 105), polar(106, 107), polar(94.5, 106)], [polar(94.5, 106), polar(99, 103.5), polar(103.2, 91), polar(106.3, 68), polar(115, 38), polar(120, 26), polar(112, 17)]);
const SLIM = shape([polar(83, 30), polar(77.5, 55), polar(76, 79), polar(76, 105)], [polar(76, 105), polar(70, 107), polar(62.5, 105.5)], [polar(62.5, 105.5), polar(66.5, 92), polar(69.3, 64), polar(74, 36)]);
const VANE = shape([polar(97, 101), polar(99.5, 90), polar(105, 62), polar(107, 42)], [polar(107, 42), polar(88, 32)], [polar(88, 32), polar(80, 62), polar(79, 100)]);
const GAP = shape([polar(62, 101), polar(62, 74), polar(66, 46)], [polar(66, 46), polar(58, 34)], [polar(58, 34), polar(52, 52), polar(47, 78), polar(48, 100)]);
const wheelPaint = `<radialGradient id="w-tyre" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="145"><stop offset=".74" stop-color="#191c21"/><stop offset=".78" stop-color="#2d323a"/><stop offset=".9" stop-color="#363c45"/><stop offset=".955" stop-color="#23272d"/><stop offset="1" stop-color="#101216"/></radialGradient>
  <linearGradient id="w-alloy" gradientUnits="userSpaceOnUse" x1="0" y1="-106" x2="0" y2="-18"><stop stop-color="#d5dbe2"/><stop offset=".5" stop-color="#a3adb9"/><stop offset="1" stop-color="#7e8895"/></linearGradient>`;
export const wheel = () => `<svg viewBox="-150 -150 300 300" width="300" height="300" aria-hidden="true">
  <circle r="145" fill="url(#w-tyre)"/><circle r="129" fill="none" stroke="#4a515c" stroke-width="1.600"/><circle r="115" fill="none" stroke="#0d0f12" stroke-width="2"/>
  <g class="turns"><circle r="108.500" fill="#98a2ae"/><circle r="105.200" fill="#0a0b0e"/>${around(`<path d="${VANE}" fill="#1b1e24"/><path d="${GAP}" fill="#15181d"/><path d="${line([polar(99, 98), polar(105, 62), polar(107, 44)])}" stroke="#3d444e" stroke-width="2" fill="none"/>`)}${around(`<path d="${WIDE}" fill="url(#w-alloy)"/><path d="${SLIM}" fill="url(#w-alloy)"/><circle cx="${polar(101, 26)[0]}" cy="${polar(101, 26)[1]}" r="6.500" fill="#14171c" stroke="#3b424c" stroke-width="1.400"/>`)}<circle r="15.500" fill="#aab3be"/><circle r="12.500" fill="#0d0f13"/></g>
  <path d="M-128 -50A138 138 0 0 1 -20 -136" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>
</svg>`;
