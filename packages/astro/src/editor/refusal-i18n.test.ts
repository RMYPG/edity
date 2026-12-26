import { describe, expect, test } from 'vitest';
import { refusalMessages, type ReasonTexts } from './refusal-i18n.js';

/** Every reason the server is known to give, and one it could add. */
const reasons = [
  'no_access',
  'expired',
  'permission_denied',
  'paused',
  'a_newer_reason',
];

describe.each(['es', 'en'] as const)('the refusals in %s (N6)', (locale) => {
  const said = refusalMessages[locale];

  test.each(reasons)('%s', (reason) => {
    expect({
      noEditing: said.noEditing(reason),
      noPublishing: said.noPublishing(reason),
      publishRefused: said.publishRefused(reason),
      progressRefused: said.progressRefused(reason),
    }).toMatchSnapshot();
  });

  test('a code that names something every object has is an unknown one', () => {
    expect(said.noEditing('toString')).toBe(said.noEditing('a_newer_reason'));
  });
});

test('a table without the text of a known reason fails the type-check', () => {
  // @ts-expect-error `paused` has no text.
  const missing: ReasonTexts = {
    permission_denied: '',
    expired: '',
    no_access: '',
    other: '',
  };
  expect(missing).not.toHaveProperty('paused');
});
