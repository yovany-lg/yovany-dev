import type { ReactNode } from "react";

/**
 * Content model for the /work/[slug] case studies.
 * Each case is one typed object in lib/work/<slug>.tsx (tsx only because
 * figures carry their diagram as a React node). The page is presentational.
 */

export type CaseFact = { value: string; label: string };

export type CaseFigure = {
  /** Unique within the page; used for the anchor and aria ids. */
  id: string;
  /** Short mono label shown above the figure, e.g. "System design". */
  title: string;
  /** One or two sentences under the figure saying what to notice. */
  caption: string;
  diagram: ReactNode;
};

export type CaseFlow = {
  id: string;
  title: string;
  /** Why this flow is worth reading: the constraint that makes it hard. */
  intro: string;
  figure?: CaseFigure;
  /** Numbered steps. Numbers match the badges in the figure when present. */
  steps: { title: string; body: string }[];
};

export type CaseDecision = {
  /** What was chosen, as a short noun phrase. */
  chose: string;
  /** The alternative that was rejected. */
  over: string;
  why: string;
  /** What the choice cost. Never empty: every decision has a price. */
  cost: string;
};

export type CaseIncident = {
  title: string;
  /** What went wrong and how it showed up. */
  what: string;
  /** What changed in the system because of it. */
  fix: string;
};

export type CaseStudy = {
  slug: string;
  name: string;
  /** One line under the title. */
  tagline: string;
  /** Two or three sentences: what it is, for whom, and where it stands. */
  summary: string;
  /** Meta description and OG subtitle, under 160 characters. */
  description: string;
  status: string;
  role: string;
  timeline: string;
  links?: { label: string; href: string }[];
  /** 4 to 6 headline numbers, all traceable to the codebase or its docs. */
  facts: CaseFact[];
  stack: { layer: string; items: string }[];
  /** The problem and the constraints, 2 to 4 short paragraphs. */
  context: string[];
  architecture: {
    intro: string[];
    figure: CaseFigure;
    components: { name: string; does: string; tech: string; runs: string }[];
  };
  flows: CaseFlow[];
  decisions: CaseDecision[];
  incidents: CaseIncident[];
  /** Testing, reliability, security and cost controls that exist today. */
  quality: { intro: string; items: { label: string; body: string }[] };
  /** How the work was done (process, tooling), 1 to 3 short paragraphs. */
  method?: string[];
  /** What I would do differently. Honest, specific, 2 to 4 items. */
  hindsight: string[];
};
