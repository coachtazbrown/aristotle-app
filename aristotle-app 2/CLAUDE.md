# CLAUDE.md

This file tells Claude Code how to work in this repo. Read it first.

## What this project is

Two builds from the Aristotle Blueprint, running as one Next.js app.

- `/system` is the product you install for a client. Six AI employees in one machine.
- `/operator` is the business you run around it. Pricing, lead economics, acquisition SOP, a live pitch writer, and exit math.
- `/` is a simple landing page that links to both.

## The one rule that matters most

The API key lives on the server. It never goes to the browser.

- The browser calls `POST /api/messages`.
- That route (`app/api/messages/route.js`) reads `ANTHROPIC_API_KEY` from the environment and forwards the request to Anthropic using the official SDK.
- Never put the key in a client component. Never call `api.anthropic.com` directly from the browser. Never prefix the key with `NEXT_PUBLIC_`.

If you add a new AI feature, route it through `/api/messages` the same way.

## Stack

- Next.js 14, App Router
- React 18
- Tailwind CSS 3 for styling
- `@anthropic-ai/sdk` for the server call
- `lucide-react` for icons

## Layout

```
app/
  layout.jsx            root layout, loads globals.css
  globals.css           tailwind directives
  page.jsx              landing
  system/page.jsx       renders components/AristotleSystem
  operator/page.jsx     renders components/OperatorConsole
  api/messages/route.js the server proxy, holds the key
components/
  AristotleSystem.jsx   build one, client component
  OperatorConsole.jsx   build two, client component
```

## Conventions

- The two big components are client components. They start with `"use client";`. Keep it that way.
- The model string is `claude-sonnet-4-6`. Change it in one place: the route handler default and the `MODEL` constant in each component.
- Numbers from the source deck (cost per lead, exit multiples) are labeled as from the deck. Do not relabel invented numbers as facts.
- Keep the human in the loop note in any feature that drafts outreach or makes a recommendation.

## Writing style for any copy you generate

- Human voice. Short sentences. No buzzwords.
- Never use an em dash anywhere, in code comments or UI copy.
- Chunk the text. Make it scannable.

## How to run

```
npm install
cp .env.example .env.local   # then paste a real key into .env.local
npm run dev
```

Open http://localhost:3000

## How to verify before you ship

```
npm run build
```

The build does not need an API key. It only compiles. The key is needed at runtime, when a feature actually calls Claude.
