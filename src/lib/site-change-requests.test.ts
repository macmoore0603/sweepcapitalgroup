import { describe, expect, test } from 'bun:test';
import { validateChangeRequest, normalizePagePath, MAX_PROPOSED_TEXT } from './site-change-requests';

const base = { page: '/mentorship', proposedText: 'New hero copy.' };

describe('website change proposals', () => {
  test('a proposal naming a real page and real text is accepted', () => {
    expect(validateChangeRequest(base)).toEqual({ ok: true });
  });

  test('a proposal for a page that does not exist is rejected', () => {
    const result = validateChangeRequest({ ...base, page: '/nonexistent-page' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toContain('Unknown page');
  });

  test('an empty proposal is rejected', () => {
    const result = validateChangeRequest({ ...base, proposedText: '   ' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors).toContain('proposed_text must not be empty.');
  });

  test('an over-long proposal is rejected', () => {
    const result = validateChangeRequest({ ...base, proposedText: 'x'.repeat(MAX_PROPOSED_TEXT + 1) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toContain('characters or fewer');
  });

  test('trailing slashes and the bare root are treated as the same page', () => {
    expect(normalizePagePath('/mentorship/')).toBe('/mentorship');
    expect(normalizePagePath('/')).toBe('/');
    expect(validateChangeRequest({ ...base, page: '/mentorship/' })).toEqual({ ok: true });
  });
});
