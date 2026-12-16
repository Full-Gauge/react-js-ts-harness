---
name: ts-backend
description: Diretrizes de arquitetura limpa, tipagem estrita, contratos HTTP e testes para backend TypeScript/JavaScript (Cloudflare Workers e Node.js).
---

# Backend TypeScript / JavaScript

Siga as especificações `specs/desenvolvimento.md`, `specs/backend-ts.md` e `specs/banco-de-dados.md` do harness.

## Regras Principais

1. **Isolamento de camadas (`domain/`, `application/`, `infrastructure/`, `http/`)**:
   - `domain/` não importa `fetch`, `Request`, `Response`, bindings do Worker ou SDKs externos.
   - `application/` coordena casos de uso recebendo portas/dependências via injeção.
   - `infrastructure/` implementa acesso a banco de dados (respeitando schema/prefixo do projeto), provedores de identidade, WebCrypto e KV/D1/R2.
   - `http/` faz roteamento, validação, CORS por allowlist, cookies `HttpOnly` e tratamento de erros estruturado.
2. **Tipagem estrita**:
   - Evite `: any`, `as any` e `@ts-ignore`. Use `unknown` com validação explícita nas fronteiras externas.
3. **Testes**:
   - Execute `npm run typecheck` e `npm test` (`node --test` ou `vitest`).
