# Tasks: <Nome da funcionalidade>

Spec: [spec.md](./spec.md) | Plano: [plan.md](./plan.md)

> **Regra de execução:** execute **1 task por vez**, valide os testes/typecheck da task e marque `[x]` no mesmo commit antes de avançar para a próxima.

## Fase 1 — Dados e Contratos

- [ ] **T-01: <Título curto da task>**
  - **Arquivos:** `supabase/migrations/...`
  - **Escopo:** <O que exatamente criar/alterar>
  - **Done when:** <Critério objetivo de conclusão, ex.: migration idempotente aplicada sem erros>
  - **Validação:** `<comando de validação>`

## Fase 2 — Backend / Worker

- [ ] **T-02: <Título curto da task>**
  - **Arquivos:** `src/...`, `tests/...`
  - **Escopo:** <Implementação da regra/endpoint/consumer>
  - **Done when:** <CA-01 e CA-02 cobertos por testes passando>
  - **Validação:** `npm run typecheck && npm test`

## Fase 3 — Frontend / Interface

- [ ] **T-03: <Título curto da task>**
  - **Arquivos:** `web/src/...`
  - **Escopo:** <Tela/componente/integração com API>
  - **Done when:** <Estados de loading, vazio, sucesso e erro testados>
  - **Validação:** `npm --prefix web run typecheck && npm --prefix web test -- --run`

## Fase 4 — Verificação Final

- [ ] **T-04: Revisão final e build**
  - **Arquivos:** `git diff` geral da branch
  - **Escopo:** Revisar escopo, atualizar status da `spec.md` e validar conformidade com o harness
  - **Done when:** `typecheck`, `test`, `build` e eval do harness passando 100%
  - **Validação:** `npm run typecheck && npm test && npm run build`
