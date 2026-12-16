# React, JS & TS Harness (`@full-gauge/harness`)

Regras, skills de agentes, hooks de Git e evals compartilhados pelos
repositórios **JavaScript / TypeScript (Cloudflare Workers / Node) e React SPA**
da Full Gauge — distribuído como **`devDependency` npm** (sem atrito de submódulo)
ou como submódulo Git.

| Conteúdo | Descrição |
| --- | --- |
| [bin/fg-harness.mjs](bin/fg-harness.mjs) | CLI multiplataforma (`fg-harness init`, `eval`, `doctor`) |
| [AGENTS.md](AGENTS.md) | Instruções para agentes, referenciadas pelo `AGENTS.md` do consumidor |
| [specs/](specs/README.md) | Regras de desenvolvimento, backend TS/JS e frontend React |
| [.agents/skills/](.agents/skills) | Skills `ts-backend`, `react-spa`, `cloudflare-workers`, `ponytail` e `ub-mode` |
| [.githooks/](.githooks/README.md) | Hooks compartilhados com extensão por projeto |
| [templates/AGENTS.md](templates/AGENTS.md) | `AGENTS.md` inicial do consumidor |
| [templates/mcp.json](templates/mcp.json) | Configuração de servidores MCP |

## Uso recomendado (pacote npm `devDependency`)

### 1. Instalar no projeto consumidor

Via GitHub Packages (com `@full-gauge:registry=https://npm.pkg.github.com` no `.npmrc`) ou direto pela URL Git do repositório:

```sh
npm install -D @full-gauge/harness
# ou via URL Git:
npm install -D git+https://github.com/Full-Gauge/react-js-ts-harness.git#main
```

### 2. Inicializar hooks, skills, `AGENTS.md` e atualização diária

```sh
npx fg-harness init
```

O `init` também cria `.github/workflows/update-harness.yml`, que executa diariamente (`08:00 UTC`), atualiza `@full-gauge/harness`, valida `typecheck`, `test` e `harness:eval` e abre um Pull Request automático quando houver nova versão.

Opcionalmente, adicione ao `package.json` do projeto consumidor para configurar hooks automaticamente após `npm install`:

```json
{
  "scripts": {
    "prepare": "fg-harness init",
    "harness:eval": "fg-harness eval",
    "harness:doctor": "fg-harness doctor"
  }
}
```

### 3. Validar localmente e no GitHub Actions

```sh
npx fg-harness eval
npx fg-harness doctor
```

No GitHub Actions, basta rodar `npm ci && npx fg-harness eval` — sem necessidade de `HARNESS_READ_TOKEN` nem `submodules: recursive`.
