// Sample Support Center data and the in-memory bug report log.
// Tickets, articles, and status notices are demo records, not live customer data.

export const HELP_CATEGORIES = [
  { id: 'wallet', label: 'AI Wallet setup' },
  { id: 'mcp', label: 'MCP and CORS' },
  { id: 'site-key', label: 'Site keys' },
  { id: 'mobile', label: 'Mobile apps' },
  { id: 'accounts', label: 'Account connections' },
];

export const HELP_ARTICLES = [
  {
    id: 'KB-101',
    title: 'Set up AI Wallet in Chrome, Edge, Brave, or Opera',
    category: 'wallet',
    tags: ['chrome', 'edge', 'brave', 'opera', 'extension', 'install', 'wallet'],
    summary: 'Install the AI Wallet extension, pin it, and connect a provider before the first chat.',
    body: [
      'Open the Chrome Web Store listing for AI Wallet and add the extension. Edge, Brave, and Opera use the same Chromium listing.',
      'Pin AI Wallet from the extensions menu so the approval window is easy to find.',
      'Open the wallet, connect ChatGPT, Claude, Gemini, Grok, OpenRouter, or an API key, then reload the Support Center.',
      'On the first question the wallet asks you to approve this site. Approve it, then send the question again if the chat was waiting.',
      'If the chat still says no wallet was found, confirm the extension is enabled for this site and that you are not in a private window that blocks extensions.',
    ].join(' '),
  },
  {
    id: 'KB-102',
    title: 'Set up AI Wallet in Firefox',
    category: 'wallet',
    tags: ['firefox', 'addon', 'extension', 'wallet', 'mozilla'],
    summary: 'Install AI Wallet from Firefox Add-ons and allow it on the Support Center origin.',
    body: [
      'Install AI Wallet from Firefox Add-ons, then open the add-on and connect an AI account.',
      'Firefox can disable extensions in private windows. Use a regular window for the first connection test.',
      'If the page cannot see the wallet, open the add-on permissions and allow it to run on this site.',
      'Reload the page after connecting. The chat header should name the account that will answer.',
    ].join(' '),
  },
  {
    id: 'KB-103',
    title: 'Set up AI Wallet in Safari with the TensorPass app',
    category: 'wallet',
    tags: ['safari', 'ios', 'ipad', 'iphone', 'tensorpass', 'wallet', 'app'],
    summary: 'On iPhone and iPad, AI Wallet comes with the TensorPass app and must be enabled for Safari.',
    body: [
      'Install TensorPass from the App Store. Version 0.2.0 or later is required for the current Safari extension.',
      'Open the TensorPass app, connect an AI account, then enable the AI Wallet extension in Settings, Apps, Safari, Extensions.',
      'Allow the extension on this website. Safari may ask again after an app update.',
      'If the chat still cannot see the wallet, open the Support Center in Safari itself or in the TensorPass app browser, not inside another app preview frame.',
    ].join(' '),
  },
  {
    id: 'KB-104',
    title: 'Debug MCP endpoint CORS and Streamable HTTP errors',
    category: 'mcp',
    tags: ['cors', 'mcp', 'streamable', 'http', '/api/mcp', 'preflight', '405', 'origin'],
    summary: 'The chat calls /api/mcp from the browser. Same-origin pages need no extra CORS, but a wrong method or origin still fails.',
    body: [
      'AI Connect reads tools from the MCP server named in the chat mcp attribute. This demo serves that server at /api/mcp on the same origin as the page.',
      'A browser on the same origin can POST JSON-RPC to /api/mcp with no CORS headers. A page on another origin needs Access-Control-Allow-Origin for that origin.',
      'Streamable HTTP uses POST. GET and DELETE on a stateless server return 405 Method Not Allowed. That 405 on GET is expected and is not a CORS failure.',
      'A preflight OPTIONS request must succeed before the POST. If the console shows a CORS error, check that OPTIONS returns 204 and that the POST is not blocked by a 403 origin check.',
      'Send Content-Type application/json and Accept application/json, text/event-stream. A missing Accept header can make some MCP clients reject the response.',
      'If tools never load, POST an initialize request and then tools/list. A JSON-RPC parse error usually means the body was empty or was not valid JSON.',
    ].join(' '),
  },
  {
    id: 'KB-105',
    title: 'Add a TensorPass site key',
    category: 'site-key',
    tags: ['site-key', 'tpk', 'site key', 'free answers', 'explore', 'domain'],
    summary: 'A public tpk_ site key turns on free answers, TensorPass sign-in, Explore, and the connector.',
    body: [
      'Create a key with npx @tensorpass/aiconnect site-key your-domain.example after signing in to TensorPass.',
      'The key is public and starts with tpk_. Put it in TENSORPASS_SITE_KEY so the page can add data-site-key on the AI Connect script tag.',
      'When TENSORPASS_SITE_KEY is unset, omit the attribute. Do not ship a dummy key.',
      'The key works on https://your-domain.example and on http://localhost or http://127.0.0.1 at any port.',
      'Without a key, visitors can still connect AI Wallet or sign in with OpenRouter. Free answers and Sign in with TensorPass stay off.',
    ].join(' '),
  },
  {
    id: 'KB-106',
    title: 'Troubleshoot the TensorPass app on iOS',
    category: 'mobile',
    tags: ['ios', 'iphone', 'ipad', 'app store', 'safari', 'tensorpass', 'mobile'],
    summary: 'Most iOS chat failures come from a disabled Safari extension, an old app build, or a framed preview.',
    body: [
      'Update TensorPass from the App Store. Builds before 0.2.0 do not include the current Safari wallet.',
      'Open the app once after updating so it can refresh the extension. Then reopen Safari.',
      'In Settings, confirm AI Wallet is enabled for Safari and allowed for this website.',
      'If you opened this Support Center inside another app or an editor preview, open it in its own Safari tab. AI Wallet does not run inside a foreign iframe.',
      'If the wallet opens but no account is connected, connect ChatGPT, Claude, Gemini, or OpenRouter in the TensorPass app, then return to the page.',
    ].join(' '),
  },
  {
    id: 'KB-107',
    title: 'Troubleshoot the TensorPass app on Android',
    category: 'mobile',
    tags: ['android', 'chrome', 'play', 'tensorpass', 'mobile', 'use tensorpass'],
    summary: 'On Android, Chrome reaches AI Wallet through the TensorPass app and the Use TensorPass prompt.',
    body: [
      'Install TensorPass from Google Play. Version 0.2.1 or later is the current Android release.',
      'Open the app, connect an AI account, and leave the app installed. Chrome cannot complete the wallet handshake if the app is missing.',
      'When the chat asks to connect, choose Use TensorPass. If that prompt never appears, update Chrome and disable battery restrictions for TensorPass.',
      'If the page says no wallet was found, switch back to the browser tab after approving the site in the app.',
    ].join(' '),
  },
  {
    id: 'KB-108',
    title: 'Connect ChatGPT, Claude, Gemini, or OpenRouter',
    category: 'accounts',
    tags: ['chatgpt', 'claude', 'gemini', 'openrouter', 'provider', 'account', 'connect'],
    summary: 'The visitor pays with their own provider account. The Support Center never stores those credentials.',
    body: [
      'Open AI Wallet and connect the provider you want to use. ChatGPT, Claude, Gemini, Grok, and OpenRouter are supported.',
      'If a provider sign-in fails, disconnect that provider in the wallet, sign in again, and reload the page.',
      'OpenRouter is the usual path when the wallet extension is not available. Sign in from the chat connect window.',
      'A visitor with neither the wallet nor a signed-in account can use free answers only when this site has a TensorPass site key.',
      'The Support Center MCP tools run on this server. The model that decides to call those tools runs on the visitor account.',
    ].join(' '),
  },
];

export const TICKETS = [
  {
    id: 'SUP-1042',
    email: 'maya.chen@examplecorp.com',
    subject: 'Safari chat cannot see AI Wallet after the TensorPass update',
    status: 'open',
    priority: 'high',
    environment: {
      browser: 'Safari 18',
      os: 'iOS 18.2',
      app: 'TensorPass 0.2.0',
      wallet: 'Safari extension enabled',
    },
    reproduction: [
      'Update TensorPass from the App Store.',
      'Open the Support Center in Safari on iPhone.',
      'Ask the chat to check service status.',
    ],
    notes: 'The wallet extension stayed disabled after the update. Settings still showed TensorPass installed, but Safari had no AI Wallet toggle until the app was opened once.',
    latestUpdate: 'Asked the customer to open TensorPass, re-enable the Safari extension, and retry in a top-level Safari tab. Waiting on confirmation.',
    updatedAt: '2026-12-21T16:40:00Z',
  },
  {
    id: 'SUP-1043',
    email: 'jonas.alvi@northwind.dev',
    subject: 'CORS error when the preview iframe calls /api/mcp',
    status: 'pending',
    priority: 'medium',
    environment: {
      browser: 'Chrome 131',
      os: 'macOS 15.2',
      app: 'Editor preview iframe',
      wallet: 'AI Wallet 1.4.2',
    },
    reproduction: [
      'Open the Support Center inside the editor preview frame.',
      'Send a question that needs a tool call.',
      'Watch the console for a blocked POST to /api/mcp.',
    ],
    notes: 'The preview host is a different origin from the MCP server. The browser sent a preflight, and the framed page also could not reach AI Wallet.',
    latestUpdate: 'Explained that same-origin /api/mcp needs no CORS, and that the wallet only works on a top-level page. Customer will retest from the published URL.',
    updatedAt: '2026-12-21T18:05:00Z',
  },
  {
    id: 'SUP-1044',
    email: 'priya.nair@lumenlabs.io',
    subject: 'Free answers never appear for visitors without AI Wallet',
    status: 'open',
    priority: 'medium',
    environment: {
      browser: 'Firefox 133',
      os: 'Windows 11',
      app: 'No wallet installed',
      wallet: 'Not installed',
    },
    reproduction: [
      'Open the site in Firefox with no AI Wallet add-on.',
      'Ask the chat a question without signing in.',
      'Look for the free answer allowance.',
    ],
    notes: 'The page loaded the AI Connect script with no data-site-key. Free answers and Sign in with TensorPass stay off until a public tpk_ key is present.',
    latestUpdate: 'Shared the site-key command and asked the owner to set TENSORPASS_SITE_KEY, then omit the attribute only when the variable is unset.',
    updatedAt: '2026-12-22T09:12:00Z',
  },
  {
    id: 'SUP-1045',
    email: 'leo.martin@brightpath.co',
    subject: 'OpenRouter reconnect fails after switching from Claude',
    status: 'resolved',
    priority: 'low',
    environment: {
      browser: 'Chrome 131',
      os: 'Windows 11',
      app: 'AI Wallet 1.4.2',
      wallet: 'OpenRouter signed in',
    },
    reproduction: [
      'Connect Claude in AI Wallet and ask one question.',
      'Disconnect Claude and sign in with OpenRouter.',
      'Ask the chat to look up ticket SUP-1042.',
    ],
    notes: 'The chat kept the previous provider session until the page was reloaded. After reload, OpenRouter answered and the ticket lookup tool ran.',
    latestUpdate: 'Resolved after the customer reloaded the page and approved the site again in the wallet. No server change was required.',
    updatedAt: '2026-12-20T14:22:00Z',
  },
];

export const SERVICE_COMPONENTS = [
  {
    id: 'ai-wallet-extension',
    name: 'AI Wallet Extension',
    status: 'operational',
    summary: 'Chrome and Firefox extensions are accepting connections.',
  },
  {
    id: 'mcp-gateway',
    name: 'MCP Gateway',
    status: 'operational',
    summary: 'Streamable HTTP tool calls to site MCP servers are succeeding.',
  },
  {
    id: 'site-key-registry',
    name: 'Site Key Registry',
    status: 'operational',
    summary: 'Public tpk_ keys can be created and read.',
  },
  {
    id: 'mobile-apps',
    name: 'Mobile Apps',
    status: 'maintenance',
    summary: 'Minor notice: scheduled maintenance for iOS push delivery until 18:00 UTC. Safari chat still works after the wallet is enabled.',
  },
];

const MAX_BUG_REPORTS = 100;
let bugReports = [];
let nextBugNumber = 2001;

export function resetBugReports() {
  bugReports = [];
  nextBugNumber = 2001;
}

export function listBugReports() {
  return bugReports.map((report) => ({ ...report }));
}

export function addBugReport(report) {
  const stored = {
    id: `BUG-${nextBugNumber}`,
    createdAt: new Date().toISOString(),
    ...report,
  };
  nextBugNumber += 1;
  bugReports = [stored, ...bugReports].slice(0, MAX_BUG_REPORTS);
  return { ...stored };
}

export function getOverview() {
  return {
    generatedAt: new Date().toISOString(),
    tickets: TICKETS.map((ticket) => ({
      id: ticket.id,
      email: ticket.email,
      subject: ticket.subject,
      status: ticket.status,
      priority: ticket.priority,
      latestUpdate: ticket.latestUpdate,
      updatedAt: ticket.updatedAt,
    })),
    categories: HELP_CATEGORIES.map((category) => ({
      ...category,
      articleCount: HELP_ARTICLES.filter((article) => article.category === category.id).length,
    })),
    articles: HELP_ARTICLES.map((article) => ({
      id: article.id,
      title: article.title,
      category: article.category,
      summary: article.summary,
    })),
    services: SERVICE_COMPONENTS.map((component) => ({ ...component })),
    bugReports: listBugReports(),
  };
}
