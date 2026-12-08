/**
 * Client side of the site statistics. The collector and the dashboard live in the emuniz.com project
 * (landings repo: app/api/hit/route.ts and emuniz.com/stats); this is a copy of its
 * src/lib/stats/track.ts that sends there. In development, NEXT_PUBLIC_STATS_ENDPOINT points it at the
 * local landings server; otherwise local visits would be refused by the collector anyway.
 *
 * Every send is a small text/plain beacon: it doesn't delay navigation and needs no preflight.
 * Visiting any page with ?stats=ignore stops this browser from being counted (?stats=count undoes it).
 */

const ENDPOINT = process.env.NEXT_PUBLIC_STATS_ENDPOINT ?? "https://emuniz.com/api/hit";
const IGNORE_KEY = "stats:ignore";

type Hit = { n: string; p: string; r?: string; u?: { source?: string; medium?: string; campaign?: string }; d?: Record<string, string> };

function ignored() {
  try {
    const flag = new URLSearchParams(location.search).get("stats");
    if (flag === "ignore") localStorage.setItem(IGNORE_KEY, "1");
    if (flag === "count") localStorage.removeItem(IGNORE_KEY);
    return localStorage.getItem(IGNORE_KEY) === "1";
  } catch {
    return false;
  }
}

function send(hit: Hit) {
  if (ignored()) return;
  const body = JSON.stringify(hit);
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
  } catch {
    // Falls back to fetch below.
  }
  fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => undefined);
}

/** An event on the current page, with optional short details (at most 6). */
export function track(name: string, details?: Record<string, string>) {
  send({ n: name, p: location.pathname, d: details });
}

let lastPath = "";
let first = true;

/** A page view. The first one of the visit also carries the referrer and the campaign tags. */
export function trackPageview(path: string) {
  if (path === lastPath) return;
  lastPath = path;
  const hit: Hit = { n: "pageview", p: path };
  if (first) {
    first = false;
    // Marks where the visit started: sources are counted on these.
    hit.d = { entry: "1" };
    if (document.referrer) hit.r = document.referrer;
    const q = new URLSearchParams(location.search);
    const source = q.get("utm_source") ?? (q.has("gclid") || q.has("gbraid") || q.has("wbraid") ? "google-ads" : null);
    if (source) hit.u = { source, medium: q.get("utm_medium") ?? (q.has("gclid") ? "cpc" : undefined), campaign: q.get("utm_campaign") ?? undefined };
  }
  send(hit);
}

/** Clicks on email links, links to other sites and anything marked with data-track="event_name". */
export function trackClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest?.("a[href], [data-track]");
  if (!el) return;
  const named = el.getAttribute("data-track");
  if (named) return track(named, el.getAttribute("data-track-label") ? { label: el.getAttribute("data-track-label")! } : undefined);
  const href = el.getAttribute("href") ?? "";
  if (href.startsWith("mailto:")) return track("email_click");
  if (href.startsWith("tel:")) return track("phone_click");
  try {
    const url = new URL(href, location.href);
    if (/^https?:$/.test(url.protocol) && url.host !== location.host) {
      track("outbound_click", { to: `${url.host.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`.slice(0, 120) });
    }
  } catch {
    // Not a URL: nothing to count.
  }
}

/** Counts each section with an id once per page view, when it reaches the middle of the window. */
export function trackSections() {
  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (!entry.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        observer.unobserve(entry.target);
        track("section_view", { section: id });
      }
    },
    { rootMargin: "0px 0px -50% 0px" },
  );
  document.querySelectorAll("section[id]").forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
