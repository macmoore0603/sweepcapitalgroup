import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SITE_PAGES, findSitePage } from "../../site-content";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "read_site_content",
  title: "Read website content",
  description:
    "Read the Sweep Capital Group website's current page structure and copy. Pass a path (e.g. '/mentorship') for one page, or omit it for the whole catalog. Use this before proposing a change so your proposal quotes the text that is actually live.",
  inputSchema: {
    path: z
      .string()
      .optional()
      .describe("Page path to read, e.g. '/'. Omit for every page."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ path }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };

    if (path !== undefined) {
      const page = findSitePage(path);
      if (!page) {
        return {
          content: [{ type: "text", text: `No page at "${path}". Try one of: ${SITE_PAGES.map((p) => p.path).join(", ")}` }],
          isError: true,
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(page, null, 2) }],
        structuredContent: { page },
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(SITE_PAGES, null, 2) }],
      structuredContent: { pages: SITE_PAGES },
    };
  },
});
