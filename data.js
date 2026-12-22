// Public portfolio content. Edit here, then run npm run build.

export const mediaCdn = "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com";

export const profile = {
  "firstName": "Ebrar",
  "lastName": "Dushullovci",
  "name": "Ebrar Dushullovci",
  "role": "Senior Full-Stack Software Engineer",
  "tagline": "I build software people use *at work*.",
  "description": "I’m Ebrar Dushullovci, a senior full-stack engineer in Prishtina, Kosovo. I’ve worked on .NET software, restaurant kitchen screens, testing platforms, self-hosted models and a Swiss services marketplace.",
  "pitch": "I’ve been building web, mobile and desktop software for **more than seven years**, mostly in **TypeScript, React/Next.js, Node.js and C#/.NET**. At AutomatedPros I **lead teams of 3–5 engineers** on Orderific, which serves **thousands of restaurants**, and on our internal tools.",
  "email": "ebrar.dushullovci@gmail.com",
  "github": "https://github.com/ebrardushullovcii",
  "linkedin": "https://www.linkedin.com/in/ebrar-dushullovci/",
  "resume": "/assets/resume/Ebrar-Dushullovci-Resume.pdf",
  "location": "Prishtina, Kosovo",
  "timezone": "CET/CEST",
  "workMode": "Remote across Europe, UK, and US time zones",
  "availability": "Available now",
  "updated": "December 2026",
  "siteUrl": "https://ebrar-dushullovci.netlify.app"
};

// What there is to see of Nordri before it opens: its preview site, and one job filmed in the real app with sample data.
export const nordri = {
  "url": "https://nordri-web-preview.vercel.app",
  "mark": "/assets/projects/nordri-mark.svg",
  "loop": { "src": "/assets/projects/nordri-job.mp4", "poster": "/assets/projects/nordri-job.webp" }
};

export const stackGroups = [
  {
    "name": "Frontend & Mobile",
    "items": [
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "shadcn/ui",
      "React Native",
      "Expo",
      "Electron"
    ]
  },
  {
    "name": "Backend & Data",
    "items": [
      "Node.js",
      "C# / .NET",
      "ASP.NET Core",
      "SQL Server",
      "PostgreSQL",
      "Convex",
      "SQLite",
      "REST APIs",
      "WebSockets",
      "SignalR",
      "Stripe"
    ]
  },
  {
    "name": "AI & Quality",
    "items": [
      "vLLM",
      "LiteLLM",
      "llama.cpp",
      "AI Agents & MCP",
      "Playwright",
      "Vitest",
      "xUnit",
      "NUnit"
    ]
  },
  {
    "name": "Platform & Systems",
    "items": [
      "AWS",
      "Docker",
      "Linux",
      "NGINX",
      "GitHub Actions",
      "CI/CD",
      "C++ (libobs)",
      "FFmpeg"
    ]
  }
];

export const skillTiers = [
  {
    "name": "Frontend & Mobile",
    "items": [
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "shadcn/ui",
      "React Native",
      "Expo",
      "Electron"
    ]
  },
  {
    "name": "Backend & Data",
    "items": [
      "Node.js",
      "C# / .NET",
      "ASP.NET Core",
      "SQL Server",
      "PostgreSQL",
      "Convex",
      "SQLite",
      "REST APIs",
      "WebSockets",
      "SignalR",
      "Stripe"
    ]
  },
  {
    "name": "AI & Quality",
    "items": [
      "vLLM",
      "LiteLLM",
      "llama.cpp",
      "AI Agents & MCP",
      "Playwright",
      "Vitest",
      "xUnit",
      "NUnit"
    ]
  },
  {
    "name": "Platform & Systems",
    "items": [
      "AWS",
      "Docker",
      "Linux",
      "NGINX",
      "GitHub Actions",
      "CI/CD",
      "C++ (libobs)",
      "FFmpeg"
    ]
  }
];

export const workProjects = [
  {
    "id": "orderific",
    "index": "01",
    "name": "Orderific",
    "url": "https://orderific.com",
    "mark": "/assets/projects/orderific-mark.webp",
    "tag": "Live in restaurants",
    "title": "Restaurant ordering and kitchen platform",
    "summary": "I lead 3–5 engineers on Orderific’s ordering and kitchen screens. I help design the system, review code and work directly with the people who use it.",
    "points": [
      {
        "result": "Orders reach the kitchen in under a second.",
        "how": "We replaced polling with one WebSocket per venue and put the order writes in a queue."
      },
      {
        "result": "Connecting a new partner takes about 40% less work.",
        "how": "Each one used to be wired in separately. Now delivery and payment partners share one order format, with adapters we can reuse."
      },
      {
        "result": "What I saw in Dubai.",
        "how": "I visited restaurants there and watched chefs use our kitchen screens. The buttons were too small, and the screens showed things they didn’t need. Both changed."
      },
      {
        "result": "Staff finish 98% of their tasks in usability tests.",
        "how": "It was 83% before we rebuilt their tablet screens in React."
      }
    ],
    "outcomes": [
      {
        "value": "<1s",
        "label": "from order to kitchen"
      },
      {
        "value": "83% → 98%",
        "label": "of tasks completed in usability tests"
      },
      {
        "value": "~40%",
        "label": "less work to connect a new partner"
      }
    ],
    "stack": "React · Next.js · TypeScript · Node.js · shadcn/ui · WebSockets · SQL",
    "diagram": {
      "sim": "orderific",
      "simLabel": "Simulate order",
      "nodes": [
        {
          "id": "app",
          "x": 10,
          "y": 30,
          "w": 124,
          "label": "Customer app",
          "sub": "web · kiosk",
          "note": "Web menus and kiosks send orders straight to the order service."
        },
        {
          "id": "pos",
          "x": 10,
          "y": 140,
          "w": 124,
          "label": "POS / service",
          "sub": "staff screens",
          "note": "Staff enter table and pickup orders on the rebuilt tablet screens."
        },
        {
          "id": "svc",
          "x": 196,
          "y": 85,
          "w": 132,
          "label": "Order service",
          "sub": "queued · WS",
          "core": true,
          "note": "All orders share one format. Writes are queued, and every venue has its own WebSocket."
        },
        {
          "id": "kds",
          "x": 392,
          "y": 30,
          "w": 124,
          "label": "Kitchen display",
          "sub": "<1s tickets",
          "note": "High-contrast tickets, sized for a busy kitchen after I watched chefs use them in Dubai."
        },
        {
          "id": "mgmt",
          "x": 392,
          "y": 140,
          "w": 124,
          "label": "Management",
          "sub": "dashboards",
          "note": "Sales, venue status and partner deliveries, all from the same stream of events."
        }
      ],
      "edges": [
        [
          "app",
          "svc"
        ],
        [
          "pos",
          "svc"
        ],
        [
          "svc",
          "kds"
        ],
        [
          "svc",
          "mgmt"
        ]
      ]
    }
  },
  {
    "id": "testingmill",
    "index": "02",
    "tag": "Internal platform",
    "title": "TestingMill",
    "summary": "I proposed TestingMill, led its development, built the core backend and worked on the Next.js frontend.",
    "points": [
      {
        "result": "How a run works.",
        "how": "QA sets up test templates and datasets. Developers run them one at a time or in batches, see results as they come in and can look back at past runs. Each failed test opens a ticket."
      }
    ],
    "outcomes": [
      {
        "value": "~20",
        "label": "developers use it"
      },
      {
        "value": "5–10",
        "label": "QA staff use it"
      },
      {
        "value": "Days → hrs",
        "label": "for a full round of tests",
        "plain": true
      }
    ],
    "stack": "TypeScript · Next.js · REST APIs · QA automation",
    "diagram": {
      "sim": "testingmill",
      "simLabel": "Run the tests",
      "nodes": [
        {
          "id": "tpl",
          "x": 10,
          "y": 85,
          "w": 116,
          "label": "Test templates",
          "sub": "defined by QA",
          "note": "QA defines reusable API tests and datasets here, without writing the setup code."
        },
        {
          "id": "api",
          "x": 176,
          "y": 85,
          "w": 116,
          "label": "API test cases",
          "sub": "executable",
          "core": true,
          "note": "A template plus a dataset makes a test that can be repeated."
        },
        {
          "id": "run",
          "x": 342,
          "y": 24,
          "w": 116,
          "label": "Batch runs",
          "sub": "on demand",
          "note": "Developers and QA run one test or a whole suite before a release."
        },
        {
          "id": "res",
          "x": 342,
          "y": 142,
          "w": 116,
          "label": "Results",
          "sub": "streamed live",
          "note": "Every step shows as passed or failed while the run is going, and past runs are kept."
        },
        {
          "id": "tkt",
          "x": 506,
          "y": 142,
          "w": 112,
          "label": "Ticket",
          "sub": "auto-created",
          "note": "A failed test opens a ticket with the trace of that run."
        }
      ],
      "edges": [
        [
          "tpl",
          "api"
        ],
        [
          "api",
          "run"
        ],
        [
          "run",
          "res"
        ],
        [
          "res",
          "tkt"
        ]
      ]
    }
  },
  {
    "id": "figma-to-next",
    "index": "03",
    "tag": "Internal tool",
    "title": "Figma-to-React / Next.js generation",
    "summary": "Laravel coordinates the pipeline. The part I built with a small team reads the frames in a Figma file, turns them into a tree of components and writes the React and Next.js code.",
    "points": [],
    "outcomes": [
      {
        "value": "~Half",
        "label": "the delivery time on design-heavy pages",
        "plain": true
      }
    ],
    "stack": "React · Next.js · TypeScript · Figma · Laravel",
    "diagram": {
      "sim": "figma",
      "simLabel": "Generate components",
      "nodes": [
        {
          "id": "fig",
          "x": 10,
          "y": 72,
          "w": 124,
          "label": "Figma file",
          "sub": "nested structure",
          "note": "Nested frames, design tokens and layers are read straight from the Figma file."
        },
        {
          "id": "map",
          "x": 190,
          "y": 72,
          "w": 134,
          "label": "Generation",
          "sub": "Laravel pipeline",
          "core": true,
          "note": "The part I built with a small team. It runs inside a larger Laravel pipeline."
        },
        {
          "id": "tree",
          "x": 380,
          "y": 72,
          "w": 132,
          "label": "Component tree",
          "sub": "React / Next.js",
          "note": "React and Next.js components come out, ready for a developer to finish."
        }
      ],
      "edges": [
        [
          "fig",
          "map"
        ],
        [
          "map",
          "tree"
        ]
      ]
    }
  },
  {
    "id": "ai-infrastructure",
    "index": "04",
    "tag": "Infrastructure",
    "title": "Self-hosted model serving",
    "summary": "vLLM and llama.cpp run on GPU servers behind NGINX. LiteLLM routes requests to them through one OpenAI-compatible API, with a hosted API to fall back on. I checked how much the GPUs could handle and wrote guidelines for agents and tool calls. When requests timed out or failed, I traced the cause and worked with DevOps on the fix.",
    "points": [],
    "outcomes": [],
    "stack": "vLLM · LiteLLM · llama.cpp · Docker · NGINX · Linux",
    "diagram": {
      "sim": "serving",
      "simLabel": "Send a request",
      "nodes": [
        {
          "id": "team",
          "x": 10,
          "y": 85,
          "w": 104,
          "label": "Engineers",
          "sub": "IDEs · agents",
          "note": "Developers and coding agents send requests in the OpenAI format."
        },
        {
          "id": "rt",
          "x": 156,
          "y": 85,
          "w": 106,
          "label": "LiteLLM",
          "sub": "routing",
          "core": true,
          "note": "Picks a model server, and falls back to a hosted API when our GPUs are full."
        },
        {
          "id": "gw",
          "x": 304,
          "y": 85,
          "w": 114,
          "label": "NGINX gateway",
          "sub": "auth · TLS",
          "note": "Sits in front of the GPU servers and handles TLS, auth and stream timeouts."
        },
        {
          "id": "m1",
          "x": 462,
          "y": 30,
          "w": 106,
          "label": "vLLM",
          "sub": "GPU node A",
          "note": "One of our own model servers, set up for a whole team using it at once."
        },
        {
          "id": "m2",
          "x": 462,
          "y": 140,
          "w": 106,
          "label": "llama.cpp",
          "sub": "GPU node B",
          "note": "The second model server, tested for capacity and tool calls."
        }
      ],
      "edges": [
        [
          "team",
          "rt"
        ],
        [
          "rt",
          "gw"
        ],
        [
          "gw",
          "m1"
        ],
        [
          "gw",
          "m2"
        ]
      ]
    },
    "compact": true
  }
];

export const personalProjects = [
  {
    "id": "clipvault",
    "name": "ClipVault",
    "status": "Released Windows application",
    "url": "https://getclipvault.netlify.app",
    "repo": "https://github.com/ebrardushullovcii/ClipVault",
    "primary": {
      "label": "Website",
      "href": "https://getclipvault.netlify.app"
    },
    "mark": "/assets/projects/clipvault-mark.webp",
    "image": "/assets/projects/clipvault-960.webp",
    "imageAlt": "ClipVault 2.0.1 clip library showing captured VALORANT, Tekken 8, League of Legends, and Counter-Strike 2 highlights with filters and search",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/clipvault-loop.6f3d26ac.mp4",
      "poster": "/assets/projects/clipvault-loop.webp",
      "pos": "50% 50%",
      "zoom": 1.06
    },
    "film": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/clipvault-film.1fdf8224.mp4",
      "poster": "/assets/projects/clipvault-film.jpg",
      "seconds": 38
    },
    "summary": "A Windows app I built for myself to save game clips. Press a hotkey and it saves what just happened, with game and microphone audio on separate tracks, ready to trim and export.",
    "points": [
      "C++/libobs capture with NVENC hardware encoding and x264 software fallback; an Electron/React editor for trimming and FFmpeg export.",
      "Installer and portable releases on GitHub. Friends and I have used it daily for months."
    ],
    "stack": "C++ · libobs · Electron · React · FFmpeg"
  },
  {
    "id": "showtracker",
    "name": "ShowTracker",
    "status": "Live on the web",
    "url": "https://showtrackerapp.netlify.app",
    "repo": "https://github.com/ebrardushullovcii/ShowTracker",
    "primary": {
      "label": "Open the app",
      "href": "https://showtrackerapp.netlify.app"
    },
    "mark": "/assets/projects/showtracker-mark.webp",
    "image": "/assets/projects/showtracker-960.webp",
    "imageAlt": "ShowTracker desktop watchlist alongside the native iOS app showing live watch progress and shared queues",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/showtracker-loop.17e3f73a.mp4",
      "poster": "/assets/projects/showtracker-loop.webp"
    },
    "film": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/showtracker-film.06d69133.mp4",
      "poster": "/assets/projects/showtracker-film.jpg",
      "seconds": 40
    },
    "summary": "A TV, anime and movie tracker for web and mobile. It follows your progress and upcoming episodes, with imports and shared watchlists. My friends and I use it every day.",
    "points": [
      "Live on the web, built with Expo/React Native, TypeScript and Convex. There are iOS and Android builds too, but not in the app stores.",
      "It combines four media providers and recognizes the same episode in each. In a test with 203 titles, my rework cut the data it reads by about 84%."
    ],
    "stack": "Expo · React Native · TypeScript · Convex · NativeWind"
  },
  {
    "id": "nestor",
    "name": "Nestor",
    "status": "In development",
    "url": "https://trynestor.netlify.app",
    "repo": "https://github.com/ebrardushullovcii/Nestor",
    "primary": {
      "label": "Website",
      "href": "https://trynestor.netlify.app"
    },
    "mark": "/assets/projects/nestor-mark.webp",
    "image": "/assets/projects/nestor-960.webp",
    "imageAlt": "Nestor’s job list with a score next to every job, and the reasons for one of them. The jobs are made up.",
    "loop": {
      "src": "/assets/projects/nestor-loop.mp4",
      "poster": "/assets/projects/nestor-loop.webp"
    },
    // the same clip in light mode, for the ride: its screen stands there at three in the morning
    "atNight": {
      "src": "/assets/projects/nestor-loop-light.mp4",
      "poster": "/assets/projects/nestor-loop-light.webp"
    },
    "film": {
      "src": "/assets/projects/nestor-film.mp4",
      "poster": "/assets/projects/nestor-film.jpg",
      "seconds": 45
    },
    "summary": "A desktop app that finds jobs that fit you, writes a resume for each one and fills in the application. You check it and press send. Still in development.",
    "points": [
      "Every job gets a score with the reasons next to it, and one board shows where each application stands.",
      "Built with Electron and React. It fills in the forms in its own browser with Playwright, and your records are stored on your own computer in SQLite."
    ],
    "stack": "Electron · React · TypeScript · SQLite · Playwright"
  }
];

// One line under each section heading, so the page reads as a single story.
export const sectionIntros = {
  "work": "A restaurant platform, an internal testing platform, a Figma-to-React pipeline and our own AI servers.",
  "products": "ClipVault and ShowTracker are out and in daily use. Nestor is still in development.",
  "experience": ""
};

// The short version of the career, told in About. Every step also exists in `experience` or `milestones`.
export const path = [
  { "year": "2016", "label": "Call center and sales", "note": "My first job, at Tregi Kosovo." },
  { "year": "2017", "label": "Technical support", "note": "Support at Bit by Bit, then projects and digital marketing at Beautyque." },
  { "year": "2019", "label": ".NET developer", "note": "An ERP migration, then desktop software for around 1,000 businesses." },
  { "year": "2021", "label": "Chief Experience Officer", "note": "Led customer experience and QA for Orderific." },
  { "year": "2023", "label": "Back to engineering", "note": "Senior full-stack, leading teams of 3–5." },
  { "year": "2026", "label": "Technical lead", "note": "Part-time at Nordri, a Swiss marketplace for jobs around the house." }
];

export const heroShots = [
  {
    "id": "orderific",
    "name": "Orderific",
    "status": "Live in restaurants",
    "url": "https://orderific.com",
    "image": "/assets/projects/orderific-960.webp",
    "imageAlt": "Orderific restaurant dashboard with sales progress, new customers, weekly stats and latest orders, from Orderific’s public site",
    "pan": true
  },
  {
    "id": "nestor",
    "name": "Nestor",
    "status": "In development",
    "url": "https://trynestor.netlify.app",
    "image": "/assets/projects/nestor-960.webp",
    "imageAlt": "Nestor’s job list with a score next to every job, and the reasons for one of them. The jobs are made up.",
    "loop": {
      "src": "/assets/projects/nestor-loop.mp4",
      "poster": "/assets/projects/nestor-loop.webp"
    }
  },
  {
    "id": "showtracker",
    "name": "ShowTracker",
    "status": "Live on the web",
    "url": "https://showtrackerapp.netlify.app",
    "image": "/assets/projects/showtracker-960.webp",
    "imageAlt": "ShowTracker desktop watchlist alongside the native iOS app showing live watch progress and shared queues",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/showtracker-loop.17e3f73a.mp4",
      "poster": "/assets/projects/showtracker-loop.webp"
    }
  },
  {
    "id": "clipvault",
    "name": "ClipVault",
    "status": "Released for Windows",
    "url": "https://getclipvault.netlify.app",
    "image": "/assets/projects/clipvault-960.webp",
    "imageAlt": "ClipVault 2.0.1 clip library showing captured VALORANT, Tekken 8, League of Legends, and Counter-Strike 2 highlights with filters and search",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/clipvault-loop.6f3d26ac.mp4",
      "poster": "/assets/projects/clipvault-loop.webp",
      "zoom": 1.06,
      "pos": "50% 50%"
    }
  }
];

export const smallProjects = [
  {
    "name": "global-agent-skills",
    "url": "https://github.com/ebrardushullovcii/global-agent-skills",
    "summary": "Skills I reuse with AI coding agents for reviews, prototypes and handoffs, with scripts to install and sync them."
  },
  {
    "name": "Arcane Survivors",
    "url": "https://github.com/ebrardushullovcii/RogueLike",
    "summary": "A small Vampire Survivors-style browser game in Phaser 3 and TypeScript with weapons, upgrades, and waves."
  }
];

export const experience = [
  {
    "id": "automatedpros-senior",
    "period": "Jul 2023 – Present",
    "years": "2023 onward",
    "start": "2023-07",
    "end": null,
    "title": "Senior Full-Stack Software Engineer",
    "company": "AutomatedPros",
    "mode": "Full-time / Remote",
    "current": true,
    "summary": "I lead teams of 3–5 engineers on Orderific and our internal tools. I handle the architecture, code reviews and releases, and help run the LLMs we host ourselves.",
    "points": [
      {
        "result": "My team and I rewrote an Elixir/Phoenix codebase in Node.js because too few engineers could maintain the original stack."
      }
    ]
  },
  {
    "id": "nordri",
    "period": "Aug 2026 – Present",
    "years": "2026 onward",
    "start": "2026-08",
    "end": null,
    "title": "Technical Lead",
    "company": "Nordri",
    "mode": "Part-time / Remote",
    "current": true,
    "summary": "A Swiss marketplace for jobs around the house, in invite-only testing. I decide what gets built and build all of it: web, mobile, admin and payments, with TypeScript, Next.js, Expo/React Native, Convex and Stripe Connect.",
    "points": [
      {
        "result": "An interrupted payout can be retried without paying twice.",
        "how": "Each payout gets its own record before Stripe is called, and a retry uses that record instead of starting a new payout. Webhook events from Stripe are saved before they are processed, and retried if that fails."
      }
    ]
  },
  {
    "id": "infotech-consultant",
    "period": "Jan 2022 – Aug 2026",
    "years": "2022–26",
    "start": "2022-01",
    "end": "2026-08",
    "title": ".NET Consultant",
    "company": "Infotech L.L.C.",
    "mode": "Part-time consultancy / Remote",
    "alsoUsed": ["AWS"], // for the skills list; not mentioned in the text
    "summary": "I stayed on as a consultant after my years there as a developer. I reviewed the architecture, planned the move from .NET Framework to modern .NET, made slow SQL Server queries faster and helped when something broke in production.",
    "points": [
      {
        "result": "End-of-day reports went from minutes to seconds. I found the slow queries with execution plans, added missing indexes, replaced N+1 loops with set-based queries and precomputed the report tables."
      },
      {
        "result": "I mentored six junior developers with pairing and written guides, and got onboarding down from four weeks to ten days."
      }
    ]
  },
  {
    "id": "orderific-cxo",
    "period": "Nov 2021 – Jul 2023",
    "years": "2021–23",
    "start": "2021-11",
    "end": "2023-07",
    "title": "Chief Experience Officer",
    "company": "Orderific (AutomatedPros)",
    "mode": "Customer experience and QA leadership",
    "summary": "I ran customer experience and QA for Orderific, a product of AutomatedPros. I grew the QA team from two to five, chose its testing tools and made testing a required step before release, with automated checks for the most used features. Problems that kept coming up in support and QA helped decide what we fixed next.",
    "points": [
      "In July 2023 I went back to engineering, to build products again."
    ]
  },
  {
    "id": "infotech-developer",
    "period": "Aug 2019 – Jan 2022",
    "years": "2019–22",
    "start": "2019-08",
    "end": "2022-01",
    "title": ".NET Developer",
    "company": "Infotech L.L.C.",
    "mode": "Full-time / Hybrid",
    "summary": "I worked on C# desktop software (WPF, WinForms, SQL Server) that around 1,000 businesses used for point of sale, inventory, sales, automated invoicing and tax documents, restaurant orders, repair shops and fuel-pump control.",
    "points": [
      "The parts search for car repairs went from 15 seconds to 2. It used to load the whole catalog and filter it on the client. I moved the search into SQL Server, with indexes and pagination, and cached the reference lists.",
      "I led the development of a delivery web app in ASP.NET MVC, with sign-up, orders and live tracking, and tuned its database."
    ]
  },
  {
    "id": "crea-ko",
    "period": "Jan 2019 – Jul 2019",
    "years": "2019",
    "start": "2019-01",
    "end": "2019-07",
    "title": "Junior .NET Developer",
    "company": "CREA-KO",
    "mode": "First developer role",
    "summary": "I helped move a web ERP from .NET Framework to ASP.NET Core MVC, cleaned up frontend and backend modules and replaced outdated NuGet packages that caused security warnings.",
    "points": []
  }
];

export const milestones = [
  {
    "date": "2016-05",
    "label": "First job: call center and sales",
    "short": "Call center and sales",
    "detail": "At Tregi Kosovo.",
    "kind": "earlier"
  },
  {
    "date": "2017-06",
    "label": "Technical support, Bit by Bit",
    "short": "Technical support",
    "detail": "Helped customers with technical problems.",
    "kind": "earlier"
  },
  {
    "date": "2017-12",
    "label": "Digital marketing and project management, Beautyque",
    "short": "Marketing and projects",
    "detail": "Project management and digital marketing at Beautyque.",
    "kind": "earlier"
  },
  {
    "date": "2019-01",
    "label": "Became a developer",
    "short": "Became a developer",
    "detail": "At CREA-KO, moving an ERP from .NET Framework to ASP.NET Core MVC.",
    "kind": "career"
  },
  {
    "date": "2021-11",
    "label": "Chief Experience Officer",
    "short": "Chief Experience Officer",
    "detail": "Led customer experience and QA for Orderific, a product within AutomatedPros.",
    "kind": "career"
  },
  {
    "date": "2023-07",
    "label": "Back to hands-on engineering",
    "short": "Back to engineering",
    "detail": "Senior Full-Stack Software Engineer at AutomatedPros.",
    "kind": "career"
  },
  {
    "date": "2025-09",
    "label": "Arcane Survivors",
    "status": "Prototype",
    "detail": "A Vampire Survivors-style browser game in Phaser 3 and TypeScript: two classes, auto-attacking weapons, upgrades, and waves. Built for fun.",
    "kind": "project",
    "url": "https://github.com/ebrardushullovcii/RogueLike",
    "image": "/assets/projects/arcane-480.webp"
  },
  {
    "date": "2026-01",
    "label": "ClipVault",
    "status": "Released Windows application",
    "detail": "Saves game clips with a hotkey. The recorder is C++ with libobs, the editor Electron and React. Installer and portable version on GitHub.",
    "kind": "project",
    "url": "https://getclipvault.netlify.app",
    "image": "/assets/projects/clipvault-960.webp",
    "mark": "/assets/projects/clipvault-mark.webp"
  },
  {
    "date": "2026-02",
    "label": "ShowTracker",
    "status": "Live on the web",
    "detail": "A TV, anime and movie tracker, built with Expo/React Native and Convex. It’s live on the web. There are iOS and Android builds too, but not in the app stores.",
    "kind": "project",
    "url": "https://showtrackerapp.netlify.app",
    "image": "/assets/projects/showtracker-960.webp",
    "mark": "/assets/projects/showtracker-mark.webp"
  },
  {
    "date": "2026-03",
    "label": "Nestor",
    "status": "In development",
    "detail": "A desktop app that finds jobs that fit you, writes a resume for each one and fills in the application. Built with Electron, React and Playwright.",
    "kind": "project",
    "url": "https://trynestor.netlify.app",
    "image": "/assets/projects/nestor-960.webp",
    "mark": "/assets/projects/nestor-mark.webp"
  },
  {
    "date": "2026-08",
    "label": "Started Nordri",
    "short": "Started Nordri",
    "detail": "Part-time technical lead. Nordri is a Swiss marketplace for jobs around the house, in invite-only testing.",
    "kind": "career"
  }
];

export const earlierRoles = "Before engineering I worked in project management and digital marketing at Beautyque (2017–2018) and in technical support at Bit by Bit (2017).";

export const workflow = [
  {
    "title": "Watch people use it",
    "body": "I look at how people use the software today and read the code before I change anything."
  },
  {
    "title": "Build it",
    "body": "Coding agents help me write and review code. I decide what gets built and how."
  },
  {
    "title": "Try it in the running app",
    "body": "I go through the finished feature from start to end, then leave notes for whoever works on it next."
  }
];

export const about = {
  "quote": "I worked with customers *before I wrote code*.",
  "lead": "I’ve worked in sales, technical support, marketing and customer experience, so I’m used to talking with users and to problems that don’t belong to one team.",
  "body": "I’m most useful when the brief still has gaps and one person has to build both the interface and the code behind it.",
  "facts": [
    {
      "label": "Languages",
      "value": "English (C2), Albanian (native)"
    },
    {
      "label": "Education",
      "value": "BSc Computer Science, Riinvest College"
    },
    {
      "label": "Based in",
      "value": "Prishtina, Kosovo / CET/CEST"
    },
    {
      "label": "Off the clock",
      "value": "Building my own apps, cooking over charcoal, games, and walks with Yuna the Pomeranian"
    }
  ]
};

export const contact = {
  "heading": "I’m looking for a *senior role*.",
  "body": "Full-stack or product engineering. Tell me about the product, the team and what you need.",
  "fit": [
    "Full-stack product engineering",
    "Internal tools and QA automation",
    "Desktop and cross-platform products",
    "Developer tooling and self-hosted AI"
  ]
};
