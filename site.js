// "Journal" design: the main site. Renders index.html from data.js.
import { accent, arrow, arrowUpRight, brandsFirst, chrono, collage, companion, diagram, dotnav, escapeHtml, head, icon, list, loopVideo, outcomeValue, rich, skill, stackLine, words } from "./lib/html.js";
import {
  heroShots,
  about,
  contact,
  earlierRoles,
  experience,
  mediaCdn,
  milestones,
  path,
  personalProjects,
  profile,
  sectionIntros,
  skillTiers,
  smallProjects,
  workProjects,
  workflow,
} from "./data.js";

export { escapeHtml };

// Where each tool shows up, read from the stack lines and role descriptions already on the page. Nothing is typed twice.
const TOOL_ALIASES = { "C# / .NET": ["C#", ".NET"], "C++ (libobs)": ["C++"], "Tailwind CSS": ["Tailwind CSS", "NativeWind"] };
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const jobText = (job) => [job.summary, ...job.points.map((point) => (typeof point === "string" ? point : `${point.result} ${point.how || ""}`))].join(" ");
const usedIn = (item) => {
  const names = TOOL_ALIASES[item] || [item];
  const inText = (text) => names.some((name) => new RegExp(`(^|[\\s/(])${escapeRegExp(name)}(?! Native)(?=$|[\\s,.;/)])`).test(text));
  const fromStacks = [...workProjects, ...personalProjects]
    .filter((project) => project.stack.split(" · ").some((part) => names.includes(part)))
    .map((project) => project.name || project.title.split(" /")[0]);
  const fromRoles = experience.filter((job) => inText(jobText(job))).map((job) => job.company.replace(/ L\.L\.C\.$/, ""));
  return [...new Set([...fromStacks, ...fromRoles])];
};

const navItems = [
  ["#work", "01", "Work"],
  ["#products", "02", "Products"],
  ["#experience", "03", "Experience"],
  ["#about", "04", "About"],
  ["#contact", "05", "Contact"],
];

function header({ fromNotFound = false } = {}) {
  return `
    <header class="site-header">
      <div class="wrap header-inner">
        <a class="brand" href="${fromNotFound ? "/" : "#top"}" aria-label="${escapeHtml(profile.name)}, ${fromNotFound ? "home" : "back to top"}">
          <span class="brand-first">${escapeHtml(profile.firstName)}</span>
          <span class="brand-last">${escapeHtml(profile.lastName)}</span>
        </a>
        <nav class="site-nav" id="site-nav" aria-label="Main">
          <span class="nav-pill" aria-hidden="true"></span>
          ${navItems.map(([href, num, label], index) => `<a href="${fromNotFound ? "/" : ""}${href}" style="--n:${index}"><span class="nav-num mono" aria-hidden="true">${num}</span>${label}</a>`).join("")}
          <a class="mobile-canvas" href="/canvas/" style="--n:5"><span class="nav-num mono" aria-hidden="true">+</span>Canvas</a>
          <p class="nav-foot" style="--n:6"><span class="avail"><span class="avail-dot" aria-hidden="true"></span>${escapeHtml(profile.availability)}</span><span class="mono">${escapeHtml(profile.location)}</span></p>
        </nav>
        <div class="header-actions">
          <span class="avail"><span class="avail-dot" aria-hidden="true"></span>${escapeHtml(profile.availability)}</span>
          <a class="canvas-link" href="/canvas/" title="Explore the same content as a spatial canvas">${icon("panels-top-left")}<span>Canvas</span></a>
          <a class="btn btn-solid btn-sm" href="mailto:${profile.email}">Email me${arrowUpRight}</a>
          <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span></span><span></span></button>
        </div>
      </div>
      <span class="scroll-progress" aria-hidden="true"></span>
    </header>`;
}

function hero() {
  return `
    <section class="hero" id="hero" aria-labelledby="hero-title">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="kicker reveal">${escapeHtml(profile.role)}<br />${escapeHtml(profile.location)} <span class="sep">·</span> ${escapeHtml(profile.timezone)} <span class="sep">·</span> Remote</p>
          <h1 id="hero-title" class="display reveal-words">${words(profile.tagline)}</h1>
          <p class="lead reveal" style="--i:3">${rich(profile.pitch)}</p>
          <div class="actions reveal" style="--i:4">
            <a class="btn btn-solid" href="mailto:${profile.email}">Get in touch${arrowUpRight}</a>
            <a class="btn" href="${profile.resume}" target="_blank" rel="noreferrer">${icon("file-text")}Resume</a>
            <a class="textlink" href="${profile.github}" target="_blank" rel="noreferrer">${icon("github")}GitHub</a>
            <a class="textlink" href="${profile.linkedin}" target="_blank" rel="noreferrer">${icon("linkedin")}LinkedIn</a>
          </div>
        </div>
        <div class="hero-demo">
          ${collage(heroShots)}
        </div>
      </div>
    </section>`;
}

const headingIds = { "01": "work-title", "02": "products-title", "03": "experience-title" };
function sectionHead(num, eyebrow, title, muted, intro = "") {
  return `
        <div class="section-head">
          <p class="kicker reveal"><span class="num">${num}</span>${escapeHtml(eyebrow)}</p>
          <h2 id="${headingIds[num]}" class="display-2 reveal-words">${words(title, muted)}</h2>
          ${intro ? `<p class="intro reveal" style="--i:2">${escapeHtml(intro)}</p>` : ""}
        </div>`;
}

// Hint, optional simulation, and the narrow-screen scroll buttons shared by every system diagram.
const diagramCaption = (spec) => `
              <figcaption class="mono">
                <span class="diagram-caption-label" data-diagram-note data-default="Hover a node to see what it does">Hover a node to see what it does</span>
                ${spec.sim ? `<button type="button" class="sim-btn" data-diagram-sim="${escapeHtml(spec.sim)}"><span class="sim-dot" aria-hidden="true"></span>${escapeHtml(spec.simLabel)}</button>` : ""}
              </figcaption>`;

function work() {
  return `
    <section id="work" class="section section-work" aria-labelledby="work-title">
      <div class="wrap">
        ${sectionHead("01", "Selected work", "Production systems", "and internal tools.", sectionIntros.work)}
      </div>
      ${workProjects
        .map(
          (project) => `
      <article class="spread${project.compact ? " spread-compact" : ""}" id="${project.id}">
        <div class="wrap spread-grid">
          <div class="spread-side">
            <div class="spread-sticky">
              <p class="spread-index mono reveal">${project.index}</p>
              ${
                project.name
                  ? `<a class="spread-brand reveal" href="${project.url}" target="_blank" rel="noreferrer"><img class="app-mark" src="${project.mark}" alt="" width="36" height="36" loading="lazy" decoding="async" /><span>${escapeHtml(project.name)}</span><span class="mono dim">${escapeHtml(project.url.replace("https://", ""))}${arrowUpRight}</span></a>`
                  : ""
              }
              <p class="tag reveal" style="--i:1">${escapeHtml(project.tag)}</p>
              <h3 class="spread-title reveal" style="--i:1">${escapeHtml(project.title)}</h3>
              <p class="spread-summary reveal" style="--i:2">${escapeHtml(project.summary)}</p>
              <p class="mono stack reveal" style="--i:3">${stackLine(project.stack)}</p>
            </div>
          </div>
          <div class="spread-main">
            <figure class="diagram-frame reveal" data-diagram-stage="${project.id}">
              <div class="diagram-scroll" role="group" aria-label="${escapeHtml(project.name || project.title)} ${project.compact ? "architecture" : "workflow"}">
                ${diagram(project.diagram, project.id)}
              </div>${diagramCaption(project.diagram)}
            </figure>
            ${project.outcomes.length ? `<div class="outcomes reveal" data-count="${project.outcomes.length}">
              ${project.outcomes.map((outcome, index) => `<div style="--n:${index}"><strong class="display-num">${outcomeValue(outcome.value)}</strong><span>${escapeHtml(outcome.label)}</span></div>`).join("")}
            </div>` : ""}
            ${project.points.length ? list(project.points, "list reveal-items") : ""}
          </div>
        </div>
      </article>`,
        )
        .join("")}
    </section>`;
}

function products() {
  return `
    <section id="products" class="section section-products" aria-labelledby="products-title">
      <div class="wrap">
        ${sectionHead("02", "Personal products", "Built, shipped,", "and used daily.", sectionIntros.products)}
        <div class="shelf">
          ${personalProjects
            .map(
              (project, index) => `
          <article class="shelf-item" data-product="${escapeHtml(project.id)}">
            <a class="shelf-media${project.loop ? " has-loop" : ""} reveal-media" data-product-stage="${escapeHtml(project.id)}" href="${project.url}" target="_blank" rel="noreferrer" tabindex="-1" aria-hidden="true">
              <span class="shelf-view">
                <img class="shelf-still" src="${project.loop?.poster || project.image}" alt="${escapeHtml(project.imageAlt)}" loading="lazy" decoding="async"${project.loop ? ` style="--zoom:${project.loop.zoom || 1};--pos:${project.loop.pos || (project.loop.zoom ? "50% 50%" : "0 0")}"` : ""} />
                ${
                  project.loop
                    ? loopVideo({ src: project.loop.src, webm: project.loop.webm, zoom: project.loop.zoom, pos: project.loop.pos }, "shelf-loop")
                    : ""
                }
              </span>
              <span class="shelf-open mono">${escapeHtml(project.url.replace("https://", ""))}${arrowUpRight}</span>
            </a>
            <div class="shelf-copy">
              <div class="shelf-head reveal">
                <img class="app-mark" src="${project.mark}" alt="" width="44" height="44" loading="lazy" decoding="async" />
                <div>
                  <h3><a href="${project.url}" target="_blank" rel="noreferrer">${escapeHtml(project.name)}${arrowUpRight}</a></h3>
                  <p class="mono shelf-status">${escapeHtml(project.status)}</p>
                </div>
              </div>
              <p class="shelf-summary reveal" style="--i:1">${escapeHtml(project.summary)}</p>
              ${list(project.points, "list reveal-items")}
              <p class="mono stack reveal">${stackLine(project.stack)}</p>
              <div class="shelf-links reveal" style="--i:1">
                <a class="btn btn-sm btn-solid" href="${project.primary.href}" target="_blank" rel="noreferrer">${escapeHtml(project.primary.label)}${arrowUpRight}</a>
                ${
                  project.film
                    ? `<a class="btn btn-sm" href="${project.film.src}" target="_blank" rel="noreferrer" data-film${project.film.webm ? ` data-webm="${project.film.webm}"` : ""} data-poster="${project.film.poster}" data-title="${escapeHtml(project.name)} in ${project.film.seconds} seconds"><span class="play" aria-hidden="true"></span>Watch the film<span class="dim">${project.film.seconds} s</span></a>`
                    : ""
                }
                ${project.repo !== project.primary.href ? `<a class="textlink" href="${project.repo}" target="_blank" rel="noreferrer">GitHub${arrowUpRight}</a>` : ""}
              </div>
            </div>
          </article>`,
            )
            .join("")}
        </div>
        <div class="minis reveal">
          ${smallProjects
            .map(
              (project) => `
          <a class="mini" href="${project.url}" target="_blank" rel="noreferrer">
            <span class="mini-name">${escapeHtml(project.name)}${arrowUpRight}</span>
            <span class="mini-sum">${escapeHtml(project.summary)}</span>
          </a>`,
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function experienceSection() {
  return `
    <section id="experience" class="section section-experience" aria-labelledby="experience-title">
      <div class="wrap">
        <div class="exp-header">
          ${sectionHead("03", "Experience", "Seven years across", "engineering, QA, and CX.", sectionIntros.experience)}
          <div class="exp-switcher reveal" role="tablist" aria-label="Experience view">
            <span class="exp-pill" aria-hidden="true"></span>
            <button class="exp-tab active" type="button" role="tab" id="tab-timeline" aria-controls="panel-timeline" aria-selected="true" data-exp-view="timeline">Timeline</button>
            <button class="exp-tab" type="button" role="tab" id="tab-roles" aria-controls="panel-roles" aria-selected="false" tabindex="-1" data-exp-view="roles">Role list</button>
          </div>
        </div>
        <div class="exp-panel exp-timeline-panel" id="panel-timeline" role="tabpanel" aria-labelledby="tab-timeline" data-exp-panel="timeline">
          ${chrono({ experience, milestones })}
        </div>
        <div class="exp-panel exp-roles-panel" id="panel-roles" role="tabpanel" aria-labelledby="tab-roles" data-exp-panel="roles">
          <div class="role-list" data-role-list>
            <span class="role-line" aria-hidden="true"><i></i></span>
            ${experience.map((job) => `
            <article class="role-entry${job.current ? " is-current" : ""} reveal" id="role-${job.id}">
              <div class="role-meta-col">
                <p class="mono role-dates">${escapeHtml(job.period)}</p>
                <p class="mono role-company">${escapeHtml(job.company)}</p>
                <p class="mono role-mode">${escapeHtml(job.mode)}</p>
              </div>
              <div class="role-body-col">
                <h3>${escapeHtml(job.title)}</h3>
                <p class="role-summary">${escapeHtml(job.summary)}</p>
                ${job.points.length ? list(job.points) : ""}
              </div>
            </article>`).join("")}
          </div>
          <p class="earlier reveal">${escapeHtml(earlierRoles)}</p>
        </div>
      </div>
      <div class="wrap work-method" aria-labelledby="loop-title">
        <p class="kicker reveal">How I work</p>
        <h3 id="loop-title" class="display-3 reveal-words">${words("From understanding the problem to checking the result.")}</h3>
        <ol class="method-steps">${workflow.map((step, i) => `<li class="reveal" style="--i:${i * 2}"><span class="method-num mono">0${i + 1}</span><h4>${escapeHtml(step.title)}</h4><p>${escapeHtml(step.body)}</p></li>`).join("")}</ol>
      </div>
      <div class="wrap skills-block" aria-labelledby="skills-title">
        <p class="kicker reveal">Skills</p>
        <h3 id="skills-title" class="display-3 reveal-words">${words("The tools I ship with.")}</h3>
        <div class="skills-grid">
          ${skillTiers.map((tier) => `<div class="skill-row reveal-items"><h4 class="mono skill-cat">${escapeHtml(tier.name)}</h4><div class="skill-chips">${brandsFirst(tier.items).map((item, i) => skill(item, "skill", { order: i, used: usedIn(item) })).join("")}</div></div>`).join("")}
        </div>
        <p class="mono skills-note" data-skills-note data-default="Hover a tool to see where I have used it" aria-live="polite">Hover a tool to see where I have used it</p>
      </div>
    </section>`;
}

function aboutSection() {
  const renderFactValue = (fact) => {
    if (fact.label !== "Off the clock") return escapeHtml(fact.value);
    return escapeHtml(fact.value)
      .replace("cooking over charcoal", '<span class="about-cue" data-about-cue="grill">cooking over charcoal</span>')
      .replace("Yuna the Pomeranian", '<span class="about-cue" data-about-cue="yuna">Yuna the Pomeranian</span>');
  };
  return `
    <section id="about" class="section section-about" aria-labelledby="about-title">
      <div class="wrap">
        <p class="kicker reveal"><span class="num">04</span>About</p>
        <h2 id="about-title" class="display-2 reveal-words">${words(about.quote)}</h2>
        <div class="about-grid">
          <div class="about-copy reveal">
            <p class="lead">${escapeHtml(about.lead)}</p>
            <p>${escapeHtml(about.body)}</p>
          </div>
          <dl class="facts reveal-items" data-about-stage="facts">
            ${about.facts.map((fact, index) => `<div style="--n:${index}"><dt class="mono">${escapeHtml(fact.label)}</dt><dd>${renderFactValue(fact)}</dd></div>`).join("")}
          </dl>
        </div>
        <ol class="path" data-path aria-label="Career path, short version">
          <li class="path-line" aria-hidden="true"><i></i></li>
          ${path.map((step, index) => `<li class="path-step" style="--n:${index}"><span class="path-dot" aria-hidden="true"></span><span class="mono path-year">${escapeHtml(step.year)}</span><strong>${escapeHtml(step.label)}</strong><span class="path-note">${escapeHtml(step.note)}</span></li>`).join("")}
        </ol>
      </div>
    </section>`;
}

function contactSection() {
  const [userPart, domainPart] = profile.email.split("@");
  return `
    <section id="contact" class="section section-contact" aria-labelledby="contact-title">
      <div class="wrap">
        <p class="kicker reveal"><span class="num">05</span>Contact</p>
        <h2 id="contact-title" class="display-2 reveal-words">${words(contact.heading)}</h2>
        <p class="intro reveal">${escapeHtml(contact.body)}</p>
        <div class="big-email-row reveal" data-contact-stage="email">
          <button class="big-email" type="button" data-copy="${profile.email}" aria-label="Copy email address ${profile.email}">
            <span class="big-email-text">${escapeHtml(userPart)}<span class="email-at" data-email-at>@</span>${escapeHtml(domainPart)}</span>
            <span class="big-email-hint mono" aria-live="polite">${icon("copy")}<span data-copy-label>Copy email address</span></span>
          </button>
        </div>
        <div class="contact-row reveal">
          <div class="actions">
            <a class="btn btn-solid" href="mailto:${profile.email}">Send an email${arrowUpRight}</a>
            <a class="btn" href="${profile.linkedin}" target="_blank" rel="noreferrer">${icon("linkedin")}LinkedIn</a>
            <a class="btn" href="${profile.github}" target="_blank" rel="noreferrer">${icon("github")}GitHub</a>
            <a class="btn" href="${profile.resume}" target="_blank" rel="noreferrer">${icon("file-text")}Resume</a>
          </div>
          <div class="fit">
            <p class="mono">Good fit for</p>
            ${list(contact.fit)}
          </div>
        </div>
      </div>
    </section>`;
}

function footer() {
  return `
    <footer class="site-footer">
      <div class="wrap footer-inner">
        <p>© ${new Date().getFullYear()} ${escapeHtml(profile.name)}</p>
        <p class="mono footer-meta"><span>${escapeHtml(profile.location)}</span><span data-local-time>${escapeHtml(profile.timezone)}</span><span>Updated ${escapeHtml(profile.updated)}</span></p>
        <a href="#top" class="textlink">Back to top${arrow}</a>
      </div>
    </footer>`;
}

export function renderNotFound({ version, cssHref = "/styles.css" }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="color-scheme" content="dark" />
    <meta name="robots" content="noindex" />
    ${head({
      profile,
      title: `Page not found | ${profile.name}`,
      description: "That page does not exist.",
      version,
      cssHref,
      themeColor: "#0b0b0d",
    })}
  </head>
  <body>
    <div id="top" class="top-anchor" aria-hidden="true"></div>
    <div class="grain" aria-hidden="true"></div>
    ${header({ fromNotFound: true })}
    <main id="main" class="not-found">
      <img class="nf-companion" src="/assets/companion/inspect.webp" alt="" width="168" height="144" />
      <p class="kicker"><span class="num">404</span>Page not found</p>
      <h1 class="display">${accent("Nothing lives at this *address*.")}</h1>
      <p class="lead">The link may be old or mistyped. Everything about my work is on the main page.</p>
      <div class="actions">
        <a class="btn btn-solid" href="/">Back to the site${arrow}</a>
        <a class="btn" href="/canvas/">Open the canvas</a>
      </div>
    </main>
    ${footer()}
    <script src="/app.js?v=${version}" defer></script>
  </body>
</html>
`;
}

// One dialog shared by every "Watch the film" link; app.js fills it in on click.
const filmDialog = () => `
    <dialog class="film" id="film" aria-labelledby="film-title">
      <div class="film-frame">
        <div class="film-bar">
          <p class="mono" id="film-title">Product film</p>
          <button class="film-close" type="button" aria-label="Close the film">${icon("x")}</button>
        </div>
        <video class="film-video" controls playsinline preload="none"></video>
      </div>
    </dialog>`;

export function renderIndex({ version, cssHref = "/styles.css" }) {
  const description = `${profile.name} is a senior full-stack software engineer building real-time operational products, QA automation, desktop tools, and internal developer tools. React, Next.js, TypeScript, Node.js, and .NET.`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="color-scheme" content="dark" />
    ${head({
      profile,
      description,
      version,
      cssHref,
      themeColor: "#0b0b0d",
      extraHead: `${mediaCdn ? `<link rel="preconnect" href="${mediaCdn}" crossorigin />\n    ` : ""}<script type="speculationrules">{"prerender":[{"urls":["/canvas/"],"eagerness":"moderate"}]}</script>`,
    })}
  </head>
  <body>
    <div id="top" class="top-anchor" aria-hidden="true"></div>
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="grain" aria-hidden="true"></div>
    ${header()}
    ${dotnav([["#hero", "Top"], ["#work", "Work"], ["#products", "Products"], ["#experience", "Experience"], ["#about", "About"], ["#contact", "Contact"]])}
    <main id="main">
      ${hero()}
      ${work()}
      ${products()}
      ${experienceSection()}
      ${aboutSection()}
      ${contactSection()}
    </main>
    ${footer()}
    <button class="back-to-top" type="button" data-back-to-top aria-label="Back to top" hidden>
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>
      <span class="mono">Top</span>
    </button>
    ${companion({ version })}
    ${filmDialog()}
    <script src="/app.js?v=${version}" defer></script>
  </body>
</html>
`;
}
