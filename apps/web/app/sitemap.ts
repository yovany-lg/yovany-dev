import type { MetadataRoute } from "next";
import { SITE } from "../lib/site";
import { cases } from "../lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...cases.map((c) => ({
      url: `${SITE.url}/work/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
