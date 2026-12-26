// "The ride": one day by train, scooter and car. Scrolling moves it along the line; standing still lets each stop play.
// Stops are the engineering work. Everything before it is a station the train passes without stopping.
// Without JavaScript or with reduced motion, the same stops are simply stacked down the page.
import { accent, arrow, arrowUpRight, companionPicture, diagram, escapeHtml, head, icon, list, outcomeValue, stackLine } from "../../lib/html.js";
import { mediaCdn, nordri, personalProjects, profile, workProjects } from "../../data.js";
import * as ex from "./exhibits.js";
import { masks } from "./snow.js";
import { frontCar, gangway, midCar, rime, wheels } from "./train.js";
import * as scoot from "./scooter.js";
import * as seal from "./seal.js";

const project = (id) => personalProjects.find((item) => item.id === id);
const work = (id) => workProjects.find((item) => item.id === id);
const btn = (href, label, className = "btn", mark = arrowUpRight) => `<a class="${className}" href="${href}"${/^(https?:|\/assets)/.test(href) ? ' target="_blank" rel="noreferrer"' : ""}>${label}${mark}</a>`;
const resume = btn(profile.resume, `${icon("file-text")}Resume`, "btn", "");
const notes = (id) => `<button type="button" class="btn btn-sm" data-case="${id}">How it works${arrow}</button>`;
// Some numbers are only for the plain page: here they already stand in the headline.
const numbers = (item) => item.outcomes.filter((o) => !o.plain);
const stats = (id) => `<dl class="stats" data-count="${numbers(work(id)).length}">${numbers(work(id)).map((o) => `<div><dt class="display-num">${outcomeValue(o.value)}</dt><dd>${escapeHtml(o.label)}</dd></div>`).join("")}</dl>`;
const made = (stack) => `<p class="mono stack">${stackLine(stack)}</p>`;
const product = (id) => {
  const item = project(id);
  return `${made(item.stack)}<div class="actions">${btn(item.primary.href, escapeHtml(item.primary.label), "btn btn-solid btn-sm")}<a class="btn btn-sm" href="${item.film.src}" target="_blank" rel="noreferrer" data-film data-poster="${item.film.poster}" data-title="${escapeHtml(item.name)} in ${item.film.seconds} seconds"><span class="play" aria-hidden="true"></span>Watch the film<span class="dim">${item.film.seconds} s</span></a>${btn(item.repo, `${icon("github")}GitHub`, "textlink repo")}</div>`;
};

/* The line. `sky` names the light at that stop, `sign` is the name on the platform. Facts come from data.js. */
export const stops = [
  {
    id: "start", label: "Start", sign: "Prishtina", sky: "predawn",
    kicker: `${escapeHtml(profile.role)} <br /><i class="dot">· </i>${escapeHtml(profile.location)} · Remote`,
    title: profile.tagline,
    body: "Since 2019 I’ve built software for repair shops, restaurant kitchens and test teams. Today I lead teams of 3–5 engineers at AutomatedPros.",
    more: `<div class="actions">${btn(`mailto:${profile.email}`, "Get in touch", "btn btn-solid")}${resume}<a class="textlink" href="/facts/">Just the facts${arrow}</a></div>`,
  },
  {
    id: "dotnet", label: "2019", board: ".NET and SQL Server", remark: "2019", sign: "Infotech", sky: "sunrise",
    kicker: "2019 to 2022 · CREA-KO, then Infotech",
    title: "I cut a 15-second search to *two*.",
    body: "At CREA-KO I helped move an ERP from .NET Framework to ASP.NET Core. At Infotech I worked on C# desktop software that around 1,000 businesses used for tills, stock, invoices, repairs and fuel pumps.",
    more: made("C# · WPF · SQL Server · ASP.NET MVC"),
    show: ex.lookup(),
  },
  {
    id: "orderific", label: "Orderific", board: "Orderific", remark: "Restaurant software", sign: "Orderific", sky: "golden",
    kicker: "Since July 2023 · AutomatedPros",
    title: "Software for *thousands of restaurants*.",
    body: "I lead the engineers on Orderific. We replaced polling with one WebSocket per venue. And after I watched chefs in Dubai use the kitchen screens, we made the buttons bigger and removed clutter.",
    more: `${stats("orderific")}<div class="actions">${notes("orderific")}${btn(work("orderific").url, "orderific.com", "textlink")}</div>`,
    show: ex.orders(),
  },
  {
    id: "testingmill", label: "TestingMill", board: "TestingMill", remark: "Software testing", sign: "TestingMill", sky: "dusk",
    kicker: "Internal platform · AutomatedPros",
    title: "Days of testing, done in *hours*.",
    body: "I proposed and led TestingMill, our own testing platform, and built its core backend. QA sets up the tests, developers run them, and every failure opens its own ticket.",
    more: `${stats("testingmill")}<div class="actions">${notes("testingmill")}</div>`,
    show: ex.tests(),
  },
  {
    id: "figma-to-next", label: "Figma", board: "Figma to React", remark: "Designs into code", sign: "Figma to React", sky: "evening",
    kicker: "Developer tooling · AutomatedPros",
    title: "Design-heavy pages in *half the time*.",
    body: "With a small team, I built the part of our pipeline that turns Figma designs into React and Next.js components.",
    more: `${made("React · Next.js · TypeScript · Figma · Laravel")}<div class="actions">${notes("figma-to-next")}</div>`,
    show: ex.figma(),
  },
  {
    id: "ai-infrastructure", label: "Models", board: "AI models", remark: "On our own servers", sign: "AI models", sky: "bluehour",
    kicker: "Infrastructure · AutomatedPros",
    title: "AI models on *our own servers*.",
    body: "We run vLLM and llama.cpp behind LiteLLM and NGINX, with a hosted API as backup. I wrote guidelines for agents and checked how much our GPUs could handle. When requests timed out or failed, I found out why.",
    more: `${made(work("ai-infrastructure").stack)}<div class="actions">${notes("ai-infrastructure")}</div>`,
    show: ex.models(),
  },
  {
    id: "clipvault", label: "ClipVault", board: "ClipVault", remark: "Game clips", sign: "ClipVault", sky: "night",
    kicker: "ClipVault · Released Windows application", mark: "clipvault",
    title: "Press a key to save *what just happened*.",
    body: "A clipping app for PC games. I wrote the recorder in C++ and the editor in Electron. My friends and I have used it daily for months.",
    more: product("clipvault"), show: ex.screen("clipvault"),
  },
  {
    id: "showtracker", label: "ShowTracker", board: "ShowTracker", remark: "TV and movies", sign: "ShowTracker", sky: "snownight",
    kicker: "ShowTracker · Live on the web", mark: "showtracker",
    title: "Watchlists you can *share*.",
    body: "My friends and I track TV, anime and movies with it every day. In a test with 203 titles, my rework cut the data it reads by about 84%.",
    more: product("showtracker"), show: ex.screen("showtracker"),
  },
  {
    id: "nestor", label: "Nestor", board: "Nestor", remark: "Job search", sign: "Nestor", sky: "latenight",
    kicker: "Nestor · In development", mark: "nestor",
    title: "An\u00a0app\u00a0that\u00a0fills\u00a0in *job applications*.",
    body: "It finds jobs that fit, writes a resume for each one and fills in the application. You check it and press send.",
    more: product("nestor"), show: ex.screen("nestor"),
  },
  {
    id: "nordri", label: "Nordri", board: "Nordri", remark: "Swiss marketplace", sign: "Nordri", sky: "alps",
    kicker: "Nordri · Part-time technical lead since August 2026", icon: nordri.mark,
    title: "A marketplace for jobs *around the house*.",
    body: "You post a job, verified people nearby send a price, and the money is held until it’s done. Nordri is Swiss and in invite-only testing. I decide what gets built and build all of it: web, mobile, admin and payments.",
    more: `${made("TypeScript · Next.js · Expo · Convex · Stripe Connect")}<div class="actions">${btn(nordri.url, "Open the preview", "btn btn-solid btn-sm")}</div>`,
    show: ex.billboard(),
  },
  {
    id: "contact", label: "Contact", board: "Contact", remark: "Open to roles", sign: "Contact", sky: "finale",
    kicker: "Prishtina · Remote",
    title: "I’m looking for a *senior role*.",
    body: "Full-stack or product engineering. Tell me about the product, the team and what you need.",
    more: `<button class="big-email" type="button" data-copy="${profile.email}" aria-label="Copy email address ${profile.email}"><span class="big-email-text">${escapeHtml(profile.email.split("@")[0])}<span class="email-at" data-email-at>@</span>${escapeHtml(profile.email.split("@")[1])}</span><span class="big-email-hint mono" aria-live="polite">${icon("copy")}<span data-copy-label>Copy email address</span></span></button>
        <div class="actions">${btn(`mailto:${profile.email}`, "Send an email", "btn btn-solid")}${btn(profile.linkedin, `${icon("linkedin")}LinkedIn`, "btn btn-icon", "")}${btn(profile.github, `${icon("github")}GitHub`, "btn btn-icon", "")}${resume}</div>`,
    show: ex.bench(),
  },
];

/* The way to the next stop. len: how much scrolling it takes, far: how much country goes by (both in screens),
   text: what is said on the way. Most of the time, nothing. */
export const between = [
  { len: 1.9, far: 3.6, text: "My first job was in a call center. *By 2019 I was a developer.*", passing: [["Sales desk", "2016"], ["Help desk", "2017"], ["Marketing", "2018"]] },
  { len: 1.8, far: 3.5, via: "desert", text: "For almost two years I ran customer experience. *Then I went back to engineering.*", passing: [["Restaurant visits", "Dubai"]] },
  // Leave the train after Orderific, ride the scooter for TestingMill, then drive the rest of the way.
  { len: 2, far: 4.8, tunnel: [0.24, 0.62] },
  { len: 2.5, far: 3, change: [0.36, 0.7, 0.45] },
  { len: 1.9, far: 4, upper: true, text: "New developers needed four weeks to get going. *I got it down to ten days.*" },
  { len: 1.5, far: 3.2, via: "night", centered: true, text: "After hours, I build things *I want to use*." },
  { len: 1, far: 2 },
  { len: 1, far: 2 },
  { len: 1.2, far: 2.4, via: "alpsnight" },
  { len: 1.9, far: 3.9 },
];
// After the tunnel there are no rails any more.
const ROAD = between.findIndex((item) => item.tunnel);
const upperFacts = [["Infotech, 2022 to 2026", ".NET consultant"], ["End-of-day reports", "from minutes to seconds"], ["Six junior developers", "pairing and written guides"]];

// The same journey in three pictures, for whoever does not get the moving one. Nobody else downloads them.
const still = (name) => `\n        <div class="still still-${name}" aria-hidden="true"></div>`;
const STILLS = { 0: still("train"), [ROAD]: still("scooter"), [between.findIndex((item) => item.change)]: still("car") };

const words = (text = "") => accent(text).split(/(<em>.*?<\/em>)/).map((part) => {
  const em = part.startsWith("<em>");
  return part.replace(/<\/?em>/g, "").split(/(\s+)/).filter(Boolean).map((token) => (/^\s+$/.test(token) ? " " : `<span${em ? ' class="em"' : ""}>${token}</span>`)).join("");
}).join("");

const board = () => `<nav class="board" aria-label="Stops on this line"><p class="board-top"><strong>Departures</strong><span>Prishtina <b data-local-time>${escapeHtml(profile.timezone)}</b></span></p><ol>${stops.slice(1).map((stop, i) => `<li style="--n:${i}"><a href="#${stop.id}"><b>${i + 1}</b><span>${escapeHtml(stop.board)}</span><em>${escapeHtml(stop.remark)}</em></a></li>`).join("")}</ol></nav>`;

const stopHtml = (stop, i) => `
        <section class="stop${i === 0 ? " stop-start" : ""}${stop.mark ? " stop-product" : ""}${i > ROAD ? " by-road" : ""}" id="${stop.id}" data-sky="${stop.sky}" data-sign="${escapeHtml(stop.sign)}" aria-labelledby="${stop.id}-t">
          <div class="platform" aria-hidden="true"><b class="sign"><i></i>${escapeHtml(stop.sign)}</b><i class="lamp"></i><i class="lamp"></i><i class="lamp"></i><b class="sign"><i></i>${escapeHtml(stop.sign)}</b></div>
          <div class="copy">
            <p class="copy-kicker mono">${stop.mark || stop.icon ? `<img src="${stop.icon || project(stop.mark).mark}" alt="" width="30" height="30" loading="lazy" decoding="async" />` : ""}<span>${stop.kicker}</span></p>
            <${i ? "h2" : "h1"} id="${stop.id}-t">${accent(stop.title)}</${i ? "h2" : "h1"}>
            <div class="more"><p class="copy-body">${escapeHtml(stop.body)}</p>${stop.more}</div>
          </div>
          <div class="show">${i === 0 ? board() : stop.show}</div>
        </section>`;
const betweenHtml = (item, i) => `
        <p class="between${/\*\.?$/.test(item.text) ? " beat" : ""}${item.centered ? " centered" : ""}" data-between="${i}" data-len="${item.len}" data-far="${item.far}"${item.via ? ` data-via="${item.via}"` : ""}${item.tunnel ? ` data-tunnel="${item.tunnel.join()}"` : ""}${item.change ? ` data-change="${item.change.join()}"` : ""}>${words(item.text)}</p>
        ${(item.passing || []).map(([name, year], k) => `<p class="passing" data-pass="${i}" data-at="${(0.2 + k * 0.245).toFixed(3)}"><b>${year}</b><span>${name}</span></p>`).join("")}
        ${item.upper ? `<div class="upper" data-upper="${i}"><ul class="upper-train">${upperFacts.map(([a, b]) => `<li><span>${a}</span><strong>${b}</strong></li>`).join("")}</ul></div>` : ""}`;

const train = () => `<div class="train" data-train aria-hidden="true"><span class="powder"><i></i></span><div class="cars">${midCar(3)}${gangway}${midCar(2, true)}${gangway}${frontCar()}${rime()}</div>${wheels()}<span class="sweep"><i></i></span><span class="seat" data-seat><i></i></span><span class="beam"></span><span class="mirror"></span><span class="seat-say" data-say></span></div>`;

// He is a picture cut from one sheet; the page chooses which.
const him = (role) => `<b class="him ${role}"></b>`;
const HALF = (152 * 0.165) / 2;
const roll = (at, art) => `<i class="roll" style="left:${(at.x - HALF).toFixed(2)}px;top:${(at.y - HALF).toFixed(2)}px">${art}</i>`;
const scooter = () => `<div class="act" data-act aria-hidden="true">${him("acts")}</div>
        <div class="scoot" data-scoot aria-hidden="true"><div class="scoot-art"><span class="shade"></span><span class="scoot-beam"></span>${roll(scoot.BACK, scoot.wheelBack())}${roll(scoot.FRONT, scoot.wheelFront())}${scoot.scooterBack()}${him("rider")}${scoot.scooterFront()}</div></div>
        <div class="walks" data-walker aria-hidden="true">${him("")}</div>`;
const car = () => `<div class="charger" data-charger aria-hidden="true">${seal.charger()}</div>
        <div class="seal" data-seal aria-hidden="true"><span class="powder"><i></i></span><span class="shade"></span><span class="seal-art">${seal.inside()}</span>${him("driver")}<span class="seal-art">${seal.helm()}${seal.shell()}${seal.snow()}</span>${[0, 1].map(() => `<i class="disc">${seal.wheel()}</i>`).join("")}<span class="beam"></span><span class="glow"></span><i class="blink"></i><i class="blink"></i><span class="seat-say">This one’s mine.</span></div>`;

const caseDialog = (item) => `
    <dialog class="case" id="case-${item.id}" aria-labelledby="case-${item.id}-title">
      <div class="case-frame">
        <button class="film-close case-close" type="button" aria-label="Close">${icon("x")}</button>
        <p class="tag">${escapeHtml(item.tag)}</p>
        <h2 id="case-${item.id}-title" class="spread-title">${escapeHtml(item.name ? `${item.name}: ${item.title.toLowerCase()}` : item.title)}</h2>
        <p class="spread-summary">${escapeHtml(item.summary)}</p>
        <figure class="diagram-frame reveal">
          <div class="diagram-scroll" role="group" aria-label="${escapeHtml(item.title)}">${diagram(item.diagram, item.id)}</div>
          <figcaption class="mono"><span class="diagram-caption-label" data-diagram-note data-default="Hover over a box to see what it does">Hover over a box to see what it does</span>${item.diagram.sim ? `<button type="button" class="sim-btn" data-diagram-sim="${item.diagram.sim}"><span class="sim-dot" aria-hidden="true"></span>${escapeHtml(item.diagram.simLabel)}</button>` : ""}</figcaption>
        </figure>
        ${numbers(item).length ? `<div class="outcomes" data-count="${numbers(item).length}">${numbers(item).map((o) => `<div><strong class="display-num">${outcomeValue(o.value)}</strong><span>${escapeHtml(o.label)}</span></div>`).join("")}</div>` : ""}
        ${item.points.length ? list(item.points) : ""}
        <p class="mono stack">${stackLine(item.stack)}</p>
      </div>
    </dialog>`;

// Runs before the first paint, so the first screen is laid out at once and never waits for the ride's own script.
// The same sums as measure() in client/ride.js, which takes over from here.
// Links to a section of the old page still find it: those sections are on the plain page now.
const boot = `(function(d,w,h){if(/^#(work|products|experience|about|chrono|role-[a-z-]+)$/.test(location.hash)){location.replace("/facts/"+location.hash);return}d.classList.add("js");if(h<480||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var p=w<861,t=p&&h<610,c=function(v,a,b){return Math.max(a,Math.min(b,v))},s=function(k,v){d.style.setProperty(k,v)};d.classList.add("riding");if(p)d.classList.add("on-phone");if(p&&h<880)d.classList.add("in-turns");if(t)d.classList.add("tiny");if(!p&&h<730)d.classList.add("low");s("--floor","calc("+Math.round(p?(t?76:92):c(h*.165,104,190))+"px + var(--bar, 0px))");s("--s",c(h/900,.66,1.5));s("--size",p?(t?.5:c(w/600,.62,1)):c(h/900,.68,1.3))})(document.documentElement,innerWidth,innerHeight)`;

export function render({ version }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="color-scheme" content="dark" />
    ${head({
      profile, description: profile.description, version, cssHref: "/styles.css", themeColor: "#070a16",
      extraHead: `<link rel="stylesheet" href="/story.css?v=${version}" />\n    <script>${boot}</script>\n    ${mediaCdn ? `<link rel="preconnect" href="${mediaCdn}" crossorigin />` : ""}`,
    })}
  </head>
  <body class="story-page">
    <div id="top" class="top-anchor" aria-hidden="true"></div>
    <nav aria-label="Shortcut"><a class="skip-link" href="/facts/">Skip to the plain version</a></nav>
    <header class="site-header story-header">
      <div class="wrap header-inner">
        <a class="brand" href="#top" aria-label="${escapeHtml(profile.name)}, back to the start"><span class="brand-first">${escapeHtml(profile.firstName)}</span> <span class="brand-last">${escapeHtml(profile.lastName)}</span></a>
        <p class="led" aria-hidden="true"><span data-led>${escapeHtml(stops[0].sign)}</span><b data-hour>06:05</b></p>
        <div class="header-actions">
          <a class="story-facts" href="/facts/"><span>Just the </span>facts</a>
          <a class="btn btn-solid btn-sm" href="mailto:${profile.email}">Email me${arrowUpRight}</a>
        </div>
      </div>
    </header>
    <main id="main" class="story" data-story style="--sheet:url('${companionPicture("ride-sheet")}');--acts:url('${companionPicture("ride-acts")}');${masks}">
      <div class="stage">
        <div class="dawn" aria-hidden="true"></div>
        <canvas class="world" data-world aria-hidden="true"></canvas>
        ${stops.map((stop, i) => stopHtml(stop, i) + (STILLS[i] || "") + (between[i] ? betweenHtml(between[i], i) : "")).join("")}
        ${train()}
        ${scooter()}
        ${car()}
        <nav class="route" aria-label="Stops"><span class="route-line" aria-hidden="true"><i data-route></i></span><b class="route-hour" data-hour aria-hidden="true">06:05</b>${stops.map((stop) => `<a href="#${stop.id}" aria-label="${escapeHtml(stop.board || stop.label)}"><i aria-hidden="true"></i><span aria-hidden="true">${escapeHtml(stop.label)}</span></a>`).join("")}</nav>
        <p class="hint mono" data-hint aria-hidden="true"><i></i>Scroll to depart</p>
      </div>
    </main>
    <footer class="site-footer">
      <div class="wrap footer-inner">
        <p>© ${new Date().getFullYear()} ${escapeHtml(profile.name)}</p>
        <p class="mono footer-meta"><span>${escapeHtml(profile.location)}</span><span data-local-time>${escapeHtml(profile.timezone)}</span><span>Updated ${escapeHtml(profile.updated)}</span></p>
        <a href="/facts/" class="textlink">Just the facts${arrow}</a>
      </div>
    </footer>
    ${workProjects.map(caseDialog).join("")}
    <dialog class="film" id="film" aria-labelledby="film-title"><div class="film-frame"><div class="film-bar"><p class="mono" id="film-title">Product film</p><button class="film-close" type="button" aria-label="Close the film">${icon("x")}</button></div><video class="film-video" controls playsinline preload="none"></video></div></dialog>
    <script src="/app.js?v=${version}" defer></script>
    <script src="/story.js?v=${version}" defer></script>
  </body>
</html>
`;
}
