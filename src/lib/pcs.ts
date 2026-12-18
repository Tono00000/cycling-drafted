import * as cheerio from "cheerio";

/**
 * ProCyclingStats access. Selectors follow the open-source `procyclingstats`
 * Python package (v0.2.8): rider name in `.page-title h1`, season results in
 * `table.rdrResults` with a "UCI" column, current season in `.rdrSeasonNav li.cur`.
 * If PCS changes its markup, parsing throws PcsParseError instead of
 * silently recording 0 points.
 */

export const PCS_BASE = "https://www.procyclingstats.com";
const USER_AGENT = "CyclingDrafted/0.1 (fantasy league; low-volume)";
const MIN_INTERVAL_MS = 1500; // be polite: at most one request every 1.5 s

export class PcsParseError extends Error {}
export class PcsNotFoundError extends Error {}

/** Accepts a PCS rider URL ("https://www.procyclingstats.com/rider/tadej-pogacar/2026") or a bare slug. */
export function parseRiderSlug(input: string): string | null {
  const s = input.trim().toLowerCase();
  const fromUrl = s.match(/procyclingstats\.com\/rider\/([a-z0-9-]+)/);
  if (fromUrl) return fromUrl[1];
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) return s;
  return null;
}

export function parseRiderName(html: string): string | null {
  const $ = cheerio.load(html);
  const h1 = $(".page-title h1").first().text() || $("h1").first().text();
  const name = h1.replace(/\s+/g, " ").trim();
  return name || null;
}

function toNumber(cell: string): number {
  // A corrected value can appear as "crossed-out new"; take the last token.
  const last = cell.trim().split(/\s+/).pop() ?? "";
  const n = Number(last);
  return Number.isFinite(n) ? n : 0;
}

/** Sums the UCI column of a rider's season results page. */
export function parseSeasonUciPoints(html: string, season: number): number {
  const $ = cheerio.load(html);
  const nav = $(".rdrSeasonNav li.cur a").first().text().trim();
  const table = $("table.rdrResults").first();

  if (!nav && table.length === 0) {
    throw new PcsParseError("No season navigation or results table found");
  }
  // PCS shows another season when the rider has no results in the one asked for.
  if (nav && nav !== String(season)) return 0;
  if (table.length === 0) return 0;

  const headers = table.find("thead th").toArray().map((th) => $(th).text().trim().toLowerCase());
  const uciIdx = headers.findIndex((h) => h.includes("uci"));
  if (uciIdx === -1) throw new PcsParseError("Results table has no UCI column");

  let total = 0;
  table.find("tbody > tr").each((_, tr) => {
    const row = $(tr);
    if (row.hasClass("sum")) return;
    const cells = row.children("td");
    // Race header rows of stage races have an empty result cell; skip them
    // so nothing is counted twice.
    if (!cells.eq(1).text().trim()) return;
    total += toNumber(cells.eq(uciIdx).text());
  });
  return Math.round(total * 100) / 100;
}

// Requests from this process go out one at a time, spaced MIN_INTERVAL_MS apart.
let queue: Promise<void> = Promise.resolve();
function throttle(): Promise<void> {
  const slot = queue.then(() => new Promise<void>((r) => setTimeout(r, MIN_INTERVAL_MS)));
  const ready = queue;
  queue = slot;
  return ready;
}

export async function fetchPcsPage(path: string): Promise<string> {
  await throttle();
  const res = await fetch(`${PCS_BASE}/${path.replace(/^\//, "")}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    cache: "no-store",
  });
  if (res.status === 404) throw new PcsNotFoundError(path);
  if (!res.ok) throw new Error(`PCS ${res.status} for ${path}`);
  return res.text();
}

export async function fetchRiderName(slug: string): Promise<string> {
  const html = await fetchPcsPage(`rider/${slug}`);
  const name = parseRiderName(html);
  // PCS answers unknown riders with a generic page rather than a 404.
  if (!name || /page not found/i.test(name)) throw new PcsNotFoundError(slug);
  return name;
}

export async function fetchSeasonUciPoints(slug: string, season: number): Promise<number> {
  const html = await fetchPcsPage(`rider/${slug}/${season}`);
  return parseSeasonUciPoints(html, season);
}
