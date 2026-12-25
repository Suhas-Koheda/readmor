import { LANGUAGE_LABELS } from "./types";

async function wiki(term: string, site: string) {
  const host = process.env.READMOR_WIKI_BASE || "https://en." + site + ".org";
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    prop: "extracts",
    explaintext: "1",
    titles: term,
    exchars: "700",
    redirects: "1",
  });
  const response = await fetch(host + "/w/api.php?" + params, {
    headers: {
      "User-Agent": "ReadMor/1.0 (https://github.com/Suhas-Koheda/readmor)",
    },
    signal: AbortSignal.timeout(4000),
    next: { revalidate: 86400 },
  });
  if (!response.ok) return [];
  const page = (await response.json()).query?.pages?.[0];
  if (!page?.extract?.trim()) return [];
  return [
    {
      title: site === "wiktionary" ? "Wiktionary" : "Wikipedia",
      url:
        "https://en." +
        site +
        ".org/wiki/" +
        encodeURIComponent(page.title || term),
      snippet: page.extract.slice(0, 700) as string,
    },
  ];
}
async function google(term: string, lang?: string) {
  const key = process.env.GOOGLE_SEARCH_KEY,
    cx = process.env.GOOGLE_SEARCH_CX;
  if (!key || !cx) return [];
  const params = new URLSearchParams({
    cx,
    num: "2",
    q: term + " " + (LANGUAGE_LABELS[lang || ""] || "") + " meaning",
  });
  const res = await fetch(
    "https://customsearch.googleapis.com/customsearch/v1?" + params,
    {
      headers: { "X-Goog-Api-Key": key },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    },
  );
  if (!res.ok) return [];
  const items: { title: string; snippet: string; link: string }[] =
    (await res.json()).items || [];
  return items
    .filter((i) => i.snippet && i.link?.startsWith("https://"))
    .map((i) => ({
      title: i.title.slice(0, 90),
      url: i.link,
      snippet: i.snippet.slice(0, 350),
    }));
}
export async function references(term: string, lang?: string) {
  if (term.includes("|")) return [];
  const results = await Promise.allSettled([
    wiki(term, "wiktionary"),
    wiki(term, "wikipedia"),
    google(term, lang),
  ]);
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
