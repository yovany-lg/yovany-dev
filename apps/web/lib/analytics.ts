/**
 * Thin, provider-agnostic event helper. Safe to call anywhere: if PostHog
 * isn't configured (no key) it silently no-ops, so analytics never blocks UX.
 */
export type AnalyticsEvent = "outbound_click";

type Props = Record<string, string | number | boolean | undefined>;

type PostHog = { capture?: (e: string, p?: Props) => void };

function ph(): PostHog | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { posthog?: PostHog }).posthog;
}

export function track(event: AnalyticsEvent, props?: Props): void {
  ph()?.capture?.(event, props);
}
