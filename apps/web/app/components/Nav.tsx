"use client";

import { useEffect, useState } from "react";
import { nav } from "../../lib/content";
import { SITE } from "../../lib/site";
import { TrackedLink } from "./TrackedLink";

/** `base` prefixes the in-page anchors, e.g. "/" on pages other than home. */
export function Nav({ base = "" }: { base?: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="container-x nav-inner">
        <a href={`${base}#top`} className="nav-brand" aria-label="Yovany Luis, home">
          <span className="nav-dot" aria-hidden />
          Yovany&nbsp;Luis
        </a>

        <nav className="nav-links" aria-label="Primary">
          {nav.map((l) => (
            <a key={l.href} href={`${base}${l.href}`} className="nav-link">
              {l.label}
            </a>
          ))}
          {SITE.resume ? (
            <TrackedLink href={SITE.resume} target="resume" className="nav-link">
              Résumé <span aria-hidden>↗</span>
            </TrackedLink>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
