const assert = require("node:assert/strict");
const { afterEach, beforeEach, test } = require("node:test");
const translateFoods = require("../api/translate-foods");

const originalFetch = global.fetch;
const originalEnvironment = {
  GOOGLE_TRANSLATE_API_KEY: process.env.GOOGLE_TRANSLATE_API_KEY,
  FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
  FIREBASE_ADMIN_EMAIL: process.env.FIREBASE_ADMIN_EMAIL
};

function responseRecorder() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(body) { this.body = JSON.parse(body); }
  };
}

beforeEach(() => {
  process.env.GOOGLE_TRANSLATE_API_KEY = "translation-key";
  process.env.FIREBASE_API_KEY = "firebase-key";
  process.env.FIREBASE_ADMIN_EMAIL = "admin@example.com";
});

afterEach(() => {
  global.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("rejects unsupported methods without contacting providers", async () => {
  global.fetch = () => assert.fail("fetch should not be called");
  const res = responseRecorder();

  await translateFoods({ method: "GET" }, res);

  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, "POST");
});

test("requires a configured translation API key", async () => {
  delete process.env.GOOGLE_TRANSLATE_API_KEY;
  global.fetch = () => assert.fail("fetch should not be called");
  const res = responseRecorder();

  await translateFoods({ method: "POST", body: {} }, res);

  assert.equal(res.statusCode, 503);
});

test("requires the configured admin before calling translation", async () => {
  let calls = 0;
  global.fetch = async () => {
    calls++;
    return { ok: true, json: async () => ({ users: [{ email: "other@example.com" }] }) };
  };
  const res = responseRecorder();

  await translateFoods({ method: "POST", headers: { authorization: "Bearer firebase-token" }, body: { items: ["Eggs"] } }, res);

  assert.equal(res.statusCode, 403);
  assert.equal(calls, 1);
});

test("returns English source and translated labels to the admin", async () => {
  const targets = [];
  global.fetch = async (url, options) => {
    if (String(url).includes("identitytoolkit")) {
      return { ok: true, json: async () => ({ users: [{ email: "admin@example.com" }] }) };
    }
    const { q, source, target } = JSON.parse(options.body);
    targets.push(target);
    assert.equal(source, "en");
    assert.equal(options.headers["X-goog-api-key"], "translation-key");
    return {
      ok: true,
      json: async () => ({ data: { translations: q.map(name => ({ translatedText: `${target}:${name}` })) } })
    };
  };
  const res = responseRecorder();

  await translateFoods({ method: "POST", headers: { authorization: "Bearer firebase-token" }, body: { items: ["Eggs"] } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(targets.sort(), ["ar", "bn", "hi"]);
  assert.deepEqual(res.body.translations[0], {
    source: "Eggs",
    values: { en: "Eggs", ar: "ar:Eggs", bn: "bn:Eggs", hi: "hi:Eggs" }
  });
});

test("rejects too many or invalid food names", async () => {
  global.fetch = () => assert.fail("invalid requests must not contact providers");
  const res = responseRecorder();

  await translateFoods({
    method: "POST",
    headers: { authorization: "Bearer firebase-token" },
    body: { items: Array(41).fill("Eggs") }
  }, res);

  assert.equal(res.statusCode, 400);
});
