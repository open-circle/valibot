/**
 * Stateless MCP server (Model Context Protocol) that provides tools to
 * search and read our documentation. Implements the Streamable HTTP
 * transport with plain JSON responses and validates all tool inputs with
 * Valibot itself.
 *
 * It serves modern clients, which send the protocol version and their
 * capabilities with every request, as well as legacy clients, which
 * negotiate the protocol version with an `initialize` handshake.
 *
 * https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
 * https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning
 */
import { toJsonSchema } from '@valibot/to-json-schema';
import * as v from 'valibot';
import {
  AREA_TITLES,
  DOC_AREAS,
  type DocArea,
  getDocUrls,
  type SearchEntry,
} from './docs';
import type { Env } from './index';
import {
  CAPABILITIES,
  INSTRUCTIONS,
  LATEST_LEGACY_VERSION,
  LEGACY_VERSIONS,
  MODERN_VERSIONS,
  SERVER_INFO,
  SUPPORTED_VERSIONS,
} from './mcp-info';

// Valibot schemas of the arguments of our tools
const SearchDocsSchema = v.object({
  query: v.pipe(v.string(), v.trim(), v.minLength(2), v.maxLength(200)),
  area: v.optional(v.picklist(DOC_AREAS)),
  limit: v.optional(
    v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(20)),
    5
  ),
});
const GetDocSchema = v.object({
  path: v.pipe(v.string(), v.trim(), v.nonEmpty(), v.maxLength(200)),
});
const ListDocsSchema = v.object({
  area: v.optional(v.picklist(DOC_AREAS)),
});

/**
 * Converts a Valibot schema to a JSON Schema without the `$schema` key, as
 * some MCP clients are strict about the schema format of tool inputs.
 *
 * @param schema The Valibot schema to convert.
 *
 * @returns A JSON Schema object.
 */
function toInputSchema(schema: v.GenericSchema): Record<string, unknown> {
  // Ignore the `trim` transformation as it cannot be converted to JSON
  // Schema but still runs when the arguments are validated with Valibot.
  // Warn instead of throwing for other unconvertible actions so that a
  // future addition cannot crash the entire Worker at module load.
  const jsonSchema: Record<string, unknown> = {
    ...toJsonSchema(schema, { errorMode: 'warn', ignoreActions: ['trim'] }),
  };
  delete jsonSchema.$schema;
  return jsonSchema;
}

// Definitions of our tools with input schemas derived from Valibot schemas
const TOOL_DEFINITIONS = [
  {
    name: 'search_docs',
    title: 'Search documentation',
    description:
      'Searches the Valibot documentation (guides, API reference and blog posts) and returns the most relevant pages with links to their Markdown version. Best for finding the right schema, method or action by name or topic.',
    inputSchema: toInputSchema(SearchDocsSchema),
  },
  {
    name: 'get_doc',
    title: 'Read documentation page',
    description:
      'Reads a documentation page or blog post and returns its full content as Markdown. Accepts paths like "api/string", "guides/quick-start" and "blog/valibot-v1-the-1-kb-schema-library" or a bare API name like "minLength".',
    inputSchema: toInputSchema(GetDocSchema),
  },
  {
    name: 'list_docs',
    title: 'List documentation pages',
    description:
      'Lists all documentation pages and blog posts grouped by area and category. Useful to get an overview of the available guides, API reference pages and blog posts.',
    inputSchema: toInputSchema(ListDocsSchema),
  },
];

/**
 * A search entry with precomputed lowercase fields to avoid re-computing
 * them on every search.
 */
interface IndexedEntry extends SearchEntry {
  lower: {
    name: string;
    title: string;
    description: string;
    excerpt: string;
    headings: string[];
  };
}

// Cache search index in isolate memory to only fetch it once
let searchIndexPromise: Promise<IndexedEntry[]> | undefined;

/**
 * Returns the search index of our documentation pages.
 *
 * @param env The environment of the Worker.
 * @param requestUrl The URL of the incoming request.
 *
 * @returns The search index.
 */
function getSearchIndex(env: Env, requestUrl: string): Promise<IndexedEntry[]> {
  if (!searchIndexPromise) {
    searchIndexPromise = (async () => {
      const response = await env.ASSETS.fetch(
        new URL('/search-index.json', requestUrl).href
      );
      if (!response.ok) {
        throw new Error('Search index is not available');
      }
      const entries = (await response.json()) as SearchEntry[];
      return entries.map((entry) => ({
        ...entry,
        lower: {
          name: entry.name.toLowerCase(),
          title: entry.title.toLowerCase(),
          description: entry.description.toLowerCase(),
          excerpt: entry.excerpt.toLowerCase(),
          headings: entry.headings.map((heading) => heading.toLowerCase()),
        },
      }));
    })().catch((error) => {
      // Reset cache so that the next request can retry
      searchIndexPromise = undefined;
      throw error;
    });
  }
  return searchIndexPromise;
}

/**
 * Searches the documentation pages for the given query.
 *
 * @param index The search index.
 * @param input The validated tool input.
 *
 * @returns The scored search results.
 */
function searchDocs(
  index: IndexedEntry[],
  input: v.InferOutput<typeof SearchDocsSchema>
): { entry: IndexedEntry; score: number }[] {
  // Split query into lowercase search terms and strip the `v.` namespace
  // prefix so that queries like "v.string" match the API name "string"
  const terms = input.query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.replace(/^v\./, ''))
    .filter(Boolean);

  // Score every entry of the selected area against the search terms
  const results: { entry: IndexedEntry; score: number }[] = [];
  for (const entry of index) {
    if (input.area && entry.area !== input.area) {
      continue;
    }
    const { name, title, description, excerpt, headings } = entry.lower;
    let score = 0;
    for (const term of terms) {
      if (name === term) {
        score += 100;
      } else if (name.startsWith(term)) {
        score += 40;
      } else if (name.includes(term)) {
        score += 25;
      }
      if (title === term) {
        score += 50;
      } else if (title.includes(term)) {
        score += 20;
      }
      if (headings.some((heading) => heading.includes(term))) {
        score += 10;
      }
      // Only score one of both as the excerpt often repeats the description
      if (description.includes(term)) {
        score += 5;
      } else if (excerpt.includes(term)) {
        score += 3;
      }
    }
    if (score > 0) {
      results.push({ entry, score });
    }
  }

  // Sort results by score and limit them to the requested amount
  return results
    .sort(
      (result1, result2) =>
        result2.score - result1.score ||
        result1.entry.name.localeCompare(result2.entry.name)
    )
    .slice(0, input.limit);
}

/**
 * The result content of a tool call. Our tools intentionally return text
 * without the optional `structuredContent` field, as the text is what LLM
 * clients consume and a structured duplicate would only bloat the response.
 */
interface ToolResult {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

/**
 * Executes the search_docs tool.
 */
async function executeSearchDocs(
  env: Env,
  requestUrl: string,
  input: v.InferOutput<typeof SearchDocsSchema>
): Promise<ToolResult> {
  const index = await getSearchIndex(env, requestUrl);
  const results = searchDocs(index, input);
  if (!results.length) {
    return {
      content: [
        {
          type: 'text',
          text: `No documentation pages found for "${input.query}". Try a different query or use list_docs for a complete overview.`,
        },
      ],
    };
  }
  const origin = new URL(requestUrl).origin;
  return {
    content: [
      {
        type: 'text',
        text: results
          .map(
            ({ entry }, index_) =>
              `${index_ + 1}. ${entry.title} (${entry.area}: ${entry.group})\n   Path: ${entry.area}/${entry.name}\n   ${entry.description}\n   ${getDocUrls(origin, entry.area, entry.name).markdownUrl}`
          )
          .join('\n'),
      },
    ],
  };
}

/**
 * Computes the Levenshtein edit distance between two strings.
 *
 * @param string1 The first string.
 * @param string2 The second string.
 *
 * @returns The edit distance.
 */
function getEditDistance(string1: string, string2: string): number {
  let prevRow = Array.from({ length: string2.length + 1 }, (_, index) => index);
  for (let index1 = 1; index1 <= string1.length; index1++) {
    const nextRow = [index1];
    for (let index2 = 1; index2 <= string2.length; index2++) {
      nextRow.push(
        Math.min(
          prevRow[index2] + 1,
          nextRow[index2 - 1] + 1,
          prevRow[index2 - 1] +
            (string1[index1 - 1] === string2[index2 - 1] ? 0 : 1)
        )
      );
    }
    prevRow = nextRow;
  }
  return prevRow[string2.length];
}

// Regex that matches a documentation page path like "api/string". The area
// is matched case-insensitively, as page names are resolved to their
// canonical casing anyway.
const AREA_PATH_REGEX = new RegExp(
  `^(${DOC_AREAS.join('|')})/([\\w.-]+)$`,
  'i'
);

/**
 * Executes the get_doc tool.
 */
async function executeGetDoc(
  env: Env,
  requestUrl: string,
  input: v.InferOutput<typeof GetDocSchema>
): Promise<ToolResult> {
  // Normalize path by removing origin, fragment, query, `.md` extension and
  // extra slashes
  const cleanPath = input.path
    .replace(/^https?:\/\/[^/]+/, '')
    .replace(/[#?].*$/, '')
    .replace(/\.md$/, '')
    .replace(/^\/|\/$/g, '');

  // Split path into candidate areas and page name. For bare names, we try
  // the API area first as most bare lookups are API references. Blog posts
  // always require an explicit "blog/" path.
  let areas: DocArea[];
  let pageName: string;
  const areaMatch = AREA_PATH_REGEX.exec(cleanPath);
  if (areaMatch) {
    areas = [areaMatch[1].toLowerCase() as DocArea];
    pageName = areaMatch[2];
  } else if (/^[\w.-]+$/.test(cleanPath)) {
    areas = ['api', 'guides'];
    pageName = cleanPath;
  } else {
    return {
      content: [
        {
          type: 'text',
          text: `Invalid path "${input.path}". Use a path like "api/string", "guides/quick-start" or "blog/valibot-v1-the-1-kb-schema-library" or a bare API name like "minLength".`,
        },
      ],
      isError: true,
    };
  }

  // Strip the `v.` namespace prefix so that lookups of API symbols in their
  // documented form (e.g. "v.string") resolve to their page (e.g. "string")
  pageName = pageName.replace(/^v\./i, '');

  // Fetch the Markdown file of each candidate area in parallel and return
  // the content of the first one that exists
  const responses = await Promise.all(
    areas.map((area) =>
      env.ASSETS.fetch(new URL(`/${area}/${pageName}.md`, requestUrl).href)
    )
  );
  for (const response of responses) {
    if (response.ok) {
      return { content: [{ type: 'text', text: await response.text() }] };
    }
  }

  // Otherwise, resolve the name case-insensitively to its canonical page,
  // as the paths of our static assets are case-sensitive
  const index = await getSearchIndex(env, requestUrl);
  const name = pageName.toLowerCase();
  for (const area of areas) {
    const match = index.find(
      (entry) => entry.area === area && entry.lower.name === name
    );
    if (match) {
      const response = await env.ASSETS.fetch(
        new URL(`/${match.area}/${match.name}.md`, requestUrl).href
      );
      if (response.ok) {
        return { content: [{ type: 'text', text: await response.text() }] };
      }
    }
  }

  // Otherwise, suggest the page names closest to the requested name to
  // catch typos anywhere in the name
  const threshold = name.length > 7 ? 3 : 2;
  const suggestions = index
    .filter(
      (entry) => Math.abs(entry.lower.name.length - name.length) <= threshold
    )
    .map((entry) => ({
      entry,
      distance: getEditDistance(name, entry.lower.name),
    }))
    .filter(({ distance }) => distance <= threshold)
    .sort(
      (result1, result2) =>
        result1.distance - result2.distance ||
        result1.entry.name.localeCompare(result2.entry.name)
    )
    .slice(0, 3)
    .map(({ entry }) => `${entry.area}/${entry.name}`)
    .join('", "');
  return {
    content: [
      {
        type: 'text',
        text: `No documentation page found for "${input.path}".${suggestions ? ` Did you mean: "${suggestions}"?` : ' Use search_docs or list_docs to find available pages.'}`,
      },
    ],
    isError: true,
  };
}

/**
 * Executes the list_docs tool.
 */
async function executeListDocs(
  env: Env,
  requestUrl: string,
  input: v.InferOutput<typeof ListDocsSchema>
): Promise<ToolResult> {
  const index = await getSearchIndex(env, requestUrl);
  const entries = input.area
    ? index.filter((entry) => entry.area === input.area)
    : index;

  // Group pages by area and group while keeping their order
  let text = '';
  let prevArea: string | undefined;
  let prevGroup: string | undefined;
  for (const entry of entries) {
    if (entry.area !== prevArea) {
      text += `# ${AREA_TITLES[entry.area]}\n\n`;
      prevArea = entry.area;
      prevGroup = undefined;
    }
    if (entry.group !== prevGroup) {
      text += `## ${entry.group}\n\n`;
      prevGroup = entry.group;
    }
    text += `- ${entry.area}/${entry.name} — ${entry.title}\n`;
  }

  return { content: [{ type: 'text', text: text.trim() }] };
}

/**
 * A JSON-RPC request or notification message.
 */
interface JsonRpcMessage {
  jsonrpc: '2.0';
  id?: number | string | null;
  method: string;
  params?: Record<string, unknown>;
}

// Keys of the metadata that modern protocol versions add to requests and
// results instead of exchanging it once with an `initialize` handshake
const PROTOCOL_VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const CLIENT_CAPABILITIES_KEY = 'io.modelcontextprotocol/clientCapabilities';
const SERVER_INFO_KEY = 'io.modelcontextprotocol/serverInfo';

// Caching hints that modern protocol versions require on discovery and
// tool list results. Both only change with a deployment and contain no
// user-specific data, so clients may cache them for an hour.
const CACHE_HINTS = { ttlMs: 3_600_000, cacheScope: 'public' } as const;

/**
 * Checks whether a value is a plain object.
 *
 * @param value The value to check.
 *
 * @returns Whether the value is a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Creates a JSON-RPC error object.
 *
 * @param id The ID of the request.
 * @param code The error code.
 * @param message The error message.
 * @param data The additional data of the error.
 *
 * @returns A JSON-RPC error object.
 */
function createError(
  id: JsonRpcMessage['id'],
  code: number,
  message: string,
  data?: Record<string, unknown>
) {
  return {
    jsonrpc: '2.0',
    id: id ?? null,
    error: data ? { code, message, data } : { code, message },
  };
}

/**
 * Creates a JSON-RPC result object. Modern protocol versions require the
 * type of the result and recommend to identify the server on every result.
 *
 * @param id The ID of the request.
 * @param result The result of the request.
 * @param isModern Whether the request uses a modern protocol version.
 *
 * @returns A JSON-RPC result object.
 */
function createResult(
  id: JsonRpcMessage['id'],
  result: Record<string, unknown>,
  isModern: boolean
) {
  return {
    jsonrpc: '2.0',
    id,
    result: isModern
      ? {
          resultType: 'complete',
          ...result,
          _meta: { [SERVER_INFO_KEY]: SERVER_INFO },
        }
      : result,
  };
}

/**
 * Processes a single JSON-RPC message and returns its response, or
 * `undefined` for notifications.
 *
 * @param env The environment of the Worker.
 * @param requestUrl The URL of the incoming request.
 * @param message The JSON-RPC message to process.
 * @param isModern Whether the request uses a modern protocol version.
 *
 * @returns The JSON-RPC response.
 */
async function processMessage(
  env: Env,
  requestUrl: string,
  message: JsonRpcMessage,
  isModern: boolean
): Promise<Record<string, unknown> | undefined> {
  // Ignore notifications (messages without an ID field) as this server is
  // stateless and does not need to react to them
  if (!('id' in message)) {
    return undefined;
  }

  // Process discovery requests of modern clients
  if (isModern && message.method === 'server/discover') {
    return createResult(
      message.id,
      {
        supportedVersions: SUPPORTED_VERSIONS,
        capabilities: CAPABILITIES,
        instructions: INSTRUCTIONS,
        ...CACHE_HINTS,
      },
      isModern
    );
  }

  // Process initialization handshake of legacy clients
  if (!isModern && message.method === 'initialize') {
    const requestedVersion = message.params?.protocolVersion;
    return createResult(
      message.id,
      {
        protocolVersion:
          typeof requestedVersion === 'string' &&
          (LEGACY_VERSIONS as readonly string[]).includes(requestedVersion)
            ? requestedVersion
            : LATEST_LEGACY_VERSION,
        capabilities: CAPABILITIES,
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      },
      isModern
    );
  }

  // Process ping requests of legacy clients
  if (!isModern && message.method === 'ping') {
    return createResult(message.id, {}, isModern);
  }

  // Process tool listing requests
  if (message.method === 'tools/list') {
    return createResult(
      message.id,
      isModern
        ? { tools: TOOL_DEFINITIONS, ...CACHE_HINTS }
        : { tools: TOOL_DEFINITIONS },
      isModern
    );
  }

  // Process tool call requests
  if (message.method === 'tools/call') {
    const toolName = message.params?.name;

    // Default the arguments only if they are omitted, as `null` is invalid
    const toolArgs =
      message.params?.arguments === undefined ? {} : message.params.arguments;

    // Reject requests that do not match the structure of a tool call
    if (typeof toolName !== 'string' || !isRecord(toolArgs)) {
      return createError(
        message.id,
        -32602,
        `Invalid params for tools/call: ${typeof toolName !== 'string' ? "'name' must be a string" : "'arguments' must be an object"}`
      );
    }

    /**
     * Validates the tool arguments with the given Valibot schema and
     * executes the tool. Validation and execution errors are returned as
     * tool results so that the model can see and react to them.
     */
    const runTool = async <TSchema extends v.GenericSchema>(
      schema: TSchema,
      execute: (input: v.InferOutput<TSchema>) => Promise<ToolResult>
    ): Promise<Record<string, unknown>> => {
      let toolResult: ToolResult;
      const result = v.safeParse(schema, toolArgs);
      if (result.success) {
        try {
          toolResult = await execute(result.output);
        } catch (error) {
          toolResult = {
            content: [
              {
                type: 'text',
                text: `Tool execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
              },
            ],
            isError: true,
          };
        }
      } else {
        const issues = v.flatten(result.issues);
        toolResult = {
          content: [
            {
              type: 'text',
              text: `Invalid arguments for ${toolName}: ${JSON.stringify(issues.nested ?? issues)}`,
            },
          ],
          isError: true,
        };
      }
      return createResult(message.id, { ...toolResult }, isModern);
    };

    if (toolName === 'search_docs') {
      return runTool(SearchDocsSchema, (input) =>
        executeSearchDocs(env, requestUrl, input)
      );
    }
    if (toolName === 'get_doc') {
      return runTool(GetDocSchema, (input) =>
        executeGetDoc(env, requestUrl, input)
      );
    }
    if (toolName === 'list_docs') {
      return runTool(ListDocsSchema, (input) =>
        executeListDocs(env, requestUrl, input)
      );
    }
    return createError(message.id, -32602, `Unknown tool: ${toolName}`);
  }

  // Return error for unknown methods
  return createError(message.id, -32601, `Method not found: ${message.method}`);
}

// CORS headers to support MCP clients running in the browser
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID',
  'Access-Control-Max-Age': '86400',
};

/**
 * Creates a JSON response with CORS headers.
 *
 * @param body The body to serialize.
 * @param status The status code of the response.
 *
 * @returns A JSON response.
 */
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

/**
 * Checks whether a value is a valid JSON-RPC message including the type of
 * its ID. A valid ID is preserved so that the client can correlate an error
 * with its request, but an ID of an invalid type is never echoed back.
 *
 * @param message The value to check.
 *
 * @returns Whether the value is a valid message and the ID to respond with.
 */
function validateMessage(message: unknown): {
  isValid: boolean;
  id: JsonRpcMessage['id'];
} {
  const id = isRecord(message) ? message.id : undefined;
  const isValidId =
    id === undefined ||
    id === null ||
    typeof id === 'string' ||
    typeof id === 'number';
  return {
    isValid:
      isRecord(message) &&
      isValidId &&
      message.jsonrpc === '2.0' &&
      typeof message.method === 'string',
    id: isValidId ? id : null,
  };
}

/**
 * Checks whether a message selects a modern protocol version, which is
 * indicated by the discovery method or the protocol version in its metadata.
 *
 * @param message The message to check.
 *
 * @returns Whether the message selects a modern protocol version.
 */
function isModernMessage(message: unknown): boolean {
  return (
    isRecord(message) &&
    (message.method === 'server/discover' ||
      (isRecord(message.params) &&
        isRecord(message.params._meta) &&
        PROTOCOL_VERSION_KEY in message.params._meta))
  );
}

/**
 * Decodes the value of a header that mirrors a field of the request body.
 * Values that are not safe as a plain header value are Base64 encoded.
 *
 * @param value The value of the header.
 *
 * @returns The decoded value, or `undefined` if it is malformed.
 */
function decodeHeaderValue(value: string): string | undefined {
  if (!value.startsWith('=?base64?') || !value.endsWith('?=')) {
    return value;
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(
      Uint8Array.from(atob(value.slice(9, -2)), (char) => char.charCodeAt(0))
    );
  } catch {
    return undefined;
  }
}

/**
 * Handles a request of a modern protocol version. These are stateless and
 * carry the protocol version and the client capabilities as metadata, which
 * is mirrored into headers that must match the body.
 *
 * @param request The incoming request.
 * @param env The environment of the Worker.
 * @param body The parsed JSON body of the request.
 *
 * @returns The response of the MCP server.
 */
async function handleModernRequest(
  request: Request,
  env: Env,
  body: unknown
): Promise<Response> {
  // Reject invalid messages and batches, which modern versions do not allow
  const { isValid, id } = validateMessage(body);
  if (!isValid) {
    return jsonResponse(createError(id, -32600, 'Invalid request'), 400);
  }
  const message = body as JsonRpcMessage;

  // Accept notifications without validating them, as modern versions define
  // no notifications and no header requirements for them over HTTP
  if (!('id' in message)) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  // Reject requests without the required protocol version header
  const headerVersion = request.headers.get('MCP-Protocol-Version');
  if (!headerVersion) {
    return jsonResponse(
      createError(
        id,
        -32020,
        'Header mismatch: MCP-Protocol-Version header is missing'
      ),
      400
    );
  }

  // Reject requests without the required protocol version in their metadata
  const meta = isRecord(message.params?._meta) ? message.params._meta : {};
  const metaVersion = meta[PROTOCOL_VERSION_KEY];
  if (typeof metaVersion !== 'string') {
    return jsonResponse(
      createError(
        id,
        -32602,
        `Invalid params: _meta["${PROTOCOL_VERSION_KEY}"] is required`
      ),
      400
    );
  }

  // Reject requests whose protocol version header does not match the body
  if (headerVersion !== metaVersion) {
    return jsonResponse(
      createError(
        id,
        -32020,
        `Header mismatch: MCP-Protocol-Version header value '${headerVersion}' does not match body value '${metaVersion}'`
      ),
      400
    );
  }

  // Reject protocol versions that are not served statelessly, so that the
  // client can retry with a supported version
  if (!(MODERN_VERSIONS as readonly string[]).includes(metaVersion)) {
    return jsonResponse(
      createError(id, -32022, 'Unsupported protocol version', {
        supported: MODERN_VERSIONS,
        requested: metaVersion,
      }),
      400
    );
  }

  // Reject requests without the required client capabilities
  if (!isRecord(meta[CLIENT_CAPABILITIES_KEY])) {
    return jsonResponse(
      createError(
        id,
        -32602,
        `Invalid params: _meta["${CLIENT_CAPABILITIES_KEY}"] is required`
      ),
      400
    );
  }

  // Reject requests whose method header is missing or does not match the body
  const headerMethod = request.headers.get('Mcp-Method');
  if (headerMethod !== message.method) {
    return jsonResponse(
      createError(
        id,
        -32020,
        headerMethod === null
          ? 'Header mismatch: Mcp-Method header is missing'
          : `Header mismatch: Mcp-Method header value '${headerMethod}' does not match body value '${message.method}'`
      ),
      400
    );
  }

  // Reject tool calls whose name header is missing, malformed or does not
  // match the body, which includes a body without a valid tool name
  if (message.method === 'tools/call') {
    const toolName = message.params?.name;
    const headerName = request.headers.get('Mcp-Name');
    if (headerName === null || decodeHeaderValue(headerName) !== toolName) {
      return jsonResponse(
        createError(
          id,
          -32020,
          headerName === null
            ? 'Header mismatch: Mcp-Name header is missing'
            : `Header mismatch: Mcp-Name header value '${headerName}' does not match body value ${typeof toolName === 'string' ? `'${toolName}'` : 'of invalid type'}`
        ),
        400
      );
    }
  }

  // Answer with status 404 if the method is not implemented
  const response = await processMessage(env, request.url, message, true);
  const error = response?.error as { code: number } | undefined;
  return jsonResponse(response, error?.code === -32601 ? 404 : 200);
}

/**
 * Handles a request to our MCP endpoint.
 *
 * @param request The incoming request.
 * @param env The environment of the Worker.
 *
 * @returns The response of the MCP server.
 */
export async function handleMcpRequest(
  request: Request,
  env: Env
): Promise<Response> {
  // Answer preflight requests of browser-based clients
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Reject any other method than POST as this stateless server does not
  // support server-initiated streams
  if (request.method !== 'POST') {
    const response = jsonResponse(
      createError(null, -32600, 'Method not allowed. Use POST.'),
      405
    );
    response.headers.set('Allow', 'POST, OPTIONS');
    return response;
  }

  // Parse JSON body of request
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(createError(null, -32700, 'Parse error'), 400);
  }

  // Reject unsupported protocol versions with the versions we support, so
  // that the client can retry with one of them. A missing header is allowed
  // and treated as the oldest supported version.
  const protocolVersion = request.headers.get('MCP-Protocol-Version');
  if (
    protocolVersion &&
    !(SUPPORTED_VERSIONS as readonly string[]).includes(protocolVersion)
  ) {
    return jsonResponse(
      createError(
        validateMessage(body).id,
        -32022,
        'Unsupported protocol version',
        { supported: SUPPORTED_VERSIONS, requested: protocolVersion }
      ),
      400
    );
  }

  // Serve requests statelessly if they use a modern protocol version, which
  // is indicated by the header or the message itself
  if (
    (protocolVersion &&
      (MODERN_VERSIONS as readonly string[]).includes(protocolVersion)) ||
    isModernMessage(body)
  ) {
    return handleModernRequest(request, env, body);
  }

  // Reject empty batches as required by the JSON-RPC specification
  if (Array.isArray(body) && !body.length) {
    return jsonResponse(createError(null, -32600, 'Invalid request'), 400);
  }

  // Process single message or batch of messages of legacy clients
  const messages = Array.isArray(body) ? body : [body];
  const responses: Record<string, unknown>[] = [];
  for (const message of messages) {
    // Reject invalid messages and modern messages, which must not be sent
    // in batches. Valid IDs are preserved so that the client can correlate
    // the error with its request.
    const { isValid, id } = validateMessage(message);
    if (!isValid || isModernMessage(message)) {
      responses.push(createError(id, -32600, 'Invalid request'));
      continue;
    }
    const response = await processMessage(
      env,
      request.url,
      message as JsonRpcMessage,
      false
    );
    if (response) {
      responses.push(response);
    }
  }

  // Answer with status 202 if only notifications were sent
  if (!responses.length) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  // Otherwise, answer with single response or batch of responses
  return jsonResponse(Array.isArray(body) ? responses : responses[0]);
}
