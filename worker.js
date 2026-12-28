const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const ALLOWED_ORIGIN = "https://gogosqeeze515.github.io";
function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({ ok: true, service: "JARVIS AI", model: MODEL }, { headers });
    }
    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return Response.json({ error: "Not found" }, { status: 404, headers });
    }
    if (origin && origin !== ALLOWED_ORIGIN) {
      return Response.json({ error: "Origin not allowed" }, { status: 403, headers });
    }
    const configuredKey = env.JARVIS_ACCESS_KEY;
    if (!configuredKey || request.headers.get("Authorization") !== "Bearer " + configuredKey) {
      return Response.json({ error: "Unauthorized. Check the private access key." }, { status: 401, headers });
    }
    try {
      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > 50000) return Response.json({ error: "Request too large." }, { status: 413, headers });
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 14) {
        return Response.json({ error: "Send between 1 and 14 chat messages." }, { status: 400, headers });
      }
      const messages = body.messages.map(m => {
        if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") {
          throw new Error("Invalid message format.");
        }
        return { role: m.role, content: m.content.slice(0, 6000) };
      });
      if (!messages.some(m => m.role === "user")) {
        return Response.json({ error: "A user message is required." }, { status: 400, headers });
      }
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: "You are J.A.R.V.I.S., a precise, helpful AI assistant. Be honest about uncertainty. Do not claim to control devices, browse websites, or perform actions unless tools actually provide that ability. Keep responses clear and useful." },
          ...messages
        ],
        max_tokens: 900
      });
      const reply = result?.response || result?.choices?.[0]?.message?.content;
      if (typeof reply !== "string" || !reply.trim()) throw new Error("The model returned an empty response.");
      return Response.json({ reply, model: MODEL }, { headers });
    } catch (error) {
      return Response.json({ error: error.message || "AI request failed." }, { status: 500, headers });
    }
  }
};