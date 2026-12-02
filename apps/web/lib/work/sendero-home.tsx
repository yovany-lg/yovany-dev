import type { CaseStudy } from "./types";
import {
  GateOpenSequence,
  SenderoArchitecture,
  StreamAuthSequence,
  VpsCutoverRouting,
} from "../../app/components/diagram/cases/sendero-home";

export const senderoHome: CaseStudy = {
  slug: "sendero-home",
  name: "Sendero Home",
  tagline: "Opening a real gate from a phone: IoT access control and live video for gated communities",
  summary:
    "Sendero Home lets residents of a gated community open vehicle and pedestrian gates from their phone, watch live cameras and send guests expiring access links. Administrators run houses, residents, areas, devices and cameras from a web dashboard. It is in production in two gated communities, and the app is in the App Store and Google Play.",
  description:
    "How I built Sendero Home: ESP32 gate controllers on AWS IoT shadows, signed live video at the Cloudflare edge, and a Hono API on a VPS.",
  status: "In production in two gated communities, with a third of nearly 100 homes in negotiation. App 1.2.0 in the App Store and Google Play.",
  role: "Sole engineer: firmware, cloud, edge, API, dashboard and mobile app",
  timeline: "October 2025 to present",
  links: [
    { label: "senderohome.pro", href: "https://www.senderohome.pro" },
    { label: "App Store", href: "https://apps.apple.com/app/id6751759766" },
    { label: "Google Play", href: "https://play.google.com/store/apps/details?id=pro.senderohome" },
  ],
  facts: [
    { value: "2", label: "gated communities in production" },
    { value: "1", label: "engineer, from the firmware to the app" },
    { value: "5", label: "runtimes: ESP32 firmware, AWS IoT, edge Worker, API and web, mobile" },
    { value: "iOS + Android", label: "resident app in the App Store and Google Play" },
  ],
  stack: [
    { layer: "Mobile", items: "Expo, React Native, Expo Router, TanStack Query, Jotai, expo-video, EAS Build and Update, Expo Push" },
    { layer: "Web", items: "Next.js 16, React 19, Tailwind 4, shadcn, tRPC 11" },
    { layer: "API", items: "Hono 4 on Node, Zod, PM2, Caddy" },
    { layer: "Data", items: "PostgreSQL on Supabase, Prisma 7, Supabase Auth and Storage" },
    { layer: "Async", items: "Inngest, Resend" },
    { layer: "IoT", items: "AWS IoT Core (MQTT over mTLS, device shadows), ESP32, ESP-IDF, FreeRTOS, PlatformIO" },
    { layer: "Video", items: "RTSP cameras, go2rtc, Cloudflare Tunnel, Cloudflare Workers" },
    { layer: "Tooling", items: "pnpm workspaces, Turborepo, TypeScript, ESLint, Vitest" },
  ],
  context: [
    "Gated communities in Mexico control entry with gates, guards and intercoms. I built a system where a resident's phone is the key: it opens the gates their house has access to, shows the cameras of those areas, and creates guest links that expire.",
    "The hard part is that a button in an app moves a physical gate. A command that runs twice, runs late or never stops is a safety problem, not a UI bug. The controllers sit on site behind consumer internet, so they go offline, reboot and reconnect.",
    "Video has its own constraint. Cameras on site speak RTSP on a private network. Residents watch from anywhere, and the video must not pass through the API server or open ports at the community.",
    "The system is multi-tenant: one database holds every community, and a person can be an administrator in one community and a resident in another.",
  ],
  architecture: {
    intro: [
      "The API and the admin dashboard run on a VPS and share one domain core of Prisma-backed services. Postgres, authentication and file storage are managed by Supabase. Background work runs on Inngest, which calls functions served by the API.",
      "Gates are driven by custom ESP32 controllers. Each one has its own X.509 certificate and talks to AWS IoT Core over MQTT with mutual TLS. The API never holds an MQTT connection: it writes device shadows over HTTPS with IAM credentials.",
      "Video goes from the cameras to go2rtc on site, out through a Cloudflare Tunnel, and to a Cloudflare Worker that checks a signed URL before the app's player gets the stream.",
    ],
    figure: {
      id: "sh-architecture",
      title: "System design",
      caption:
        "Two paths leave the VPS: commands go to AWS IoT and reach the gates as shadow deltas, and video never touches the VPS at all. The API only signs the URL the Worker checks.",
      diagram: <SenderoArchitecture />,
    },
    components: [
      { name: "Resident app", does: "Gates, cameras, guest links, notifications", tech: "Expo, React Native, EAS Update for OTA", runs: "iOS and Android" },
      { name: "API", does: "Versioned REST for the app, devices and public guest pages; serves the Inngest functions", tech: "Hono 4 on Node, PM2, Caddy for TLS", runs: "VPS" },
      { name: "Domain core", does: "All business logic: devices, houses, areas, cameras, guests, notifications, plans, stream signing", tech: "TypeScript, Prisma services", runs: "Imported by the API and the dashboard" },
      { name: "Admin dashboard", does: "Community administration and a superadmin view over every tenant", tech: "Next.js 16, tRPC 11, Supabase sessions", runs: "VPS" },
      { name: "Database and auth", does: "Tenants, users, devices, audit logs; passwordless email codes", tech: "PostgreSQL, Supabase Auth and Storage", runs: "Supabase" },
      { name: "Background jobs", does: "Notification dispatch, offline-device checks, audit archiving, reminders", tech: "Inngest, 17 functions", runs: "Inngest Cloud calling the VPS" },
      { name: "IoT broker", does: "One device shadow per controller; desired and reported state", tech: "AWS IoT Core, MQTT over mTLS", runs: "AWS" },
      { name: "Gate controller", does: "Four relays with timed pulses, shadow sync, heartbeat, watchdog, setup portal", tech: "ESP32, ESP-IDF C, FreeRTOS", runs: "On site" },
      { name: "Camera origin", does: "Turns RTSP into HLS", tech: "go2rtc", runs: "A small box on site" },
      { name: "Stream Worker", does: "Verifies the signed URL, proxies through the tunnel, sets a cookie for segments", tech: "Cloudflare Worker and Tunnel", runs: "Cloudflare edge" },
    ],
  },
  flows: [
    {
      id: "gate-open",
      title: "A resident opens a gate",
      intro:
        "The API cannot know whether a gate physically moved. It can only make sure the command is authorized, runs once and stops on its own.",
      figure: {
        id: "sh-flow-gate",
        title: "Flow · opening a gate",
        caption:
          "The 200 means AWS accepted the shadow write. The physical action happens later on the controller, which also clears the command.",
        diagram: <GateOpenSequence />,
      },
      steps: [
        { title: "Authenticate", body: "The app sends the request with the user's access token and its app version. The API verifies the token with Supabase Auth and loads the user." },
        { title: "Authorize by area", body: "Access is granted per house to an area, not per device. The API checks that the user is a current resident of the house and that the house has an active grant to the gate's area. A suspended house gets a 403 for that door." },
        { title: "Write desired state", body: "The API calls UpdateThingShadow with the channel number as the key, the pulse length (3 seconds by default) and a timestamp. The timestamp makes a second open of the same gate a new change, so AWS sends a new delta. If AWS fails, the app gets a 503." },
        { title: "Answer the app", body: "The response means AWS accepted the write, not that the gate opened. The access log is written in its own try/catch so a logging failure cannot hide a successful open, and the push to the other residents runs separately." },
        { title: "Pulse on the device", body: "The controller gets the delta over MQTT, turns the relay on and starts a timer. When the timer fires it turns the relay off, reports its state and writes desired back to null. Clearing desired is what stops the same command from being delivered again." },
      ],
    },
    {
      id: "live-video",
      title: "A resident watches a live camera",
      intro:
        "The cameras are on a private network at the community, and the video should reach phones without passing through the API or opening ports on site.",
      figure: {
        id: "sh-flow-stream",
        title: "Flow · live video",
        caption:
          "The API decides who may watch and signs a short-lived URL. The Worker enforces it at the edge, so the video bytes never touch the VPS.",
        diagram: <StreamAuthSequence />,
      },
      steps: [
        { title: "Ask for a URL", body: "The app asks the API for a stream URL. The API checks that the resident's house has access to the camera's area, that the plan includes cameras, and any payment restriction." },
        { title: "Sign it", body: "The API signs the source and an expiry with HMAC-SHA256. The URL lives 20 minutes by default, and the app reuses one for 5 minutes instead of asking again on every open." },
        { title: "Verify at the edge", body: "The player requests the HLS playlist from the Worker. The Worker checks the signature and expiry, strips the auth parameters and proxies the request through the Cloudflare Tunnel to go2rtc, which converts RTSP to HLS on site." },
        { title: "Authorize the segments", body: "HLS fetches many segment files after the playlist. The Worker sets an HttpOnly, Secure cookie on the first response so those requests pass. On Android the player does not send cookies with segment requests, so the app makes a request first to set it." },
      ],
    },
    {
      id: "vps-move",
      title: "Moving the API and dashboard to a VPS",
      intro:
        "The project started on Vercel's Hobby plan and was close to its compute limit. Installed apps had the old host built in and could not all be updated, so every phase had to keep them working.",
      figure: {
        id: "sh-flow-cutover",
        title: "Flow · routing after the move",
        caption:
          "New builds call the VPS directly. Old builds still reach the original host, and Vercel forwards those paths at the CDN without running a function.",
        diagram: <VpsCutoverRouting />,
      },
      steps: [
        { title: "Extract the core", body: "I moved 136 files into a shared core package with git mv, without changing behaviour, and kept the existing test suite passing (22 of 22) before anything else moved." },
        { title: "Rebuild the API at parity", body: "I rebuilt the API as a Hono service on Node with the same routes, and copied the dashboard rather than moving it, so the old copy stayed available as a fallback." },
        { title: "Route the traffic", body: "Cloudflare Origin Rules could not rewrite paths or hosts outside the Enterprise plan, so I dropped that phase. Vercel external rewrites, resolved at the CDN before any function, forward the old API paths to the VPS instead." },
        { title: "Move the rest", body: "After the cutover the Inngest endpoint was most of the remaining Vercel CPU, so it moved too. Guest pages stayed on Vercel on purpose so the rate limit sees the guest's real IP." },
        { title: "Release safely", body: "Release scripts fail closed: they require the main branch and a clean tree, build before reloading so a failed build leaves the running process alone, never run migrations, and finish with a health check. Rollback is a revert and a re-release." },
      ],
    },
  ],
  decisions: [
    {
      chose: "Device shadows over direct MQTT commands",
      over: "the backend publishing commands over its own MQTT connection",
      why: "The API writes desired state over HTTPS with IAM and never holds a broker connection. A controller that was offline picks up its state on boot.",
      cost: "No physical acknowledgement, and a command sent while a controller is offline can run late when it reconnects. Whether it should is still an open policy question.",
    },
    {
      chose: "The firmware clears desired state after each pulse",
      over: "leaving desired set and letting the device compare values",
      why: "Leaving desired true made the relay fire again on every redelivery, and repeating the same value produced no delta at all. Clearing it, plus a timestamp on every write, fixes both.",
      cost: "The firmware and backend now share a protocol that has to change together.",
    },
    {
      chose: "Custom ESP-IDF C firmware",
      over: "the earlier ESPHome configuration",
      why: "ESPHome's default MQTT behaviour had to be turned off because AWS IoT rejects unauthorized publishes. Writing the firmware myself gave me control of the setup portal, the watchdog and reconnects.",
      cost: "I own about 1,600 lines of C with no automated tests.",
    },
    {
      chose: "A VPS for the API and dashboard",
      over: "staying on Vercel and its compute-based pricing",
      why: "The Hobby plan was near its active CPU limit. I kept Inngest Cloud and only moved the URL it calls, instead of self-hosting it too.",
      cost: "One server is now in the path of every gate open, and it is a single point of failure.",
    },
    {
      chose: "Additive-only contracts for the mobile API",
      over: "versioning by breaking changes and forcing updates",
      why: "Old app builds cannot be force-updated, and some older Android devices cannot install 1.2.0. The app sends version headers, the API can answer 426 below a minimum version or 403 to apps without headers, and outdated users get a targeted push. OTA updates go to a preview channel before production.",
      cost: "Old fields and routes stay alive for a long time, and every change to the client API needs a compatibility check.",
    },
    {
      chose: "tRPC for the dashboard, versioned REST for everything else",
      over: "one API for all clients",
      why: "Typed RPC is fast to build against for an internal UI. Phones, devices and public pages need a stable contract that does not move with the dashboard.",
      cost: "Two API surfaces, plus a legacy admin API kept for compatibility.",
    },
    {
      chose: "Signed URLs checked by a Cloudflare Worker",
      over: "exposing the camera origin or proxying video through the API",
      why: "Video never crosses the VPS, and the site needs no open ports.",
      cost: "A second secret and another component at the edge, and the cookie behaviour on Android needed a workaround.",
    },
    {
      chose: "Plain Prisma domain services",
      over: "the earlier dependency-injected use-case and adapter layers",
      why: "Less ceremony for one engineer. I kept injection only where it already existed.",
      cost: "Services are harder to isolate in unit tests.",
    },
    {
      chose: "Two-step migrations and per-tenant flags",
      over: "shipping destructive schema changes and features to everyone at once",
      why: "A migration first adds and copies; the drop ships only after new code is live. New modules turn on per community through override-only flags.",
      cost: "More migrations and more flag states to reason about.",
    },
  ],
  incidents: [
    {
      title: "A relay that kept firing",
      what: "With desired left set to on, the shadow kept producing deltas and the relay re-fired. Opening the same gate twice in a row produced no delta at all.",
      fix: "The firmware clears desired with null after the pulse, and every write carries a timestamp.",
    },
    {
      title: "The wrong key in the app",
      what: "The app's optimistic update used the database id of the channel instead of its number, which is the key in the shadow.",
      fix: "The channel number is the protocol key everywhere, so the database and the shadow line up.",
    },
    {
      title: "A logging failure that looked like a failed open",
      what: "When writing the access log failed, the request reported an error even though the gate had been commanded.",
      fix: "The log write runs in its own try/catch after the activation.",
    },
    {
      title: "Video that would not play on Android",
      what: "Android playback failed twice over: the FLAC audio track hit a decoder error, and the player did not send the auth cookie with HLS segment requests, so the Worker answered 403.",
      fix: "I dropped the audio track and made the app send a first request that sets the cookie.",
    },
    {
      title: "Controllers in the field",
      what: "Controllers on site lost their connection and did not always recover.",
      fix: "A watchdog restarts the ESP32 when MQTT is down for 5 minutes or free memory falls under 20 KB, plus a preventive restart every 24 hours. The setup portal restarts after 10 minutes.",
    },
    {
      title: "A rewrite path that did not exist",
      what: "The plan was to move traffic with Cloudflare Origin Rules. They cannot change paths or hosts outside the Enterprise plan.",
      fix: "I dropped that phase and used Vercel external rewrites at the CDN instead.",
    },
    {
      title: "Errors reported as 500",
      what: "Domain errors in the dashboard's tRPC routers surfaced as server errors.",
      fix: "They map to the matching 4xx codes across the routers.",
    },
  ],
  quality: {
    intro: "What exists today. Verification is manual: type checks, tests and lint before each release.",
    items: [
      { label: "Tests", body: "About 872 test cases in 70 files, mostly Vitest suites for the API, including four that run against a real database." },
      { label: "Device identity", body: "Each controller has its own X.509 certificate, and one IoT policy scoped to the thing name means a device can only touch its own topics." },
      { label: "Video access", body: "Short-lived HMAC-signed stream URLs verified at the edge." },
      { label: "Background jobs", body: "Inngest functions use concurrency keys and idempotency keys, for example one broadcast per id and serialized work per community. Audit logs are archived before they are deleted." },
      { label: "Audit trail", body: "Gate, camera and guest access each have a log table, and event tables are append-only and written in the same transaction as the change they record." },
      { label: "Mobile compatibility", body: "Additive-only API changes, version headers, minimum-version gates and OTA channels." },
      { label: "Operations", body: "The health endpoint fails when the database is unreachable, every request is logged as JSON with a request id, and the process manager restarts on memory limits." },
      { label: "Security backlog", body: "A hardening backlog for the device provisioning and stream authorization paths is tracked and prioritized." },
    ],
  },
  method: [
    "I write plans as checklists in the repo and keep a current-status document separate from the roadmap, including the known gaps. Coding agents do much of the implementation; I review and integrate every change.",
    "Safety rules for the physical side (bounded pulses, clearing desired state, treating a shadow write as acceptance) are written down and checked in review.",
  ],
  hindsight: [
    "I would set up CI on day one. Every release is verified by hand today, and nothing catches a skipped check.",
    "I would put tests where the risk is: the gate-open path, the firmware, the edge Worker and the mobile app have none, while most tests cover the API's business modules.",
    "I would not let one VPS sit in the path of every gate open without alerting. Health alerts and log shipping are the next step, and they should have come with the move.",
    "I would design physical acknowledgement into the shadow protocol from the start, so the app can tell a resident that the gate moved, not only that the command was accepted.",
  ],
};
