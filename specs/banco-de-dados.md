# Especificação de Banco de Dados

## Isolamento por projeto (banco compartilhado)

Quando múltiplos projetos compartilham a mesma instância/banco de dados, **todo
projeto deve isolar seus objetos** desde a primeira migration:

- **Preferência por schema dedicado** (ex.: `meu_projeto.users`, quando o SGBD
  suportar schemas como PostgreSQL / SQL Server).
- **Prefixo único e consistente** (ex.: `meu_projeto_users`, quando o banco não
  suportar schemas ou quando a estratégia adotada no banco for prefixo).
- Aplique o mesmo schema ou prefixo a **todos** os objetos do projeto: tabelas,
  views, funções, triggers, índices, enums/types e sequences.
- Registre o schema ou prefixo escolhido nas decisões do projeto (`AGENTS.md`
  da raiz do consumidor ou `specs/decisions/`) antes de criar a primeira tabela.
- Nunca crie tabelas genéricas sem isolamento no schema padrão (`public`/`dbo`)
  e nunca leia ou modifique objetos de outro projeto sem contrato explícito
  documentado.

## Migrations e evolução de schema

- Toda alteração de estrutura deve ser versionada em migrations reproduzíveis e
  revisadas em Pull Request (evite mudanças manuais sem rastreabilidade).
- Mudanças destrutivas (`DROP TABLE`, `DROP COLUMN`, troca incompatível de tipo
  ou remoção de constraint em produção) exigem aprovação explícita e estratégia
  segura (ex.: *expand-and-contract*).
- Nunca remova ou renomeie colunas/campos sem rastrear todos os consumidores
  (queries, serviços, jobs e payloads) antes da alteração.

## Queries, integridade e performance

- Todo acesso ao banco deve residir em `infrastructure/` (nunca em `domain/` ou
  em componentes de frontend).
- Utilize sempre queries parametrizadas / *prepared statements* — nunca
  concatene entrada de usuário ou dados externos em SQL.
- Prefira seleção explícita de colunas (`SELECT id, name`) em vez de `SELECT *`
  em rotas e consultas de produção.
- Garanta integridade no próprio banco: chaves primárias, chaves estrangeiras,
  constraints (`NOT NULL`, `UNIQUE`, `CHECK`) e índices alinhados aos filtros e
  ordenações reais.
- Use transações para operações multi-etapa que precisem de atomicidade.

## Segurança e observabilidade

- Aplique o princípio do menor privilégio: credenciais e permissões restritas ao
  schema/prefixo do projeto, fornecidas exclusivamente via variáveis de ambiente
  ou secrets.
- Quando o banco suportar políticas por linha (ex.: RLS em PostgreSQL), habilite
  e valide o isolamento por usuário/tenant com testes automatizados.
- Nunca exponha queries SQL, nomes internos de constraints ou stack traces do
  banco em respostas HTTP ou logs acessíveis ao cliente.
