# JARVIS AI backend

This repository's GitHub Pages site is static. The AI endpoint runs separately as a Cloudflare Worker using the Workers AI binding.

## Deploy

1. Create a Cloudflare account with a parent/guardian if account or billing setup is required.
2. Open Workers & Pages and create a Worker named `jarvis-ai-api`.
3. Deploy the contents of `worker.js` as the Worker code.
4. In the Worker settings, add the Workers AI binding named `AI`.
5. Deploy. Test `https://YOUR-WORKER.workers.dev/health`.
6. Open the JARVIS website, tap the AI tile, enter the Worker URL (without a trailing slash), and save it.

The Worker uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. Cloudflare documents this model and its Workers AI binding. Usage limits and any charges depend on the Cloudflare account and current pricing; check before enabling billing.

## Security

- The Cloudflare AI binding keeps provider credentials out of the public website.
- The Worker only accepts requests from the configured GitHub Pages origin.
- This starter endpoint has basic input limits, but does not yet include user authentication, per-user quotas, durable chat storage, or subscription entitlement checks. Do not expose it publicly as a production service until those are added.
