---
name: react-spa
description: Diretrizes para aplicações React SPA (Vite + TypeScript), organização por features, acesso HTTP separado da UI, estado e acessibilidade.
---

# React SPA

Siga `specs/frontend-react.md` do harness.

## Regras Principais

- Utilize React SPA puro (Vite + TypeScript) sem Next.js (`next/*`, `"use client"`, `"use server"`).
- Organize por capacidade de negócio em `src/features/<dominio>/` (`api/`, `components/`, `pages/`, `hooks/`).
- Nunca execute `fetch(` diretamente dentro de componentes `.tsx`; encapsule em `api/`.
- Não sincronize estado derivado via `useEffect(() => { setX(...) })`; derive durante o render.
- Trate explicitamente carregamento, vazio, erro e sessão expirada (`401`).
