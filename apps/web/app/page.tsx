import Image from "next/image";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { StatusBar } from "./components/StatusBar";
import { Reveal } from "./components/Reveal";
import { TrackedLink } from "./components/TrackedLink";
import { SOCIAL, SITE, PORTRAIT_SRC, INTRO_CALL_URL } from "../lib/site";
import {
  hero,
  workedAt,
  proof,
  metrics,
  nowPanel,
  work,
  caseStudies,
  experienceSection,
  experience,
  testimonials,
  testimonials_source,
  about,
  contact,
} from "../lib/content";

export default function Home() {
  return (
    <>
      <Nav />
      <StatusBar />
      <main id="main">
        <Hero />
        <WorkedAt />
        <Proof />
        <CaseStudies />
        <Experience />
        <Testimonials />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

/* ---------------------------------- Hero --------------------------------- */
function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container-x hero-grid">
        <div>
          <p className="kicker hero-rise" style={{ animationDelay: "0.05s" }}>
            {hero.kicker}
          </p>
          {/* No entrance animation: the h1 is the LCP element. */}
          <h1>
            {hero.headlineLead} <span className="accent">{hero.headlineAccent}</span>
          </h1>
          <p className="hero-sub hero-rise" style={{ animationDelay: "0.12s" }}>
            {hero.subhead}
          </p>
          <div className="hero-actions hero-rise" style={{ animationDelay: "0.2s" }}>
            <a href="#work" className="btn btn-primary">
              {hero.primaryCta} <span aria-hidden>↓</span>
            </a>
            <TrackedLink href={`mailto:${SITE.email}`} target="email" className="btn btn-ghost">
              {hero.secondaryCta}
            </TrackedLink>
          </div>
          <p className="hero-proof hero-rise" style={{ animationDelay: "0.3s" }}>
            {hero.microProof}
          </p>
        </div>

        <div className="hero-rise" style={{ animationDelay: "0.2s" }}>
          <Portrait />
        </div>
      </div>
    </section>
  );
}

function Portrait() {
  if (PORTRAIT_SRC) {
    return (
      <div className="portrait portrait--photo">
        <Image
          src={PORTRAIT_SRC}
          alt="Yovany Luis"
          fill
          priority
          sizes="(max-width: 940px) 90vw, 40vw"
          style={{ objectFit: "cover" }}
        />
        <span className="portrait-note">{hero.portraitCaption}</span>
      </div>
    );
  }
  return (
    <div className="portrait" role="img" aria-label="Yovany Luis">
      <span className="portrait-mono" aria-hidden>
        YL
      </span>
      <span className="portrait-note">{hero.portraitCaption}</span>
    </div>
  );
}

/* -------------------------------- Worked at ------------------------------ */
function WorkedAt() {
  return (
    <section className="section rule-top" style={{ paddingBlock: "clamp(2.5rem,5vw,4rem)" }}>
      <div className="container-x">
        <Reveal>
          <p className="logos-caption">{workedAt.label}</p>
          <ul className="logos">
            {workedAt.companies.map((name) => (
              <li key={name} className="logo-word">
                {name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- Proof --------------------------------- */
function Proof() {
  return (
    <section className="section rule-top" id="proof">
      <div className="container-x">
        <Reveal className="section-head">
          <p className="kicker">{proof.kicker}</p>
          <h2>{proof.heading}</h2>
          <p className="lead">{proof.lead}</p>
        </Reveal>
        <Reveal>
          <div className="metrics">
            {metrics.map((m, i) => (
              <div className={`metric ${i === 0 ? "metric--accent" : ""}`} key={m.context}>
                <div className="metric-value">{m.value}</div>
                <p className="metric-context">{m.context}</p>
                <p className="metric-source">{m.source}</p>
              </div>
            ))}
            <div className="metric metric-panel">
              <p className="kicker">{nowPanel.kicker}</p>
              <p className="metric-panel-text">{nowPanel.text}</p>
              <p className="metric-source">{nowPanel.source}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------ Case studies ----------------------------- */
function CaseStudies() {
  const featured = caseStudies.filter((c) => c.featured);
  const rest = caseStudies.filter((c) => !c.featured);
  return (
    <section className="section rule-top" id="work">
      <div className="container-x">
        <Reveal className="section-head">
          <p className="kicker">{work.kicker}</p>
          <h2>{work.heading}</h2>
        </Reveal>

        {featured.map((c) => {
          return (
            <Reveal key={c.slug}>
              <article className={`card case case--featured${c.href ? " case--link" : ""}`}>
                <div className="case-feat-head">
                  <div>
                    <span className="case-status">
                      <span className="case-status-dot" aria-hidden />
                      {c.status}
                    </span>
                    <h3 className="case-client">{c.client}</h3>
                    <p className="case-tag">{c.tagline}</p>
                  </div>
                  <CaseLinks c={c} />
                  {c.stats ? (
                    <dl className="case-stats">
                      {c.stats.map((s) => (
                        <div className="case-stat" key={s.label}>
                          <dt className="case-stat-value">{s.value}</dt>
                          <dd className="case-stat-label">{s.label}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
                <div className="case-feat-rows">
                  <CaseRow label="Problem" text={c.problem} />
                  <CaseRow label="What I built" text={c.action} />
                  <CaseRow label="Result" text={c.result} strong />
                </div>
              </article>
            </Reveal>
          );
        })}

        <div className="cases">
          {rest.map((c, i) => (
            <Reveal key={c.slug} delay={i * 90}>
              <article className="card case">
                <h3 className="case-client">{c.client}</h3>
                <p className="case-tag">{c.tagline}</p>
                <CaseRow label="Problem" text={c.problem} />
                <CaseRow label="What I did" text={c.action} />
                <CaseRow label="Result" text={c.result} strong />
                <CaseLinks c={c} />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaseRow({ label, text, strong = false }: { label: string; text: string; strong?: boolean }) {
  return (
    <div className="case-row">
      <span className="case-label">{label}</span>
      <p className="case-text">{strong ? <strong>{text}</strong> : text}</p>
    </div>
  );
}

function CaseLinks({ c }: { c: (typeof caseStudies)[number] }) {
  if (!c.url && !c.href) return null;
  return (
    <p className="case-links">
      {c.href ? (
        <TrackedLink className="link-u case-url case-url--primary" href={c.href} target={`case:${c.slug}`}>
          {work.caseStudyLabel} <span aria-hidden>→</span>
        </TrackedLink>
      ) : null}
      {c.url ? (
        <TrackedLink className="link-u case-url" href={c.url} target={`product:${c.slug}`}>
          {work.liveLabel}: {c.url.replace(/^https?:\/\/(www\.)?/, "")} <span aria-hidden>↗</span>
        </TrackedLink>
      ) : null}
    </p>
  );
}

/* ------------------------------- Experience ------------------------------ */
function Experience() {
  return (
    <section className="section rule-top" id="experience">
      <div className="container-x">
        <Reveal className="section-head">
          <p className="kicker">{experienceSection.kicker}</p>
          <h2>{experienceSection.heading}</h2>
        </Reveal>
        <Reveal>
          <ol className="exp">
            {experience.map((e) => (
              <li className="exp-row" key={e.company + e.dates}>
                <div className="exp-head">
                  <h3 className="exp-company">{e.company}</h3>
                  <p className="exp-role">{e.role}</p>
                </div>
                <p className="exp-impact">{e.impact}</p>
                <p className="exp-dates">{e.dates}</p>
              </li>
            ))}
          </ol>
          <p className="exp-edu">{experienceSection.education}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------ Testimonials ----------------------------- */
/** Renders nothing until real quotes exist — no placeholder leaks. */
function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section className="section rule-top">
      <div className="container-x">
        <Reveal className="section-head">
          <p className="kicker">In their words</p>
          <h2>What people I worked with say.</h2>
        </Reveal>
        <div className="quotes">
          {testimonials.map((t) => (
            <Reveal key={t.name}>
              <figure className="quote">
                <blockquote className="quote-text">{t.quote}</blockquote>
                <figcaption className="quote-by">
                  <strong>{t.name}</strong>
                  <span>{t.title}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <p className="quotes-source">{testimonials_source}</p>
      </div>
    </section>
  );
}

/* --------------------------------- About --------------------------------- */
function About() {
  return (
    <section className="section rule-top" id="about">
      <div className="container-x about-grid">
        <Reveal className="section-head">
          <p className="kicker">{about.kicker}</p>
          <h2>{about.heading}</h2>
        </Reveal>
        <Reveal className="about-body">
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          <p className="about-open">{about.openTo}</p>
          <div className="about-links">
            <TrackedLink className="about-link" href={SOCIAL.linkedin} target="linkedin">
              LinkedIn ↗
            </TrackedLink>
            <TrackedLink className="about-link" href={SOCIAL.github} target="github">
              GitHub ↗
            </TrackedLink>
            {SITE.resume ? (
              <TrackedLink className="about-link" href={SITE.resume} target="resume">
                Résumé ↗
              </TrackedLink>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- Contact -------------------------------- */
function Contact() {
  return (
    <section className="section rule-top final" id="contact">
      <div className="container-x">
        <Reveal className="section-head">
          <p className="kicker">{contact.kicker}</p>
          <h2>{contact.heading}</h2>
          <p className="lead">{contact.subhead}</p>
          <div className="hero-actions">
            <TrackedLink href={`mailto:${SITE.email}`} target="email" className="btn btn-primary">
              {SITE.email}
            </TrackedLink>
            <TrackedLink href={INTRO_CALL_URL} target="intro_call" className="btn btn-ghost">
              {contact.callLabel} <span aria-hidden>↗</span>
            </TrackedLink>
            {SITE.resume ? (
              <TrackedLink href={SITE.resume} target="resume" className="btn btn-ghost">
                Résumé (PDF) <span aria-hidden>↗</span>
              </TrackedLink>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
