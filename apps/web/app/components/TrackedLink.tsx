"use client";

import type { ReactNode } from "react";
import { track } from "../../lib/analytics";

/**
 * Plain anchor that reports an `outbound_click` with a `target` property.
 * External http(s) links open in a new tab.
 */
export function TrackedLink({
  href,
  target,
  className,
  children,
}: {
  href: string;
  /** Analytics label, e.g. "email", "intro_call", "github". */
  target: string;
  className?: string;
  children: ReactNode;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      onClick={() => track("outbound_click", { target })}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
