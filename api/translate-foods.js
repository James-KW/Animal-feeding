const SOURCE_LANGUAGE = "en";
const TARGET_LANGUAGES = ["ar", "bn", "hi"];
const MAX_ITEMS = 40;
const MAX_NAME_LENGTH = 120;

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  return {};
}

async function verifyAdmin(idToken) {
  const { FIREBASE_API_KEY, FIREBASE_ADMIN_EMAIL } = process.env;
  if (!FIREBASE_API_KEY || !FIREBASE_ADMIN_EMAIL) {
    throw new Error("Firebase translation authorization is not configured");
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    }
  );
  if (!response.ok) return false;

  const result = await response.json();
  return result.users?.some(user =>
    user.email?.toLowerCase() === FIREBASE_ADMIN_EMAIL.toLowerCase()
  ) || false;
}

async function translateBatch(names, target) {
  const response = await fetch("https://translation.googleapis.com/language/translate/v2", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": process.env.GOOGLE_TRANSLATE_API_KEY
    },
    body: JSON.stringify({
      q: names,
      source: SOURCE_LANGUAGE,
      target,
      format: "text"
    })
  });
  if (!response.ok) throw new Error("Translation provider request failed");

  const result = await response.json();
  const translations = result.data?.translations;
  if (!Array.isArray(translations) || translations.length !== names.length ||
      translations.some(item => typeof item.translatedText !== "string" || !item.translatedText.trim())) {
    throw new Error("Translation provider returned an invalid response");
  }
  return translations.map(item => item.translatedText);
}

module.exports = async function translateFoods(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method not allowed" });
  }

  if (!process.env.GOOGLE_TRANSLATE_API_KEY) {
    return send(res, 503, { error: "Translation is not configured" });
  }

  let body;
  try {
    body = readBody(req);
  } catch {
    return send(res, 400, { error: "Invalid request body" });
  }

  const authorization = req.headers?.authorization || req.headers?.Authorization || "";
  const idToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const { items } = body;
  if (typeof idToken !== "string" || !idToken || !Array.isArray(items) ||
      items.length < 1 || items.length > MAX_ITEMS ||
      items.some(name => typeof name !== "string" || !name.trim() || name.length > MAX_NAME_LENGTH)) {
    return send(res, 400, { error: "Invalid translation request" });
  }

  try {
    if (!await verifyAdmin(idToken)) {
      return send(res, 403, { error: "Admin access required" });
    }
  } catch (error) {
    console.error("Could not verify translation request:", error.message);
    return send(res, 503, { error: "Could not verify admin access" });
  }

  try {
    const translated = Object.fromEntries(await Promise.all(TARGET_LANGUAGES.map(async language => [
      language,
      await translateBatch(items, language)
    ])));
    return send(res, 200, {
      translations: items.map((name, index) => ({
        source: name,
        values: {
          en: name,
          ...Object.fromEntries(TARGET_LANGUAGES.map(language => [language, translated[language][index]]))
        }
      }))
    });
  } catch (error) {
    console.error("Could not translate food names:", error.message);
    return send(res, 502, { error: "Food name translation failed" });
  }
};
