# Regras de desenvolvimento (JS/TS & React)

## Escopo e linguagem

Estas regras orientam implementações JavaScript/TypeScript (Cloudflare Workers /
Node) e React SPA com Clean Code, DDD leve e SOLID. Use os termos do negócio de
forma consistente nas specs, nos tipos, nos contratos e nos testes.

## Clean Code e TypeScript estrito

- Prefira **TypeScript com `strict: true`**. Evite `any`, `as any`, `@ts-ignore` e `@ts-nocheck`.
- Funções devem expressar a intenção de negócio e operar em nível de abstração coerente.
- Remova código morto, comentários desatualizados e duplicação de regras de negócio.
- Erros devem preservar contexto e permitir tratamento adequado; nunca suprima falhas retornando sucesso ou valores padrão enganosos.
- Prefira composição e funções puras em vez de herança ou abstrações especulativas.

## Divisão Backend vs. Frontend

Em repositórios fullstack, mantenha fronteiras explícitas entre backend e frontend:

```text
repositorio/
├── worker/ (ou api/)    # Backend TypeScript (Cloudflare Worker / Node)
├── web/                 # Frontend React + Vite + TypeScript
└── packages/contracts/  # (opcional) schemas/DTOs compartilhados
```

Em projetos exclusivos de backend (ex.: Workers/APIs) ou exclusivos de frontend
(SPA), use apenas a pasta correspondente ou `src/` na raiz.

## Dependências no Backend TS/JS

As dependências internas devem apontar para dentro:

```text
domain/          -> nenhuma camada externa ou runtime (sem fetch, Request, Response, env, banco de dados)
application/     -> domain/ e contratos próprios (ports)
infrastructure/  -> application/ e domain/ (clientes HTTP, provedores de identidade, banco de dados, WebCrypto, KV/D1/R2)
http/ (routes/)  -> application/ e infrastructure/ apenas na composição
```

## Debugging, contratos e regressão

- Antes de corrigir um bug, rastreie o fluxo real de dados ponta a ponta (estado real, payload e callers) em vez de mascarar o sintoma.
- Não remova campos de payload, DTOs ou `select` sem rastrear todos os consumidores antes.
- Sempre inclua teste de regressão ao corrigir um bug real: priorize teste E2E para fluxos de UI e teste de API/worker para contratos.
- Salve arquivos de texto sempre em UTF-8 e revise encoding, acentuação e caracteres especiais antes de confirmar mudanças.

## Processo e critérios de entrega

Para funcionalidades médias ou grandes, organize a entrega em 4 fases dentro de
`specs/features/<nome>/`: `spec.md` (o quê e por quê) → `plan.md` (como) →
`tasks.md` (checklist incremental com arquivos e *done when*) → implementação
(uma task por commit/diff revisável, marcando `[x]` ao concluir).

Uma entrega está pronta quando:
- Os critérios de aceite (`CA-01`, `CA-02`...) estão atendidos, incluindo caminhos de falha.
- `typecheck` (`tsc --noEmit`), `lint`, testes (`node --test` / `vitest`) e `build` passam.
- Uma self-review curta via `git diff` confirma que apenas arquivos no escopo foram alterados; informe claramente qualquer validação que não pôde ser executada e eventuais riscos residuais.
- Não há credenciais, segredos ou dados sensíveis em código ou logs.
- Specs e documentação refletem o comportamento entregue.
