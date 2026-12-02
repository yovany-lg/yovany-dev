import type { CaseStudy } from "./types";
import { senderoHome } from "./sendero-home";
import { citania } from "./citania";

export type { CaseStudy } from "./types";

/** Every case study, in the order the site lists them. */
export const cases: CaseStudy[] = [senderoHome, citania];

export function getCase(slug: string): CaseStudy | undefined {
  return cases.find((c) => c.slug === slug);
}
