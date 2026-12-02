import { SITE, SOCIAL } from "../../lib/site";
import { TrackedLink } from "./TrackedLink";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container-x footer-inner">
        <div>
          <p className="footer-name">{SITE.name}</p>
          <p className="footer-meta">
            {SITE.role} · {SITE.location}
          </p>
        </div>
        <nav className="footer-social" aria-label="Elsewhere">
          <TrackedLink href={SOCIAL.github} target="github">
            GitHub
          </TrackedLink>
          <TrackedLink href={SOCIAL.linkedin} target="linkedin">
            LinkedIn
          </TrackedLink>
          {SITE.resume ? (
            <TrackedLink href={SITE.resume} target="resume">
              Résumé
            </TrackedLink>
          ) : null}
          <TrackedLink href={`mailto:${SITE.email}`} target="email">
            {SITE.email}
          </TrackedLink>
        </nav>
        <p className="footer-copy">© {new Date().getFullYear()} {SITE.name}</p>
      </div>
    </footer>
  );
}
