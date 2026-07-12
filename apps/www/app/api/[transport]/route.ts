/**
 * shopcn MCP endpoint (Streamable HTTP at /api/mcp).
 *
 * Three read-only tools per the brief: search / get-component / get-context.
 * This is the context-layer differentiator: get_context returns the full
 * context.json (purpose, states, behavior rules, anti-patterns, a11y, data
 * contract) so agents build WITH the commerce knowledge, not just the code.
 *
 * Security: read-only tools over generated JSON; all names validated inside
 * registry-data (slug pattern + path containment); no auth needed (public
 * open-source registry); no state, no side effects.
 */

import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { listItemNames, loadItem, searchItems } from "@/lib/registry-data";

const REGISTRY_URL = process.env.REGISTRY_URL ?? "http://localhost:3000";

const nameSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,63}$/, "component names are kebab-case slugs");

const handler = createMcpHandler(
  (server) => {
    server.tool(
      "search_components",
      "Search the shopcn commerce component registry by keyword (name, purpose, use-cases). Returns ranked matches with descriptions.",
      { query: z.string().min(1).max(200) },
      async ({ query }) => {
        const hits = searchItems(query);
        return {
          content: [
            {
              type: "text",
              text:
                hits.length === 0
                  ? `No matches for "${query}". Available items: ${listItemNames().join(", ")}`
                  : JSON.stringify(hits, null, 2),
            },
          ],
        };
      }
    );

    server.tool(
      "get_component",
      "Get a shopcn registry item: source files, npm dependencies, registry dependencies, and the shadcn CLI install command.",
      { name: nameSchema },
      async ({ name }) => {
        const item = loadItem(name);
        if (!item) {
          return {
            content: [
              { type: "text", text: `Unknown item "${name}". Available: ${listItemNames().join(", ")}` },
            ],
            isError: true,
          };
        }
        // Strip meta (the full context) — get_context is the tool for that.
        const withoutContext = { ...item, meta: undefined };
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  ...withoutContext,
                  install: `npx shadcn@latest add ${REGISTRY_URL}/r/${item.name}.json`,
                },
                null,
                2
              ),
            },
          ],
        };
      }
    );

    server.tool(
      "get_context",
      "Get the shopcn context.json for a component: purpose, when (not) to use, anatomy, states, behavior rules, data contract, anti-patterns, and a11y requirements. Read this BEFORE composing or modifying the component.",
      { name: nameSchema },
      async ({ name }) => {
        const item = loadItem(name);
        const context = item?.meta?.shopcn?.context;
        if (!context) {
          const withContext = listItemNames().filter(
            (n) => loadItem(n)?.meta?.shopcn?.context
          );
          return {
            content: [
              {
                type: "text",
                text: `No context for "${name}". Components with context: ${withContext.join(", ")}`,
              },
            ],
            isError: true,
          };
        }
        return {
          content: [{ type: "text", text: JSON.stringify(context, null, 2) }],
        };
      }
    );
  },
  {
    serverInfo: { name: "shopcn", version: "0.1.0" },
  },
  {
    basePath: "/api",
    maxDuration: 30,
    verboseLogs: false,
  }
);

export { handler as GET, handler as POST, handler as DELETE };
