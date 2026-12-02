import { Diagram } from "./Diagram";

/**
 * A sequence diagram with automatic layout. Actors become columns with
 * lifelines; messages are laid out top to bottom in the order given.
 *
 *   <Sequence
 *     id="turn"
 *     title="Incoming message to reply"
 *     desc="..."
 *     actors={[{ id: "wa", label: "WhatsApp" }, { id: "api", label: "API", sub: "Hono" }]}
 *     messages={[
 *       { from: "wa", to: "api", label: "POST webhook", note: "HMAC verified" },
 *       { from: "api", to: "api", label: "persist, then ack" },
 *       { from: "api", to: "wa", label: "200", kind: "return" },
 *     ]}
 *   />
 *
 * Keep labels under ~34 characters and notes under ~40. Use `band` to mark
 * the start of a phase ("Async, after the 200").
 */

export type SeqActor = { id: string; label: string; sub?: string; tone?: "default" | "ink" | "ghost" };
export type SeqMessage = {
  from: string;
  to: string;
  label: string;
  /** Small mono line under the label: the guarantee or the mechanism. */
  note?: string;
  /** "async" and "return" draw dashed; "accent" marks the step that matters. */
  kind?: "sync" | "async" | "return" | "accent";
  /** Starts a new phase: a full-width labelled band above this message. */
  band?: string;
};

const WIDTH = 1080;
const PAD_X = 90;
const HEAD_H = 46;
const TOP = 24;
const ROW = 46;
const ROW_NOTE = 58;
const BAND_H = 30;

export function Sequence({
  id,
  title,
  desc,
  actors,
  messages,
}: {
  id: string;
  title: string;
  desc: string;
  actors: SeqActor[];
  messages: SeqMessage[];
}) {
  const n = actors.length;
  const step = n > 1 ? (WIDTH - PAD_X * 2) / (n - 1) : 0;
  const xOf = (actorId: string) => {
    const i = actors.findIndex((a) => a.id === actorId);
    return PAD_X + (i < 0 ? 0 : i) * step;
  };
  const headW = Math.min(150, Math.max(96, step - 24));

  let y = TOP + HEAD_H + 34;
  const rows = messages.map((m) => {
    if (m.band) y += BAND_H + 10;
    const bandY = m.band ? y - BAND_H - 26 : null;
    const row = { m, y, bandY };
    y += m.note ? ROW_NOTE : ROW;
    return row;
  });
  const height = y + 14;

  return (
    <Diagram id={id} title={title} desc={desc} width={WIDTH} height={height}>
      {actors.map((a) => {
        const x = xOf(a.id);
        const tone = a.tone ?? "default";
        return (
          <g key={a.id}>
            <line className="dg-lifeline" x1={x} y1={TOP + HEAD_H} x2={x} y2={height - 10} />
            <rect
              className={`dg-node${tone === "default" ? "" : ` dg-node--${tone}`}`}
              x={x - headW / 2}
              y={TOP}
              width={headW}
              height={HEAD_H}
              rx={8}
            />
            <text
              className={`dg-node-title${tone === "ink" ? " dg-node-title--ink" : ""}`}
              x={x}
              y={TOP + (a.sub ? 20 : 28)}
              textAnchor="middle"
            >
              {a.label}
            </text>
            {a.sub ? (
              <text
                className={`dg-node-sub${tone === "ink" ? " dg-node-sub--ink" : ""}`}
                x={x}
                y={TOP + 35}
                textAnchor="middle"
              >
                {a.sub}
              </text>
            ) : null}
          </g>
        );
      })}

      {rows.map(({ m, y: ry, bandY }, i) => {
        const x1 = xOf(m.from);
        const x2 = xOf(m.to);
        const self = m.from === m.to;
        const dashed = m.kind === "async" || m.kind === "return";
        const accent = m.kind === "accent";
        const edgeClass = `dg-edge${dashed ? " dg-edge--dashed" : ""}${accent ? " dg-edge--accent" : ""}`;
        const headClass = accent ? "dg-head dg-head--accent" : "dg-head";
        const dir = x2 >= x1 ? 1 : -1;
        const tip = x2 - dir * 1;
        const labelX = self ? x1 + 46 : (x1 + x2) / 2;
        const anchor = self ? "start" : "middle";
        const labelW = m.label.length * 6.4 + 14;
        return (
          <g key={`${m.from}-${m.to}-${i}`}>
            {m.band && bandY !== null ? (
              <g>
                <rect className="dg-seq-band" x={20} y={bandY} width={WIDTH - 40} height={BAND_H - 8} rx={4} />
                <text className="dg-zone-label" x={34} y={bandY + 15}>
                  {m.band}
                </text>
              </g>
            ) : null}
            {self ? (
              <g>
                <path className={edgeClass} d={`M${x1} ${ry - 8} H${x1 + 34} V${ry + 8} H${x1 + 2}`} />
                <polygon
                  className={headClass}
                  points={`${x1 + 1},${ry + 8} ${x1 + 8},${ry + 4.5} ${x1 + 8},${ry + 11.5}`}
                />
              </g>
            ) : (
              <g>
                <path className={edgeClass} d={`M${x1} ${ry} H${tip}`} />
                <polygon
                  className={headClass}
                  points={`${tip},${ry} ${tip - dir * 7},${ry - 3.5} ${tip - dir * 7},${ry + 3.5}`}
                />
                <rect
                  className="dg-edge-label-bg"
                  x={labelX - labelW / 2}
                  y={ry - 22}
                  width={labelW}
                  height={16}
                  rx={3}
                />
              </g>
            )}
            <text className="dg-seq-label" x={labelX} y={self ? ry + 4 : ry - 10} textAnchor={anchor}>
              {m.label}
            </text>
            {m.note ? (
              <text className="dg-seq-note" x={labelX} y={self ? ry + 19 : ry + 15} textAnchor={anchor}>
                {m.note}
              </text>
            ) : null}
          </g>
        );
      })}
    </Diagram>
  );
}
