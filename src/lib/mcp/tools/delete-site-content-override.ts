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
  name: "delete_site_content_override",
  title: "Revert website content",
  description:
    "Remove written copy for one page and section so the site's original text shows again. Use this to undo a change made with set_site_content.",
  inputSchema: {
    page: z.string().describe("Page path, e.g. '/'."),
    section_id: z.string().describe("Section id whose written copy should be removed."),
  },
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ page, section_id }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };

    const { data, error } = await supabaseForUser(ctx)
      .from("site_content_overrides")
      .delete()
      .eq("page", normalizePagePath(page))
      .eq("section_id", section_id.trim())
      .select("id")
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) {
      return { content: [{ type: "text", text: `No written copy for ${page} → ${section_id}. Nothing to revert.` }], isError: true };
    }

    return {
      content: [{ type: "text", text: `Reverted ${page} → ${section_id}. The original copy shows again.` }],
      structuredContent: { reverted: true },
    };
  },
});
