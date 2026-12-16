# Especificação do Backend TypeScript / JavaScript

## Organização por camadas

Organize o backend em módulos coesos dentro de `src/` (ou `worker/src/`):

| Camada | Responsabilidade |
| --- | --- |
| `domain/` | Tipos de domínio, políticas puras, invariantes (sem I/O nem `fetch`) |
| `application/` | Casos de uso, DTOs e contratos/ports para acesso externo |
| `infrastructure/` | Clientes HTTP externos, provedores de identidade, banco de dados, WebCrypto/HMAC, bindings KV/D1/R2 |
| `http/` | Roteamento, CORS por allowlist, cookies `HttpOnly`, validação de entrada e respostas de erro |

## Regras de domínio e aplicação

- Políticas e validações puras (domínio de e-mail, allowlist de origens, normalização de permissões) devem residir em `domain/` e ser testáveis sem mocks de HTTP.
- Casos de uso em `application/` devem receber dependências via injeção (objeto `deps` ou factory) para permitir testes unitários rápidos com `node --test` ou `vitest`.
- Nunca confie em identificadores de usuário ou tenant enviados pelo cliente como prova de autorização.

## Contratos HTTP e Segurança

- CORS deve validar `Origin` contra uma allowlist explícita (`FRONTEND_ORIGINS`) — nunca use `Access-Control-Allow-Origin: *` junto com `Access-Control-Allow-Credentials: true`.
- Cookies de sessão devem ser `HttpOnly`, `Secure` (em HTTPS), com `SameSite` explícito (`None` + `Partitioned` em cross-origin HTTPS, `Lax` em localhost).
- Respostas de erro devem usar status HTTP semânticos (`400`, `401`, `403`, `404`, `409`, `502`) e payload estruturado (`{ ok: false, code, message }` ou RFC 9457 `ProblemDetails`), nunca vazando stack trace, SQL ou segredos.
- Segredos (ex.: `SESSION_SECRET`, `API_KEY`, `OAUTH_CLIENT_SECRET`) devem vir exclusivamente de variáveis de ambiente / secrets do Worker.
- Chamadas HTTP externas devem validar `response.ok` e tratar falhas explicitamente.

## Testes

- Todo caso de uso e política de domínio deve possuir testes automatizados (`node --test` ou `vitest`).
- Teste fluxos de sucesso, expiração, origem inválida, CORS e rejeições de permissão.
