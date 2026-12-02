import { Diagram, Edge, Node, Zone } from "../Diagram";
import { Sequence } from "../Sequence";

/* Columns inside the right-hand zones: x 240, 460, 680, 880 (w 160). */

export function CitaniaArchitecture() {
  return (
    <Diagram
      id="citania-arch"
      title="Citania system architecture"
      desc="Patients write on WhatsApp. Meta delivers to Kapso, which calls the API on a single VPS. The API runs the Pi agent, which reaches models through Vercel AI Gateway. Inngest, PostgreSQL, the staff dashboard and observability run on the same VPS. Backups are pulled off the server; the marketing site runs on Vercel."
      width={1080}
      height={690}
    >
      <Zone x={20} y={20} w={170} h={520} label="People" />
      <Zone x={220} y={20} w={840} h={140} label="Third parties" />
      <Zone x={220} y={190} w={840} h={350} label="Single VPS · loopback services behind a reverse proxy" />
      <Zone x={220} y={570} w={840} h={100} label="Off the VPS" />

      <Edge points={[[170, 95], [240, 95]]} both />
      <Edge points={[[400, 95], [460, 95]]} both />
      <Edge points={[[840, 95], [880, 95]]} />
      <Edge points={[[540, 130], [540, 240]]} both label="webhook · HMAC" labelAt={[540, 175]} />
      <Edge points={[[760, 240], [760, 130]]} label="HTTPS" labelAt={[760, 175]} />
      <Edge points={[[400, 280], [460, 280]]} both dashed />
      <Edge points={[[620, 280], [680, 280]]} />
      <Edge points={[[540, 320], [540, 410]]} both label="Prisma" onZone />
      <Edge points={[[400, 450], [460, 450]]} both />
      <Edge points={[[840, 280], [880, 280]]} both />
      <Edge points={[[170, 450], [240, 450]]} both />
      <Edge points={[[540, 490], [540, 600]]} dashed label="encrypted pull" labelAt={[540, 555]} />

      <Node x={30} y={60} w={140} h={70} title="Patient" sub="WhatsApp" tone="ghost" />
      <Node x={30} y={410} w={140} h={80} title="Clinic staff" sub="Browser" tone="ghost" />

      <Node x={240} y={60} w={160} h={70} title="WhatsApp" sub="Meta Cloud API" tone="ghost" />
      <Node x={460} y={60} w={160} h={70} title="Kapso" sub="Official BSP" tone="ghost" />
      <Node x={680} y={60} w={160} h={70} title="Vercel AI Gateway" sub="Cost-sorted routing" tone="ghost" />
      <Node x={880} y={60} w={160} h={70} title="Model providers" sub="GLM 5.3 Flash default" tone="ghost" />

      <Node x={240} y={240} w={160} h={80} title="Inngest" sub="Self-hosted · crons" />
      <Node x={460} y={240} w={160} h={80} title="API" sub="Hono · Node" tone="ink" />
      <Node x={680} y={240} w={160} h={80} title="Pi agent" sub="Typed tools only" tone="accent" />
      <Node x={880} y={240} w={160} h={80} title="Pi sessions" sub="Private transcripts" />

      <Node x={240} y={410} w={160} h={80} title="Dashboard" sub="Next.js · tRPC · SSE" />
      <Node x={460} y={410} w={160} h={80} title="PostgreSQL 18" sub="System of record" />
      <Node x={680} y={410} w={160} h={80} title="Observability" sub="OpenObserve · OTel" />

      <Node x={240} y={600} w={160} h={50} title="Marketing site" sub="Vercel" tone="ghost" />
      <Node x={460} y={600} w={160} h={50} title="Backups" sub="Encrypted, off-site" tone="ghost" />
    </Diagram>
  );
}

export function CitaniaTurnSequence() {
  return (
    <Sequence
      id="citania-turn"
      title="Incoming WhatsApp message to AI reply"
      desc="Kapso posts the message; the API stores it and only then answers 200. An Inngest event runs the turn with one turn per conversation, the agent writes the reply, and the reply is stored in an outbox before it is sent."
      actors={[
        { id: "kapso", label: "Kapso", sub: "WhatsApp BSP", tone: "ghost" },
        { id: "api", label: "API", sub: "Hono", tone: "ink" },
        { id: "db", label: "PostgreSQL" },
        { id: "inngest", label: "Inngest", sub: "self-hosted" },
        { id: "pi", label: "Pi agent", sub: "in the API" },
      ]}
      messages={[
        { from: "kapso", to: "api", label: "1  POST webhook", note: "HMAC checked on the raw body" },
        { from: "api", to: "db", label: "2  Insert message, QUEUED", note: "unique on the provider message id" },
        { from: "api", to: "kapso", label: "200", kind: "return" },
        {
          from: "api",
          to: "inngest",
          label: "3  Event, id = message id",
          kind: "async",
          band: "Async, after the 200",
        },
        { from: "inngest", to: "api", label: "4  Run turn", note: "concurrency 1 per conversation" },
        { from: "api", to: "db", label: "5  Claim next batch", note: "lease plus fencing token" },
        { from: "api", to: "pi", label: "6  Run the agent", note: "typed tools, budgets" },
        { from: "pi", to: "api", label: "Reply text", kind: "return" },
        { from: "api", to: "db", label: "7  Outbox row, PENDING", kind: "accent", note: "stored before it is sent" },
        { from: "api", to: "kapso", label: "8  Send reply" },
        { from: "api", to: "db", label: "9  SENT, finish batch", note: "compare-and-swap on the lease" },
      ]}
    />
  );
}

export function CitaniaBookingSequence() {
  return (
    <Sequence
      id="citania-booking"
      title="Booking with consent"
      desc="The agent prepares a booking, the application stores a pending action and sends a summary with Sí and No buttons. A tap is resolved without the model; the booking is written in one transaction under a per-business lock, and reception reviews it."
      actors={[
        { id: "patient", label: "Patient", sub: "WhatsApp", tone: "ghost" },
        { id: "api", label: "API", sub: "Hono", tone: "ink" },
        { id: "pi", label: "Pi agent" },
        { id: "db", label: "PostgreSQL" },
        { id: "staff", label: "Reception", sub: "Dashboard", tone: "ghost" },
      ]}
      messages={[
        { from: "patient", to: "api", label: "Asks for a time" },
        { from: "api", to: "pi", label: "Turn" },
        { from: "pi", to: "api", label: "1  prepare booking", note: "a tool call, validated like any use case" },
        { from: "api", to: "db", label: "1  Pending action, 1 h expiry", note: "bound to actor, tenant and turn" },
        { from: "api", to: "patient", label: "2  Summary + Sí / No buttons", note: "written by the application" },
        { from: "patient", to: "api", label: "3  Taps Sí", band: "No model on this path" },
        {
          from: "api",
          to: "db",
          label: "4  Lock business, revalidate",
          kind: "accent",
          note: "one transaction, advisory lock",
        },
        { from: "api", to: "db", label: "4  Appointment PENDING_REVIEW", note: "holds the slot, plus outbox row" },
        { from: "db", to: "staff", label: "5  Shows in the agenda", kind: "async" },
        { from: "staff", to: "api", label: "5  Confirm, adjust or reject" },
        { from: "api", to: "patient", label: "5  Template message", kind: "async", note: "durable delivery outbox" },
      ]}
    />
  );
}

export function CitaniaHandoffSequence() {
  return (
    <Sequence
      id="citania-handoff"
      title="Handoff to a human"
      desc="An escalation moves the conversation to a human in one transaction and tells the patient what to expect. Reception is alerted. A sweep every five minutes re-alerts once at 15 business-hours minutes and notifies the owner at 60."
      actors={[
        { id: "patient", label: "Patient", sub: "WhatsApp", tone: "ghost" },
        { id: "api", label: "API", sub: "Hono", tone: "ink" },
        { id: "db", label: "PostgreSQL" },
        { id: "sweep", label: "Follow-up sweep", sub: "Inngest cron" },
        { id: "staff", label: "Reception", tone: "ghost" },
        { id: "owner", label: "Owner", tone: "ghost" },
      ]}
      messages={[
        { from: "api", to: "api", label: "1  Escalate", note: "agent signal or clinic safety net" },
        { from: "api", to: "db", label: "2  Mode HUMAN, event, note", note: "one transaction" },
        { from: "api", to: "patient", label: "3  Acknowledgement", note: "an expectation, no minutes" },
        { from: "api", to: "staff", label: "4  Alert", kind: "async", note: "template, Telegram, email" },
        {
          from: "sweep",
          to: "db",
          label: "5  Find pending episodes",
          note: "the shared definition of pending",
          band: "Every 5 minutes, counted in business-hours minutes",
        },
        { from: "sweep", to: "staff", label: "5  Re-alert at 15 min", kind: "async", note: "once per episode" },
        { from: "sweep", to: "owner", label: "5  Notify owner at 60 min", kind: "accent" },
        { from: "staff", to: "api", label: "6  Reply from the panel", note: "idempotent, rechecks the 24h window" },
        { from: "api", to: "patient", label: "6  Reply, sent once", note: "never auto-retried when uncertain" },
      ]}
    />
  );
}
