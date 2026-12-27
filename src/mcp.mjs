import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { prepareMcp } from './cors.mjs';
import { TOOL_DEFINITIONS, callTool } from './tools.mjs';

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '';

export function createSupportMcpServer() {
  const server = new Server(
    { name: 'ai-connect-support-center', version: '1.0.0' },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOL_DEFINITIONS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = callTool(params.name, params.arguments ?? {});
    if (!result.ok) {
      return { isError: true, content: [{ type: 'text', text: result.error }] };
    }
    return { content: [{ type: 'text', text: JSON.stringify(result.data, null, 2) }] };
  });

  return server;
}

export async function handleMcp(request, response) {
  if (prepareMcp(request, response, ALLOWED_ORIGIN)) {
    return;
  }

  const server = createSupportMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  response.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response);
  } catch (error) {
    console.error('MCP request failed:', error);
    if (!response.headersSent) {
      response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' }).end(
        JSON.stringify({ error: 'MCP request failed' }),
      );
    }
  }
}
