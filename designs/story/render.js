// "The ride": the career as one continuous scroll. He skates from 2016 to today and stops where it mattered.
// Without JavaScript or with reduced motion the same chapters are simply stacked down the page.
import { arrow, arrowUpRight, companionSheet, diagram, escapeHtml, framing, head, icon, list, loopVideo, outcomeValue, stackLine, words } from "../../lib/html.js";
import { mediaCdn, personalProjects, profile, workProjects } from "../../data.js";
import * as sets from "./sets.js";

const project = (id) => personalProjects.find((item) => item.id === id);
const work = (id) => workProjects.find((item) => item.id === id);
const outcomes = (id) => work(id).outcomes;

const mail = `<a class="btn btn-solid" href="mailto:${profile.email}">Get in touch${arrowUpRight}</a>`;
const resume = `<a class="btn" href="${profile.resume}" target="_blank" rel="noreferrer">${icon("file-text")}Resume</a>`;

const screen = (id) => {
  const item = project(id);
  return `<div class="cinema" data-product="${id}"><a class="shelf-media has-loop" href="${item.url}" target="_blank" rel="noreferrer" tabindex="-1"><span class="shelf-view"><img class="shelf-still" src="${item.loop.poster}" alt="${escapeHtml(item.imageAlt)}" loading="lazy" decoding="async" style="${framing(item.loop)}" />${loopVideo({ ...item.loop, poster: "" }, "shelf-loop")}</span></a><i></i><i></i></div>`;
};
const productCopy = (id, title, body) => {
  const item = project(id);
  return `<p class="ch-app"><img class="app-mark" src="${item.mark}" alt="" width="40" height="40" /><span><strong>${escapeHtml(item.name)}</strong><span class="mono">${escapeHtml(item.status)}</span></span></p>
      <h2>${words(title)}</h2>
      <p>${escapeHtml(body)}</p>
      <p class="mono stack">${stackLine(item.stack)}</p>
      <div class="actions"><a class="btn btn-solid btn-sm" href="${item.primary.href}" target="_blank" rel="noreferrer">${escapeHtml(item.primary.label)}${arrowUpRight}</a><a class="btn btn-sm" href="${item.film.src}" target="_blank" rel="noreferrer" data-film data-poster="${item.film.poster}" data-title="${escapeHtml(item.name)} in ${item.film.seconds} seconds"><span class="play" aria-hidden="true"></span>Watch the film<span class="dim">${item.film.seconds} s</span></a></div>`;
};
// Only the stacked version shows these; on stage he is there himself.
const still = (pose) => `<img class="ch-still" src="/assets/companion/${pose}.webp" alt="" width="232" height="200" loading="lazy" decoding="async" />`;
const stats = (items) => `<dl class="ch-stats">${items.map(([value, label]) => `<div><dt class="display-num">${outcomeValue(value)}</dt><dd>${escapeHtml(label)}</dd></div>`).join("")}</dl>`;

/* year: the numeral he rides past. x: where he stops on screen, 0 to 1. pose: what he does there.
   road: the ground between this stop and the next one. Every fact below also appears in data.js. */
export const chapters = [
  {
    id: "start", label: "Start", x: 0.6, pose: "wave", road: "dip", sky: 0,
    copy: `<p class="kicker">${escapeHtml(profile.role)}<br />${escapeHtml(profile.location)} · Remote</p>
      <h1>${words(profile.tagline)}</h1>
      <p class="lead">It took a call centre, a help desk, around a thousand businesses and some restaurant kitchens in Dubai to get here. Scroll, and I’ll take you the way I came.</p>
      <div class="actions">${mail}${resume}<a class="textlink" href="/facts/">Just the facts${arrow}</a></div>`,
    set: still("wave"),
  },
  {
    id: "y2016", year: "2016", label: "2016", x: 0.52, pose: "listen", road: "hill", sky: 1,
    copy: `<h2>${words("It started on the *phone*.")}</h2>
      <p>My first job was in a call centre, doing sales at Tregi Kosovo. It taught me to listen for the real problem.</p>`,
    set: sets.callCentre(),
  },
  {
    id: "y2017", year: "2017", label: "2017", x: 0.5, pose: "type", road: "jump", sky: 2,
    copy: `<h2>${words("Then the help *desk*.")}</h2>
      <p>Technical support at Bit by Bit, then project management and digital marketing at Beautyque. Those years are why I care about the people who operate the software.</p>`,
    set: sets.helpDesk(),
  },
  {
    id: "y2019", year: "2019", label: "2019", x: 0.44, pose: "code", road: "dip", sky: 3,
    copy: `<h2>${words("So I learned to build the *fix*.")}</h2>
      <p>I became a developer in 2019. First an ERP migration at CREA-KO, then C# desktop software at Infotech, for a suite used by around 1,000 businesses: tills, stock, invoices, repair shops, even fuel pumps.</p>
      ${stats([["15 s → 2 s", "to look up a part in a car-repair shop"]])}`,
    set: sets.street(),
  },
  {
    id: "y2021", year: "2021", label: "2021", x: 0.46, pose: "inspect", road: "jump", sky: 4,
    copy: `<h2>${words("Then I went to *watch* it being used.")}</h2>
      <p>As Chief Experience Officer I led customer experience and QA for Orderific, and grew QA from two people to five. In Dubai I watched chefs use our kitchen screens. The touch controls were too small, and there was information they did not need.</p>`,
    set: sets.kitchen(),
  },
  {
    id: "y2023", year: "2023", label: "2023", x: 0.4, pose: "cheer", road: "hill", sky: 5,
    copy: `<h2>${words("And came back to *build* it.")}</h2>
      <p>I chose to return to hands-on engineering. Today I lead teams of 3–5 on the same platform, which serves thousands of restaurants, and on the internal tools around it.</p>
      ${stats(outcomes("orderific").map((item) => [item.value, item.label]))}
      <div class="actions cases">${workProjects.map((item) => `<button type="button" class="btn btn-sm" data-case="${item.id}">${escapeHtml({ orderific: "Orderific", testingmill: "TestingMill", "figma-to-next": "Figma to React", "ai-infrastructure": "Model serving" }[item.id])}</button>`).join("")}</div>`,
    set: sets.platform(),
  },
  {
    id: "clipvault", year: "After hours", label: "After hours", x: 0.45, pose: "blaster", road: "jump", sky: 6, product: true,
    copy: productCopy("clipvault", "After hours, I build my *own*.", "A Windows game-clipping app I built for my own use. A replay buffer saves a clip on a hotkey, ready to trim and export. Friends and I have used it daily for months."),
    set: screen("clipvault"),
  },
  {
    id: "showtracker", label: "ShowTracker", minor: true, x: 0.45, pose: "popcorn", road: "dip", sky: 6, product: true,
    copy: productCopy("showtracker", "One more *episode*.", "A TV, anime and movie tracker for web and mobile, with shared watchlists. Reworking how it reads data cut the volume by about 84% in a 203-title replay test."),
    set: screen("showtracker"),
  },
  {
    id: "nestor", label: "Nestor", minor: true, x: 0.45, pose: "inspect", road: "hill", sky: 7, product: true,
    copy: productCopy("nestor", "And one still *cooking*.", "A local-first desktop workspace for finding, scoring and tracking job applications. In active development."),
    set: screen("nestor"),
  },
  {
    id: "today", year: "Today", label: "Today", x: 0.765, pose: "yuna", road: "jump", sky: 8,
    copy: `<h2>${words("These *days*.")}</h2>
      <p>Full-time at AutomatedPros, and part-time Technical Lead at Nordri, where I am the only engineer on a Swiss services marketplace.</p>
      <p>Off the clock: building my own tools, cooking over charcoal, games, and walks with Yuna.</p>
      <div class="actions"><a class="btn btn-sm" href="/facts/#experience">Every role, in detail${arrow}</a></div>`,
    set: sets.home() + still("yuna-pet"),
  },
  {
    id: "contact", year: "You", label: "Contact", x: 0.62, pose: "send", road: "", sky: 9,
    copy: `<h2>${words("Now tell me what *you’re* building.")}</h2>
      <p>Open to senior full-stack and product engineering roles, working remotely from Prishtina.</p>
      <button class="big-email" type="button" data-copy="${profile.email}" aria-label="Copy email address ${profile.email}"><span class="big-email-text">${escapeHtml(profile.email.split("@")[0])}<span class="email-at" data-email-at>@</span>${escapeHtml(profile.email.split("@")[1])}</span><span class="big-email-hint mono" aria-live="polite">${icon("copy")}<span data-copy-label>Copy email address</span></span></button>
      <div class="actions"><a class="btn btn-solid" href="mailto:${profile.email}">Send an email${arrowUpRight}</a><a class="btn" href="${profile.linkedin}" target="_blank" rel="noreferrer">${icon("linkedin")}LinkedIn</a><a class="btn" href="${profile.github}" target="_blank" rel="noreferrer">${icon("github")}GitHub</a>${resume}</div>`,
    set: sets.mailbox() + still("release"),
  },
];

const caseDialog = (item) => `
    <dialog class="case" id="case-${item.id}" aria-labelledby="case-${item.id}-title">
      <div class="case-frame">
        <button class="film-close case-close" type="button" aria-label="Close">${icon("x")}</button>
        <p class="tag">${escapeHtml(item.tag)}</p>
        <h2 id="case-${item.id}-title" class="spread-title">${escapeHtml(item.name ? `${item.name}: ${item.title.toLowerCase()}` : item.title)}</h2>
        <p class="spread-summary">${escapeHtml(item.summary)}</p>
        <figure class="diagram-frame reveal">
          <div class="diagram-scroll" role="group" aria-label="${escapeHtml(item.title)}">${diagram(item.diagram, item.id)}</div>
          <figcaption class="mono"><span class="diagram-caption-label" data-diagram-note data-default="Hover a node to see what it does">Hover a node to see what it does</span>${item.diagram.sim ? `<button type="button" class="sim-btn" data-diagram-sim="${item.diagram.sim}"><span class="sim-dot" aria-hidden="true"></span>${escapeHtml(item.diagram.simLabel)}</button>` : ""}</figcaption>
        </figure>
        ${item.outcomes.length ? `<div class="outcomes" data-count="${item.outcomes.length}">${item.outcomes.map((o) => `<div><strong class="display-num">${outcomeValue(o.value)}</strong><span>${escapeHtml(o.label)}</span></div>`).join("")}</div>` : ""}
        ${item.points.length ? list(item.points) : ""}
        <p class="mono stack">${stackLine(item.stack)}</p>
      </div>
    </dialog>`;

export function render({ version }) {
  const description = `${profile.name} is a senior full-stack software engineer. From a call centre to restaurant kitchens to the software that runs them: scroll along.`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="color-scheme" content="dark" />
    ${head({
      profile, description, version, cssHref: "/styles.css", themeColor: "#08080c",
      extraHead: `<link rel="stylesheet" href="/story.css?v=${version}" />\n    ${mediaCdn ? `<link rel="preconnect" href="${mediaCdn}" crossorigin />` : ""}`,
    })}
  </head>
  <body class="story-page">
    <div id="top" class="top-anchor" aria-hidden="true"></div>
    <div class="grain" aria-hidden="true"></div>
    <nav aria-label="Shortcut"><a class="skip-link" href="/facts/">Skip to the plain version</a></nav>
    <header class="site-header story-header">
      <div class="wrap header-inner">
        <a class="brand" href="#top" aria-label="${escapeHtml(profile.name)}, back to the start"><span class="brand-first">${escapeHtml(profile.firstName)}</span> <span class="brand-last">${escapeHtml(profile.lastName)}</span></a>
        <div class="header-actions">
          <span class="avail"><span class="avail-dot" aria-hidden="true"></span>${escapeHtml(profile.availability)}</span>
          <a class="story-facts" href="/facts/"><span>Just the </span>facts</a>
          <a class="btn btn-solid btn-sm" href="mailto:${profile.email}">Email me${arrowUpRight}</a>
        </div>
      </div>
    </header>
    <main id="main" class="story" data-story data-sheet="${companionSheet()}">
      <div class="stage">
        <div class="sky" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="sky-${i}"></i>`).join("")}<b class="stars"></b><b class="sun"></b><b class="moon"></b></div>
        <div class="far" aria-hidden="true"></div>
        <div class="ride-track">
          ${chapters
            .map(
              (ch, index) => `
          <section class="ch${ch.product ? " ch-product" : ""}${index === 0 ? " ch-start" : ""}" id="${ch.id}" data-x="${ch.x}" data-pose="${ch.pose}" data-road="${ch.road}" data-sky="${ch.sky}" aria-label="${escapeHtml(ch.year || ch.label)}">
            ${ch.year ? `<p class="ch-year${/^\d/.test(ch.year) ? "" : " word"}${ch.year.length > 5 ? " long" : ""}" aria-hidden="${index > 0 && !/^\d/.test(ch.year)}">${escapeHtml(ch.year)}</p>` : ""}
            <div class="ch-copy">${ch.copy}</div>
            <div class="ch-set"${ch.product ? "" : ' aria-hidden="true"'}>${ch.set}</div>
          </section>`,
            )
            .join("")}
        </div>
        <svg class="ground" aria-hidden="true"><path class="soil" /><path class="road-ahead" /><path class="road-done" /></svg>
        <div class="rider" aria-hidden="true"><span class="rider-shadow"></span><svg class="rider-board" viewBox="0 0 56 17"><rect x="3" y="4" width="50" height="5" rx="2.500" fill="#463222" stroke="#ffb454" stroke-width="1.300"/><path d="M12 6.500H44" stroke="#ffcd85" opacity=".7"/><circle cx="14" cy="12.600" r="3.200" fill="#f2efe9" stroke="#221e1a"/><circle cx="42" cy="12.600" r="3.200" fill="#f2efe9" stroke="#221e1a"/></svg><span class="rider-body"><i></i></span><span class="rider-fx"></span><span class="rider-say"></span></div>
        <nav class="miles" aria-label="Chapters"><span class="miles-line" aria-hidden="true"><i></i></span>${chapters.map((ch) => `<a href="#${ch.id}"${ch.minor ? ' class="minor"' : ""} aria-label="${escapeHtml(ch.label)}"><span class="miles-dot" aria-hidden="true"></span><span class="miles-label" aria-hidden="true">${escapeHtml(ch.label)}</span></a>`).join("")}</nav>
        <p class="hint mono" aria-hidden="true"><i></i>Scroll to ride along</p>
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
