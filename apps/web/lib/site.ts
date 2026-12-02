/**
 * Single source of truth for identity and config.
 */

export const SITE = {
  url: "https://www.yovany.dev",
  name: "Yovany Luis",
  role: "Senior Software Engineer · AI Agents",
  location: "Jalisco, México · Remote",
  email: "yovany.lg@gmail.com",
  title: "Yovany Luis, Senior Software Engineer building AI agents",
  description:
    "Senior software engineer with 10 years in TypeScript, React and Node.js. I build production AI agents with LangGraph on AWS. Previously Immunefi and Thrive Market.",
  // Public résumé. null hides every résumé link until the new PDF is ready.
  resume: "/yovany-luis-cv.pdf" as string | null,
};

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/in/yovanyluis",
  github: "https://github.com/yovany-lg",
} as const;

/** 30-minute intro call (Cal.com). */
export const INTRO_CALL_URL = "https://cal.com/yovany/30min";

/**
 * Hero portrait (public path). While null, a monogram placeholder shows.
 */
export const PORTRAIT_SRC: string | null = "/profile.png";
