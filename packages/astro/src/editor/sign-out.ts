// Signing out from the Editor. The server ends the session, and the page
// loads again as a visitor's. The Draft stays in the browser (P2), and the
// Client is told so, or that it isn't there, before they go.
import { signal, type ReadonlySignal } from '@preact/signals';
import { logout } from './api.js';
import type { DraftStore } from './draft-store.js';
import type { EditorState } from './state.js';

/** The Editor's way out. */
export interface SigningOut {
  /** Whether the last try did not work, until the Client closes the notice. */
  readonly failed: ReadonlySignal<boolean>;
  /** Signs the Client out, once they agree to leave their Draft behind. */
  signOut(): Promise<void>;
  /** Stops showing that it did not work. */
  closeFailed(): void;
}

/** `store` is where the page's Draft is kept. A page with none has no Draft. */
export function startSigningOut(
  { draft, t, view }: EditorState,
  store: DraftStore | undefined,
): SigningOut {
  const failed = signal(false);

  /**
   * Whether the browser holds this very Draft. Its storage may have refused
   * it, and another tab of the page may have put its own in its place.
   */
  function kept(): boolean {
    const changes = [...draft.changes.peek().values()];
    return JSON.stringify(store?.load()) === JSON.stringify(changes);
  }

  return {
    failed,
    async signOut() {
      // Never while a Publish is on its way: its answer would be lost.
      if (view.peek() !== 'edit') return;
      const count = draft.count.peek();
      if (count > 0 && !window.confirm(t.signOutWithDraft(count, kept()))) {
        return;
      }
      failed.value = false;
      view.value = 'signing-out';
      if (await logout()) {
        location.reload();
        return;
      }
      view.value = 'edit';
      failed.value = true;
    },
    closeFailed() {
      failed.value = false;
    },
  };
}
