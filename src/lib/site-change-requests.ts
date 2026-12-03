import { SITE_PAGE_PATHS } from "./site-content";

export const MAX_PROPOSED_TEXT = 4000;
export const MAX_REASON = 500;

export type ChangeRequestInput = {
  page: string;
  section?: string;
  currentText?: string;
  proposedText: string;
  reason?: string;
};

export type ValidationResult = { ok: true } | { ok: false; errors: string[] };

/**
 * Validates a website change proposal before it is stored for the owner to review.
 * A proposal must name a real page and carry the text it wants to put there.
 */
export function validateChangeRequest(input: ChangeRequestInput): ValidationResult {
  const errors: string[] = [];

  const page = input.page.trim().replace(/\/+$/, "") || "/";
  if (!SITE_PAGE_PATHS.includes(page)) {
    errors.push(`Unknown page "${input.page}". Known pages: ${SITE_PAGE_PATHS.join(", ")}.`);
  }

  const proposed = input.proposedText.trim();
  if (proposed.length === 0) {
    errors.push("proposed_text must not be empty.");
  } else if (proposed.length > MAX_PROPOSED_TEXT) {
    errors.push(`proposed_text must be ${MAX_PROPOSED_TEXT} characters or fewer (got ${proposed.length}).`);
  }

  if (input.reason !== undefined && input.reason.trim().length > MAX_REASON) {
    errors.push(`reason must be ${MAX_REASON} characters or fewer.`);
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true };
}

export function normalizePagePath(page: string): string {
  return page.trim().replace(/\/+$/, "") || "/";
}
