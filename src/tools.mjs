import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  SERVICE_COMPONENTS,
  TICKETS,
  addBugReport,
} from './store.mjs';

const SEVERITIES = new Set(['low', 'medium', 'high', 'critical']);
const MAX_QUERY = 200;
const MAX_FIELD = 2000;

export const TOOL_DEFINITIONS = [
  {
    name: 'search_help_articles',
    description:
      'Search the TensorPass AI Connect help center. Use this for AI Wallet setup, MCP CORS or Streamable HTTP errors, site keys, mobile apps, and provider connections.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Words to search for, such as Safari, CORS, or site key.',
        },
        category: {
          type: 'string',
          description: 'Optional category: wallet, mcp, site-key, mobile, or accounts.',
        },
      },
      required: ['query'],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lookup_ticket',
    description:
      'Look up a sample support ticket by ticket id such as SUP-1042, or by the customer email address. Returns status, priority, environment, reproduction notes, and the latest update.',
    inputSchema: {
      type: 'object',
      properties: {
        ticket_id: {
          type: 'string',
          description: 'Ticket id, for example SUP-1042.',
        },
        email: {
          type: 'string',
          description: 'Customer email address used on the ticket.',
        },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'check_service_status',
    description:
      'Return the current status of AI Connect services: AI Wallet Extension, MCP Gateway, Site Key Registry, and Mobile Apps. Pass a component name or id to check one service.',
    inputSchema: {
      type: 'object',
      properties: {
        component: {
          type: 'string',
          description: 'Optional component name or id, such as Mobile Apps or mcp-gateway.',
        },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'create_bug_report',
    description:
      'Record a structured bug report for the Support Center. Returns a generated id such as BUG-2001 and a short summary. The report also appears in the live Logged Bug Reports panel.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Short title of the bug.' },
        steps_to_reproduce: { type: 'string', description: 'Steps that reproduce the problem.' },
        expected_behavior: { type: 'string', description: 'What should have happened.' },
        actual_behavior: { type: 'string', description: 'What actually happened.' },
        severity: {
          type: 'string',
          description: 'One of low, medium, high, or critical.',
        },
      },
      required: ['title', 'steps_to_reproduce', 'expected_behavior', 'actual_behavior', 'severity'],
    },
    annotations: { readOnlyHint: false },
  },
];

function asText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function fail(message) {
  return { ok: false, error: message };
}

function ok(data) {
  return { ok: true, data };
}

function normalize(value) {
  return asText(value).toLowerCase();
}

function tokenize(query) {
  return normalize(query)
    .split(/[^a-z0-9/]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length > 1);
}

function articleHaystack(article) {
  return [article.id, article.title, article.category, article.summary, article.body, ...(article.tags ?? [])]
    .join(' ')
    .toLowerCase();
}

function scoreArticle(article, tokens) {
  const haystack = articleHaystack(article);
  let score = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) {
      score += article.title.toLowerCase().includes(token) ? 3 : 1;
      if ((article.tags ?? []).some((tag) => tag.toLowerCase().includes(token))) {
        score += 2;
      }
    }
  }
  return score;
}

export function searchHelpArticles(args = {}) {
  const query = asText(args.query);
  if (!query) {
    return fail('query is required.');
  }
  if (query.length > MAX_QUERY) {
    return fail(`query must be ${MAX_QUERY} characters or fewer.`);
  }

  const category = asText(args.category);
  if (category && !HELP_CATEGORIES.some((item) => item.id === category)) {
    return fail(`Unknown category "${category}". Use wallet, mcp, site-key, mobile, or accounts.`);
  }

  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return fail('query must include at least one searchable word.');
  }

  const matches = HELP_ARTICLES.filter((article) => !category || article.category === category)
    .map((article) => ({ article, score: scoreArticle(article, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.article.id.localeCompare(right.article.id))
    .map(({ article, score }) => ({
      id: article.id,
      title: article.title,
      category: article.category,
      summary: article.summary,
      body: article.body,
      score,
    }));

  return ok({
    query,
    category: category || null,
    count: matches.length,
    articles: matches,
  });
}

function publicTicket(ticket) {
  return {
    id: ticket.id,
    email: ticket.email,
    subject: ticket.subject,
    status: ticket.status,
    priority: ticket.priority,
    environment: ticket.environment,
    reproduction: ticket.reproduction,
    notes: ticket.notes,
    latestUpdate: ticket.latestUpdate,
    updatedAt: ticket.updatedAt,
  };
}

export function lookupTicket(args = {}) {
  const ticketId = asText(args.ticket_id).toUpperCase();
  const email = normalize(args.email);

  if (!ticketId && !email) {
    return fail('Provide ticket_id, email, or both.');
  }

  let matches = TICKETS;
  if (ticketId) {
    matches = matches.filter((ticket) => ticket.id === ticketId);
  }
  if (email) {
    matches = matches.filter((ticket) => ticket.email.toLowerCase() === email);
  }

  if (matches.length === 0) {
    return fail(
      ticketId
        ? `No ticket found for ${ticketId}${email ? ` and ${email}` : ''}.`
        : `No ticket found for ${email}.`,
    );
  }

  return ok({
    count: matches.length,
    tickets: matches.map(publicTicket),
  });
}

function matchComponent(component) {
  const needle = normalize(component);
  return SERVICE_COMPONENTS.find((item) => {
    return item.id === needle || item.name.toLowerCase() === needle || item.name.toLowerCase().includes(needle);
  });
}

export function checkServiceStatus(args = {}) {
  const component = asText(args.component);
  const checkedAt = new Date().toISOString();

  if (component) {
    const match = matchComponent(component);
    if (!match) {
      return fail(
        `Unknown component "${component}". Use AI Wallet Extension, MCP Gateway, Site Key Registry, or Mobile Apps.`,
      );
    }
    return ok({
      checkedAt,
      overall: match.status,
      components: [{ ...match }],
    });
  }

  const overall = SERVICE_COMPONENTS.some((item) => item.status === 'maintenance')
    ? 'maintenance'
    : SERVICE_COMPONENTS.some((item) => item.status !== 'operational')
      ? 'degraded'
      : 'operational';

  return ok({
    checkedAt,
    overall,
    notice: SERVICE_COMPONENTS.find((item) => item.status === 'maintenance')?.summary ?? null,
    components: SERVICE_COMPONENTS.map((item) => ({ ...item })),
  });
}

function requireField(args, name) {
  const value = asText(args[name]);
  if (!value) {
    return { error: `${name} is required.` };
  }
  if (value.length > MAX_FIELD) {
    return { error: `${name} must be ${MAX_FIELD} characters or fewer.` };
  }
  return { value };
}

export function createBugReport(args = {}) {
  const title = requireField(args, 'title');
  const steps = requireField(args, 'steps_to_reproduce');
  const expected = requireField(args, 'expected_behavior');
  const actual = requireField(args, 'actual_behavior');
  const severity = normalize(args.severity);

  for (const field of [title, steps, expected, actual]) {
    if (field.error) {
      return fail(field.error);
    }
  }
  if (!SEVERITIES.has(severity)) {
    return fail('severity must be low, medium, high, or critical.');
  }

  const report = addBugReport({
    title: title.value,
    stepsToReproduce: steps.value,
    expectedBehavior: expected.value,
    actualBehavior: actual.value,
    severity,
  });

  return ok({
    id: report.id,
    summary: `${report.id}: ${report.title} (${report.severity})`,
    report,
  });
}

export function callTool(name, args = {}) {
  switch (name) {
    case 'search_help_articles':
      return searchHelpArticles(args);
    case 'lookup_ticket':
      return lookupTicket(args);
    case 'check_service_status':
      return checkServiceStatus(args);
    case 'create_bug_report':
      return createBugReport(args);
    default:
      return fail(`Unknown tool ${name}`);
  }
}
