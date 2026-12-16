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

## Estilos, ícones e animações

- Reutilize `*.module.css` existentes antes de criar novos; evite acumular estilos específicos de componentes em folhas globais (ex.: `App.css`).
- Padronize ícones em uma biblioteca dedicada (ex.: `lucide-react`); evite emojis, símbolos Unicode ou SVGs manuais para controles de UI (logos e favicons permanecem como assets próprios).
- Mantenha animações simples em CSS (hover, spinner, transições básicas). Se utilizar biblioteca de motion para transições de layout complexas, carregue recursos sob demanda (ex.: `LazyMotion`), respeite `prefers-reduced-motion` (`useReducedMotion`) e nunca anime individualmente linhas de listas grandes.
- Mantenha ritmo visual e espaçamento consistentes (`gap` para itens no mesmo bloco, `margin` para separar blocos ou seções independentes).
- Quando uma regra de negócio limitar ou bloquear uma ação, torne a restrição explícita na UI.

## Acessibilidade e qualidade

- Utilize HTML semântico, labels em formulários, foco visível e contraste adequado.
- Valide `typecheck`, `lint`, testes (`vitest`) e `build` antes do push.
