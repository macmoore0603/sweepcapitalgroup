import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listLeads from "./tools/list-leads";
import revenueSummary from "./tools/revenue-summary";
import outboundStats from "./tools/outbound-stats";
import updateLeadStatus from "./tools/update-lead-status";
import readSiteContent from "./tools/read-site-content";
import proposeSiteChange from "./tools/propose-site-change";
import listSiteChangeRequests from "./tools/list-site-change-requests";
import setSiteContent from "./tools/set-site-content";
import listSiteContentOverrides from "./tools/list-site-content-overrides";
import deleteSiteContentOverride from "./tools/delete-site-content-override";

// See app-mcp-server-authoring: OAuth issuer must be the direct supabase.co
// host (not the .lovable.cloud proxy) or discovery/issuer verification fails.
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "sweep-capital-mcp",
  title: "Sweep Capital Group",
  version: "0.1.0",
  instructions:
    "Tools for the Sweep Capital Group admin/CRM and website: list mentorship leads, view revenue progress, view outbound outreach stats, update lead statuses, read the site's page copy, write or revert website copy, and file change requests for the owner to review. All calls run as the signed-in user under RLS.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listLeads,
    revenueSummary,
    outboundStats,
    updateLeadStatus,
    readSiteContent,
    proposeSiteChange,
    listSiteChangeRequests,
    setSiteContent,
    listSiteContentOverrides,
    deleteSiteContentOverride,
  ],
});
