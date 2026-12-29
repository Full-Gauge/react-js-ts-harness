# Plano Técnico: <Nome da funcionalidade>

Spec de referência: [spec.md](./spec.md)
Status: rascunho | aprovado | concluído

## Arquitetura e fluxo

Descreva de forma objetiva como os componentes conversam (pode usar um diagrama Mermaid curto).

- Fronteiras afetadas (domínio, aplicação, infraestrutura, HTTP/Worker, frontend):
- Fluxo principal de dados:
- Fluxo de erro e recuperação (retries, fallback, idempotência):

## Modelo de dados e migrations

- Tabelas/colunas criadas ou alteradas:
- Índices, constraints e políticas RLS/permissões:
- Estratégia de compatibilidade / rollback (migrations sem quebra):

## Contratos (API / Eventos / Filas)

- Endpoints HTTP (rota, método, autenticação, payloads, status codes):
- Eventos/mensagens assíncronas (envelope, chave de idempotência, DLQ):

## Componentes e arquivos impactados

| Camada | Arquivo(s) | Responsabilidade |
| --- | --- | --- |
| Banco / Migration | `supabase/migrations/...` | |
| Backend / Domain | `src/...` | |
| Frontend / SPA | `web/src/...` | |
| Testes | `tests/...` | |

## Riscos técnicos e decisões

- Riscos identificados e mitigação:
- ADRs relacionados em `specs/decisions/` (se houver decisão arquitetural durável):
