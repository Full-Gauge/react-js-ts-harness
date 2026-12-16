# React, JS & TS Harness

Regras, skills de agentes, hooks de Git e evals compartilhados pelos
repositórios **JavaScript / TypeScript (Cloudflare Workers / Node) e React SPA**.
Este repositório é feito para ser consumido como **submódulo**; nada nele é
específico de um projeto.

| Conteúdo | Descrição |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Instruções para agentes, referenciadas pelo `AGENTS.md` do consumidor |
| [specs/](specs/README.md) | Regras de desenvolvimento, backend TS/JS e frontend React |
| [.agents/skills/](.agents/skills) | Skills `ts-backend`, `react-spa`, `cloudflare-workers`, `ponytail` e `ub-mode` |
| [.githooks/](.githooks/README.md) | Hooks compartilhados com extensão por projeto |
| [evals/](evals/README.md) | Verificações automáticas de conformidade |
| [templates/AGENTS.md](templates/AGENTS.md) | `AGENTS.md` inicial do consumidor |
| [templates/mcp.json](templates/mcp.json) | Configuração de servidores MCP (browser e OpenAPI) |

## Adicionar a um repositório

```sh
git submodule add -b main <url-do-harness> .harness
powershell -ExecutionPolicy Bypass -File .harness/install.ps1   # Windows
sh .harness/install.sh                                           # Linux/macOS
git add .gitmodules .harness AGENTS.md .gitignore .gitattributes
git commit -m "chore: adiciona harness"
```

## Estrutura no consumidor

```text
repositorio/
├── .harness/              # submódulo (somente leitura)
├── .agents/skills/        # links gerados pelo install
├── .githooks.local/       # opcional: pre-commit/pre-push do projeto
├── AGENTS.md              # aponta para .harness/AGENTS.md + decisões do projeto
├── mcp.json               # servidores MCP para agentes
└── specs/
    ├── features/          # specs das funcionalidades do projeto
    └── decisions/         # decisões duradouras do projeto
```

## Validar e diagnosticar o consumidor

```sh
powershell -ExecutionPolicy Bypass -File .harness/doctor.ps1   # Windows
sh .harness/doctor.sh                                           # Linux/macOS
python .harness/evals/run_evals.py                              # Evals
```
