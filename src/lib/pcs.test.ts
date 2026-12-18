import { describe, expect, it } from "vitest";
import { parseRiderName, parseRiderSlug, parseSeasonUciPoints, PcsParseError } from "./pcs";
import { riderScore, teamScore } from "./scoring";

// Fixture modelled on PCS season results markup (table.rdrResults, UCI column,
// stage-race header row with empty result, crossed-out corrected value).
const seasonPage = (season: string) => `
<div class="page-title"><div class="title"><h1>Tadej  Pogačar</h1></div></div>
<ul class="rdrSeasonNav"><li><a>2027</a></li><li class="cur"><a>${season}</a></li><li><a>2025</a></li></ul>
<table class="rdrResults">
  <thead><tr><th>Date</th><th>Result</th><th></th><th>Race</th><th>Distance</th><th>PCS</th><th>UCI</th></tr></thead>
  <tbody>
    <tr><td>05.10</td><td>1</td><td></td><td>Il Lombardia (1.UWT)</td><td>241</td><td>275</td><td>800</td></tr>
    <tr><td></td><td></td><td></td><td>Tour de France (2.UWT)</td><td></td><td></td><td>1300</td></tr>
    <tr><td></td><td>1</td><td></td><td>General classification</td><td></td><td>500</td><td>1300</td></tr>
    <tr><td>27.07</td><td>3</td><td></td><td>Stage 21</td><td>120</td><td>40</td><td>60 25</td></tr>
    <tr><td>01.03</td><td>DNF</td><td></td><td>Strade Bianche</td><td>213</td><td></td><td></td></tr>
    <tr class="sum"><td></td><td>x</td><td></td><td>Total</td><td></td><td></td><td>9999</td></tr>
  </tbody>
</table>`;

describe("parseRiderSlug", () => {
  it("reads slugs from links and bare input", () => {
    expect(parseRiderSlug("https://www.procyclingstats.com/rider/tadej-pogacar/2026")).toBe("tadej-pogacar");
    expect(parseRiderSlug("procyclingstats.com/rider/remco-evenepoel")).toBe("remco-evenepoel");
    expect(parseRiderSlug("Mathieu-van-der-poel")).toBe("mathieu-van-der-poel");
    expect(parseRiderSlug("not a slug!")).toBeNull();
    expect(parseRiderSlug("https://evil.com/x")).toBeNull();
  });
});

describe("parseSeasonUciPoints", () => {
  it("sums the UCI column, skipping header and sum rows, using corrected values", () => {
    expect(parseSeasonUciPoints(seasonPage("2026"), 2026)).toBe(800 + 1300 + 25);
  });
  it("returns 0 when PCS shows a different season (no results that year)", () => {
    expect(parseSeasonUciPoints(seasonPage("2025"), 2026)).toBe(0);
  });
  it("throws instead of returning 0 when the markup is unrecognised", () => {
    expect(() => parseSeasonUciPoints("<html><body>changed</body></html>", 2026)).toThrow(PcsParseError);
  });
  it("throws when the UCI column is missing", () => {
    const html = seasonPage("2026").replace("<th>UCI</th>", "<th>Other</th>");
    expect(() => parseSeasonUciPoints(html, 2026)).toThrow(PcsParseError);
  });
  it("parses the rider name", () => {
    expect(parseRiderName(seasonPage("2026"))).toBe("Tadej Pogačar");
  });
});

describe("scoring", () => {
  it("scores gains only, never negative", () => {
    expect(riderScore(100, 250)).toBe(150);
    expect(riderScore(300, 250)).toBe(0);
    expect(riderScore(0, 400)).toBe(400);
    expect(riderScore(100, null)).toBe(0);
  });
  it("scores 0 while the base season is unknown", () => {
    expect(riderScore(null, 500)).toBe(0);
  });
  it("sums a team", () => {
    expect(teamScore([{ base: 100, game: 250 }, { base: 300, game: 200 }, { base: 0, game: 50 }])).toBe(200);
  });
});
