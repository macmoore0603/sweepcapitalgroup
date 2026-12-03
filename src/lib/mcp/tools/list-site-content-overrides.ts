import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { normalizePagePath } from "../../site-change-requests";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "list_site_content_overrides",
  title: "List written website content",
  description:
    "List the website copy that has been written over the original text, with the page and section each one affects. Use this to see what is already changed before writing more.",
  inputSchema: {
    page: z.string().optional().describe("Only show overrides for this page path. Omit for every page."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ page }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };

    let query = supabaseForUser(ctx)
      .from("site_content_overrides")
      .select("page,section_id,text,updated_at")
      .order("page")
      .order("section_id");

    if (page !== undefined) query = query.eq("page", normalizePagePath(page));

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { overrides: data ?? [] },
    };
  },
});
