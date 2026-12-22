// What stands on each platform: a working miniature of the thing the stop is about.
// The markup below is the finished state, so it also reads correctly without JavaScript.
import { escapeHtml, framing, loopVideo } from "../../lib/html.js";
import { personalProjects } from "../../data.js";
import { drivein, lot } from "./drivein.js";

const frame = (id, title, note, body, caption) => `<figure class="exhibit ex-${id}" data-exhibit="${id}">
      <div class="ex-bar"><i aria-hidden="true"></i><strong>${escapeHtml(title)}</strong><span>${escapeHtml(note)}</span></div>
      <div class="ex-body">${body}</div>
      ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
    </figure>`;
const run = (label, attr = "data-run") => `<button type="button" class="ex-run" ${attr}><span aria-hidden="true"></span>${escapeHtml(label)}</button>`;

/* a table scan next to an index seek, with the real difference in time */
const lane = (kind, title, time, sql, text) => `<div class="seek is-${kind}" data-lane="${kind}">
        <p class="seek-top"><strong>${title}</strong><b data-clock>${time}</b></p>
        <canvas data-dots width="300" height="132" aria-hidden="true"></canvas>
        <code>${sql}</code><p class="seek-text">${text}</p></div>`;
export const lookup = () =>
  frame(
    "lookup", "Parts lookup", "real time, sample data",
    `<div class="seeks">${lane("before", "Before", "15.0 s", "SELECT * FROM Parts", "Load every part, then search.")}${lane("after", "After", "2.0 s", "WHERE Name LIKE @term", "Search first, then load one page of matches.")}</div>${run("Search again")}`,
    "The same parts search at a repair-shop counter. Both clocks run in real time.",
  );

/* polling next to pushing */
const ticket = (no, lines) => `<li><b>#${no}</b>${lines.map((line) => `<span>${line}</span>`).join("")}</li>`;
export const orders = () =>
  frame(
    "orders", "Table to kitchen", "illustration",
    `<div class="o-modes" role="group" aria-label="How the kitchen hears about an order"><button type="button" data-mode-set="poll" aria-pressed="false">Polling</button><button type="button" data-mode-set="push" aria-pressed="true">WebSocket</button></div>
      <div class="o-flow">
        <div class="o-node o-table"><strong>Table 7</strong><span>2 skewers</span><span>1 lemonade</span></div>
        <div class="o-wire" data-wire="in"><i></i></div>
        <div class="o-node o-service"><strong>Order service</strong><span class="o-queue" data-queue aria-hidden="true"><i class="on"></i><i class="on"></i><i></i><i></i><i></i></span><small>queued writes</small></div>
        <div class="o-wire" data-wire="out"><i></i><em data-wire-note>open socket</em></div>
        <div class="o-node o-kitchen"><strong>Kitchen screen</strong><ol data-tickets>${ticket(411, ["1 flatbread", "2 lemonade"])}${ticket(412, ["2 skewers", "1 lemonade"])}</ol></div>
      </div>${run("Send an order", "data-run")}`,
    "With polling, screens keep asking for orders. With a WebSocket, orders come straight to them.",
  );

/* a batch of checks, and what happens to the ones that fail */
const suites = ["Ordering", "Kitchen", "Payments", "Delivery", "Menus", "Reports"];
export const tests = () =>
  frame(
    "tests", "A test run", "sample data",
    `<div class="t-grid"><ul class="t-names" aria-hidden="true">${suites.map((name) => `<li>${name}</li>`).join("")}</ul><canvas data-matrix width="420" height="186" aria-hidden="true"></canvas></div>
      <div class="t-foot"><p class="t-count"><span><b data-passed>298</b>passed</span><span><b data-failed class="bad">2</b>failed</span></p><ul class="t-tickets" data-found><li><b>Ticket opened</b>Payments: refund rounding</li><li><b>Ticket opened</b>Menus: hidden item still orderable</li></ul></div>${run("Run the tests")}`,
    "Results come in while the tests are still running.",
  );

/* a frame, its structure, and the code that comes out */
const code = [
  ['<i>export function</i> <b>DishCard</b>({ dish }) {', "card"],
  ['  <i>return</i> (', "card"],
  ['    &lt;<b>Card</b>&gt;', "card"],
  ['      &lt;<b>Photo</b> src={dish.photo} /&gt;', "photo"],
  ['      &lt;<b>Title</b>&gt;{dish.name}&lt;/<b>Title</b>&gt;', "title"],
  ['      &lt;<b>Price</b> value={dish.price} /&gt;', "price"],
  ['      &lt;<b>AddButton</b> dish={dish} /&gt;', "button"],
  ['    &lt;/<b>Card</b>&gt;', "card"],
  ['  );', "card"],
  ['}', "card"],
];
export const figma = () =>
  frame(
    "figma", "Design to code", "illustration",
    `<div class="f-grid" data-step="4">
        <div class="f-design" aria-hidden="true"><span class="f-tag">Frame / Dish card</span><div class="f-card" data-part="card"><span class="f-photo" data-part="photo"></span><span class="f-title" data-part="title">Lentil soup</span><span class="f-price" data-part="price">€ 6.50</span><span class="f-button" data-part="button">Add</span></div><i class="f-scan"></i></div>
        <ul class="f-tree" aria-hidden="true"><li data-part="card">Card<ul><li data-part="photo">Photo</li><li data-part="title">Title</li><li data-part="price">Price</li><li data-part="button">AddButton</li></ul></li></ul>
        <pre class="f-code" aria-hidden="true">${code.map(([line, part], i) => `<span data-part="${part}" style="--l:${i}">${line}</span>`).join("")}</pre>
      </div>${run("Generate again")}`,
    "First the design, then its parts, then the code.",
  );

/* requests finding a server that answers */
export const models = () =>
  frame(
    "models", "Model gateway", "illustration",
    `<div class="m-flow"><div class="m-in"><span>Agents</span><span>IDEs</span></div><svg class="m-wires" viewBox="0 0 360 210" aria-hidden="true"><path data-w="a" d="M0 66C40 66 44 105 92 105"/><path data-w="b" d="M0 144C40 144 44 105 92 105"/><path data-w="vllm" d="M196 105C250 105 250 34 360 34"/><path data-w="llama" d="M196 105H360"/><path data-w="hosted" class="fallback" d="M196 105C250 105 250 176 360 176"/><g data-beads></g></svg><div class="m-router"><strong>LiteLLM</strong><small>behind NGINX</small></div>
        <ul class="m-servers"><li data-server="vllm"><strong>vLLM</strong><small data-state>answering</small><i class="m-load"><b></b></i></li><li data-server="llama"><strong>llama.cpp</strong><small data-state>answering</small><i class="m-load"><b></b></i></li><li data-server="hosted" class="is-spare"><strong>Hosted API</strong><small data-state>standing by</small><i class="m-load"><b></b></i></li></ul></div>
      <p class="m-out"><span data-tokens>All three failed tests are about refunds, so start there.</span></p>${run("Take a server down")}`,
    "When one server stops answering, requests move to the next one.",
  );

/* Nordri, on a billboard */
export { billboard } from "./billboard.js";

/* my own products, on a trackside screen */
export const screen = (id) => {
  const item = personalProjects.find((project) => project.id === id);
  const cinema = id === "showtracker";
  const loop = item.atNight || item.loop;
  return `<div class="exhibit ex-screen${cinema ? " is-cinema" : ""}" data-product="${id}">${cinema ? drivein() : ""}<a class="shelf-media has-loop" href="${item.url}" target="_blank" rel="noreferrer" tabindex="-1" aria-hidden="true"><span class="shelf-view"><img class="shelf-still" src="${loop.poster}" alt="${escapeHtml(item.imageAlt)}" loading="lazy" decoding="async" style="${framing(loop)}" />${loopVideo({ ...loop, poster: "" }, "shelf-loop")}</span></a><p class="ex-lamps" aria-hidden="true"><i></i><i></i><i></i></p>${cinema ? lot() : ""}</div>`;
};

/* the last stop: off the clock, with the grill on */
export { bench } from "./clearing.js";
