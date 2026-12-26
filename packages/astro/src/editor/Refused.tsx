// What a Client who may not edit the Site sees instead of the Editor.
import { useSignal } from '@preact/signals';
import type { Reason } from './api.js';
import type { Locale, Messages } from './i18n.js';

interface Props {
  readonly locale: Locale;
  readonly t: Messages;
  readonly reason: Reason;
}

/** Why the Client may not edit, until they close it. */
export function Refused({ locale, t, reason }: Props) {
  const closed = useSignal(false);
  if (closed.value) return null;
  return (
    <div class="edity" lang={locale}>
      <div class="notices no-bar">
        <div class="notice" role="alert">
          <span>{t.refusals.noEditing(reason)}</span>
          <button type="button" onClick={() => (closed.value = true)}>
            {t.dismiss}
          </button>
        </div>
      </div>
    </div>
  );
}
