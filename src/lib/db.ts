import crypto from "crypto";
import fs from "fs";
import path from "path";
import { WordExample, WordRecord, normalizeTerm } from "./types";

export const LOCAL_DATA_DIR =
  process.env.READMOR_DATA_DIR || path.join(process.cwd(), ".data");
const LOCAL_STORE_FILE = path.join(LOCAL_DATA_DIR, "readmor-words.json");

const SEED_WORDS: WordRecord[] = [
  {
    id: "seed-te-prapancham",
    term: "ప్రపంచం",
    normalized_term: "ప్రపంచం",
    language_code: "te",
    script_text: "ప్రపంచం",
    transliteration: "prapañcaṁ",
    short_meaning: "The world; universe; earthly existence",
    detailed_explanation:
      "Commonly used in Telugu literature and everyday conversation to mean the world, society, or the entire cosmos. Rooted in Sanskrit 'prapañca', it often carries a nuanced sense of the sprawling, bustling reality around us.",
    examples_json: [
      {
        sentence: "పుస్తకాలు మనకు కొత్త ప్రపంచాన్ని చూపిస్తాయి.",
        transliteration: "Pustakālu manaku kotta prapañcānni cūpistāyi.",
        translation: "Books show us a new world.",
      },
    ],
    audio_url: null,
    source: "community",
    lookup_count: 14,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    id: "seed-hi-sangam",
    term: "संगम",
    normalized_term: "संगम",
    language_code: "hi",
    script_text: "संगम",
    transliteration: "saṅgam",
    short_meaning: "Confluence; meeting point; union",
    detailed_explanation:
      "Literally the meeting of rivers, 'sangam' is widely used across Hindi poetry and prose to describe a harmonious blending of ideas, cultures, memories, or lives.",
    examples_json: [
      {
        sentence: "यह किताब इतिहास और कविता का सुंदर संगम है।",
        transliteration: "Yah kitāb itihās aur kavitā kā sundar saṅgam hai.",
        translation:
          "This book is a beautiful confluence of history and poetry.",
      },
    ],
    audio_url: null,
    source: "community",
    lookup_count: 9,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: "seed-ta-kanavu",
    term: "கனவு",
    normalized_term: "கனவு",
    language_code: "ta",
    script_text: "கனவு",
    transliteration: "kaṉavu",
    short_meaning: "Dream; aspiration; vision",
    detailed_explanation:
      "Used both for dreams seen in sleep and for deeply held ambitions in Tamil literature. It appears frequently in modern essays, songs, and stories about hope and imagination.",
    examples_json: [
      {
        sentence: "ஒவ்வொரு கனவும் ஒரு புதிய தொடக்கம்.",
        transliteration: "Ovvoru kaṉavum oru putiya toṭakkam.",
        translation: "Every dream is a new beginning.",
      },
    ],
    audio_url: null,
    source: "sarvam-ai",
    lookup_count: 6,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
];

export type DbBackend = "supabase" | "turso" | "local";

export function getActiveDbBackend(): DbBackend {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase";
  }
  if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
    return "turso";
  }
  return "local";
}

function parseExamples(raw: unknown): WordExample[] {
  if (Array.isArray(raw)) return raw as WordExample[];
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as WordExample[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeRow(row: Record<string, unknown>): WordRecord {
  return {
    id: String(row.id ?? crypto.randomUUID()),
    term: String(row.term ?? ""),
    normalized_term: String(row.normalized_term ?? ""),
    language_code: String(row.language_code ?? "en"),
    script_text: String(row.script_text ?? ""),
    transliteration: String(row.transliteration ?? ""),
    short_meaning: String(row.short_meaning ?? ""),
    detailed_explanation: String(row.detailed_explanation ?? ""),
    examples_json: parseExamples(row.examples_json),
    audio_url: row.audio_url ? String(row.audio_url) : null,
    source: row.source === "community" ? "community" : "sarvam-ai",
    lookup_count: Number(row.lookup_count ?? 1),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

// ---------- Local JSON fallback (zero-config Day 1 dev store) ----------

function readLocalWords(): WordRecord[] {
  try {
    if (!fs.existsSync(LOCAL_STORE_FILE)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
      fs.writeFileSync(
        LOCAL_STORE_FILE,
        JSON.stringify(SEED_WORDS, null, 2),
        "utf8",
      );
      return [...SEED_WORDS];
    }
    const content = fs.readFileSync(LOCAL_STORE_FILE, "utf8");
    const parsed = JSON.parse(content);
    return Array.isArray(parsed)
      ? parsed.map((r) => normalizeRow(r))
      : [...SEED_WORDS];
  } catch {
    return [...SEED_WORDS];
  }
}

function writeLocalWords(words: WordRecord[]): void {
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(words, null, 2), "utf8");
}

// ---------- Supabase REST helpers ----------

export function supabaseHeaders(): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

// ---------- Public DB API ----------

export async function findWordByNormalized(
  rawTerm: string,
  languageCode?: string,
): Promise<WordRecord | null> {
  const normalized = normalizeTerm(rawTerm);
  if (!normalized) return null;

  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const params = new URLSearchParams({
      select: "*",
      normalized_term: `eq.${normalized}`,
      limit: "1",
    });
    if (languageCode) params.set("language_code", `eq.${languageCode}`);

    const res = await fetch(`${base}/rest/v1/words?${params.toString()}`, {
      headers: supabaseHeaders(),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as Record<string, unknown>[];
    return rows[0] ? normalizeRow(rows[0]) : null;
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const sql = languageCode
      ? "SELECT * FROM words WHERE normalized_term = ? AND language_code = ? LIMIT 1"
      : "SELECT * FROM words WHERE normalized_term = ? LIMIT 1";
    const args = languageCode
      ? [
          { type: "text", value: normalized },
          { type: "text", value: languageCode },
        ]
      : [{ type: "text", value: normalized }];

    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [{ type: "execute", stmt: { sql, args } }, { type: "close" }],
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const result = data?.results?.[0]?.response?.result;
    if (!result?.rows?.length) return null;
    const rowObj: Record<string, unknown> = {};
    result.cols.forEach((col: { name: string }, i: number) => {
      rowObj[col.name] = result.rows[0][i]?.value ?? null;
    });
    return normalizeRow(rowObj);
  }

  // Local fallback
  const words = readLocalWords();
  const match = words.find((w) => {
    const termMatch = w.normalized_term === normalized;
    const langMatch = languageCode ? w.language_code === languageCode : true;
    return termMatch && langMatch;
  });
  return match ?? null;
}

export async function incrementLookupCount(
  id: string,
): Promise<WordRecord | null> {
  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    // Prefer RPC if created; fall back to read+patch
    await fetch(`${base}/rest/v1/rpc/increment_word_lookup`, {
      method: "POST",
      headers: supabaseHeaders(),
      body: JSON.stringify({ word_id: id }),
    }).catch(() => {});

    const res = await fetch(
      `${base}/rest/v1/words?id=eq.${encodeURIComponent(id)}&limit=1`,
      {
        headers: supabaseHeaders(),
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Record<string, unknown>[];
    return rows[0] ? normalizeRow(rows[0]) : null;
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql: "UPDATE words SET lookup_count = lookup_count + 1 WHERE id = ? RETURNING *",
              args: [{ type: "text", value: id }],
            },
          },
          { type: "close" },
        ],
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const result = data?.results?.[0]?.response?.result;
    if (!result?.rows?.length) return null;
    const rowObj: Record<string, unknown> = {};
    result.cols.forEach((col: { name: string }, i: number) => {
      rowObj[col.name] = result.rows[0][i]?.value ?? null;
    });
    return normalizeRow(rowObj);
  }

  const words = readLocalWords();
  const idx = words.findIndex((w) => w.id === id);
  if (idx === -1) return null;
  words[idx] = { ...words[idx], lookup_count: words[idx].lookup_count + 1 };
  writeLocalWords(words);
  return words[idx];
}

export async function insertWord(
  input: Omit<WordRecord, "id" | "lookup_count" | "created_at">,
): Promise<WordRecord> {
  // Stable UUID for concurrent inserts. Older entries keep their original IDs.
  const digest = crypto
    .createHash("sha256")
    .update(JSON.stringify([input.language_code, input.normalized_term]))
    .digest("hex");
  const id = [
    digest.slice(0, 8),
    digest.slice(8, 12),
    "8" + digest.slice(13, 16),
    "a" + digest.slice(17, 20),
    digest.slice(20, 32),
  ].join("-");
  const newWord: WordRecord = {
    ...input,
    id,
    lookup_count: 1,
    created_at: new Date().toISOString(),
  };

  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const res = await fetch(`${base}/rest/v1/words?on_conflict=id`, {
      method: "POST",
      headers: {
        ...supabaseHeaders(),
        Prefer: "resolution=ignore-duplicates,return=representation",
      },
      body: JSON.stringify({
        id: newWord.id,
        term: newWord.term,
        normalized_term: newWord.normalized_term,
        language_code: newWord.language_code,
        script_text: newWord.script_text,
        transliteration: newWord.transliteration,
        short_meaning: newWord.short_meaning,
        detailed_explanation: newWord.detailed_explanation,
        examples_json: newWord.examples_json,
        audio_url: newWord.audio_url,
        source: newWord.source,
        lookup_count: 1,
      }),
    });
    if (res.ok) {
      const rows = (await res.json()) as Record<string, unknown>[];
      if (rows[0]) return normalizeRow(rows[0]);
      const existing = await findWordByNormalized(
        input.normalized_term,
        input.language_code,
      );
      if (existing) return existing;
    }
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql: `INSERT INTO words
                (id, term, normalized_term, language_code, script_text, transliteration, short_meaning, detailed_explanation, examples_json, audio_url, source, lookup_count, created_at)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM words WHERE language_code=? AND normalized_term=?) ON CONFLICT(id) DO NOTHING`,
              args: [
                { type: "text", value: newWord.id },
                { type: "text", value: newWord.term },
                { type: "text", value: newWord.normalized_term },
                { type: "text", value: newWord.language_code },
                { type: "text", value: newWord.script_text },
                { type: "text", value: newWord.transliteration },
                { type: "text", value: newWord.short_meaning },
                { type: "text", value: newWord.detailed_explanation },
                { type: "text", value: JSON.stringify(newWord.examples_json) },
                newWord.audio_url
                  ? { type: "text", value: newWord.audio_url }
                  : { type: "null" },
                { type: "text", value: newWord.source },
                { type: "integer", value: String(newWord.lookup_count) },
                { type: "text", value: newWord.created_at },
                { type: "text", value: newWord.language_code },
                { type: "text", value: newWord.normalized_term },
              ],
            },
          },
          { type: "close" },
        ],
      }),
    });
    if (res.ok) {
      const result = (await res.json()).results?.[0]?.response?.result;
      if (result?.affected_row_count === 1) return newWord;
      const existing = await findWordByNormalized(
        input.normalized_term,
        input.language_code,
      );
      if (existing) return existing;
    }
  }

  if (backend !== "local") throw new Error("Could not save word");
  const words = readLocalWords();
  const existing = words.find(
    (w) =>
      w.normalized_term === input.normalized_term &&
      w.language_code === input.language_code,
  );
  if (existing) return existing;
  words.unshift(newWord);
  writeLocalWords(words);
  return newWord;
}

export async function listRecentWords(limit = 12): Promise<WordRecord[]> {
  const safeLimit = Math.min(Math.max(limit, 1), 50);
  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const res = await fetch(
      `${base}/rest/v1/words?select=*&order=created_at.desc&limit=${safeLimit}`,
      {
        headers: supabaseHeaders(),
        cache: "no-store",
      },
    );
    if (res.ok) {
      const rows = (await res.json()) as Record<string, unknown>[];
      return rows.map((r) => normalizeRow(r));
    }
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql: "SELECT * FROM words ORDER BY created_at DESC LIMIT ?",
              args: [{ type: "integer", value: String(safeLimit) }],
            },
          },
          { type: "close" },
        ],
      }),
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      const result = data?.results?.[0]?.response?.result;
      if (result?.rows) {
        return result.rows.map((r: { value: unknown }[]) => {
          const obj: Record<string, unknown> = {};
          result.cols.forEach((col: { name: string }, i: number) => {
            obj[col.name] = r[i]?.value ?? null;
          });
          return normalizeRow(obj);
        });
      }
    }
  }

  const words = readLocalWords();
  return words
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, safeLimit);
}

export async function deleteWordById(id: string): Promise<boolean> {
  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const res = await fetch(
      `${base}/rest/v1/words?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: supabaseHeaders(),
      },
    );
    return res.ok;
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql: "DELETE FROM words WHERE id = ?",
              args: [{ type: "text", value: id }],
            },
          },
          { type: "close" },
        ],
      }),
    });
    return res.ok;
  }

  const words = readLocalWords();
  const next = words.filter((w) => w.id !== id);
  if (next.length === words.length) return false;
  writeLocalWords(next);
  return true;
}

export async function updateWordSource(
  id: string,
  source: "community" | "sarvam-ai",
): Promise<boolean> {
  const backend = getActiveDbBackend();

  if (backend === "supabase") {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const res = await fetch(
      `${base}/rest/v1/words?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: supabaseHeaders(),
        body: JSON.stringify({ source }),
      },
    );
    return res.ok;
  }

  if (backend === "turso") {
    const url = process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://")
      .replace(/\/$/, "");
    const res = await fetch(`${url}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TURSO_AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql: "UPDATE words SET source = ? WHERE id = ?",
              args: [
                { type: "text", value: source },
                { type: "text", value: id },
              ],
            },
          },
          { type: "close" },
        ],
      }),
    });
    return res.ok;
  }

  const words = readLocalWords();
  const idx = words.findIndex((w) => w.id === id);
  if (idx === -1) return false;
  words[idx] = { ...words[idx], source };
  writeLocalWords(words);
  return true;
}

function spelling(value: string) {
  const normalized = normalizeTerm(value);
  if (!/^[\p{Script=Latin} -]+$/u.test(normalized)) return normalized;
  return normalized
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[- ]/g, "")
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u");
}

// Search the dictionary by native script and Romanized variants. Never
// pick a winner if different entries collapse to the same spelling.
export async function findSpelling(
  term: string,
  lang?: string,
): Promise<WordRecord | null> {
  const key = spelling(term);
  if (!key) return null;
  const backend = getActiveDbBackend();
  const matches: WordRecord[] = [];
  const size = 500;
  for (let offset = 0; ; offset += size) {
    let rows: WordRecord[];
    if (backend === "local")
      rows = readLocalWords().slice(offset, offset + size);
    else if (backend === "supabase") {
      const query = new URLSearchParams({
        select:
          "id,term,script_text,transliteration,normalized_term,language_code",
        limit: String(size),
        offset: String(offset),
        order: "id",
      });
      if (lang) query.set("language_code", "eq." + lang);
      const res = await fetch(
        process.env.SUPABASE_URL!.replace(/\/$/, "") +
          "/rest/v1/words?" +
          query,
        { headers: supabaseHeaders(), cache: "no-store" },
      );
      if (!res.ok) throw Error("Spelling search unavailable");
      rows = (await res.json()).map(normalizeRow);
    } else {
      const sql =
        "SELECT id,term,script_text,transliteration,normalized_term,language_code FROM words " +
        (lang ? "WHERE language_code=? " : "") +
        "ORDER BY id LIMIT 500 OFFSET " +
        offset;
      const args = lang ? [{ type: "text", value: lang }] : [];
      const result = await tursoQuery(sql, args);
      rows = result.map(normalizeRow);
    }
    for (const row of rows) {
      if (lang && lang !== row.language_code) continue;
      if (
        [row.script_text, row.transliteration, row.term].some(
          (v) => spelling(v) === key,
        )
      ) {
        matches.push(row);
        if (matches.length > 1) return null;
      }
    }
    if (rows.length < size) break;
  }
  const found = matches[0];
  return found
    ? findWordByNormalized(found.normalized_term, found.language_code)
    : null;
}

export async function tursoQuery(
  sql: string,
  args: { type: string; value: string }[],
) {
  const response = await fetch(
    process.env
      .TURSO_DATABASE_URL!.replace(/^libsql:/, "https:")
      .replace(/\/$/, "") + "/v2/pipeline",
    {
      method: "POST",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + process.env.TURSO_AUTH_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [{ type: "execute", stmt: { sql, args } }, { type: "close" }],
      }),
    },
  );
  const result = (await response.json()).results?.[0]?.response?.result;
  if (!result) throw Error("Database unavailable");
  return result.rows.map((cells: { value: unknown }[]) =>
    Object.fromEntries(
      result.cols.map((col: { name: string }, i: number) => [
        col.name,
        cells[i].value,
      ]),
    ),
  ) as Record<string, unknown>[];
}

// Group first, then load all available languages, including ones outside
// the recent window. Keep individual records for notes and moderation.
export async function wordGroups(
  limit: number,
  term?: string,
): Promise<WordRecord[][]> {
  const terms = term
    ? [normalizeTerm(term)]
    : Array.from(
        new Set((await listRecentWords(50)).map((w) => w.normalized_term)),
      ).slice(0, Math.max(1, Math.min(limit, 50)));
  if (!terms.length) return [];
  const backend = getActiveDbBackend();
  let rows: WordRecord[];
  if (backend === "local") rows = readLocalWords();
  else if (backend === "turso") {
    const args = terms.map((value) => ({ type: "text", value }));
    rows = (
      await tursoQuery(
        "SELECT * FROM words WHERE normalized_term IN (" +
          terms.map(() => "?").join(",") +
          ") ORDER BY created_at DESC",
        args,
      )
    ).map(normalizeRow);
  } else {
    const base = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const params = new URLSearchParams({
      select: "*",
      normalized_term:
        "in.(" + terms.map((t) => JSON.stringify(t)).join(",") + ")",
      order: "created_at.desc",
    });
    const res = await fetch(base + "/rest/v1/words?" + params, {
      headers: supabaseHeaders(),
      cache: "no-store",
    });
    if (!res.ok) throw Error("Dictionary unavailable");
    rows = (await res.json()).map(normalizeRow);
  }
  const grouped = new Map(terms.map((t) => [t, new Map<string, WordRecord>()]));
  for (const row of rows) {
    const group = grouped.get(row.normalized_term);
    if (group && !group.has(row.language_code))
      group.set(row.language_code, row);
  }
  return Array.from(grouped.values(), (group) =>
    Array.from(group.values()),
  ).filter((group) => group.length);
}
