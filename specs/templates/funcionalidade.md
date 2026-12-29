# <Nome da funcionalidade>

Status: proposta | em desenvolvimento | entregue

## Objetivo e escopo

- Usuário ou sistema atendido:
- Problema e resultado esperado:
- Incluído nesta entrega:
- Fora do escopo:

## Domínio e regras

- Bounded context e termos do negócio:
- Regras e invariantes numeradas:
- Permissões e restrições:
- Edge cases e caminhos de falha (duplicidade, concorrência, ausência de dados, indisponibilidade):

## Contrato da API

Informe rota, verbo, autenticação/autorização, payload e códigos HTTP.

## Comportamento da interface

- Fluxo e estados (carregamento, vazio, sucesso, erro) ou "Não aplicável".

## Critérios de aceite

```text
CA-01
Dado <estado inicial e permissão>
Quando <ação e dados de entrada>
Então <resultado observável>
```

## Validação e entrega

| Critério ou regra | Cenário de teste | Nível de teste |
| --- | --- | --- |
| CA-01 | <resultado esperado> | unitário / integração / navegador |

- Comandos de validação: `npm run typecheck`, `npm test`, `npm run build`
