# Hooks de Git compartilhados

Configurados automaticamente por `install.ps1` / `install.sh` via `core.hooksPath`:

- `pre-commit`: valida whitespace, bloqueia `.env`/`.dev.vars`/chaves privadas no commit e executa `.githooks.local/pre-commit`.
- `pre-push`: valida árvore de commits e executa `.githooks.local/pre-push`.
