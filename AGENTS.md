# Instruções para agentes

Este é um harness compartilhado, consumido como submódulo pelos repositórios
JavaScript, TypeScript (Cloudflare Workers / Node) e React SPA. Em um
repositório consumidor, "raiz do projeto" é a raiz do consumidor; os arquivos
deste harness são somente leitura. Os links abaixo são relativos a este arquivo.

Antes de implementar ou revisar código, consulte as
[especificações de desenvolvimento](specs/README.md) e os documentos da camada
afetada. As decisões registradas no `AGENTS.md` da raiz do consumidor e em
`specs/decisions/` prevalecem sobre as pendências descritas aqui.

Quando a mudança exigir novas regras, contratos ou múltiplos arquivos, siga o
fluxo **Spec-Driven em 4 fases** criando a pasta `specs/features/<nome>/` **na
raiz do consumidor** (ou `specs/features/<nome>.md` para entregas simples):

1. **Specify (`spec.md`):** copie [funcionalidade.md](specs/templates/funcionalidade.md)
   com problema, objetivos, fora de escopo (*non-goals*), *edge cases* e critérios `CA-XX` (`Dado / Quando / Então`).
2. **Plan (`plan.md`):** copie [plan.md](specs/templates/plan.md) com arquitetura,
   dados/migrations, contratos e arquivos impactados.
3. **Tasks (`tasks.md`):** copie [tasks.md](specs/templates/tasks.md) com tasks
   pequenas, cada uma listando arquivos alvo, critério *done when* e validação.
4. **Implement:** execute **uma task por vez**, gere um diff pequeno e revisável,
   rode as validações e marque `[x]` no `tasks.md` no mesmo commit.

Decisões arquiteturais duráveis e aprendizados críticos de infraestrutura devem
ser registrados em `specs/decisions/ADR-XXX-<titulo>.md` usando
[decisao.md](specs/templates/decisao.md). Nunca crie specs de projeto dentro do harness.

Para tarefas de código, leia e siga a skill
[ponytail](.agents/skills/ponytail/SKILL.md), mantendo a solução mínima,
sem over-engineering e com tipos estritos. Quando for solicitado TDD rigoroso
ou análise de causa raiz, utilize a skill [ub-mode](.agents/skills/ub-mode/SKILL.md).

Para tarefas de backend JS/TS (Cloudflare Workers / Node), leia e siga:
- [ts-backend](.agents/skills/ts-backend/SKILL.md)
- [cloudflare-workers](.agents/skills/cloudflare-workers/SKILL.md) (quando rodar em Workers/Pages)

Para tarefas de frontend React, leia e siga:
- [react-spa](.agents/skills/react-spa/SKILL.md)

Os [hooks de Git](.githooks/README.md) são compartilhados e configurados pelo
script de instalação do harness. Não os edite para um projeto: os comandos de
validação do consumidor (`typecheck`, `lint`, `test`, `build`) ficam em
`.githooks.local/pre-commit` e `.githooks.local/pre-push` na raiz do consumidor.

Sempre que for solicitada uma revisão de conformidade com o harness, execute:
`powershell -ExecutionPolicy Bypass -File .harness/evals/run_evals.ps1`
(ou `python .harness/evals/run_evals.py` no Linux/macOS).

Todo repositório consumidor deve manter o workflow diário
`.github/workflows/update-harness.yml` (provisionado automaticamente pelo
`npx fg-harness init`) para atualizar `@full-gauge/harness` via Pull Request
após validar `typecheck`, `test` e `harness:eval`.

## Segurança operacional e Git

- Antes de alterar qualquer código, execute `git status --short` e preserve alterações locais preexistentes; nunca descarte ou sobrescreva trabalho existente sem autorização explícita.
- Trabalhe estritamente no escopo solicitado. Pare e peça orientação antes de alterar APIs, contratos ou banco de dados fora do escopo, resolver conflitos com risco de perda de dados, usar `force push` ou contornar proteções de branch.
- Não acesse bancos de dados, sites ou sistemas pelo navegador, nem leia, insira ou reutilize senhas e outras credenciais sem autorização explícita do usuário para o alvo e a finalidade. Acesso de leitura não autoriza alterações ou envios.
- Quando o usuário pedir apenas uma consulta ou diagnóstico, não altere arquivos.

## Repositório público (higiene do harness)

Este repositório é **público**. Nunca adicione regras de negócio específicas de produtos internos, nomes de sistemas/tabelas privadas, domínios corporativos reais ou credenciais neste harness. Regras específicas pertencem exclusivamente ao repositório consumidor.
