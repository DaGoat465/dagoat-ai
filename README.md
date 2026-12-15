# DaGoat AI — Cloudflare free-tier starter

This is a new architecture, not another browser-downloaded model:
- Static web app in `public/`
- Cloudflare Worker API in `src/worker.js`
- Cloudflare Workers AI binding (`AI`) for hosted inference
- No model download on the visitor's computer
- Browser-local conversation history (no account/cloud sync yet)
- Server-side input validation and bounded context

## Cost and limits — important
Cloudflare Workers AI currently lists a free allocation of **10,000 Neurons per day**. Cloudflare Workers Free lists **100,000 requests per day**. These are quotas, not unlimited service. If the AI allowance is exhausted, DaGoat will show an error until the quota resets. Do not upgrade to a paid plan or add a payment method if you must keep the project at $0. The free quota can change and model requests consume different amounts.

Official references:
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers-ai/models/

## Deploy (requires a Cloudflare account)
The simplest reproducible deployment uses Wrangler. Wrangler requires Node.js on the computer used to deploy; **the published DaGoat website does not require Node.js**.

1. Install a current Node.js LTS release if you do not already have it.
2. Open a terminal in this folder.
3. Run `npx wrangler login`.
4. Run `npx wrangler deploy`.
5. In Cloudflare dashboard, open the deployed Worker → Settings → Bindings.
6. Confirm there is an AI binding named `AI`. The `wrangler.toml` in this package declares it.
7. Open the `*.workers.dev` URL printed by Wrangler.

If the account dashboard asks you to add billing or upgrade, stop and do not continue; the project is intended to stay on free limits. Account eligibility/age requirements are set by Cloudflare; if an adult is required to manage the account, ask a parent/guardian to help rather than entering a false age.

## Test
- Open the site URL.
- Ask: `What is 98 times 2?`
- Ask a follow-up: `Now multiply that answer by 3.`
- Refresh; chats should remain in the same browser.

## What this starter does NOT yet include
- Personal accounts or cross-device chat sync
- Internet search
- Image generation
- Voice conversations
- Native iOS/Android/Windows apps
- File analysis or game execution

Those should be added one at a time after the hosted chat works reliably. No service can promise zero outages or unlimited free AI. Keep this starter's free quotas in mind.
