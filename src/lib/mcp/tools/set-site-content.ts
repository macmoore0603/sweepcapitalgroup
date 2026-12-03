import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SITE_PAGE_PATHS, findSitePage } from "../../site-content";
import { normalizePagePath } from "../../site-change-requests";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "set_site_content",
  title: "Write website content",
  description:
    "Write a piece of website copy so it appears on the live page. Pass the page path, the section id shown by read_site_content, and the exact text. Overwrites any text already stored for that page and section. Only sections the page actually renders change what visitors see.",
  inputSchema: {
    page: z.string().describe("Page path, e.g. '/' or '/mentorship'."),
    section_id: z.string().describe("Section id from read_site_content, e.g. 'hero'."),
    text: z.string().describe("The exact copy to show."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ page, section_id, text }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };

    const cleanPage = normalizePagePath(page);
    if (!SITE_PAGE_PATHS.includes(cleanPage)) {
      return {
        content: [{ type: "text", text: `Unknown page "${page}". Known pages: ${SITE_PAGE_PATHS.join(", ")}.` }],
        isError: true,
      };
    }
    const sectionId = section_id.trim();
    if (!sectionId) return { content: [{ type: "text", text: "section_id must not be empty." }], isError: true };
    if (!text.trim()) return { content: [{ type: "text", text: "text must not be empty." }], isError: true };
    if (text.length > 4000) {
      return { content: [{ type: "text", text: "text must be 4000 characters or fewer." }], isError: true };
    }

    const knownSection = findSitePage(cleanPage)?.sections.some((s) => s.id === sectionId);

    const { data, error } = await supabaseForUser(ctx)
      .from("site_content_overrides")
      .upsert(
        { page: cleanPage, section_id: sectionId, text, updated_at: new Date().toISOString() },
        { onConflict: "page,section_id" },
      )
      .select("id,page,section_id")
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "Could not save the copy." }], isError: true };

    return {
      content: [
        {
          type: "text",
          text: knownSection
            ? `Saved copy for ${cleanPage} → ${sectionId}. It now shows on the live page.`
            : `Saved copy for ${cleanPage} → ${sectionId}, but that section is not rendered on the page yet, so visitors will not see it.`,
        },
      ],
      structuredContent: { override: data, rendered: knownSection === true },
    };
  },
});
