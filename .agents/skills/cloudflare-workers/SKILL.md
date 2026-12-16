---
name: cloudflare-workers
description: Boas práticas para Cloudflare Workers em TypeScript/ESM (WebCrypto, Fetch API, wrangler.toml, secrets e CORS).
---

# Cloudflare Workers

- Prefira Web Standards (`fetch`, `Request`, `Response`, `URL`, `crypto.subtle`) e ESM nativo.
- Mantenha `wrangler.toml` com `compatibility_date` atual e apenas `[vars]` não-sensíveis.
- Segredos (ex.: `SESSION_SECRET`, `API_KEY`, `OAUTH_CLIENT_SECRET`) devem ser publicados via `wrangler secret put` / GitHub Environments e nunca commitados.
- Em CORS com `Access-Control-Allow-Credentials: true`, valide `Origin` contra allowlist exata (`FRONTEND_ORIGINS`) e adicione `Vary: Origin`.
