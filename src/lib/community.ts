import fs from "node:fs";
import path from "node:path";
import {
  getActiveDbBackend,
  LOCAL_DATA_DIR,
  supabaseHeaders,
  tursoQuery,
} from "./db";

export interface Contribution {
  id: string;
  topic: string;
  kind: "request" | "answer" | "note" | "sense" | "vote";
  author: string;
  content: string;
  parent: string;
  created: string;
}
type Change = { insert: Contribution } | { remove: string };
const fields = [
  "id",
  "topic",
  "kind",
  "author",
  "content",
  "parent",
  "created",
] as const;
const file = path.join(LOCAL_DATA_DIR, "contributions.json");

// An empty topic is reserved for the moderator feed.
export async function contributions(
  topic: string,
  change?: Change,
): Promise<Contribution[]> {
  const backend = getActiveDbBackend();
  const row = change && "insert" in change ? change.insert : undefined;
  const remove = change && "remove" in change ? change.remove : undefined;
  if (backend === "local") {
    const rows: Contribution[] = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : [];
    if (row && !rows.some((r) => r.id === row.id)) rows.unshift(row);
    const next = remove
      ? rows.filter((r) => r.id !== remove && r.parent !== remove)
      : rows;
    if (change) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
      const tmp = file + "." + process.pid;
      fs.writeFileSync(tmp, JSON.stringify(next));
      fs.renameSync(tmp, file);
    }
    return next.filter((r) => !topic || r.topic === topic).slice(0, 1000);
  }
  if (backend === "supabase") {
    const params = new URLSearchParams();
    if (remove)
      params.set("or", "(id.eq." + remove + ",parent.eq." + remove + ")");
    if (!change) {
      if (topic) params.set("topic", "eq." + topic);
      params.set("order", "created.desc");
      params.set("limit", "1000");
    }
    const response = await fetch(
      process.env.SUPABASE_URL!.replace(/\/$/, "") +
        "/rest/v1/contributions?" +
        params,
      {
        method: row ? "POST" : remove ? "DELETE" : "GET",
        cache: "no-store",
        headers: {
          ...supabaseHeaders(),
          Prefer: row
            ? "resolution=ignore-duplicates,return=minimal"
            : "return=representation",
        },
        body: row ? JSON.stringify(row) : undefined,
      },
    );
    if (!response.ok) throw Error("Community storage unavailable");
    return change ? [] : response.json();
  }
  const sql = row
    ? "INSERT OR IGNORE INTO contributions (id,topic,kind,author,content,parent,created) VALUES (?,?,?,?,?,?,?)"
    : remove
      ? "DELETE FROM contributions WHERE id=? OR parent=?"
      : "SELECT id,topic,kind,author,content,parent,created FROM contributions " +
        (topic ? "WHERE topic=? " : "") +
        "ORDER BY created DESC LIMIT 1000";
  const values = row
    ? fields.map((k) => row[k])
    : remove
      ? [remove, remove]
      : topic
        ? [topic]
        : [];
  const args = values.map((value) => ({ type: "text", value }));
  return (await tursoQuery(sql, args)) as unknown as Contribution[];
}

export function publicPosts(rows: Contribution[], author = "") {
  const votes = rows.filter((r) => r.kind === "vote");
  return rows
    .filter((r) => r.kind !== "vote")
    .map(({ author: owner, ...post }) => {
      const likes = votes.filter((r) => r.parent === post.id);
      return {
        ...post,
        mine: owner === author,
        helpful: likes.length,
        voted: likes.some((r) => r.author === author),
        trusted:
          post.kind === "answer" &&
          new Set(likes.map((l) => l.author)).size >= 3,
      };
    });
}
