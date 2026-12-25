import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
const local = mkdtempSync(join(tmpdir(), "readmor-test-"));
const provider = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const data = body.startsWith("{") ? JSON.parse(body) : {};
  const prompt = data.messages?.[1].content || "";
  const context = prompt.includes("Sentence from book");
  const definition = {
    language_code: prompt.match(/hint: (\w+)/)?.[1],
    script_text: "sample",
    short_meaning: context ? "contextual" : "general",
    examples: [{ sentence: "example", translation: "example" }],
  };
  const answer = {
    "/w/api.php": {
      query: { pages: [{ title: "Dictionary", extract: "Sample reference" }] },
    },
    "/v2/chat/completions":
      data.model === "sarvam-105b" && prompt.includes("किताब")
        ? { choices: [{ finish_reason: "length", message: { content: null } }] }
        : {
            choices: [
              {
                message: {
                  content: data.messages?.[0]?.content?.includes(
                    "reading tutor",
                  )
                    ? "The passage describes a book."
                    : JSON.stringify(definition),
                },
              },
            ],
          },
    "/translate": { translated_text: "translated" },
    "/text-to-speech": {
      audios:
        data.model === "fixture-reader" &&
        data.text === "<happy>एक किताब" &&
        data.language_code === "hi-IN" &&
        data.speaker === "simran_hi_narration"
          ? ["UklGRg=="]
          : data.model === "bulbul:v3" && data.text
            ? ["UklGRg=="]
            : [],
    },
    "/doc-ai/v1/job/parse": { job_id: "test", status: "pending" },
    "/doc-ai/v1/job/test/status": { status: "completed" },
    "/doc-ai/v1/job/test/results": {
      documents: [{ pages: [{ blocks: [{ text: "एक" }, { text: "दो" }] }] }],
    },
  }[req.url.split("?")[0]];
  res.writeHead(answer ? 200 : 404, { "content-type": "application/json" });
  res.end(JSON.stringify(answer));
});
provider.listen(0, "127.0.0.1");
await once(provider, "listening");
const port = provider.address().port + 1;
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    String(port),
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      TURSO_DATABASE_URL: "",
      SUPABASE_URL: "",
      READMOR_DATA_DIR: local,
      ADMIN_PASSWORD: "testing",
      SARVAM_API_BASE_URL: "http://127.0.0.1:" + provider.address().port,
      SARVAM_API_KEY: "testing",
      SARVAM_MODEL: "sarvam-105b",
      SARVAM_CHAT_MODEL: "sarvam-105b-conversations",
      READMOR_WIKI_BASE: "http://127.0.0.1:" + provider.address().port,
      GOOGLE_SEARCH_KEY: "",
      SARVAM_READER_MODEL: "fixture-reader",
    },
  },
);
const url = "http://127.0.0.1:" + port + "/api/";
async function call(
  path,
  body,
  cookie = "",
  status = 200,
  method = body ? "POST" : "GET",
  admin = "",
) {
  const res = await fetch(url + path, {
    method,
    headers: {
      "content-type": "application/json",
      cookie,
      "x-admin-key": admin,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  assert.equal(
    res.status,
    status,
    path + " " + JSON.stringify(json).slice(0, 180),
  );
  return json;
}
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Server exited");
    if (await fetch(url + "words").catch(() => null)) break;
    await sleep(150);
  }
  assert.equal((await call("words")).backend, "local");
  assert.equal((await call("lookup", { term: "sangam" })).word.term, "संगम");
  assert.equal(
    (
      await call("lookup", {
        term: "संगम",
        language_code: "hi",
        context_sentence: "sample",
      })
    ).source,
    "context",
  );
  assert.equal((await call("lookup", { term: "संगम" })).source, "db");
  assert.equal((await call("words")).words.length, 3);
  for (const pair of "hi:किताब te:పుస్తకం ta:புத்தகம் kn:ಪುಸ್ತಕ ml:പുസ്തകം bn:বই mr:पुस्तक gu:પુસ્તક pa:ਕਿਤਾਬ od:ବହି".split(
    " ",
  )) {
    const [language_code, term] = pair.split(":");
    const lookup = await call("lookup", { term, language_code });
    assert.equal(lookup.word.language_code, language_code);
    assert.equal(lookup.source, "sarvam");
    assert.equal((await call("lookup", { term, language_code })).source, "db");
  }
  assert.equal(
    (await call("translate", { text: "Example", target_lang: "hi" }))
      .translated_text,
    "translated",
  );
  const marathi = await call("lookup", { term: "संगम", language_code: "mr" });
  assert.equal(marathi.word.language_code, "mr");
  const grouped = await call(
    "words?grouped=1&term=" + encodeURIComponent("संगम"),
  );
  assert.equal(grouped.groups.length, 1);
  assert.deepEqual(grouped.groups[0].map((w) => w.language_code).sort(), [
    "hi",
    "mr",
  ]);
  const recent = await call("words?grouped=1&limit=1");
  assert.equal(recent.groups.length, 1);
  assert.equal(recent.groups[0].length, 2);
  const before = (await call("words")).words;
  const revised = await call("lookup", {
    term: "संगम",
    language_code: "hi",
    refine: true,
  });
  assert.equal(revised.source, "context");
  assert.equal(revised.references.length, 2);
  assert.deepEqual((await call("words")).words, before);
  await call("explain", { passage: "" }, "", 400);
  await call("explain", { passage: "x".repeat(1501) }, "", 400);
  const guide = await call("explain", {
    passage: "एक किताब",
    language: "en",
    question: "What is this?",
  });
  assert.equal(guide.answer, "The passage describes a book.");
  assert.deepEqual((await call("words")).words, before);
  assert.equal(
    (
      await call("ocr", {
        image: "data:image/png;base64,iVBORw0KGgo=",
        page: true,
      })
    ).text,
    "एक\nदो",
  );
  const example = {
    mode: "example",
    language_code: "hi",
    text: "एक किताब",
    tone: "happy",
  };
  assert.equal((await call("tts", example)).narrated, true);
  const standard = await call("tts", { ...example, tone: "whisper" });
  assert.match(standard.audio_url, /^data:audio/);
  assert.ok(!standard.narrated);
  await call("tts", { ...example, text: "x".repeat(491) }, "", 400);
  assert.match(
    (await call("tts", { text: "sample" })).audio_url,
    /^data:audio/,
  );
  assert.equal(
    (await call("ocr", { image: "data:image/png;base64,iVBORw0KGgo=" })).text,
    "एक दो",
  );
  await call("admin/words", null, "", 401);
  await call("admin/words", null, "", 200, "GET", "testing");
  const cookie = (await fetch(url + "community")).headers
    .get("set-cookie")
    .split(";")[0];
  const topic = "community?topic=seed-hi-sangam";
  const sense = {
    kind: "sense",
    lang: "hi",
    term: "संगम",
    content: "A literary gathering",
  };
  await call(topic, sense, cookie);
  await call(topic, sense, cookie);
  assert.equal((await call(topic)).posts.length, 1);
  await call(topic, { kind: "note", content: "A note" }, cookie);
  for (let i = 0; i < 2; i++) await call(topic, { kind: "vote" }, cookie);
  const notes = await call(topic, null, cookie);
  assert.equal(notes.helpful, 1);
  assert.equal(notes.posts[0].content, "A note");
  await call(
    "community",
    { kind: "request", content: "शब्द", lang: "hi" },
    cookie,
  );
  const question = (await call("community")).posts[0];
  await call(
    "community",
    { kind: "answer", parent: question.id, content: "word" },
    cookie,
  );
  const answer = (await call("community")).posts[0];
  await call("community", { kind: "vote", parent: answer.id }, cookie, 400);
  for (let i = 0; i < 3; i++)
    await call(
      "community",
      { kind: "vote", parent: answer.id },
      "reader=test" + i,
    );
  assert.equal(
    (await call("dictionary?q=शब्द&lang=hi")).answers[0].trusted,
    true,
  );
  await call(
    "community?topic=admin&id=" + question.id,
    null,
    "",
    403,
    "DELETE",
  );
  await call(
    "community?topic=admin&id=" + question.id,
    null,
    "",
    200,
    "DELETE",
    "testing",
  );
  assert.equal((await call("dictionary")).answers.length, 0);
  console.log(
    "PASS: 10 languages, private context, aliases, OCR, translation, audio, moderation, notes, votes, badges and public API.",
  );
} finally {
  server.kill();
  provider.close();
  rmSync(local, { recursive: true, force: true });
}
