import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Renders website copy that an agent (or the owner) has written over the
 * original text. Falls back to the hardcoded copy when nothing is written,
 * so the page is complete even if the database is unreachable.
 */

type OverrideMap = Record<string, string>;

async function loadOverrides(page: string): Promise<OverrideMap> {
  const { data, error } = await supabase
    .from("site_content_overrides")
    .select("section_id,text")
    .eq("page", page);

  if (error) throw error;

  const map: OverrideMap = {};
  for (const row of data ?? []) {
    if (typeof row.section_id === "string" && typeof row.text === "string") {
      map[row.section_id] = row.text;
    }
  }
  return map;
}

export function SiteCopy({
  page,
  sectionId,
  fallback,
  className,
}: {
  page: string;
  sectionId: string;
  fallback: string;
  className?: string;
}) {
  const { data } = useQuery({
    queryKey: ["site-content-overrides", page],
    queryFn: () => loadOverrides(page),
    staleTime: 60_000,
    retry: 1,
  });

  const written = data?.[sectionId];

  return <span className={className}>{written ?? fallback}</span>;
}
