import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { validateChangeRequest, normalizePagePath } from "../../site-change-requests";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "propose_site_change",
  title: "Propose a website change",
  description:
    "File a website change request for the owner to review. This never edits the live site — it stores the proposal as 'pending' and the owner approves or rejects it. Read the page first with read_site_content so current_text and proposed_text are accurate.",
  inputSchema: {
    page: z.string().describe("Page path the change affects, e.g. '/mentorship'."),
    section: z.string().optional().describe("Section id or heading, e.g. 'hero' or 'Program Tiers'."),
    current_text: z.string().optional().describe("The text as it appears now, if known."),
    proposed_text: z.string().describe("The exact replacement text."),
    reason: z.string().optional().describe("Why this change helps."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  handler: async ({ page, section, current_text, proposed_text, reason }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };

    const check = validateChangeRequest({
      page,
      proposedText: proposed_text,
      reason,
    });
    if (!check.ok) {
      return { content: [{ type: "text", text: check.errors.join(" ") }], isError: true };
    }

    const { data, error } = await supabaseForUser(ctx)
      .from("site_change_requests")
      .insert({
        page: normalizePagePath(page),
        section: section ?? null,
        current_text: current_text ?? null,
        proposed_text,
        reason: reason ?? null,
        source: "mcp",
        status: "pending",
      })
      .select("id,page,section,status")
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Could not store the proposal." }], isError: true };

    return {
      content: [
        {
          type: "text",
          text: `Proposal ${data.id} saved as ${data.status} for ${data.page}. The owner must approve it before the site changes.`,
        },
      ],
      structuredContent: { request: data },
    };
  },
});
