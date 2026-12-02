import type { ReactNode } from "react";
import "./diagram.css";

/**
 * SVG primitives for system-design figures. Server components, no client JS.
 * Coordinates are plain SVG user units; author figures on a 1080-wide canvas
 * and snap everything to a 10-unit grid so edges meet node borders exactly.
 *
 *   <Diagram id="arch" title="..." desc="..." width={1080} height={560}>
 *     <Zone x={20} y={20} w={500} h={300} label="VPS" />
 *     <Node x={60} y={80} w={180} h={60} title="API" sub="Hono · Node" />
 *     <Edge points={[[240, 110], [320, 110]]} label="HTTPS" />
 *     <Badge x={280} y={96} n={1} />
 *   </Diagram>
 *
 * Draw order is paint order: zones first, then edges, then nodes, then badges.
 */

type Point = [number, number];

export function Diagram({
  id,
  title,
  desc,
  width = 1080,
  height,
  children,
}: {
  /** Unique on the page. */
  id: string;
  /** Accessible name: what the figure shows. */
  title: string;
  /** Accessible long description: the same story the picture tells, in a sentence or two. */
  desc: string;
  width?: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div className="dg-scroll" tabIndex={0} role="group" aria-label={title}>
      <svg
        className="dg-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{desc}</desc>
        {children}
      </svg>
    </div>
  );
}

/** Figure chrome around a diagram: mono label, the picture, a caption. */
export function Figure({
  id,
  label,
  caption,
  children,
}: {
  id: string;
  label: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <figure className="dg-figure" id={id}>
      <p className="dg-label">{label}</p>
      {children}
      <p className="dg-hint" aria-hidden>
        Scroll sideways to see the whole figure
      </p>
      <figcaption className="dg-caption">{caption}</figcaption>
    </figure>
  );
}

/** A dashed boundary: a machine, a network, a provider, a trust zone. */
export function Zone({
  x,
  y,
  w,
  h,
  label,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}) {
  return (
    <g>
      <rect className="dg-zone" x={x} y={y} width={w} height={h} rx={10} />
      <text className="dg-zone-label" x={x + 14} y={y + 20}>
        {label}
      </text>
    </g>
  );
}

type Tone = "default" | "ink" | "accent" | "ghost";

/**
 * A component box. `title` may be one or two lines; `sub` is the technology
 * in a few words. Tones: "ink" for the system under discussion's core,
 * "accent" for the one thing the figure is about, "ghost" for external or
 * out-of-scope parts.
 */
export function Node({
  x,
  y,
  w,
  h,
  title,
  sub,
  tone = "default",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string | [string, string];
  sub?: string;
  tone?: Tone;
}) {
  const lines = Array.isArray(title) ? title : [title];
  const lineH = 16;
  const blockH = lines.length * lineH + (sub ? 15 : 0);
  const top = y + (h - blockH) / 2;
  const cx = x + w / 2;
  const ink = tone === "ink";
  return (
    <g>
      <rect
        className={`dg-node${tone === "default" ? "" : ` dg-node--${tone}`}`}
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
      />
      {lines.map((line, i) => (
        <text
          key={line}
          className={`dg-node-title${ink ? " dg-node-title--ink" : ""}`}
          x={cx}
          y={top + 12 + i * lineH}
          textAnchor="middle"
        >
          {line}
        </text>
      ))}
      {sub ? (
        <text
          className={`dg-node-sub${ink ? " dg-node-sub--ink" : ""}`}
          x={cx}
          y={top + lines.length * lineH + 11}
          textAnchor="middle"
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function arrowHead(from: Point, to: Point, size = 7): string {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const a1 = angle + Math.PI - 0.42;
  const a2 = angle + Math.PI + 0.42;
  const p1: Point = [to[0] + size * Math.cos(a1), to[1] + size * Math.sin(a1)];
  const p2: Point = [to[0] + size * Math.cos(a2), to[1] + size * Math.sin(a2)];
  const f = (n: number) => n.toFixed(1);
  return `${f(to[0])},${f(to[1])} ${f(p1[0])},${f(p1[1])} ${f(p2[0])},${f(p2[1])}`;
}

/**
 * A connection. Give the corner points of an orthogonal path; the arrowhead
 * sits on the last point (and on the first too with `both`). The label is
 * centred on the longest segment unless `labelAt` says otherwise. Keep
 * labels under ~28 characters: protocol or payload, not a sentence.
 */
export function Edge({
  points,
  label,
  labelAt,
  dashed = false,
  both = false,
  tone = "default",
  onZone = false,
}: {
  points: Point[];
  label?: string;
  labelAt?: Point;
  /** Async, eventual or out-of-band. */
  dashed?: boolean;
  both?: boolean;
  tone?: "default" | "accent" | "faint";
  /** Set when the label sits over a Zone background instead of the canvas. */
  onZone?: boolean;
}) {
  if (points.length < 2) return null;
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
  const last = points[points.length - 1]!;
  const prev = points[points.length - 2]!;
  const toneClass = tone === "default" ? "" : ` dg-edge--${tone}`;
  const headClass = tone === "default" ? "dg-head" : `dg-head dg-head--${tone}`;

  let at = labelAt;
  if (label && !at) {
    let best = 0;
    let mid: Point = [(points[0]![0] + points[1]![0]) / 2, (points[0]![1] + points[1]![1]) / 2];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > best) {
        best = len;
        mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      }
    }
    at = mid;
  }
  const labelW = label ? label.length * 6.1 + 12 : 0;

  return (
    <g>
      <path className={`dg-edge${dashed ? " dg-edge--dashed" : ""}${toneClass}`} d={d} />
      <polygon className={headClass} points={arrowHead(prev, last)} />
      {both ? <polygon className={headClass} points={arrowHead(points[1]!, points[0]!)} /> : null}
      {label && at ? (
        <g>
          <rect
            className={`dg-edge-label-bg${onZone ? " dg-edge-label-bg--zone" : ""}`}
            x={at[0] - labelW / 2}
            y={at[1] - 8}
            width={labelW}
            height={16}
            rx={3}
          />
          <text className="dg-edge-label" x={at[0]} y={at[1] + 3.5} textAnchor="middle">
            {label}
          </text>
        </g>
      ) : null}
    </g>
  );
}

/** A numbered marker that ties a point in the figure to a step in the text. */
export function Badge({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle className="dg-badge" cx={x} cy={y} r={9} />
      <text className="dg-badge-text" x={x} y={y + 3.5} textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

/** A small mono annotation placed freely on the canvas. */
export function Note({
  x,
  y,
  text,
  anchor = "start",
}: {
  x: number;
  y: number;
  text: string;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text className="dg-note" x={x} y={y} textAnchor={anchor}>
      {text}
    </text>
  );
}
