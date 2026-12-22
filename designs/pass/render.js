// "The pass": the spot in a restaurant kitchen where orders come in and plates go out.
// The first screen is a working miniature of the day job. Everything after it is told in kitchen paperwork.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { accent, arrow, arrowUpRight, companionSheet, escapeHtml, framing, head, icon, loopVideo, outcomeValue, stackLine } from "../../lib/html.js";
import { about, contact, experience, heroShots, mediaCdn, milestones, personalProjects, profile, sectionIntros, smallProjects, stackGroups, workflow, workProjects } from "../../data.js";

const poses = [...readFileSync(join(process.cwd(), "companion.js"), "utf8").match(/const POSES = \[([^\]]+)\]/)[1].matchAll(/"([\w-]+)"/g)].map((match) => match[1]);
const spot = (pose) => {
  const i = poses.indexOf(pose);
  return `background-position:${((i % 7) / 6) * 100}% ${(Math.floor(i / 7) / 4) * 100}%`;
};
// The illustrated me. `where` picks the ledge, the script changes the pose.
const me = (where, pose, say = "") => `<span class="me me-${where}" data-me="${where}" data-pose="${pose}" aria-hidden="true"><span class="me-in"><i style="${spot(pose)}"></i></span>${say ? `<span class="me-say">${escapeHtml(say)}</span>` : ""}</span>`;

const link = (href, label, className = "btn", mark = arrowUpRight) => `<a class="${className}" href="${href}"${/^(https?:|\/assets)/.test(href) ? ' target="_blank" rel="noreferrer"' : ""}>${label}${mark}</a>`;
const resume = (label = "Resume", className = "btn") => link(profile.resume, `${icon("file-text")}${label}`, className, "");

/* ---------- the demo: a phone at the table, a screen in the kitchen ---------- */
const dishes = [
  { id: "skewers", name: "Charcoal skewers", note: "no onion", art: '<path d="M3 21 21 3"/><rect x="5.600" y="12.200" width="5.600" height="5.600" rx="1.500" transform="rotate(45 8.400 15)"/><rect x="9.700" y="8.100" width="5.600" height="5.600" rx="1.500" transform="rotate(45 12.500 10.900)"/><rect x="13.800" y="4" width="5.600" height="5.600" rx="1.500" transform="rotate(45 16.600 6.800)"/>' },
  { id: "flatbread", name: "Flatbread", note: "", art: '<ellipse cx="12" cy="12" rx="9" ry="6.800"/><path d="M8 10.500h.010M12 9.200h.010M15.800 11h.010M10 13.800h.010M14 14h.010"/>' },
  { id: "soup", name: "Lentil soup", note: "extra lemon", art: '<path d="M3 11.500h18a9 9 0 0 1-18 0Z"/><path d="M9 8c0-1.800 1.600-1.800 1.600-3.600M13.400 8c0-1.800 1.600-1.800 1.600-3.600"/>' },
  { id: "lemonade", name: "Mint lemonade", note: "", art: '<path d="M6 8h12l-1.300 11.600a1.600 1.600 0 0 1-1.600 1.400H8.900a1.600 1.600 0 0 1-1.600-1.400Z"/><path d="M12.500 8 14.300 3H17"/>' },
];
const ticket = (no, age, lines) => `<li class="tk" data-no="${no}"><p class="tk-top"><b>#${no}</b><span data-age="${age}">0:${String(age).padStart(2, "0")}</span></p><ul>${lines.map(([qty, id]) => { const d = dishes.find((dish) => dish.id === id); return `<li><b>${qty}</b><span>${escapeHtml(d.name)}${d.note ? `<em>${escapeHtml(d.note)}</em>` : ""}</span></li>`; }).join("")}</ul><button type="button" class="tk-done">Done</button></li>`;

const demo = () => `
          <div class="pass" data-pass role="group" aria-label="Demo: place an order at the table and it appears on the kitchen screen">
            <div class="kds">
              <p class="kds-top"><strong>Kitchen</strong><span><b data-served>0</b> served</span></p>
              <ol class="kds-list" data-tickets>${ticket(411, 21, [[1, "flatbread"], [2, "lemonade"]])}</ol>
              <p class="kds-empty">All caught up.</p>
            </div>
            <p class="lag" data-lag-box><strong data-lag>&lt;1 s</strong><span>table to kitchen</span></p>
            <form class="phone" data-order aria-label="Table 7">
              <p class="phone-top"><strong>Table 7</strong><span>Tap a dish</span></p>
              <ul>${dishes.map((d) => `<li><button type="button" class="dish" data-dish="${d.id}" data-name="${escapeHtml(d.name)}" data-note="${escapeHtml(d.note)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d.art}</svg><span class="dish-name">${escapeHtml(d.name)}${d.note ? `<small>${escapeHtml(d.note)}</small>` : ""}</span><span class="qty" data-qty aria-hidden="true">+</span></button></li>`).join("")}</ul>
              <button type="submit" class="place" data-place disabled><span data-place-label>Place order</span></button>
            </form>
            ${me("counter", "rest", "Hi, I’m Ebrar.")}
            <button type="button" class="bell" data-bell aria-label="Ring the bell"><svg viewBox="0 0 64 44" aria-hidden="true"><path class="bell-base" d="M6 38h52v4H6z"/><path class="bell-dome" d="M10 36a22 22 0 0 1 44 0Z"/><path class="bell-shine" d="M17 31a15 15 0 0 1 9-10"/><path class="bell-knob" d="M29 7h6v7h-6z"/><path class="bell-ring" d="M4 14 0 8M60 14l4-6M12 5 10 0M52 5l2-5"/></svg></button>
            <span class="counter" aria-hidden="true"></span>
            <p class="visually-hidden" role="status" data-say></p>
          </div>`;

/* ---------- the day job, as tickets hanging from the rail ---------- */
const stamps = { orderific: "Live", testingmill: "In use" };
// The serving work has no headline numbers, so its sentence is split into the things that were done.
const serving = {
  summary: "I support the team’s self-hosted model servers: OpenAI-compatible LiteLLM routing to GPU servers behind NGINX, with hosted-API fallback.",
  points: [
    { result: "Diagnosed timeouts and API failures.", how: "On the team’s vLLM and llama.cpp servers." },
    { result: "Evaluated GPU capacity.", how: "And worked with DevOps on configuration fixes." },
    { result: "Wrote agent and tool-calling guidelines." },
  ],
};
const order = (raw) => {
  const item = raw.id === "ai-infrastructure" ? { ...raw, ...serving } : raw;
  const title = item.name || item.title;
  return `
          <article class="order" id="${item.id}" aria-labelledby="${item.id}-t">
            <div class="paper">
              <div class="order-main">
                <p class="print leader"><span>Order ${item.index}</span><i></i><span>${escapeHtml(item.tag)}</span></p>
                <h3 id="${item.id}-t">${escapeHtml(title)}</h3>
                ${item.name ? `<p class="order-kind">${escapeHtml(item.title)}</p>` : ""}
                <p class="order-text">${escapeHtml(item.summary)}</p>
                ${item.url ? `<p class="order-link">${link(item.url, escapeHtml(item.url.replace("https://", "")), "textlink")}</p>` : ""}
                ${item.id === "orderific" ? `<figure class="stapled"><img src="${heroShots.find((shot) => shot.id === "orderific").image}" alt="${escapeHtml(heroShots.find((shot) => shot.id === "orderific").imageAlt)}" width="960" height="600" loading="lazy" decoding="async" /></figure>` : ""}
                ${stamps[item.id] ? `<span class="stamp" aria-hidden="true">${stamps[item.id]}</span>` : ""}
              </div>
              <div class="order-slip print">
                <ul class="lines">${item.points.map((point) => `<li><b>1</b><span>${escapeHtml(point.result)}${point.how ? `<em>${escapeHtml(point.how)}</em>` : ""}</span></li>`).join("")}</ul>
                ${item.outcomes.length ? `<dl class="totals">${item.outcomes.map((o) => `<div class="leader"><dt>${escapeHtml(o.label)}</dt><dd>${outcomeValue(o.value)}</dd></div>`).join("")}</dl>` : ""}
                <p class="made"><span>Made with</span>${escapeHtml(item.stack)}</p>
              </div>
            </div>
          </article>`;
};

/* ---------- my own products, on the wall screens ---------- */
const special = (item) => `
          <article class="special" id="${item.id}" aria-labelledby="${item.id}-t">
            <a class="wallscreen shelf-media has-loop" data-rise href="${item.url}" target="_blank" rel="noreferrer" tabindex="-1" aria-hidden="true"><span class="shelf-view"><img class="shelf-still" src="${item.loop.poster}" alt="${escapeHtml(item.imageAlt)}" loading="lazy" decoding="async" style="${framing(item.loop)}" />${loopVideo({ ...item.loop, poster: "" }, "shelf-loop")}</span></a>
            <div class="special-copy" data-rise>
              <div class="special-head"><img src="${item.mark}" alt="" width="46" height="46" loading="lazy" decoding="async" /><div><h3 id="${item.id}-t">${escapeHtml(item.name)}</h3><p class="print">${escapeHtml(item.status)}</p></div></div>
              <p class="special-text">${escapeHtml(item.summary)}</p>
              <ul class="lines print">${item.points.map((point) => `<li><b>1</b><span>${escapeHtml(point)}</span></li>`).join("")}</ul>
              <p class="made print"><span>Made with</span>${escapeHtml(item.stack)}</p>
              <div class="actions">${link(item.primary.href, escapeHtml(item.primary.label), "btn btn-ink btn-sm")}<a class="btn btn-sm" href="${item.film.src}" target="_blank" rel="noreferrer" data-film data-poster="${item.film.poster}" data-title="${escapeHtml(item.name)} in ${item.film.seconds} seconds"><span class="play" aria-hidden="true"></span>Watch the film<span class="dim">${item.film.seconds} s</span></a>${link(item.repo, "GitHub", "textlink")}</div>
            </div>
          </article>`;

/* ---------- every role, printed oldest first ---------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const early = {
  "2016-05": { when: "2016", title: "Call centre and sales", company: "Tregi Kosovo", text: "First job. Learned to listen for the real problem." },
  "2017-06": { when: "2017", title: "Technical support", company: "Bit by Bit", text: "Technical support and customer problem-solving." },
  "2017-12": { when: "2017–18", title: "Project management and digital marketing", company: "Beautyque", text: "" },
};
const shifts = [
  ...milestones.filter((m) => m.kind === "earlier").map((m) => early[m.date]),
  ...[...experience].sort((a, b) => a.start.localeCompare(b.start)).map((role) => ({ when: role.period, title: role.title, company: role.company, text: role.summary, points: role.points, now: role.current })),
];
const receipt = () => `
            <div class="receipt print">
              <p class="receipt-top"><strong>${escapeHtml(profile.name)}</strong><span>${escapeHtml(profile.role)}</span><span>${escapeHtml(profile.location)}, remote</span></p>
              <ol class="shifts">${shifts.map((s) => `<li${s.now ? ' class="is-now"' : ""} data-year="${s.when.match(/\d{4}/)[0]}"><p class="leader"><span>${escapeHtml(s.when)}</span><i></i><span>${escapeHtml(s.company)}</span></p><h3>${escapeHtml(s.title)}</h3>${s.text ? `<p>${escapeHtml(s.text)}</p>` : ""}${s.points?.length ? `<ul>${s.points.map((p) => `<li>${escapeHtml(typeof p === "string" ? p : p.result)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>
              <dl class="totals"><div class="leader"><dt>Years shipping software</dt><dd>7+</dd></div><div class="leader"><dt>Engineers I lead</dt><dd>3–5</dd></div><div class="leader"><dt>Businesses on that desktop suite</dt><dd>~1,000</dd></div><div class="leader"><dt>Restaurants on Orderific</dt><dd>Thousands</dd></div></dl>
              <a class="barcode" href="${profile.resume}" target="_blank" rel="noreferrer"><svg viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true">${bars()}</svg><span>Take a copy: resume, PDF</span></a>
              <p class="receipt-end">Thank you, come again</p>
            </div>`;
function bars() {
  let x = 0;
  let out = "";
  for (const letter of "ebrar dushullovci resume") {
    const code = letter.charCodeAt(0);
    for (let bit = 0; bit < 4; bit += 1) {
      const w = 1 + ((code >> bit) & 1) * 1.4;
      out += `<rect x="${x.toFixed(1)}" width="${w.toFixed(1)}" height="44"/>`;
      x += w + 1 + ((code >> (bit + 2)) & 1) * 1.2;
    }
  }
  return `<g transform="scale(${(220 / x).toFixed(4)} 1)">${out}</g>`;
}

const sections = [["orders", "Orders"], ["specials", "Specials"], ["shifts", "Shifts"], ["contact", "Contact"]];
const nav = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("");
const heading = (id, title, text) => `<header class="sec-head" data-rise><h2 id="${id}-t">${accent(title)}</h2>${text ? `<p>${escapeHtml(text)}</p>` : ""}</header>`;

export function render({ version }) {
  const description = `${profile.name}, ${profile.role.toLowerCase()}. Place an order and watch it reach the kitchen, then see the work behind it.`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="color-scheme" content="light" />
    ${head({
      profile, description, version, cssHref: "/pass.css", themeColor: "#d5dadd",
      extraHead: mediaCdn ? `<link rel="preconnect" href="${mediaCdn}" crossorigin />` : "",
    }).replace("InstrumentSerif-Italic.woff2", "JetBrainsMono.woff2") /* this page has no italics, but plenty of print */}
  </head>
  <body>
    <header class="rail" id="top">
      <div class="wrap rail-in">
        <a class="skip-link" href="#orders">Skip to the work</a>
        <a class="brand" href="#top" aria-label="${escapeHtml(profile.name)}, back to top">${escapeHtml(profile.firstName)} <span>${escapeHtml(profile.lastName)}</span></a>
        <nav class="tabs" aria-label="Sections">${nav}</nav>
        <div class="rail-end">
          <span class="avail"><i aria-hidden="true"></i>${escapeHtml(profile.availability)}</span>
          ${link(`mailto:${profile.email}`, "Email me", "btn btn-ink btn-sm")}
          <details class="menu"><summary>Menu</summary><nav class="menu-card print" aria-label="Menu">${nav}<a href="/facts/">Plain version</a></nav></details>
        </div>
      </div>
    </header>
    <main id="main" data-poses="${poses.join()}" style="--sheet:url('${companionSheet()}')">
      <section class="hero" aria-labelledby="hero-t">
        <div class="wrap hero-in">
          <div class="hero-copy">
            <p class="print kicker">${escapeHtml(profile.role)}<br />${escapeHtml(profile.location)} · Remote</p>
            <h1 id="hero-t">I build the software that runs real <span class="circled">operations.<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M262 22C206 4 66 2 22 34c-34 26 12 52 96 57 84 5 172-8 174-42C294 18 190 6 96 14"/></svg></span></h1>
            <p class="lead">I lead engineers on a restaurant platform where kitchen tickets arrive in under a second. Place an order and watch one land.</p>
            <div class="actions">${link(`mailto:${profile.email}`, "Get in touch", "btn btn-ink")}${resume()}<a class="textlink" href="/facts/">Plain version${arrow}</a></div>
          </div>
          ${demo()}
        </div>
        <p class="wrap demo-note print">A small demo made for this page, not Orderific’s own screens.</p>
      </section>

      <section id="orders" class="orders" aria-labelledby="orders-t">
        <div class="wrap">${heading("orders", "Orders up.", sectionIntros.work)}</div>
        <div class="wrap hang" data-hang>${workProjects.map(order).join("")}
        </div>
      </section>

      <section id="specials" class="specials" aria-labelledby="specials-t">
        <div class="wrap">
          ${heading("specials", "House specials.", sectionIntros.products)}
          ${personalProjects.map(special).join("")}
          <div class="sides" data-rise>${smallProjects.map((item) => `<a class="side" href="${item.url}" target="_blank" rel="noreferrer"><strong>${escapeHtml(item.name)}${arrowUpRight}</strong><span>${escapeHtml(item.summary)}</span></a>`).join("")}</div>
        </div>
      </section>

      <section id="shifts" class="shifts-sec" aria-labelledby="shifts-t">
        <div class="wrap shifts-in">
          <div class="shifts-copy">${heading("shifts", "Every shift so far.", sectionIntros.experience)}<div class="actions">${resume("Take a copy", "btn btn-ink")}</div><p class="now print" data-now aria-hidden="true"><b>2016</b><span>${escapeHtml(shifts[0].title)}</span></p></div>
          <div class="printout">${receipt()}
            <div class="printer" data-printer aria-hidden="true"><span class="printer-slot"></span><span class="printer-face"><i class="led"></i><b>Shifts</b></span>${me("printer", "sit-dangle")}</div>
          </div>
        </div>
      </section>

      <section class="house" aria-labelledby="rules-t">
        <div class="wrap">
          ${heading("rules", "House rules.", "")}
          <ol class="rules">${workflow.map((rule, i) => `<li data-rise style="--n:${i}"><b aria-hidden="true">${i + 1}</b><h3>${escapeHtml(rule.title)}</h3><p>${escapeHtml(rule.body)}</p></li>`).join("")}</ol>
          <div class="pantry" data-rise>
            <h2 class="pantry-title">In the pantry</h2>
            ${stackGroups.map((group) => `<div class="shelf"><h3 class="print">${escapeHtml(group.name)}</h3><ul>${group.items.map((item, i) => `<li style="--r:${(((i * 37) % 7) - 3) * 0.45}deg">${escapeHtml(item)}</li>`).join("")}</ul></div>`).join("")}
          </div>
        </div>
      </section>

      <section class="off" aria-labelledby="off-t">
        <div class="wrap off-in">
          <div data-rise>
            <h2 id="off-t">${accent(about.quote)}</h2>
            <p>${escapeHtml(about.lead)}</p>
            <p>${escapeHtml(about.body)}</p>
          </div>
          <div class="off-side" data-rise>
            <div class="ledge">${me("yuna", "yuna-pet", "This is Yuna.")}</div>
            <dl class="print">${about.facts.map((fact) => `<div><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`).join("")}</dl>
          </div>
        </div>
      </section>

      <section id="contact" class="contact" aria-labelledby="contact-t">
        <div class="wrap contact-in">
          <div class="contact-copy">
            ${heading("contact", "What can I get you?", contact.body)}
            <button class="big-email" type="button" data-copy="${profile.email}" aria-label="Copy email address ${profile.email}"><span>${escapeHtml(profile.email)}</span><small class="print">${icon("copy")}<span data-copy-label aria-live="polite">Copy email address</span></small></button>
            <div class="actions">${link(profile.linkedin, `${icon("linkedin")}LinkedIn`, "btn", "")}${link(profile.github, `${icon("github")}GitHub`, "btn", "")}${resume()}</div>
          </div>
          <div class="pad-wrap">
            ${me("pad", "wave", "Talk soon.")}
            <form class="pad" data-pad action="mailto:${profile.email}" method="post" enctype="text/plain">
              <p class="print leader"><span>Order pad</span><i></i><span>For Ebrar</span></p>
              <fieldset><legend>I’d like help with</legend>${contact.fit.map((item) => `<label><input type="checkbox" name="Help with" value="${escapeHtml(item)}" /><span>${escapeHtml(item)}</span></label>`).join("")}</fieldset>
              <fieldset><legend>When</legend>${["As soon as possible", "In the next few months", "Just saying hello"].map((item) => `<label><input type="radio" name="When" value="${item}" /><span>${item}</span></label>`).join("")}</fieldset>
              <label class="pad-name"><span>Your name</span><input type="text" name="Name" autocomplete="name" /></label>
              <button class="btn btn-red" type="submit">Send the order${arrow}</button>
              <p class="pad-note">Opens an email with your order written up.</p>
            </form>
          </div>
        </div>
      </section>
    </main>
    <footer class="foot">
      <div class="wrap foot-in">
        <p>© ${new Date().getFullYear()} ${escapeHtml(profile.name)}</p>
        <p class="print"><span>${escapeHtml(profile.location)}</span><span data-local-time>${escapeHtml(profile.timezone)}</span><span>Updated ${escapeHtml(profile.updated)}</span></p>
        <a class="textlink" href="/facts/">Plain version${arrow}</a>
      </div>
    </footer>
    <dialog class="film" id="film" aria-labelledby="film-title"><div class="film-frame"><div class="film-bar"><p class="print" id="film-title">Product film</p><button class="film-close" type="button" aria-label="Close the film">${icon("x")}</button></div><video class="film-video" controls playsinline preload="none"></video></div></dialog>
    <script src="/app.js?v=${version}" defer></script>
    <script src="/pass.js?v=${version}" defer></script>
  </body>
</html>
`;
}
