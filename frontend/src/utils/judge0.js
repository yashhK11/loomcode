const PATTERNS = {
  js: /^JavaScript \(Node/i,
  py: /^Python \(3/i,
  java: /^Java \(/i,
  cpp: /^C\+\+ \(GCC/i,
  c: /^C \(GCC/i,
  ts: /^TypeScript/i,
};

let languageCache = null;

const encode = (v) => Buffer.from(v || "", "utf-8").toString("base64");
const decode = (v) => (v ? Buffer.from(v, "base64").toString("utf-8") : "");

function getConfig() {
  const base = (process.env.JUDGE0_URL || "https://ce.judge0.com").replace(
    /\/+$/,
    "",
  );
  const headers = { "Content-Type": "application/json" };
  if (process.env.JUDGE0_API_KEY) {
    headers["x-rapidapi-key"] = process.env.JUDGE0_API_KEY;
    headers["x-rapidapi-host"] =
      process.env.JUDGE0_API_HOST || new URL(base).host;
  }
  return { base, headers };
}

async function getLanguages(base, headers) {
  if (languageCache) return languageCache;
  const res = await fetch(`${base}/languages`, { headers });
  if (res.status === 401 || res.status === 403) {
    throw new Error("Judge0 rejected the API key");
  }
  if (res.status === 429) {
    throw new Error("Judge0 request limit reached, try again later");
  }
  if (!res.ok) {
    throw new Error(`Judge0 languages request failed (${res.status})`);
  }
  languageCache = await res.json();
  return languageCache;
}

// Picks the newest installed version of the language for this file extension
function findLanguageId(languages, ext) {
  const pattern = PATTERNS[ext];
  if (!pattern) return null;
  const matches = languages.filter((l) => pattern.test(l.name));
  if (!matches.length) return null;
  return matches.sort((a, b) => b.id - a.id)[0].id;
}

async function poll(base, headers, token) {
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 700));
    const res = await fetch(
      `${base}/submissions/${token}?base64_encoded=true`,
      {
        headers,
      },
    );
    const data = await res.json();
    if (data.status && data.status.id > 2) return data;
  }
  throw new Error("Timed out waiting for the result");
}

function format(data) {
  const stderr = [
    decode(data.stderr),
    decode(data.compile_output),
    decode(data.message),
  ]
    .filter(Boolean)
    .join("\n");
  return {
    ok: data.status?.id === 3,
    stdout: decode(data.stdout),
    stderr,
    status: data.status?.description || "Unknown",
    time: data.time ? `${data.time}s` : null,
  };
}

export async function runWithJudge0({ ext, code, stdin }) {
  const { base, headers } = getConfig();
  const languages = await getLanguages(base, headers);
  const languageId = findLanguageId(languages, ext);
  if (!languageId) {
    throw new Error(`.${ext} files cannot be run (language not supported)`);
  }

  const body = JSON.stringify({
    language_id: languageId,
    source_code: encode(code),
    stdin: encode(stdin),
  });
  const post = (wait) =>
    fetch(`${base}/submissions?base64_encoded=true&wait=${wait}`, {
      method: "POST",
      headers,
      body,
    });

  let res = await post(true);
  let data = await res.json().catch(() => ({}));

  // If waiting is not allowed or the gateway fails, submit and poll instead
  if (!res.ok && (/wait/i.test(data.error || "") || res.status >= 500)) {
    res = await post(false);
    data = await res.json().catch(() => ({}));
  }
  if (res.status === 429) {
    throw new Error("Judge0 request limit reached, try again later");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("Judge0 rejected the API key");
  }
  if (!res.ok) {
    throw new Error(
      data.error || data.message || `Judge0 request failed (${res.status})`,
    );
  }

  if (!data.status || data.status.id <= 2) {
    data = await poll(base, headers, data.token);
  }
  return format(data);
}
