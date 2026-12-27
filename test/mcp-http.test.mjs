import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createSupportServer, renderIndexHtml } from '../server.mjs';
import { resetBugReports } from '../src/store.mjs';

async function readMcpBody(response) {
  const text = await response.text();
  const type = response.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    return JSON.parse(text);
  }
  const payloads = text
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  assert.ok(payloads.length > 0, `Expected an MCP JSON or SSE body, got: ${text}`);
  return JSON.parse(payloads.at(-1));
}

async function mcpRequest(baseUrl, body) {
  const response = await fetch(`${baseUrl}/api/mcp`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify(body),
  });
  return { response, payload: await readMcpBody(response) };
}

describe('Support Center HTTP server', () => {
  let server;
  let baseUrl;

  before(async () => {
    resetBugReports();
    server = createSupportServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  });

  it('serves the Support Center page without a dummy site key', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /AI Connect Support Center/);
    assert.match(html, /aiconnect-chat/);
    assert.match(html, /mcp="\/api\/mcp"/);
    assert.doesNotMatch(html, /data-site-key=/);
    assert.doesNotMatch(html, /tpk_dummy/);
  });

  it('adds data-site-key only when a real key is provided', () => {
    const withKey = renderIndexHtml('<!-- AICONNECT_SCRIPT -->', 'tpk_demoKey_123');
    const withoutKey = renderIndexHtml('<!-- AICONNECT_SCRIPT -->', '');
    assert.match(withKey, /data-site-key="tpk_demoKey_123"/);
    assert.doesNotMatch(withoutKey, /data-site-key=/);
  });

  it('returns live overview data for the sidebar', async () => {
    const response = await fetch(`${baseUrl}/api/overview`);
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.tickets.length, 4);
    assert.ok(data.services.some((service) => service.status === 'maintenance'));
    assert.ok(Array.isArray(data.bugReports));
  });

  it('returns 405 for GET /api/mcp', async () => {
    const response = await fetch(`${baseUrl}/api/mcp`);
    assert.equal(response.status, 405);
  });

  it('lists and calls MCP tools over Streamable HTTP', async () => {
    const initialized = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'support-center-test', version: '1.0.0' },
      },
    });
    assert.equal(initialized.response.status, 200);
    assert.equal(initialized.payload.result.serverInfo.name, 'ai-connect-support-center');

    const listed = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {},
    });
    assert.equal(listed.response.status, 200);
    const names = listed.payload.result.tools.map((tool) => tool.name).sort();
    assert.deepEqual(names, [
      'check_service_status',
      'create_bug_report',
      'lookup_ticket',
      'search_help_articles',
    ]);

    const ticket = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'lookup_ticket', arguments: { ticket_id: 'SUP-1042' } },
    });
    assert.equal(ticket.payload.result.isError, undefined);
    assert.match(ticket.payload.result.content[0].text, /SUP-1042/);

    const search = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'search_help_articles', arguments: { query: 'site key' } },
    });
    assert.match(search.payload.result.content[0].text, /KB-105/);

    const status = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'check_service_status', arguments: {} },
    });
    assert.match(status.payload.result.content[0].text, /Mobile Apps/);

    const created = await mcpRequest(baseUrl, {
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: {
        name: 'create_bug_report',
        arguments: {
          title: 'Safari wallet missing',
          steps_to_reproduce: 'Open Safari after updating TensorPass.',
          expected_behavior: 'The chat sees AI Wallet.',
          actual_behavior: 'The chat says no wallet was found.',
          severity: 'high',
        },
      },
    });
    assert.match(created.payload.result.content[0].text, /BUG-2001/);

    const overview = await fetch(`${baseUrl}/api/overview`);
    const data = await overview.json();
    assert.equal(data.bugReports[0].id, 'BUG-2001');
  });
});
