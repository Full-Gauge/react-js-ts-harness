# Especificação do Frontend React SPA

## Organização

- Utilize **React + TypeScript + Vite** como SPA puro (sem Next.js / Server Components / `"use client"`).
- Organize por capacidade de negócio em `src/features/<dominio>/`:
  - `api/` — cliente HTTP tipado (nunca `fetch` direto dentro de componentes `.tsx`).
  - `components/` — componentes visuais puros e acessíveis.
  - `pages/` — composição de tela e estados de carregamento/erro/vazio.
  - `hooks/` — hooks de dados (`@tanstack/react-query`) e estado local mínimo.

## Estado e integração HTTP

- Não use `useEffect` para sincronizar estado derivado que pode ser calculado durante o render.
- Centralize o tratamento de sessão expirada (`401`) e erros estruturados (`ProblemDetails` / `{ ok: false, message }`) no cliente HTTP.
- Nunca armazene segredos ou tokens sensíveis em `localStorage` quando houver suporte a cookie `HttpOnly`.

## Acessibilidade e qualidade

- Utilize HTML semântico, labels em formulários, foco visível e contraste adequado.
- Valide `typecheck`, `lint`, testes (`vitest`) e `build` antes do push.
