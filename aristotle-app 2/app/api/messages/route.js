import Anthropic from "@anthropic-ai/sdk";

// Run on the Node runtime so the SDK works as expected.
export const runtime = "nodejs";

/*
  This route is the whole point of operationalizing.

  In the Claude.ai artifact sandbox, the browser could call Anthropic with no key.
  That does not work in a real app, and you never want a key in the browser.

  So the browser calls THIS route. The route holds the key in an env var,
  adds the auth, and forwards the request to Anthropic. The key never leaves
  the server.
*/

const apiKey = process.env.ANTHROPIC_API_KEY;
const client = apiKey ? new Anthropic({ apiKey }) : null;

export async function POST(req) {
  if (!client) {
    return Response.json(
      { error: "Missing ANTHROPIC_API_KEY on the server. Add it to .env.local and restart." },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request body." }, { status: 400 });
  }

  const {
    model = "claude-sonnet-4-6",
    max_tokens = 1000,
    messages = [],
  } = body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "messages must be a non-empty array." }, { status: 400 });
  }

  try {
    // The SDK auto-sends the anthropic-version header.
    const message = await client.messages.create({ model, max_tokens, messages });
    // Shape matches what the front end expects: { content: [{ type, text }, ...] }
    return Response.json(message);
  } catch (e) {
    const status = e?.status || 500;
    return Response.json({ error: e?.message || "Upstream error from Anthropic." }, { status });
  }
}
