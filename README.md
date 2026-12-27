# AI Connect Support Center

A working TensorPass AI Connect demo for a Support Specialist walkthrough. The page embeds an AI chat that answers on each visitor's own AI account. This Node.js server hosts the Support Center UI and a stateless Streamable HTTP MCP server at `/api/mcp`.

The tickets, help articles, and status notices in this demo are sample records.

## What the demo shows

- A visitor opens the Support Center and connects AI Wallet or OpenRouter.
- The chat reads tools from `/api/mcp` and calls them while answering.
- The sidebar shows sample tickets, knowledge base categories, live service status, and bug reports logged during the visit.

## Architecture

1. `server.mjs` serves the web UI, `/api/overview`, and `/api/mcp`.
2. The page loads `@tensorpass/aiconnect-elements` and renders:

```html
<aiconnect-chat variant="inline" mcp="/api/mcp" heading="AI Connect Support" credit ...></aiconnect-chat>
```

3. `/api/mcp` uses `@modelcontextprotocol/sdk` with `Server` and `StreamableHTTPServerTransport`. Each request gets its own server and transport, and `sessionIdGenerator` is `undefined`.
4. Four MCP tools back the chat:
   - `search_help_articles(query, category?)`
   - `lookup_ticket(ticket_id?, email?)`
   - `check_service_status(component?)`
   - `create_bug_report(title, steps_to_reproduce, expected_behavior, actual_behavior, severity)`
5. Logged bug reports stay in memory and appear in the sidebar through `/api/overview`.

If `TENSORPASS_SITE_KEY` is set to a public `tpk_` key, the server adds `data-site-key` to the AI Connect script tag. If the variable is unset, the attribute is omitted.

## Local setup

```bash
npm install
npm start
```

Then open [http://127.0.0.1:3847](http://127.0.0.1:3847).

Run the automated tests with:

```bash
npm test
```

The tests cover all four MCP tools and an end-to-end HTTP check of `tools/list` and `tools/call` against `/api/mcp`.

## Add a TensorPass site key

A site key is public. It turns on free answers, Sign in with TensorPass, Explore, and the TensorPass connector.

```bash
npx @tensorpass/aiconnect site-key your-domain.example
```

Then start the server with the key in the environment:

```bash
TENSORPASS_SITE_KEY=tpk_your_public_key npm start
```

The key works on `https://your-domain.example` and on `http://localhost` or `http://127.0.0.1` at any port. Do not invent a dummy key when the variable is unset.

## Example prompts

- Check ticket SUP-1042
- Look up tickets for priya.nair@lumenlabs.io
- Why is `/api/mcp` returning a CORS error?
- How do I set up AI Wallet in Safari?
- What is the current service status?
- Is the Mobile Apps component under maintenance?
- Log a Safari bug report: AI Wallet does not appear after the TensorPass update

## Try the chat

Install [AI Wallet for Chrome](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge) or [Firefox](https://addons.mozilla.org/en-US/firefox/addon/ai-wallet/), or use the [TensorPass app](https://apps.apple.com/app/tensorpass/id6840627315) on iPhone and iPad. Connect an AI account, then ask one of the example prompts. If the page is inside an iframe, open it in its own tab so the wallet can reach it.
