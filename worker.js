const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const ALLOWED_ORIGIN = "https://gogosqeeze515.github.io";
const SYSTEM_PROMPT = "You are NOVA, the AI assistant built by Odd Co., a precise, helpful AI assistant. Be honest about uncertainty. Do not claim to control devices, browse websites, or perform actions unless tools actually provide that ability. Keep responses clear and useful.";
const PROVIDERS = {
  cloudflare: { label: "Cloudflare Workers AI", model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast" },
  openai: { label: "OpenAI", model: "gpt-6.2-sol" },
  gemini: { label: "Google Gemini", model: "gemini-3.8-flash" },
  claude: { label: "Anthropic Claude", model: "claude-sonnet-4-5" },
  grok: { label: "xAI Grok", model: "grok-4-1-fast" }
};
function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}
function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status: status || 200, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
}
function messagesForProvider(messages) {
  return [{ role: "system", content: SYSTEM_PROMPT }, ...messages];
}
async function callOpenAI(env, messages) {
  if (!env.OPENAI_API_KEY) throw new Error("OpenAI is not configured on the server.");
  const model = env.OPENAI_MODEL || PROVIDERS.openai.model;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + env.OPENAI_API_KEY },
    body: JSON.stringify({ model, messages: messagesForProvider(messages), max_completion_tokens: 1000 })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "OpenAI request failed (" + res.status + ").");
  return { reply: data.choices?.[0]?.message?.content, model: data.model || model };
}
async function callGemini(env, messages) {
  if (!env.GEMINI_API_KEY) throw new Error("Gemini is not configured on the server.");
  const model = env.GEMINI_MODEL || PROVIDERS.gemini.model;
  const system = messages.find(m => m.role === "system")?.content || SYSTEM_PROMPT;
  const contents = messages.filter(m => m.role !== "system").map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: 1000 } })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Gemini request failed (" + res.status + ").");
  return { reply: data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join(""), model };
}
async function callClaude(env, messages) {
  if (!env.ANTHROPIC_API_KEY) throw new Error("Claude is not configured on the server.");
  const model = env.CLAUDE_MODEL || PROVIDERS.claude.model;
  const system = messages.find(m => m.role === "system")?.content || SYSTEM_PROMPT;
  const input = messages.filter(m => m.role !== "system");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, system, max_tokens: 1000, messages: input })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Claude request failed (" + res.status + ").");
  return { reply: data.content?.filter(p => p.type === "text").map(p => p.text).join(""), model };
}
async function callGrok(env, messages) {
  if (!env.XAI_API_KEY) throw new Error("Grok is not configured on the server.");
  const model = env.GROK_MODEL || PROVIDERS.grok.model;
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + env.XAI_API_KEY },
    body: JSON.stringify({ model, messages: messagesForProvider(messages), max_tokens: 1000 })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Grok request failed (" + res.status + ").");
  return { reply: data.choices?.[0]?.message?.content, model: data.model || model };
}
async function callCloudflare(env, messages) {
  if (!env.AI) throw new Error("Cloudflare Workers AI binding is missing.");
  const model = env.CLOUDFLARE_MODEL || DEFAULT_MODEL;
  const data = await env.AI.run(model, { messages: messagesForProvider(messages), max_tokens: 1000 });
  return { reply: data?.response || data?.choices?.[0]?.message?.content, model };
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (origin && origin !== ALLOWED_ORIGIN) return json({ error: "Origin not allowed." }, 403, headers);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "NOVA AI gateway", providers: Object.keys(PROVIDERS) }, 200, headers);
    }
    if (url.pathname === "/api/status" && request.method === "GET") {
      const configured = {
        cloudflare: !!env.AI,
        openai: !!env.OPENAI_API_KEY,
        gemini: !!env.GEMINI_API_KEY,
        claude: !!env.ANTHROPIC_API_KEY,
        grok: !!env.XAI_API_KEY
      };
      return json({ configured, providers: Object.keys(PROVIDERS).map(id => ({ id, name: PROVIDERS[id].label, configured: configured[id] })) }, 200, headers);
    }
    if (url.pathname !== "/api/chat" || request.method !== "POST") return json({ error: "Not found." }, 404, headers);
    const configuredKey = env.JARVIS_ACCESS_KEY;
    if (!configuredKey || request.headers.get("Authorization") !== "Bearer " + configuredKey) {
      return json({ error: "Unauthorized. Check the private JARVIS access key." }, 401, headers);
    }
    try {
      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > 50000) return json({ error: "Request too large." }, 413, headers);
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 14) return json({ error: "Send between 1 and 14 chat messages." }, 400, headers);
      const messages = body.messages.map(m => {
        if (!m || !["user", "assistant", "system"].includes(m.role) || typeof m.content !== "string") throw new Error("Invalid message format.");
        return { role: m.role, content: m.content.slice(0, 6000) };
      });
      if (!messages.some(m => m.role === "user")) return json({ error: "A user message is required." }, 400, headers);
      const provider = Object.hasOwn(PROVIDERS, body.provider) ? body.provider : "cloudflare";
      let result;
      if (provider === "openai") result = await callOpenAI(env, messages);
      else if (provider === "gemini") result = await callGemini(env, messages);
      else if (provider === "claude") result = await callClaude(env, messages);
      else if (provider === "grok") result = await callGrok(env, messages);
      else result = await callCloudflare(env, messages);
      if (typeof result.reply !== "string" || !result.reply.trim()) throw new Error("The model returned an empty response.");
      return json({ reply: result.reply, provider, model: result.model }, 200, headers);
    } catch (error) {
      return json({ error: error.message || "AI request failed." }, 500, headers);
    }
  }
};