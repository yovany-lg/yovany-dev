/* global process */
// eslint-disable-next-line turbo/no-undeclared-env-vars -- set by Next itself
const isDev = process.env.NODE_ENV !== "production";

// PostHog hosts used by app/components/Analytics.tsx (api_host + its assets
// CDN, e.g. us.i.posthog.com -> us-assets.i.posthog.com).
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
const posthogAssets = posthogHost.replace("://us.i.", "://us-assets.i.").replace("://eu.i.", "://eu-assets.i.");

const csp = [
  "default-src 'self'",
  // Next.js inlines bootstrap scripts (no nonce on a static page); dev needs eval.
  `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ""}${posthogAssets}`,
  "style-src 'self' 'unsafe-inline'",
  // next/font self-hosts every face under /_next/static.
  "font-src 'self'",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${posthogHost} ${posthogAssets}${isDev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The Spanish "Agente de WhatsApp con IA" subtree was retired on
      // 2026-11-14: the clinic offer now lives on citania.mx. `:path*` also
      // matches the bare /sistema-de-clientes (query strings pass through).
      // 308 = permanent.
      {
        source: "/sistema-de-clientes/:path*",
        destination: "https://citania.mx",
        permanent: true,
      },
      // The old booking page; contact now lives on the home page.
      { source: "/call", destination: "/#contact", permanent: true },
    ];
  },
};

export default nextConfig;
