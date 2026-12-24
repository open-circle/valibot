import { describe, expect, it } from 'vitest';
import type { Env } from './index';
import { handleMcpRequest } from './mcp';

const env = {} as Env;

const post = (body: unknown) =>
  new Request('https://valibot.dev/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('MCP tools', () => {
  it('exposes strict input schemas and read-only annotations', async () => {
    const response = await handleMcpRequest(
      post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      env
    );
    const data = (await response.json()) as {
      result: {
        tools: {
          name: string;
          inputSchema: Record<string, unknown>;
          annotations: Record<string, unknown>;
        }[];
      };
    };
    expect(data.result.tools).toHaveLength(3);
    for (const tool of data.result.tools) {
      expect(tool.inputSchema).toMatchObject({ additionalProperties: false });
      expect(tool.annotations).toEqual({
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
    }
  });

  it('rejects arguments with undeclared properties', async () => {
    const response = await handleMcpRequest(
      post({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'search_docs',
          arguments: { query: 'pipe', extra: true },
        },
      }),
      env
    );
    const data = (await response.json()) as {
      error: { code: number; message: string };
    };
    expect(data.error.code).toBe(-32602);
    expect(data.error.message).toContain('Invalid arguments for search_docs');
  });
});
