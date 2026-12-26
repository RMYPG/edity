// What the Editor says when the server refuses the Client something, in every
// language it speaks (N6). i18n.ts gives it to the Editor as `t.refusals`.
//
// The server says why with a short code, and a newer server may add codes
// (`Reason` in its OpenAPI file), so a code without a text of its own gets a
// general one.
import type { KnownReason, Reason } from './api.js';
import type { Locale } from './i18n.js';

/**
 * One text for each reason the server is known to give, and `other` for the
 * rest. A reason the OpenAPI file adds fails the type-check until every table
 * has its text.
 */
export type ReasonTexts = Readonly<Record<KnownReason | 'other', string>>;

/** Every text about a refusal that the Editor shows or gives screen readers. */
export interface RefusalMessages {
  /** May not edit: said in place of the Editor. */
  noEditing(reason: Reason): string;
  /** May edit but not publish: said as the Editor opens. */
  noPublishing(reason: Reason): string;
  /** A Publish was refused. */
  publishRefused(reason: Reason): string;
  /** The server would not say how the last Publish is going. */
  progressRefused(reason: Reason): string;
}

/** The text of `reason` in `texts`, or the general one. */
function textFor(texts: ReasonTexts, reason: Reason): string {
  return texts[
    Object.hasOwn(texts, reason) ? (reason as KnownReason) : 'other'
  ];
}

interface Texts {
  /** Why the Client may not edit the Site. */
  readonly editing: ReasonTexts;
  /** Why the Client, who may edit, may not publish. */
  readonly publishing: ReasonTexts;
  /** Why a Publish was refused: by then editing may be gone too. */
  readonly publish: ReasonTexts;
  /**
   * Why the Client may not see how a Publish is going. That takes `view`
   * alone, so they may still edit and publish: the texts say nothing of it.
   */
  readonly progress: ReasonTexts;
  /** That the Editor has to be loaded again to publish. */
  readonly reload: string;
  /** That the Changes not yet published are kept. */
  readonly kept: string;
  /** That the Client may go on editing. */
  readonly goOn: string;
  /** About this Publish alone: an earlier one, unanswered, may have gone. */
  readonly notPublished: string;
  readonly draftSafe: string;
  readonly changesSaved: string;
  /** Who to turn to. */
  readonly ask: string;
}

function messages(texts: Texts): RefusalMessages {
  const sentences = (...parts: string[]) => parts.join(' ');
  return {
    noEditing: (reason) =>
      sentences(textFor(texts.editing, reason), texts.kept, texts.ask),
    noPublishing: (reason) =>
      sentences(
        textFor(texts.publishing, reason),
        texts.goOn,
        texts.ask,
        texts.reload,
      ),
    publishRefused: (reason) =>
      sentences(
        texts.notPublished,
        textFor(texts.publish, reason),
        texts.draftSafe,
        texts.ask,
      ),
    progressRefused: (reason) =>
      sentences(textFor(texts.progress, reason), texts.changesSaved, texts.ask),
  };
}

const editing = {
  es: {
    paused: 'La edición de esta web está en pausa.',
    permission_denied: 'No tienes permiso para editar esta web.',
    expired: 'Tu acceso a esta web ha terminado.',
    no_access: 'Ya no tienes acceso a esta web.',
    other: 'Ahora mismo no puedes editar esta web.',
  },
  en: {
    paused: 'Editing this site is paused.',
    permission_denied: "You don't have permission to edit this site.",
    expired: 'Your access to this site has ended.',
    no_access: 'You no longer have access to this site.',
    other: "You can't edit this site right now.",
  },
} satisfies Record<Locale, ReasonTexts>;

export const refusalMessages: Readonly<Record<Locale, RefusalMessages>> = {
  es: messages({
    editing: editing.es,
    publishing: {
      paused: 'La publicación en esta web está en pausa.',
      permission_denied: 'No tienes permiso para publicar en esta web.',
      expired: 'Tu permiso para publicar en esta web ha terminado.',
      no_access: 'Ya no tienes permiso para publicar en esta web.',
      other: 'Ahora mismo no puedes publicar en esta web.',
    },
    publish: {
      paused: 'La publicación en esta web está en pausa.',
      permission_denied: 'No tienes permiso para publicar estos cambios.',
      expired: editing.es.expired,
      no_access: editing.es.no_access,
      other: 'Ahora mismo no puedes publicar en esta web.',
    },
    progress: {
      paused:
        'No se puede comprobar cómo va la publicación porque hay una pausa.',
      permission_denied: 'No tienes permiso para ver cómo va la publicación.',
      expired:
        'Tu acceso a esta web ha terminado y no se puede comprobar cómo va la publicación.',
      no_access:
        'Ya no tienes acceso a esta web y no se puede comprobar cómo va la publicación.',
      other: 'Ahora mismo no puedes ver cómo va la publicación.',
    },
    reload: 'Cuando puedas publicar, recarga la página.',
    kept: 'Los cambios que no hayas publicado siguen guardados en este navegador.',
    goOn: 'Puedes seguir editando: tus cambios se guardan en este navegador.',
    notPublished: 'No se ha podido publicar.',
    draftSafe: 'Tu borrador está a salvo.',
    changesSaved: 'Tus cambios están guardados.',
    ask: 'Habla con quien gestiona tu acceso.',
  }),
  en: messages({
    editing: editing.en,
    publishing: {
      paused: 'Publishing this site is paused.',
      permission_denied: "You don't have permission to publish this site.",
      expired: 'Your permission to publish this site has ended.',
      no_access: 'You no longer have permission to publish this site.',
      other: "You can't publish this site right now.",
    },
    publish: {
      paused: 'Publishing this site is paused.',
      permission_denied: "You don't have permission to publish these changes.",
      expired: editing.en.expired,
      no_access: editing.en.no_access,
      other: "You can't publish this site right now.",
    },
    progress: {
      paused: "This Publish's progress can't be checked because of a pause.",
      permission_denied:
        "You don't have permission to see how this Publish is going.",
      expired:
        "Your access to this site has ended, so this Publish's progress can't be checked.",
      no_access:
        "You no longer have access to this site, so this Publish's progress can't be checked.",
      other: "You can't see how this Publish is going right now.",
    },
    reload: 'Reload the page once you can publish.',
    kept: "Any changes you haven't published are still saved in this browser.",
    goOn: 'You can still edit: your changes are saved in this browser.',
    notPublished: 'This Publish did not go through.',
    draftSafe: 'Your draft is safe.',
    changesSaved: 'Your changes are saved.',
    ask: 'Ask whoever manages your access.',
  }),
};
