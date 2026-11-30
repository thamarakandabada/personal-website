// src/utils/webmentions.js
//
// Fetches every webmention for the domain from webmention.io once per build.
// Pages then pick out their own with normalizeTarget() (see Webmentions.astro).
import vercelConfig from '../../vercel.json';

const DOMAIN = "thamara.co.uk";
const API = "https://webmention.io/api/mentions.jf2";
const PER_PAGE = 100; // webmention.io only returns 20 per page unless told otherwise
const MAX_PAGES = 50; // safety stop (5,000 mentions) so a misbehaving API can't loop forever
const RETRIES = 2;    // extra attempts after a network error, a 429 or a 5xx

// Astro exposes .env variables securely via import.meta.env
const token = import.meta.env.WEBMENTION_API_KEY;

const trimSlashes = (path) => path.replace(/\/+$/, "");

// Old WordPress slugs that vercel.json redirects to their current address,
// e.g. /couch-to-5k-week-9 -> /notebook/2026/07/couch-to-5k-week-9.
// A mention sent to the old address should still show up on the new page.
const legacyPaths = new Map(
  (vercelConfig.redirects ?? []).map(({ source, destination }) => [
    trimSlashes(source),
    trimSlashes(destination),
  ])
);

/**
 * Reduces any URL for this site to "host/path", so http vs https, "www.",
 * query strings, #fragments, trailing slashes and old redirected addresses
 * can't stop a mention from matching its page. Returns "" if there is no usable URL.
 */
export function normalizeTarget(url) {
  if (!url) return "";
  try {
    const { hostname, pathname } = new URL(url, `https://${DOMAIN}`);
    const path = trimSlashes(pathname);
    return hostname.toLowerCase().replace(/^www\./, "") + (legacyPaths.get(path) ?? path);
  } catch {
    return "";
  }
}

/**
 * Author and source URLs come from other people's pages, so only let http(s)
 * links through (a "javascript:" URL in someone's h-card would otherwise end up in an href).
 */
export function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url) {
  let lastError;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt > 0) await sleep(1000 * attempt);
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      lastError = new Error(`webmention.io answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
      // A 4xx (bad token, bad request) won't fix itself. A 429 or 5xx might.
      if (res.status !== 429 && res.status < 500) break;
    } catch (error) {
      lastError = error; // network failure or unreadable JSON: worth another go
    }
  }
  throw lastError;
}

async function fetchAllMentions() {
  const mentions = [];
  const seen = new Set(); // a mention arriving mid-build shifts every page along by one, so the same item can turn up twice

  if (!token) {
    console.warn("[webmentions] WEBMENTION_API_KEY is not set. webmention.io needs it to list every mention for a domain, so the request below will probably be refused.");
  }

  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const query = new URLSearchParams({ domain: DOMAIN, "per-page": String(PER_PAGE), page: String(page) });
      if (token) query.set("token", token); // only send it if it exists, to avoid "token=undefined"

      const { children = [] } = await fetchJson(`${API}?${query}`);

      let added = 0;
      for (const mention of children) {
        const id = mention["wm-id"] ?? `${mention["wm-source"]} ${mention["wm-target"]}`;
        if (seen.has(id)) continue;
        seen.add(id);
        mentions.push(mention);
        added++;
      }

      // Stop on an empty page, or one with nothing new (rather than trusting that a
      // short page is the last one, in case the API caps per-page below what we asked for)
      if (added === 0) break;
    }
    console.log(`[webmentions] fetched ${mentions.length} mentions`);
  } catch (error) {
    console.error(`[webmentions] fetch failed after ${mentions.length} mentions, so some or all will be missing from this build:`, error);
  }

  return mentions; // never throws: a failed fetch gives you a site without mentions, not a failed deploy
}

// We store the Promise in memory so every page rendered during the build shares one fetch
let webmentionsCache = null;

export function getDomainWebmentions() {
  webmentionsCache ??= fetchAllMentions();
  return webmentionsCache;
}