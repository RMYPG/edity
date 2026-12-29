// The Editor's own text, in every language it speaks (N6). Its language
// follows the Client's, never the Site's.
import type { Count } from './limits.js';
import { listMessages, type ListMessages } from './lists-i18n.js';
import { publishMessages, type PublishMessages } from './publish-i18n.js';
import { refusalMessages, type RefusalMessages } from './refusal-i18n.js';

/** A language the Editor speaks. */
export type Locale = 'es' | 'en';

/** Every text the Editor shows or gives screen readers. */
export interface Messages {
  /** The name of the bar, for screen readers. */
  readonly bar: string;
  /** Who is signed in, shown next to the Client's name. */
  signedInAs(name: string): string;
  /** The Change count. */
  changes(count: number): string;
  readonly discard: string;
  readonly publish: string;
  /** Hides every Editor control, to see the page as a visitor does. */
  readonly visitorView: string;
  readonly signOut: string;
  /**
   * Asks a Client with `count` Changes not yet published whether to sign out.
   * `kept` when the browser holds them for now. Why it doesn't, or for how
   * long it will, is more than the Editor knows.
   */
  signOutWithDraft(count: number, kept: boolean): string;
  readonly signOutFailed: string;
  /** Leaves the visitor view. */
  readonly backToEditing: string;
  /** Shows the page at a phone's width, with the Draft (P6). */
  readonly phonePreview: string;
  /**
   * How many Changes of the Draft kept in the browser were dropped on
   * restore, as the page no longer has their Field or List (P2).
   */
  notApplied(count: number): string;
  /** Closes a notice. */
  readonly dismiss: string;
  /** A Field's counter: one Limit its value is near or over (L3 to L5). */
  limit(count: Count): string;
  /** A counter on a Field that broke the Limit as published (L7). */
  published(limit: string): string;
  /**
   * A Publish that failed after its commit (P5), in its Release or in the
   * rollout of it: the changes are saved, not live yet, and the Developer has
   * been notified. The server answers `failed` only once an issue on the Site
   * repository tells the Developer (V6).
   */
  readonly releaseFailed: string;
  /** The List controls' text. */
  readonly lists: ListMessages;
  /** The text about a Publish and its progress. */
  readonly publishing: PublishMessages;
  /** The text about what the server refuses the Client. */
  readonly refusals: RefusalMessages;
}

const numbers = {
  es: new Intl.NumberFormat('es'),
  en: new Intl.NumberFormat('en'),
};

const messages: Readonly<Record<Locale, Messages>> = {
  es: {
    bar: 'Editor de Edity',
    signedInAs: (name) => `Editando como ${name}`,
    changes: (count) =>
      count === 0
        ? 'Sin cambios'
        : count === 1
          ? '1 cambio'
          : `${count} cambios`,
    discard: 'Descartar',
    publish: 'Publicar',
    visitorView: 'Vista de visitante',
    signOut: 'Cerrar sesión',
    signOutWithDraft(count, kept) {
      const one = count === 1;
      return `${one ? 'Tienes 1 cambio' : `Tienes ${count} cambios`} sin publicar. ${
        kept
          ? `De momento ${one ? 'está guardado' : 'están guardados'} en este navegador.`
          : `${one ? 'No está guardado en este navegador y se perderá' : 'No están guardados en este navegador y se perderán'}.`
      } ¿Quieres cerrar sesión?`;
    },
    signOutFailed: 'No se ha podido cerrar la sesión. Vuelve a intentarlo.',
    backToEditing: 'Volver a editar',
    phonePreview: 'Vista de móvil',
    notApplied: (count) =>
      count === 1
        ? '1 cambio ya no se aplica'
        : `${count} cambios ya no se aplican`,
    dismiss: 'Entendido',
    limit(count) {
      switch (count.limit) {
        case 'chars':
        case 'lines': {
          const unit = count.limit === 'lines' ? ' líneas' : '';
          const extra = count.used - count.max;
          return `${count.used}/${count.max}${unit}${
            extra <= 0 ? '' : extra === 1 ? ' · sobra 1' : ` · sobran ${extra}`
          }`;
        }
        case 'min':
          return `Mínimo ${numbers.es.format(count.bound)}`;
        case 'max':
          return `Máximo ${numbers.es.format(count.bound)}`;
        case 'decimals':
          return count.max === 0
            ? 'Sin decimales'
            : count.max === 1
              ? 'Máximo 1 decimal'
              : `Máximo ${count.max} decimales`;
      }
    },
    published: (limit) => `${limit} · ya publicado así`,
    releaseFailed:
      'Tus cambios están guardados, pero aún no se ven en la web: algo ha fallado por el camino. Ya se ha avisado a quien mantiene tu web.',
    lists: listMessages.es,
    publishing: publishMessages.es,
    refusals: refusalMessages.es,
  },
  en: {
    bar: 'Edity Editor',
    signedInAs: (name) => `Editing as ${name}`,
    changes: (count) =>
      count === 0
        ? 'No changes'
        : count === 1
          ? '1 change'
          : `${count} changes`,
    discard: 'Discard',
    publish: 'Publish',
    visitorView: 'Visitor view',
    signOut: 'Sign out',
    signOutWithDraft(count, kept) {
      const one = count === 1;
      return `You have ${one ? '1 change' : `${count} changes`} you haven't published. ${
        kept
          ? `For now, ${one ? 'it is' : 'they are'} saved in this browser.`
          : `${one ? 'It is' : 'They are'} not saved in this browser and will be lost.`
      } Sign out?`;
    },
    signOutFailed: "Signing out didn't work. Try again.",
    backToEditing: 'Back to editing',
    phonePreview: 'Phone preview',
    notApplied: (count) =>
      count === 1
        ? '1 change no longer applies'
        : `${count} changes no longer apply`,
    dismiss: 'OK',
    limit(count) {
      switch (count.limit) {
        case 'chars':
        case 'lines': {
          const unit = count.limit === 'lines' ? ' lines' : '';
          const extra = count.used - count.max;
          return `${count.used}/${count.max}${unit}${
            extra <= 0 ? '' : ` · ${extra} too many`
          }`;
        }
        case 'min':
          return `Minimum ${numbers.en.format(count.bound)}`;
        case 'max':
          return `Maximum ${numbers.en.format(count.bound)}`;
        case 'decimals':
          return count.max === 0
            ? 'No decimals'
            : count.max === 1
              ? 'At most 1 decimal'
              : `At most ${count.max} decimals`;
      }
    },
    published: (limit) => `${limit} · already published`,
    releaseFailed:
      'Your changes are saved, but they are not live yet: something went wrong on the way. Your developer has been notified.',
    lists: listMessages.en,
    publishing: publishMessages.en,
    refusals: refusalMessages.en,
  },
};

/** The Editor's text in `locale`. */
export function messagesFor(locale: Locale): Messages {
  return messages[locale];
}

/**
 * The Editor's language: the session's locale, else the first of the
 * browser's languages the Editor speaks, else English. Only the language
 * counts, so `es-MX` is `es`.
 */
export function chooseLocale(
  sessionLocale: string | undefined,
  browserLanguages: readonly string[],
): Locale {
  for (const tag of [sessionLocale, ...browserLanguages]) {
    const language = tag?.split(/[-_]/)[0]?.toLowerCase();
    if (language !== undefined && Object.hasOwn(messages, language)) {
      return language as Locale;
    }
  }
  return 'en';
}
