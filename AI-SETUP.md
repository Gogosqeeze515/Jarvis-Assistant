# JARVIS AI gateway setup

The website sends chat requests to a Cloudflare Worker. Provider credentials belong **only in the Worker environment**, never in index.html, GitHub commits, or the browser.

## Worker variables and secrets

In the Cloudflare dashboard, open the Worker used by this project and add these as **Secrets** (not plain text variables):

- `JARVIS_ACCESS_KEY` — private key the JARVIS website uses to authenticate to your Worker.
- `OPENAI_API_KEY` — optional OpenAI provider key.
- `GEMINI_API_KEY` — optional Google Gemini provider key.
- `ANTHROPIC_API_KEY` — optional Anthropic Claude provider key.
- `XAI_API_KEY` — optional xAI Grok provider key.

The existing Workers AI binding named `AI` is used for the Cloudflare option. If you want to change model IDs, add these optional plain-text variables:

- `OPENAI_MODEL` (default: `gpt-6.2-sol`)
- `GEMINI_MODEL` (default: `gemini-3.8-flash`)
- `CLAUDE_MODEL` (default: `claude-sonnet-4-5`)
- `GROK_MODEL` (default: `grok-4-1-fast`)
- `CLOUDFLARE_MODEL` (default: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`)

Model availability and API access depend on each provider's current account, region, limits and model catalogue. These defaults can be changed without editing the website.

## Connect the website

1. Deploy the updated `worker.js` to the existing Cloudflare Worker.
2. In the Worker, set the secrets above only for providers that an adult account owner has legitimately configured.
3. Open the JARVIS website, open **AI**, choose a provider, enter the Worker URL and the same `JARVIS_ACCESS_KEY`, then press **Save**.
4. The provider status line reports which providers are configured. A provider with no server-side secret will return a clear configuration message.

## Security notes

- Never send API keys to ChatGPT, put them in GitHub source files, or paste them into the website's public HTML.
- The website's JARVIS access key is stored only in the current browser session; provider keys stay on the Worker.
- API providers may charge for usage. Have a parent or guardian manage provider accounts, API keys and any billing. Do not enable paid usage without an agreed spending limit.
- The status endpoint reports only whether a secret exists; it never returns the secret itself.

## Current limitations

This is a text-chat gateway. It does not yet implement provider-specific image generation, web search, real-time voice, file uploads, tool calling, or cross-provider debate mode. Those need separate API routes and UI work.
