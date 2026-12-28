# JARVIS AI backend

The GitHub Pages website is static. AI runs in a separate Cloudflare Worker using the Workers AI binding.

## Deploy the AI

1. Have a parent/guardian help with the Cloudflare account and any billing settings.
2. In Cloudflare, create a Worker named `jarvis-ai-api`.
3. Deploy the code in `worker.js`.
4. Add a Workers AI binding named `AI` in the Worker settings, or deploy using the included `wrangler.toml`.
5. In Worker settings, add a secret named `JARVIS_ACCESS_KEY`. Use a unique random passphrase at least 20 characters long. Do not put this secret in GitHub.
6. Deploy/redeploy the Worker.
7. Test `https://YOUR-WORKER.workers.dev/health`.
8. Open JARVIS, tap AI, enter the Worker URL and the same private access key, then Save.

The model is `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. Cloudflare lists it in its Workers AI model catalogue and documents the AI binding. Usage limits and possible charges depend on the Cloudflare account and current pricing. Check with a parent/guardian before enabling billing.

## Current prototype limitations

This provides a real model-backed chat endpoint after deployment. It does not yet include user accounts, durable chat storage, per-user quotas, payments, or subscription entitlement enforcement. The access key is a basic single-owner gate, not production-grade user authentication. Do not share it.
