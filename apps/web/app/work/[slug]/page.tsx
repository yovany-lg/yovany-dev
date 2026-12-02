import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "../../components/Nav";
import { Footer } from "../../components/Footer";
import { TrackedLink } from "../../components/TrackedLink";
import { Figure } from "../../components/diagram/Diagram";
import { SITE } from "../../../lib/site";
import { cases, getCase } from "../../../lib/work";
import type { CaseFigure, CaseStudy } from "../../../lib/work/types";
import "../work.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) return {};
  const title = `${c.name}: case study`;
  return {
    title,
    description: c.description,
    alternates: { canonical: `/work/${c.slug}` },
    openGraph: { type: "article", url: `${SITE.url}/work/${c.slug}`, title, description: c.description },
    twitter: { card: "summary_large_image", title, description: c.description },
  };
}

const TOC = [
  { id: "context", label: "Context" },
  { id: "system-design", label: "System design" },
  { id: "flows", label: "Flows" },
  { id: "decisions", label: "Decisions" },
  { id: "what-broke", label: "What broke" },
  { id: "quality", label: "Quality" },
  { id: "method", label: "How I built it" },
  { id: "hindsight", label: "Hindsight" },
];

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();
  const i = cases.indexOf(c);
  const next = cases[(i + 1) % cases.length];
  const toc = TOC.filter((t) => t.id !== "method" || (c.method && c.method.length > 0));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `${c.name}: case study`,
    description: c.description,
    url: `${SITE.url}/work/${c.slug}`,
    author: { "@id": `${SITE.url}/#person` },
    about: { "@type": "SoftwareApplication", name: c.name },
    inLanguage: "en",
  };

  return (
    <>
      <Nav base="/" />
      <main id="main" className="cs">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <header className="cs-head">
          <div className="container-x">
            <Link href="/#work" className="cs-back link-u">
              <span aria-hidden>←</span> All work
            </Link>
            <p className="kicker cs-kicker">Case study</p>
            <h1 className="cs-title">{c.name}</h1>
            <p className="cs-tagline">{c.tagline}</p>
            <p className="cs-summary">{c.summary}</p>
            <dl className="cs-meta">
              <div>
                <dt>Role</dt>
                <dd>{c.role}</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>{c.timeline}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{c.status}</dd>
              </div>
            </dl>
            {c.links && c.links.length > 0 ? (
              <p className="cs-links">
                {c.links.map((l) => (
                  <TrackedLink key={l.href} className="link-u" href={l.href} target={`case_link:${c.slug}`}>
                    {l.label} <span aria-hidden>↗</span>
                  </TrackedLink>
                ))}
              </p>
            ) : null}
          </div>
        </header>

        <section className="cs-facts-wrap" aria-label="Key numbers">
          <div className="container-x">
            <dl className="cs-facts">
              {c.facts.map((f) => (
                <div className="cs-fact" key={f.label}>
                  <dt className="cs-fact-value">{f.value}</dt>
                  <dd className="cs-fact-label">{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="container-x cs-layout">
          <nav className="cs-toc" aria-label="On this page">
            <p className="cs-toc-title">On this page</p>
            <ol>
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>{t.label}</a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="cs-body">
            <Section id="context" kicker="Context" title="The problem">
              <Prose paras={c.context} />
            </Section>

            <Section id="system-design" kicker="System design" title="How it fits together">
              <Prose paras={c.architecture.intro} />
              <CaseFig f={c.architecture.figure} />
              <div className="cs-table" role="table" aria-label="Components">
                <div className="cs-tr cs-tr--head" role="row">
                  <span role="columnheader">Component</span>
                  <span role="columnheader">Responsibility</span>
                  <span role="columnheader">Technology</span>
                  <span role="columnheader">Runs on</span>
                </div>
                {c.architecture.components.map((k) => (
                  <div className="cs-tr" role="row" key={k.name}>
                    <span role="cell" className="cs-td-name">
                      {k.name}
                    </span>
                    <span role="cell" data-label="Does">
                      {k.does}
                    </span>
                    <span role="cell" data-label="Tech" className="cs-td-mono">
                      {k.tech}
                    </span>
                    <span role="cell" data-label="Runs" className="cs-td-mono">
                      {k.runs}
                    </span>
                  </div>
                ))}
              </div>
              <h3 className="cs-h3">Stack</h3>
              <dl className="cs-stack">
                {c.stack.map((s) => (
                  <div key={s.layer}>
                    <dt>{s.layer}</dt>
                    <dd>{s.items}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section id="flows" kicker="Flows" title="The paths that matter">
              {c.flows.map((f, fi) => (
                <div className="cs-flow" key={f.id} id={f.id}>
                  <h3 className="cs-h3">
                    <span className="cs-flow-n">{String(fi + 1).padStart(2, "0")}</span> {f.title}
                  </h3>
                  <p className="cs-p">{f.intro}</p>
                  {f.figure ? <CaseFig f={f.figure} /> : null}
                  <ol className="cs-steps">
                    {f.steps.map((s, si) => (
                      <li key={s.title}>
                        <span className="cs-step-n" aria-hidden>
                          {si + 1}
                        </span>
                        <div>
                          <p className="cs-step-title">{s.title}</p>
                          <p className="cs-step-body">{s.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </Section>

            <Section id="decisions" kicker="Decisions" title="What I chose, and what it cost">
              <ol className="cs-decisions">
                {c.decisions.map((d, di) => (
                  <li className="cs-decision" key={d.chose}>
                    <p className="cs-decision-n">{String(di + 1).padStart(2, "0")}</p>
                    <h3 className="cs-decision-h">
                      <span className="cs-decision-verb">Chose</span> {d.chose}{" "}
                      <span className="cs-decision-over">over {d.over}</span>
                    </h3>
                    <dl className="cs-decision-dl">
                      <div>
                        <dt>Why</dt>
                        <dd>{d.why}</dd>
                      </div>
                      <div>
                        <dt>Cost</dt>
                        <dd>{d.cost}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="what-broke" kicker="What broke" title="Incidents and what changed">
              <div className="cs-incidents">
                {c.incidents.map((x) => (
                  <div className="cs-incident" key={x.title}>
                    <h3 className="cs-incident-h">{x.title}</h3>
                    <dl className="cs-decision-dl">
                      <div>
                        <dt>What happened</dt>
                        <dd>{x.what}</dd>
                      </div>
                      <div>
                        <dt>What changed</dt>
                        <dd>{x.fix}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="quality" kicker="Quality" title="Tests, operations, security, cost">
              <p className="cs-p">{c.quality.intro}</p>
              <dl className="cs-quality">
                {c.quality.items.map((q) => (
                  <div key={q.label}>
                    <dt>{q.label}</dt>
                    <dd>{q.body}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            {c.method && c.method.length > 0 ? (
              <Section id="method" kicker="Method" title="How I built it">
                <Prose paras={c.method} />
              </Section>
            ) : null}

            <Section id="hindsight" kicker="Hindsight" title="What I'd do differently">
              <ul className="cs-hindsight">
                {c.hindsight.map((h) => (
                  <li key={h.slice(0, 32)}>{h}</li>
                ))}
              </ul>
            </Section>
          </article>
        </div>

        <aside className="cs-end">
          <div className="container-x cs-end-inner">
            {next && next.slug !== c.slug ? <NextCase c={next} /> : null}
            <p className="cs-contact">
              Questions about how this works?{" "}
              <TrackedLink className="link-u" href={`mailto:${SITE.email}`} target="email">
                Email me.
              </TrackedLink>
            </p>
          </div>
        </aside>
      </main>
      <Footer />
    </>
  );
}

function NextCase({ c }: { c: CaseStudy }) {
  return (
    <Link className="cs-next" href={`/work/${c.slug}`}>
      <span className="kicker">Next case study</span>
      <span className="cs-next-name">
        {c.name} <span aria-hidden>→</span>
      </span>
      <span className="cs-next-tag">{c.tagline}</span>
    </Link>
  );
}

function Section({
  id,
  kicker,
  title,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="cs-section" id={id} aria-labelledby={`${id}-h`}>
      <p className="kicker">{kicker}</p>
      <h2 className="cs-h2" id={`${id}-h`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Prose({ paras }: { paras: string[] }) {
  return (
    <>
      {paras.map((p) => (
        <p className="cs-p" key={p.slice(0, 40)}>
          {p}
        </p>
      ))}
    </>
  );
}

function CaseFig({ f }: { f: CaseFigure }) {
  return (
    <div className="cs-figure">
      <Figure id={f.id} label={f.title} caption={f.caption}>
        {f.diagram}
      </Figure>
    </div>
  );
}
