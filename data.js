// Public portfolio content. Edit here, then run npm run build.

export const mediaCdn = "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com";

export const profile = {
  "firstName": "Ebrar",
  "lastName": "Dushullovci",
  "name": "Ebrar Dushullovci",
  "role": "Senior Full-Stack Software Engineer",
  "tagline": "I build the software that runs real *operations*.",
  "pitch": "**7+ years** shipping web, mobile, and desktop software in **TypeScript, React/Next.js, Node.js, and C#/.NET**. At AutomatedPros I **lead teams of 3–5** on Orderific (serving **thousands of restaurants**) and internal QA and frontend tools, while supporting self-hosted LLM serving. Also part-time Technical Lead at Nordri.",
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
    "tag": "Real-time operations",
    "title": "Restaurant ordering and kitchen platform",
    "summary": "Ordering and kitchen-display work on Orderific, AutomatedPros’ restaurant platform, which serves thousands of restaurants. I lead engineers across architecture, code review and delivery, and work directly with the people using the software.",
    "points": [
      {
        "result": "Kitchen tickets in under a second.",
        "how": "Replaced polling with per-venue WebSockets and queued order writes so kitchen tickets arrive in under a second, and rebuilt tablet screens in React and shadcn/ui for staff."
      },
      {
        "result": "Reusable adapters for delivery and payment integrations.",
        "how": "Replaced one-off partner wiring with a shared internal order contract and reusable partner adapters."
      },
      {
        "result": "Field visits in Dubai drove the kitchen UI redesign.",
        "how": "Across my customer-experience and engineering roles, I visited prospective restaurants in Dubai. Watching chefs use the screens exposed touch controls that were too small and information they did not need."
      }
    ],
    "outcomes": [
      {
        "value": "<1s",
        "label": "placement to kitchen"
      },
      {
        "value": "83% → 98%",
        "label": "staff task completion in usability tests"
      },
      {
        "value": "~40%",
        "label": "less new-integration effort"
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
          "note": "Web menus and in-store kiosks submit structured order payloads directly to the order service."
        },
        {
          "id": "pos",
          "x": 10,
          "y": 140,
          "w": 124,
          "label": "POS / service",
          "sub": "staff screens",
          "note": "Counter and floor staff enter table and pickup tickets on rebuilt React + shadcn/ui tablets."
        },
        {
          "id": "svc",
          "x": 196,
          "y": 85,
          "w": 132,
          "label": "Order service",
          "sub": "queued · WS",
          "core": true,
          "note": "Shared internal order contract with queued writes and per-venue WebSocket fan-out."
        },
        {
          "id": "kds",
          "x": 392,
          "y": 30,
          "w": 124,
          "label": "Kitchen display",
          "sub": "<1s tickets",
          "note": "High-contrast tablet tickets sized for busy kitchens after observing chefs in Dubai."
        },
        {
          "id": "mgmt",
          "x": 392,
          "y": 140,
          "w": 124,
          "label": "Management",
          "sub": "dashboards",
          "note": "Live sales, venue telemetry, and partner delivery status synced from the same event stream."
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
    "summary": "I proposed and led TestingMill, our internal end-to-end testing platform used by ~20 developers and 5–10 QA staff. I built the core backend and contributed across the Next.js frontend.",
    "points": [
      {
        "result": "Regression runs went from days to hours.",
        "how": "API-based test templates and datasets support individual and batch runs, streamed results, run history and automatic failure tickets."
      }
    ],
    "outcomes": [
      {
        "value": "~20",
        "label": "developers"
      },
      {
        "value": "5–10",
        "label": "QA staff"
      },
      {
        "value": "Days → hrs",
        "label": "regression runs"
      }
    ],
    "stack": "TypeScript · Next.js · REST APIs · QA automation",
    "diagram": {
      "sim": "testingmill",
      "simLabel": "Run test batch",
      "nodes": [
        {
          "id": "tpl",
          "x": 10,
          "y": 85,
          "w": 116,
          "label": "Test templates",
          "sub": "defined by QA",
          "note": "QA authors reusable API test flows and datasets without touching harness boilerplate."
        },
        {
          "id": "api",
          "x": 176,
          "y": 85,
          "w": 116,
          "label": "API test cases",
          "sub": "executable",
          "core": true,
          "note": "Typed test definitions compiled with environment datasets for repeatable runs."
        },
        {
          "id": "run",
          "x": 342,
          "y": 24,
          "w": 116,
          "label": "Batch runs",
          "sub": "on demand",
          "note": "Parallel single or full-suite batches kicked off by developers and QA before releases."
        },
        {
          "id": "res",
          "x": 342,
          "y": 142,
          "w": 116,
          "label": "Results",
          "sub": "streamed live",
          "note": "Step-by-step pass/fail telemetry streamed live with persistent run history."
        },
        {
          "id": "tkt",
          "x": 506,
          "y": 142,
          "w": 112,
          "label": "Ticket",
          "sub": "auto-created",
          "note": "Failing assertions automatically open reproducible failure tickets with run traces."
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
    "tag": "Internal developer tooling",
    "title": "Figma-to-React / Next.js generation",
    "summary": "With a small team, I built the frontend-generation stage of a Laravel-orchestrated pipeline that turns Figma designs into React and Next.js interfaces.",
    "points": [
      {
        "result": "Roughly halved delivery time on design-heavy pages.",
        "how": "Generates React and Next.js component trees from nested Figma structures within the wider generation system."
      }
    ],
    "outcomes": [
      {
        "value": "~Half",
        "label": "delivery time on design-heavy pages"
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
          "note": "Reads nested layout frames, tokens, and hierarchy directly from source Figma trees."
        },
        {
          "id": "map",
          "x": 190,
          "y": 72,
          "w": 134,
          "label": "Generation",
          "sub": "Laravel pipeline",
          "core": true,
          "note": "Frontend-generation stage inside the Laravel orchestration pipeline."
        },
        {
          "id": "tree",
          "x": 380,
          "y": 72,
          "w": 132,
          "label": "Component tree",
          "sub": "React / Next.js",
          "note": "Outputs composable React and Next.js component trees ready for engineering polish."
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
    "tag": "Additional engineering work",
    "title": "Self-hosted model serving",
    "summary": "Diagnosed timeouts and API failures on the team’s self-hosted vLLM and llama.cpp model servers (OpenAI-compatible LiteLLM routing to GPU servers behind NGINX, with hosted-API fallback). Evaluated GPU capacity, worked with DevOps on configuration fixes, and wrote agent and tool-calling guidelines.",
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
          "note": "Developers and coding agents sending OpenAI-compatible requests."
        },
        {
          "id": "rt",
          "x": 156,
          "y": 85,
          "w": 106,
          "label": "LiteLLM",
          "sub": "routing",
          "core": true,
          "note": "OpenAI-compatible model routing with hosted-API fallback when local GPUs saturate."
        },
        {
          "id": "gw",
          "x": 304,
          "y": 85,
          "w": 114,
          "label": "NGINX gateway",
          "sub": "auth · TLS",
          "note": "Reverse proxy in front of GPU servers: TLS, auth, and tuned stream timeouts."
        },
        {
          "id": "m1",
          "x": 462,
          "y": 30,
          "w": 106,
          "label": "vLLM",
          "sub": "GPU node A",
          "note": "Self-hosted inference node tuned for team concurrency."
        },
        {
          "id": "m2",
          "x": 462,
          "y": 140,
          "w": 106,
          "label": "llama.cpp",
          "sub": "GPU node B",
          "note": "Secondary model server backed by capacity and tool-calling benchmarks."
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
      "zoom": 1.2
    },
    "film": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/clipvault-film.1fdf8224.mp4",
      "poster": "/assets/projects/clipvault-film.jpg",
      "seconds": 38
    },
    "summary": "A Windows game-clipping app I built for my own use. A replay buffer saves a clip on a hotkey, with separate game and microphone audio tracks, ready to trim and export.",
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
    "summary": "A TV, anime, and movie tracker for web and mobile. Tracks progress and upcoming episodes across four media providers with shared watchlists and imports—used daily with friends.",
    "points": [
      "Live on the web with Expo/React Native, TypeScript, and Convex; iOS and Android are built as mobile targets (not app-store releases).",
      "Reconciles episode identities across providers. Compact indexed projections cut data read by about 84% in a 203-title release-sync replay test."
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
    "imageAlt": "Nestor Job Finder with job results, fit scores, and the details of a selected job, on sample data",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/nestor-loop.c1ecf3da.mp4",
      "poster": "/assets/projects/nestor-loop.webp",
      "zoom": 1.42,
      "origin": "69% 39.5%"
    },
    "film": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/nestor-film.8e40fcf9.mp4",
      "poster": "/assets/projects/nestor-film.jpg",
      "seconds": 38
    },
    "summary": "A local-first desktop workspace for finding, scoring, and tracking job applications—currently in active development.",
    "points": [
      "Electron and React desktop app over local SQLite storage with typed IPC boundaries.",
      "Resumable Playwright browser workflows built inside a TypeScript monorepo."
    ],
    "stack": "Electron · React · TypeScript · SQLite · Playwright"
  }
];

// One line under each section heading, so the page reads as a single story.
export const sectionIntros = {
  "work": "The day job. At AutomatedPros I lead teams of 3–5 engineers across a restaurant platform, an internal QA platform, and the tooling around them.",
  "products": "After hours. Two are out and in daily use, and one is still in development.",
  "experience": "Support first, then .NET, then running customer experience, and back to engineering by choice."
};

// The short version of the career, told in About. Every step also exists in `experience` or `milestones`.
export const path = [
  { "year": "2016", "label": "Call centre and sales", "note": "Learned to listen for the real problem." },
  { "year": "2017", "label": "Technical support", "note": "Customer problem-solving, then projects and digital marketing." },
  { "year": "2019", "label": ".NET developer", "note": "An ERP migration, then desktop software for around 1,000 businesses." },
  { "year": "2021", "label": "Chief Experience Officer", "note": "Led customer experience and QA for Orderific." },
  { "year": "2023", "label": "Back to engineering", "note": "Senior full-stack, leading teams of 3–5." },
  { "year": "2026", "label": "Technical Lead, too", "note": "Part-time at Nordri, a Swiss services marketplace." }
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
    "imageAlt": "Nestor Job Finder with job results, fit scores, and the details of a selected job, on sample data",
    "loop": {
      "src": "https://90xxcvtdx6yhbfed.public.blob.vercel-storage.com/nestor-loop.c1ecf3da.mp4",
      "poster": "/assets/projects/nestor-loop.webp",
      "zoom": 1.42,
      "origin": "69% 39.5%"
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
      "zoom": 1.2,
      "pos": "50% 50%"
    }
  }
];

export const smallProjects = [
  {
    "name": "global-agent-skills",
    "url": "https://github.com/ebrardushullovcii/global-agent-skills",
    "summary": "Reusable review, prototyping, and handoff workflows for AI coding agents, with install and sync scripts."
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
    "summary": "Lead 3–5 engineers across projects, covering architecture, code reviews, and delivery on Orderific and internal engineering tools, while supporting self-hosted LLM serving.",
    "points": [
      {
        "result": "Worked with the team to rewrite an Elixir/Phoenix codebase in Node.js because too few engineers could maintain the original stack."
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
    "mode": "Part-time, concurrent / Remote",
    "current": true,
    "summary": "Sole engineer and product decision owner for a Swiss services marketplace in invite-only user testing. Web, mobile and admin with TypeScript, Next.js, Expo/React Native, Convex and Stripe Connect.",
    "points": [
      {
        "result": "Designed recovery for partial failures between Stripe and Nordri’s records.",
        "how": "Incoming webhook events are persisted before processing and retried. Payouts reserve a stable operation record before calling Stripe, so retries reuse it instead of starting a new payout."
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
    "summary": "Provided .NET architecture reviews, planned modernization from .NET Framework to modern .NET, tuned SQL Server performance, right-sized AWS instances, and supported production incidents alongside my primary role.",
    "points": [
      {
        "result": "Profiled slow SQL Server workflows with execution plans, added missing indexes, replaced N+1 loops with set-based queries, and cut end-of-day reporting from minutes to seconds using precomputed report tables."
      },
      {
        "result": "Right-sized AWS instances and scheduled off-hours non-production shutdowns, and supported production incidents using runbooks and deployment rollback paths."
      },
      {
        "result": "Mentored six junior developers through pairing and written playbooks, reducing onboarding from four weeks to ten days."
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
    "summary": "Led customer experience and QA for Orderific, a product within AutomatedPros. Grew QA from two to five, selected its testing tools, introduced pre-release QA gates and automated regression checks for high-traffic flows, and translated recurring support and test findings into release priorities.",
    "points": [
      "Chose to return to hands-on engineering in July 2023 to focus on building products."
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
    "summary": "Developed C# desktop business software with WPF, WinForms and SQL Server for a suite used by around 1,000 client businesses: POS, inventory, sales, automated invoicing and tax documents, restaurant orders, repair workshops and fuel-pump hardware control.",
    "points": [
      "Reduced car-repair parts lookup from 15 seconds to 2 seconds by replacing full-catalog client filtering with indexed SQL Server queries, pagination, and cached reference lists.",
      "Led development of an ASP.NET MVC logistics and delivery web application covering registration, ordering, live tracking, and database tuning."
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
    "summary": "Contributed to migrating a web ERP from .NET Framework to ASP.NET Core MVC, refactoring frontend and backend modules and replacing deprecated NuGet packages to clear CI security warnings.",
    "points": []
  }
];

export const milestones = [
  {
    "date": "2016-05",
    "label": "First job: call centre and sales",
    "short": "Call centre and sales",
    "detail": "Tregi Kosovo. Learned to listen for the real problem.",
    "kind": "earlier"
  },
  {
    "date": "2017-06",
    "label": "Technical support, Bit by Bit",
    "short": "Technical support",
    "detail": "Technical support and customer problem-solving.",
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
    "detail": "CREA-KO, migrating an ERP from .NET Framework to .NET Core MVC.",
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
    "detail": "A C++/libobs replay buffer with an Electron/React editor, distributed as installer and portable releases on GitHub.",
    "kind": "project",
    "url": "https://getclipvault.netlify.app",
    "image": "/assets/projects/clipvault-960.webp",
    "mark": "/assets/projects/clipvault-mark.webp"
  },
  {
    "date": "2026-02",
    "label": "ShowTracker",
    "status": "Live on the web",
    "detail": "TV, anime and movie tracking, live on the web. Expo/React Native and Convex, with iOS and Android as mobile targets.",
    "kind": "project",
    "url": "https://showtrackerapp.netlify.app",
    "image": "/assets/projects/showtracker-960.webp",
    "mark": "/assets/projects/showtracker-mark.webp"
  },
  {
    "date": "2026-03",
    "label": "Nestor",
    "status": "In development",
    "detail": "Electron/React job-search app in development, with typed IPC and resumable Playwright browser workflows.",
    "kind": "project",
    "url": "https://trynestor.netlify.app",
    "image": "/assets/projects/nestor-960.webp",
    "mark": "/assets/projects/nestor-mark.webp"
  },
  {
    "date": "2026-08",
    "label": "Started Nordri",
    "short": "Started Nordri",
    "detail": "Technical Lead, part-time and concurrent. Swiss services marketplace in invite-only user testing.",
    "kind": "career"
  }
];

export const earlierRoles = "Before engineering: project management and digital marketing at Beautyque (2017–2018) and technical support at Bit by Bit (2017). Those years are why I care about the people who operate the software.";

export const workflow = [
  {
    "title": "Watch the real workflow",
    "body": "Start with the people operating the software, the actual code, and where real friction shows up."
  },
  {
    "title": "Build fast, own the calls",
    "body": "Use coding agents to speed up implementation and review while keeping product and architecture decisions hands-on."
  },
  {
    "title": "Verify in the running app",
    "body": "Check the shipped behavior end to end, document the tradeoffs, and leave clean context for the next change."
  }
];

export const about = {
  "quote": "I understand the *workflow* before I abstract the software.",
  "lead": "I started in technical support and project work, moved into .NET development in 2019, then led customer experience and QA. I came back to hands-on engineering because building is where I do my best work.",
  "body": "That path made me comfortable with users, edge cases, and problems that cross team boundaries. I am most useful when the brief is incomplete, the workflow has real constraints, and the product needs someone who can move between the interface and the implementation.",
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
      "value": "Building my own tools, cooking over charcoal, games, and walks with Yuna the Pomeranian"
    }
  ]
};

export const contact = {
  "heading": "Tell me what you’re building.",
  "body": "Open to senior full-stack and product engineering roles, working remotely from Prishtina. A few lines about the product, the team and what you need is the best way to start.",
  "fit": [
    "Full-stack product engineering",
    "Internal tools and QA automation",
    "Desktop and cross-platform products",
    "Developer tooling and self-hosted AI"
  ]
};
