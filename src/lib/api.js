// Anthropic API client — calls directly from browser using user's API key
// Uses anthropic-dangerous-direct-browser-access header which is the official
// way Anthropic supports BYOK applications

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";

export async function callClaude({ apiKey, systemPrompt, userMessage, maxTokens = 8000 }) {
  if (!apiKey) {
    throw new Error("No API key provided. Please add your Anthropic API key in Settings.");
  }

  if (!apiKey.startsWith("sk-ant-")) {
    throw new Error("Invalid API key format. Anthropic keys start with 'sk-ant-'.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!response.ok) {
    let errorDetail = `API error ${response.status}`;
    try {
      const errData = await response.json();
      if (errData?.error?.message) {
        errorDetail = errData.error.message;
      }
    } catch {}

    // Friendly error messages
    if (response.status === 401) {
      throw new Error("Invalid API key. Please check your key in Settings.");
    }
    if (response.status === 429) {
      throw new Error("Rate limit reached. Please wait a moment and try again.");
    }
    if (response.status === 402 || errorDetail.includes("credit")) {
      throw new Error("Your Anthropic account has insufficient credits. Please add credits at console.anthropic.com.");
    }

    throw new Error(errorDetail);
  }

  const data = await response.json();
  const text = data.content?.map(b => b.text || "").join("\n") || "";

  if (!text) {
    throw new Error("Empty response from Claude API.");
  }

  return text;
}

// LocalStorage helpers for BYOK
const STORAGE_KEY = "steel_decarb_anthropic_key";

export function saveApiKey(key) {
  if (key) {
    localStorage.setItem(STORAGE_KEY, key);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function loadApiKey() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

export function clearApiKey() {
  localStorage.removeItem(STORAGE_KEY);
}
