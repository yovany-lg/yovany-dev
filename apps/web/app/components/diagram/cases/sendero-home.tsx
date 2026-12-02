import { Diagram, Edge, Node, Note, Zone } from "../Diagram";
import { Sequence } from "../Sequence";

/** Whole system on one canvas: phones, VPS, managed services, AWS, Cloudflare, the site. */
export function SenderoArchitecture() {
  return (
    <Diagram
      id="sh-arch"
      title="Sendero Home system design"
      desc="The resident app calls a Hono API on a VPS, which reads and writes Postgres, runs background jobs through Inngest and opens gates by writing AWS IoT device shadows that ESP32 controllers on site follow over MQTT. Video never crosses the VPS: cameras on site go through go2rtc and a Cloudflare Tunnel to a Worker that checks a signed URL before the app's player gets HLS."
      width={1080}
      height={800}
    >
      <Zone x={20} y={40} w={260} h={120} label="Phones" />
      <Zone x={320} y={40} w={500} h={280} label="VPS" />
      <Zone x={320} y={370} w={260} h={120} label="AWS" />
      <Zone x={20} y={370} w={260} h={220} label="Cloudflare" />
      <Zone x={20} y={640} w={800} h={140} label="On site" />

      <Edge points={[[950, 60], [950, 24], [140, 24], [140, 70]]} label="push · APNs, FCM" labelAt={[545, 24]} dashed />
      <Edge points={[[240, 100], [340, 100]]} label="HTTPS · JWT" />
      <Edge points={[[560, 90], [860, 90]]} label="jobs · HTTPS" both />
      <Edge points={[[560, 160], [950, 160], [950, 220]]} label="SQL · Prisma" labelAt={[760, 160]} onZone />
      <Edge points={[[780, 255], [860, 255]]} />
      <Edge points={[[450, 180], [450, 410]]} label="shadow write · HTTPS" labelAt={[450, 345]} />
      <Edge points={[[450, 470], [450, 690]]} label="MQTT · mTLS" labelAt={[450, 600]} both />
      <Edge points={[[560, 720], [620, 720]]} />
      <Edge points={[[140, 690], [140, 570]]} label="HLS · outbound" labelAt={[140, 615]} />
      <Edge points={[[140, 510], [140, 470]]} />
      <Edge points={[[140, 410], [140, 130]]} label="HLS · signed URL" labelAt={[140, 265]} />

      <Node x={40} y={70} w={200} h={60} title="Resident app" sub="Expo · React Native" />
      <Node x={340} y={70} w={220} h={110} title="API" sub="Hono · Node · shared core" tone="ink" />
      <Node x={600} y={220} w={180} h={70} title="Admin dashboard" sub="Next.js · tRPC" />
      <Node x={860} y={60} w={180} h={60} title="Inngest + Expo Push" sub="17 jobs, notifications" tone="ghost" />
      <Node x={860} y={220} w={180} h={70} title="Postgres" sub="managed · Supabase Auth" tone="ghost" />
      <Node x={340} y={410} w={220} h={60} title="AWS IoT Core" sub="device shadows" tone="accent" />
      <Node x={40} y={410} w={200} h={60} title="Stream Worker" sub="verifies signed URL" />
      <Node x={40} y={510} w={200} h={60} title="Cloudflare Tunnel" sub="no open ports on site" tone="ghost" />
      <Node x={40} y={690} w={200} h={60} title="Cameras + go2rtc" sub="RTSP to HLS" />
      <Node x={340} y={690} w={220} h={60} title="Gate controllers" sub="ESP32 · ESP-IDF C" tone="accent" />
      <Node x={620} y={690} w={170} h={60} title="Gates" sub="relays, timed pulse" tone="ghost" />

      <Note x={470} y={655} text="X.509 per device" />
    </Diagram>
  );
}

/** Flow A: a resident opens a gate. */
export function GateOpenSequence() {
  return (
    <Sequence
      id="sh-gate"
      title="Opening a gate from the app"
      desc="The app calls the API, which authenticates the user, checks that the house has access to the gate's area, and writes the desired state to the controller's device shadow. The 200 means AWS accepted the write. The controller receives the delta over MQTT, pulses the relay for a bounded time, then clears the desired state so the command cannot replay."
      actors={[
        { id: "app", label: "Resident app", sub: "Expo" },
        { id: "api", label: "API", sub: "Hono", tone: "ink" },
        { id: "auth", label: "Supabase Auth", tone: "ghost" },
        { id: "iot", label: "AWS IoT Core", sub: "device shadow", tone: "ghost" },
        { id: "fw", label: "Gate controller", sub: "ESP32" },
      ]}
      messages={[
        { from: "app", to: "api", label: "POST .../channels/:id/activate", note: "Bearer token, X-App-Version" },
        { from: "api", to: "auth", label: "verify token" },
        { from: "auth", to: "api", label: "user", kind: "return" },
        { from: "api", to: "api", label: "residency + area access", note: "suspended house: 403" },
        { from: "api", to: "iot", label: "UpdateThingShadow", note: "desired: on, pulseMs, timestamp", kind: "accent" },
        { from: "iot", to: "api", label: "accepted", kind: "return" },
        { from: "api", to: "app", label: "200: accepted, not confirmed", note: "access log and push run apart", kind: "return" },
        { from: "iot", to: "fw", label: "shadow delta", note: "MQTT over mTLS; relay on, timer set", kind: "async", band: "On the device, after the 200" },
        { from: "fw", to: "iot", label: "desired: null + reported", note: "after the pulse: relay off, no replay", kind: "accent" },
      ]}
    />
  );
}

/** Flow B: watching a live camera. */
export function StreamAuthSequence() {
  return (
    <Sequence
      id="sh-stream"
      title="Watching a live camera"
      desc="The app asks the API for a stream URL; the API checks access and signs a short-lived URL. A Cloudflare Worker verifies the signature and expiry, proxies the request through a tunnel to go2rtc on site, and sets an HttpOnly cookie so the HLS segment requests that follow are authorized. Video never passes through the API."
      actors={[
        { id: "app", label: "Resident app", sub: "video player" },
        { id: "api", label: "API", sub: "Hono", tone: "ink" },
        { id: "worker", label: "Stream Worker", sub: "Cloudflare" },
        { id: "origin", label: "go2rtc", sub: "on site, via tunnel", tone: "ghost" },
      ]}
      messages={[
        { from: "app", to: "api", label: "ask for a stream URL", note: "area access, plan, payment scope" },
        { from: "api", to: "app", label: "URL signed with HMAC-SHA256", note: "expires in 20 min; app reuses it 5 min", kind: "return" },
        { from: "app", to: "worker", label: "GET playlist + signature" },
        { from: "worker", to: "worker", label: "check signature + expiry", kind: "accent" },
        { from: "worker", to: "origin", label: "proxy, auth params stripped", note: "Cloudflare Tunnel, no open ports" },
        { from: "origin", to: "worker", label: "HLS playlist", note: "RTSP to HLS on site", kind: "return" },
        { from: "worker", to: "app", label: "playlist + HttpOnly cookie", kind: "return" },
        { from: "app", to: "worker", label: "GET segments", note: "the cookie authorizes each one" },
      ]}
    />
  );
}

/** Flow C: how traffic reached the VPS without breaking installed apps. */
export function VpsCutoverRouting() {
  return (
    <Diagram
      id="sh-cutover"
      title="Routing after the move to the VPS"
      desc="New app builds call the API host on the VPS directly. Older builds still call the original host on Vercel, where an external rewrite at the CDN forwards the request to the VPS without running a function."
      width={1080}
      height={290}
    >
      <Zone x={20} y={20} w={260} h={250} label="Phones" />
      <Zone x={380} y={140} w={280} h={130} label="Vercel" />
      <Zone x={780} y={20} w={280} h={250} label="VPS" />

      <Edge points={[[240, 90], [820, 90]]} label="HTTPS · new API host" />
      <Edge points={[[240, 210], [420, 210]]} label="old host" />
      <Edge points={[[620, 210], [820, 210]]} label="external rewrite" />

      <Node x={40} y={60} w={200} h={60} title="App 1.2.0 and later" sub="calls the VPS" />
      <Node x={40} y={180} w={200} h={60} title="Older app builds" sub="cannot be force-updated" tone="ghost" />
      <Node x={420} y={180} w={200} h={60} title="Vercel CDN" sub="rewrite, no function run" tone="accent" />
      <Node x={820} y={60} w={200} h={180} title="API + dashboard" sub="Hono · Next.js · PM2" tone="ink" />
    </Diagram>
  );
}
