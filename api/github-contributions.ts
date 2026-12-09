import type { IncomingMessage, ServerResponse } from "http";

/**
 * The GitHub contribution calendar, the same one on the profile page.
 *
 * GitHub publishes it as HTML at /users/<name>/contributions. With "private
 * contributions" switched on in the profile settings it counts work in private
 * repositories too (as bare numbers, nothing about the repos), and it needs no
 * token. Browsers can't fetch it directly (no CORS), so it is read here and
 * passed on as JSON.
 */
const USERNAME = "karan26796";

type Res = ServerResponse & {
  status: (code: number) => Res;
  json: (body: unknown) => void;
};

export default async function handler(_req: IncomingMessage, res: Res) {
  try {
    const response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { "User-Agent": "portfolio-contributions" },
    });
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
    const html = await response.text();

    // Each day is a <td> with an id and a date; its count lives in the
    // <tool-tip> that points at that id ("3 contributions on …").
    const dateById = new Map<string, string>();
    for (const m of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = m[0];
      const date = tag.match(/data-date="([^"]+)"/)?.[1];
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      if (date && id) dateById.set(id, date);
    }

    const countByDate = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const date = dateById.get(m[1]);
      if (!date) continue;
      const n = m[2].match(/^(\d[\d,]*) contributions?/);
      countByDate.set(date, n ? Number(n[1].replace(/,/g, "")) : 0);
    }

    const days = Array.from(dateById.values())
      .sort()
      .map((date) => ({ date, count: countByDate.get(date) ?? 0 }));

    if (days.length === 0) throw new Error("No contribution days found in GitHub's page");

    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
    const total = totalMatch
      ? Number(totalMatch[1].replace(/,/g, ""))
      : days.reduce((sum, d) => sum + d.count, 0);

    res.setHeader("Access-Control-Allow-Origin", "*");
    // An hour at the edge, then served stale while it refreshes.
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ total, days });
  } catch (error) {
    res.status(502).json({
      error: "Could not read GitHub contributions",
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
