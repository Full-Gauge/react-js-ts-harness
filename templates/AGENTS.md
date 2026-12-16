# Instruções para agentes

Este repositório usa o harness compartilhado de React, JS & TS, montado como
submódulo em `{{HARNESS_PATH}}/`. Antes de qualquer tarefa, leia e siga
[{{HARNESS_PATH}}/AGENTS.md]({{HARNESS_PATH}}/AGENTS.md).

- Não edite arquivos em `{{HARNESS_PATH}}/`; mudanças nas regras compartilhadas
  são feitas no repositório do harness e atualizadas aqui pelo submódulo.
- Specs deste projeto ficam na raiz deste repositório: `specs/features/` e
  `specs/decisions/`.
- Validações deste projeto ficam em `.githooks.local/pre-commit` e
  `.githooks.local/pre-push`.
- Para validar conformidade com o harness, execute:
  `powershell -ExecutionPolicy Bypass -File {{HARNESS_PATH}}/evals/run_evals.ps1`
  (ou `python {{HARNESS_PATH}}/evals/run_evals.py` no Linux/macOS).

## Decisões do projeto

Preencha na primeira implementação. Estas decisões prevalecem sobre as
pendências descritas no harness.

- Domínio e bounded contexts:
- Runtime / Backend (Cloudflare Workers, Node, TypeScript):
- Frontend React (versão, Vite, gerenciador de pacotes):
- Banco de dados e persistência:
- Autenticação:
- Comandos de typecheck, lint, testes e build:
