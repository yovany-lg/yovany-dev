/**
 * All site copy + structured content in one place.
 * Page components are presentational and read from these exports.
 * No invented numbers: every figure here comes from work Yovany did.
 */

export const hero = {
  kicker: "Senior software engineer · AI agents",
  headlineLead: "I build AI agents that",
  headlineAccent: "hold up in production.",
  subhead:
    "I'm Yovany. I've spent ten years building web platforms in TypeScript. Today I build production AI agents with LangGraph and deepagents on AWS at Varicent. Before that: four years on the enterprise platform at Immunefi, and frontend lead at Thrive Market.",
  microProof: "10 years · TypeScript · React · Node.js · LangGraph · AWS · Remote from México",
  primaryCta: "See the work",
  secondaryCta: "Email me",
  portraitCaption: "Senior software engineer · Remote, México",
} as const;

export const statusBar = {
  location: "Guadalajara, MX",
  zone: "UTC−6, overlaps US hours",
  now: "Now: AI agents at Varicent",
} as const;

export const nav: { href: string; label: string }[] = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export const workedAt = {
  label: "Where I've worked",
  companies: ["Varicent", "Immunefi", "Thrive Market", "Luxoft", "Softtek"],
} as const;

export const proof = {
  kicker: "Numbers",
  heading: "What changed because of the work.",
  lead: "Each one comes from a system I built or owned in production.",
} as const;

export const metrics: { value: string; context: string; source: string }[] = [
  {
    value: "99.5%",
    context: "accuracy on an LLM-driven migration of 400 bug bounty programs",
    source: "Immunefi · 2022–2026",
  },
  {
    value: "−35%",
    context: "support response time after shipping an AI support system",
    source: "Immunefi · 2022–2026",
  },
  {
    value: "1M+",
    context:
      "events a month through the analytics platform I designed, behind +10% conversion and −15% CAC",
    source: "Immunefi · 2022–2026",
  },
  {
    value: "−50%",
    context: "Time to Interactive and Total Blocking Time on the storefront",
    source: "Thrive Market · 2021–2022",
  },
];

export const nowPanel = {
  kicker: "Now",
  text: "Production AI agents in TypeScript with LangGraph and deepagents on AWS: Step Functions, Lambda, ECS Fargate, DynamoDB.",
  source: "Varicent · since Aug 2026",
} as const;

export const work = {
  kicker: "Selected work",
  heading: "Systems I designed and built end to end.",
  caseStudyLabel: "Read the case study",
  liveLabel: "Live product",
} as const;

export const caseStudies: {
  slug: string;
  client: string;
  tagline: string;
  problem: string;
  action: string;
  result: string;
  featured?: boolean;
  status?: string;
  /** External live product. */
  url?: string;
  /** Internal case-study page (/work/[slug]); rendered only when set. */
  href?: string;
  stats?: { value: string; label: string }[];
}[] = [
  {
    slug: "sendero-home",
    client: "Sendero Home",
    tagline: "IoT access control and live video for condominiums",
    featured: true,
    status: "Live in production · built solo",
    url: "https://www.senderohome.pro",
    href: "/work/sendero-home",
    stats: [
      { value: "2", label: "communities live" },
      { value: "5", label: "runtimes, firmware to app" },
      { value: "1", label: "engineer" },
    ],
    problem:
      "Condominiums run security and operations on spreadsheets, WhatsApp and legacy desktop software: no resident app, no real hardware integration, and access control nobody trusts.",
    action:
      "I designed and built the platform end to end: a multi-tenant Next.js + Hono dashboard and API (PostgreSQL/Prisma), an Expo/React Native resident app, and the hardware layer: ESP32 gate controllers running firmware I wrote in C (ESP-IDF), driven in real time through AWS IoT Core (MQTT + device shadows) with per-device mutual TLS. Live entrance video streams from on-site cameras via go2rtc (RTSP to HLS) over Cloudflare Tunnel, secured with HMAC-signed URLs validated by a Cloudflare Worker and played natively in the app.",
    result:
      "In production in two gated communities, with a third of nearly 100 homes in negotiation. Residents open gates from their phones and check the entrance cameras. The app is in the App Store and Google Play.",
  },
  {
    slug: "citania",
    client: "Citania",
    tagline: "A WhatsApp AI agent platform with a shared inbox and human handoff",
    featured: true,
    status: "In production · built solo",
    url: "https://citania.mx",
    href: "/work/citania",
    problem:
      "Clinics get most of their patient messages on WhatsApp and answer them by hand, late, or not at all.",
    action:
      "I designed and built the platform alone: a Hono API that receives WhatsApp messages, an agent that answers from each clinic's own services and context and books appointments, a clear handoff to the front desk when it isn't sure, and a Next.js + tRPC inbox where staff pick the conversation up. The agent ships with an eval suite of real conversation scenarios, and usage is metered per conversation.",
    result:
      "A working product I run end to end: API, agent, dashboard, deploys and backups.",
  },
  {
    slug: "bridgedoc",
    client: "BridgeDoc",
    tagline: "A RAG agent over project documents for US construction firms",
    problem:
      "Construction teams had hundreds of project documents and no fast way to find an answer in them.",
    action:
      "As the sole engineer I built a RAG agent that retrieves across hundreds of documents and answers with grounded, cited responses, on Next.js, tRPC, the Claude Agent SDK, pgvector, Prisma, PostgreSQL and Inngest.",
    result:
      "People ask in plain language and get an answer with its sources, instead of searching the documents by hand.",
  },
  {
    slug: "encargogo",
    client: "Encargogo",
    tagline: "Stabilizing an e-commerce platform and automating its product data",
    problem:
      "An e-commerce platform with production errors, slow search and product data that had to be kept current by hand.",
    action:
      "I stabilized the platform, tuned Meilisearch and the MongoDB indexing behind search, and built AI-assisted scraping agents that keep product data current.",
    result:
      "Production error rate down 20%, search latency down 50%, conversion up 10%.",
  },
];

export const experienceSection = {
  kicker: "Experience",
  heading: "Ten years, mostly on products that had to stay up.",
  education:
    "MSc Computer Science · BSc Electronics Engineering, Universidad Tecnológica de la Mixteca",
} as const;

export const experience: {
  role: string;
  company: string;
  dates: string;
  impact: string;
}[] = [
  {
    role: "Senior AI Engineer (contract)",
    company: "Varicent",
    dates: "Aug 2026 – now",
    impact:
      "Production AI agents in TypeScript with LangGraph and deepagents, orchestrated on Step Functions and Lambda and run on ECS Fargate with DynamoDB.",
  },
  {
    role: "Independent engineer",
    company: "BridgeDoc, Encargogo",
    dates: "Jan 2026 – Jul 2026",
    impact:
      "Sole engineer on a cited RAG agent for BridgeDoc; at Encargogo, errors down 20%, search latency down 50% and conversion up 10%.",
  },
  {
    role: "Senior Full-Stack Software Engineer",
    company: "Immunefi",
    dates: "Apr 2022 – Jan 2026",
    impact:
      "Owned the architecture of the multi-tenant enterprise platform, more than eight services; cut enterprise onboarding time 40% and shipped AI systems including a 400-program migration at 99.5% accuracy.",
  },
  {
    role: "Lead Software Engineer",
    company: "Thrive Market",
    dates: "Apr 2021 – May 2022",
    impact:
      "Halved Time to Interactive and Total Blocking Time and lifted Core Web Vitals 40% with a hybrid CSR/SSR architecture.",
  },
  {
    role: "Senior Software Engineer",
    company: "Luxoft (Intermountain Healthcare)",
    dates: "Apr 2020 – Apr 2021",
    impact: "Event-driven NestJS microservices on Azure for a healthcare system.",
  },
  {
    role: "Senior Software Engineer",
    company: "Softtek",
    dates: "Sep 2018 – Apr 2020",
    impact: "Led a team of 4 and took test coverage from 30% to over 90%.",
  },
];

/** The block hides itself while empty. */
export const testimonials: {
  quote: string;
  name: string;
  title: string;
}[] = [
  {
    quote:
      "I appreciated a lot Yovany's ability to be consistently productive; he usually exceeded expectations in all his projects. I knew that any project he was involved in was in good hands. I would certainly work with him again and would love to have him in any team in the future.",
    name: "Guillermo Siliceo Trueba",
    title: "Managed Yovany directly at Immunefi",
  },
  {
    quote:
      "Yovany not only added the first Playwright tests for our analytics events, he also made it easy for everyone else to do so. I can confidently recommend him for full-stack engineering roles that require strong architectural leadership or deep technical expertise.",
    name: "Steven Boutcher",
    title: "Senior QA Engineer, worked with Yovany at Immunefi",
  },
  {
    quote:
      "Whenever we faced complex challenges, Yovany was quick to break them down and find smart, practical solutions. He's talented, dependable, and great to collaborate with. I'd work with him again in a heartbeat.",
    name: "William Good",
    title: "Product Designer, same team at Immunefi",
  },
];

export const testimonials_source = "From recommendations on LinkedIn, December 2025.";

export const about = {
  kicker: "About",
  heading: "Senior engineering, end to end.",
  paragraphs: [
    "I'm a software engineer based in Jalisco, México. I've worked remotely with US teams since 2020, on US hours, in English. Most of my career has been full-stack product work in TypeScript; for the last few years the work has been AI systems that real users depend on: RAG, agents, and the evals, guardrails and cost controls around them.",
    "I like owning a product from the data model to the deploy, and I've done it alone several times: Sendero Home and Citania are products I designed, built and run myself. I'm a father of two, which is most of the reason I care about systems that don't page anyone at 3am.",
  ],
  openTo: "Open to conversations about senior and staff engineering roles on teams building AI products.",
} as const;

export const contact = {
  kicker: "Contact",
  heading: "Want to talk?",
  subhead:
    "Email is the fastest way to reach me. If you'd rather talk, pick a time for a 30 minute intro call.",
  callLabel: "Book an intro call",
} as const;

export const notFound = {
  kicker: "404",
  heading: "This page doesn't exist.",
  body: "The link may be old, or the address mistyped.",
  homeLabel: "Back to yovany.dev",
} as const;
