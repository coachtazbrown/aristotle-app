# The Aristotle Build

Two working pieces from the Aristotle Blueprint, running as one Next.js app.

- The System. The product you install for a client. Six AI employees in one machine.
- The Operator's Console. The business you run around it. Pricing, lead economics, acquisition SOP, a live pitch writer, and exit math.

The big change from the original artifacts: the API key now lives on the server. The browser never sees it.

---

## What you need first

- Node.js 18 or newer. Check with `node --version`.
- An Anthropic API key. Get one at https://console.anthropic.com

---

## Run it locally

Three steps.

```
npm install
cp .env.example .env.local
npm run dev
```

Then open `.env.local` and paste your real key:

```
ANTHROPIC_API_KEY=sk-ant-your-real-key
```

Restart the dev server if it was already running. Open http://localhost:3000

You will see the landing page. Click into the System or the Console.

---

## Develop it with Claude Code

Claude Code is the terminal agent. It reads `CLAUDE.md` and works inside this repo.

Install it once, with Node 18+ already in place:

```
npm install -g @anthropic-ai/claude-code
```

Prefer no Node for the tool itself? Use the native installer instead.

```
# macOS or Linux
curl -fsSL https://claude.ai/install.sh | bash

# Windows PowerShell
irm https://claude.ai/install.ps1 | iex
```

Then start it inside the project folder:

```
cd aristotle-app
claude
```

The first run walks you through sign in. After that, just talk to it. Examples:

- "Add a seventh employee to the system that writes follow up emails."
- "Add a CSV export button to the Operator pricing builder."
- "Change the model to claude-opus-4-8 everywhere."

Claude Code already knows the rules because they are in `CLAUDE.md`. The key one: every AI call goes through `/api/messages`, never straight from the browser.

---

## Ship it to the web

This deploys cleanly to Vercel.

1. Push this folder to a Git repo.
2. Import the repo at https://vercel.com/new
3. In the project settings, add an environment variable. Name it `ANTHROPIC_API_KEY`. Paste your key as the value.
4. Deploy.

Do not commit `.env.local`. The `.gitignore` already blocks it.

---

## How the AI calls work

```
Browser (a component)
   |
   |  POST /api/messages   { model, max_tokens, messages }
   v
app/api/messages/route.js   reads ANTHROPIC_API_KEY, calls Anthropic
   |
   v
Anthropic API   returns { content: [ { type: "text", text } ] }
```

The front end filters the content blocks for text and renders them. The key stays on the server the whole time.

---

## Project map

```
app/
  layout.jsx            root layout
  globals.css           tailwind setup
  page.jsx              landing page
  system/page.jsx       the System
  operator/page.jsx     the Operator's Console
  api/messages/route.js the server proxy that holds the key
components/
  AristotleSystem.jsx   build one
  OperatorConsole.jsx   build two
CLAUDE.md               rules for Claude Code
.env.example            copy to .env.local and add your key
```

---

MASTER THE BLUEPRINT. LEARN THE SALES. BUILD THE ASSET.
