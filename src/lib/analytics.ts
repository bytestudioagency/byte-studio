// Visitor analytics (PostHog, no cookies) and outreach attribution. How to use it: docs/outreach-tracking.md.
// What is stored and sent is described in the privacy policy (legal.ts). Keep the two in step.

import type { PostHog } from "posthog-js/dist/module.slim";
import { site } from "./site";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

const OUTREACH_KEY = "bs_outreach";
const OPT_OUT_KEY = "bs_notrack";
const KEEP_MS = 30 * 24 * 60 * 60 * 1000; // a teammate keeps the credit for 30 days after their link is opened

type Props = Record<string, string | number | undefined>;
type Outreach = { rep: string; channel: string; campaign: string; at: number };

// Storage throws when the browser blocks it. Tracking must never break the page.
const store = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};

/** "Rahul " and "rahul" must count as the same person. */
const slug = (value: string | null) => (value ?? "").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").slice(0, 40);

/** `?notrack=1` turns tracking off in this browser and `?notrack=0` turns it back on. Browser privacy signals count too. */
function optedOut(params: URLSearchParams) {
  if (params.get("notrack") === "1") {
    store.set(OPT_OUT_KEY, "1");
    store.remove(OUTREACH_KEY);
  } else if (params.get("notrack") === "0") {
    store.remove(OPT_OUT_KEY);
  }
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return store.get(OPT_OUT_KEY) === "1" || nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

/** Whose outreach link brought this visitor: the link just opened, or one opened in the last 30 days. */
function readOutreach(params: URLSearchParams): Outreach | null {
  const rep = slug(params.get("utm_content"));
  if (params.get("utm_medium") === "outreach" && rep) {
    const outreach = {
      rep,
      channel: slug(params.get("utm_source")) || "link",
      campaign: slug(params.get("utm_campaign")) || "general",
      at: Date.now(),
    };
    store.set(OUTREACH_KEY, JSON.stringify(outreach));
    return outreach;
  }
  try {
    const saved = JSON.parse(store.get(OUTREACH_KEY) ?? "null") as Outreach | null;
    if (saved?.rep && Date.now() - saved.at < KEEP_MS) return saved;
  } catch {}
  store.remove(OUTREACH_KEY);
  return null;
}

let started = false;
let enabled = false;
let outreach: Outreach | null = null;
let client: PostHog | null = null;
let queue: [string, Props | undefined][] = [];

/** Call before any `track`. Safe to call more than once. */
export function startAnalytics() {
  if (started) return;
  started = true;

  const params = new URLSearchParams(location.search);
  if (optedOut(params)) return;
  outreach = readOutreach(params);

  if (!KEY) return;
  enabled = true;
  // Wait for an idle moment so analytics never competes with the hero for the main thread. Events queue until then.
  if ("requestIdleCallback" in window) requestIdleCallback(() => void load(KEY), { timeout: 3000 });
  else setTimeout(() => void load(KEY), 1500);
}

async function load(key: string) {
  try {
    const { default: posthog } = await import("posthog-js/dist/module.slim");
    posthog.init(key, {
      api_host: HOST,
      defaults: "2026-08-30",
      persistence: "sessionStorage", // no cookies; forgotten when the tab closes
      person_profiles: "identified_only", // we never identify anyone, so visitors stay anonymous
      capture_pageview: false, // sent from <Analytics> on each route change
      capture_pageleave: true, // time on page and scroll depth
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
    });
    if (outreach) {
      posthog.register({
        outreach_rep: outreach.rep,
        outreach_channel: outreach.channel,
        outreach_campaign: outreach.campaign,
      });
    }
    client = posthog;
    queue.forEach(([event, props]) => client?.capture(event, props));
  } catch {
    enabled = false; // blocked or offline
  }
  queue = [];
}

export function track(event: string, props?: Props) {
  if (client) client.capture(event, props);
  else if (enabled) queue.push([event, props]);
}

/** The booking link with the teammate's tags on it. Cal.com saves them with the booking. */
export function bookingUrl() {
  const url = new URL(site.bookingUrl);
  url.searchParams.set("utm_source", outreach?.channel ?? "website");
  if (outreach) {
    url.searchParams.set("utm_medium", "outreach");
    url.searchParams.set("utm_campaign", outreach.campaign);
    url.searchParams.set("utm_content", outreach.rep);
  }
  return url.href;
}
