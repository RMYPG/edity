// Story 4 of Edity access: a Client the server refuses something is told why,
// in their language, and keeps their Draft. edity-server is mocked with
// page.route().
import type { Locator, Page } from '@playwright/test';
import type { SessionAnswer } from '../../src/editor/api.js';
import {
  ana,
  editAll,
  expect,
  field,
  keepDraft,
  keptDraft,
  mockPublishApi,
  recordRequests,
  test,
} from './editor.js';

/** A Publish's commit. */
const sha = 'a'.repeat(40);

/** The fixture page's title as built. */
const title = 'Fisioterapia que te devuelve el movimiento';

/** A Draft an earlier visit left. */
const draft = [{ path: 'hero.title', before: title, after: 'Otro título' }];

/** Ana, who may edit and not publish, and why. */
function editOnly(reason: string, locale = 'es'): SessionAnswer {
  return { ...ana, locale, permissions: ['view', 'edit'], reason };
}

const canPublishAgain = { status: 202, json: { sha, version: '1.4.3' } };

async function type(page: Page, path: string, text: string): Promise<void> {
  await editAll(page, path);
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
}

function publishButton(bar: Locator): Locator {
  return bar.getByRole('button', { name: 'Publicar' });
}

async function cookies(page: Page): Promise<string[]> {
  return (await page.context().cookies()).map(({ name }) => name);
}

const kept =
  'Los cambios que no hayas publicado siguen guardados en este navegador. Habla con quien gestiona tu acceso.';

for (const { reason, locale, text } of [
  {
    reason: 'no_access',
    locale: 'es',
    text: `Ya no tienes acceso a esta web. ${kept}`,
  },
  {
    reason: 'expired',
    locale: 'es',
    text: `Tu acceso a esta web ha terminado. ${kept}`,
  },
  {
    reason: 'paused',
    locale: 'en',
    text: "Editing this site is paused. Any changes you haven't published are still saved in this browser. Ask whoever manages your access.",
  },
  {
    reason: 'permission_denied',
    locale: 'es',
    text: `No tienes permiso para editar esta web. ${kept}`,
  },
  {
    reason: 'on_holiday',
    locale: 'es',
    text: `Ahora mismo no puedes editar esta web. ${kept}`,
  },
]) {
  test(`someone who may not edit (${reason}, ${locale}) is told why, over the page as a visitor sees it`, async ({
    page,
    signIn,
    editor,
  }) => {
    await keepDraft(page, draft);
    const visitorsBody = await page.locator('body').innerHTML();
    await signIn({ status: 403, json: { reason, locale } });

    await page.goto('/');

    const alert = editor.getByRole('alert');
    await expect(alert).toHaveText(new RegExp(`^${escaped(text)}`));
    await expect(editor.locator('[lang]')).toHaveAttribute('lang', locale);
    await expect(editor.getByRole('region')).toHaveCount(0);
    // Nothing of the Draft shows, and nothing of it is lost.
    expect(await page.locator('body').innerHTML()).toBe(visitorsBody);
    expect(await keptDraft(page)).toEqual(draft);
    // Access can come back, so the session is still asked about.
    expect(await cookies(page)).toContain('edity');

    await alert.getByRole('button').click();
    await expect(alert).toHaveCount(0);
  });
}

/** `text` as a regular expression reads it. */
function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test("the Draft survives a refusal and a reload, and is back with the Client's access", async ({
  page,
  signIn,
  editor,
  bar,
}) => {
  await keepDraft(page, draft);
  await signIn({ status: 403, json: { reason: 'paused', locale: 'es' } });
  await page.goto('/');
  await expect(editor.getByRole('alert')).toBeVisible();
  await page.reload();
  await expect(editor.getByRole('alert')).toBeVisible();

  await signIn();
  await page.reload();

  await expect(bar.getByRole('status')).toHaveText('1 cambio');
  await expect(field(page, 'hero.title').first()).toHaveText('Otro título');
  await expect(editor.getByRole('alert')).toHaveCount(0);
});

test('a 403 with no reason, as for another origin, says nothing and keeps the marker cookie', async ({
  page,
  signIn,
  editor,
}) => {
  await signIn({ status: 403 });
  const session = page.waitForResponse('**/_edity/api/session');

  await page.goto('/');
  await session;
  await page.waitForLoadState('networkidle');

  await expect(editor).toHaveCount(0);
  expect(await cookies(page)).toContain('edity');
});

test('a visitor who never logged in sees no change and asks the server for nothing', async ({
  page,
}) => {
  await keepDraft(page, draft);
  const requests = recordRequests(page);

  await page.reload();
  await page.waitForLoadState('networkidle');

  expect(requests).toEqual(['/']);
  await expect(page.locator('edity-root')).toHaveCount(0);
  await expect(field(page, 'hero.title').first()).toHaveText(title);
});

for (const { reason, text } of [
  {
    reason: 'permission_denied',
    text: 'No tienes permiso para publicar en esta web.',
  },
  { reason: 'paused', text: 'La publicación en esta web está en pausa.' },
  {
    reason: 'expired',
    text: 'Tu permiso para publicar en esta web ha terminado.',
  },
  {
    reason: 'no_access',
    text: 'Ya no tienes permiso para publicar en esta web.',
  },
  { reason: 'on_holiday', text: 'Ahora mismo no puedes publicar en esta web.' },
]) {
  test(`someone who may edit but not publish (${reason}) is told as the Editor opens`, async ({
    page,
    openEditor,
    bar,
    editor,
  }) => {
    await openEditor({ session: editOnly(reason) });
    const notice = editor.locator('.notice');
    const said = `${text} Puedes seguir editando: tus cambios se guardan en este navegador. Habla con quien gestiona tu acceso. Cuando puedas publicar, recarga la página.`;
    await expect(notice.locator('span')).toHaveText(said);

    await type(page, 'hero.title', 'Otro título');

    await expect(bar.getByRole('status')).toHaveText('1 cambio');
    await expect(publishButton(bar)).toBeDisabled();
    await expect(publishButton(bar)).toHaveAttribute('title', said);
    expect(await keptDraft(page)).toEqual(draft);

    // Closed for good, also after the visitor view and back.
    await notice.getByRole('button').click();
    await bar.getByRole('button', { name: 'Vista de visitante' }).click();
    await editor.getByRole('button', { name: 'Volver a editar' }).click();
    await expect(bar).toBeVisible();
    await expect(notice).toHaveCount(0);
    await expect(publishButton(bar)).toHaveAttribute('title', said);

    // Said again to whoever presses Publish, by keyboard here, and sends
    // nothing.
    const sent = recordRequests(page);
    await publishButton(bar).focus();
    await expect(publishButton(bar)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(notice.locator('span')).toHaveText(said);
    await notice.getByRole('button').click();
    // Playwright waits for a button to be enabled, so it is forced.
    await publishButton(bar).click({ force: true });
    await expect(notice.locator('span')).toHaveText(said);
    expect(sent).not.toContain('/_edity/api/publish');
  });
}

for (const { server, session } of [
  {
    server: 'a newer server, with a Permission it does not know',
    session: { ...ana, permissions: ['view', 'edit', 'publish', 'approve'] },
  },
  {
    server: 'a server from before Permissions, which sends none',
    session: { name: ana.name, locale: ana.locale, site: ana.site },
  },
]) {
  test(`against ${server}, the Client publishes`, async ({
    page,
    openEditor,
    bar,
    editor,
  }) => {
    const api = await mockPublishApi(page);
    api.publish = canPublishAgain;
    await openEditor({ session });
    await type(page, 'hero.title', 'Otro título');
    await expect(editor.locator('.notice')).toHaveCount(0);
    await expect(publishButton(bar)).not.toHaveAttribute('title');

    await publishButton(bar).click();

    await expect(bar.getByRole('status')).toHaveText('Sin cambios');
    expect(api.published).toHaveLength(1);
  });
}

test('access that ends while editing stops the Publish, and the Draft is there when it returns', async ({
  page,
  openEditor,
  signIn,
  bar,
  editor,
}) => {
  const api = await mockPublishApi(page);
  api.publish = { status: 403, json: { reason: 'no_access' } };
  await openEditor();
  await type(page, 'hero.title', 'Otro título');

  await publishButton(bar).click();

  await expect(editor.getByRole('alert').locator('span')).toHaveText(
    'No se ha podido publicar. Ya no tienes acceso a esta web. Tu borrador está a salvo. Habla con quien gestiona tu acceso.',
  );
  await expect(field(page, 'hero.title').first()).toHaveText('Otro título');
  expect(await keptDraft(page)).toEqual(draft);

  await signIn({ status: 403, json: { reason: 'no_access', locale: 'es' } });
  await page.reload();
  await expect(editor.getByRole('alert')).toContainText(
    'Ya no tienes acceso a esta web.',
  );
  expect(await keptDraft(page)).toEqual(draft);

  await signIn();
  await page.reload();
  await expect(field(page, 'hero.title').first()).toHaveText('Otro título');
  api.publish = canPublishAgain;
  await publishButton(bar).click();
  await expect(bar.getByRole('status')).toHaveText('Sin cambios');
  expect(api.published.at(-1)).toEqual({ page: 'home', changes: draft });
});

for (const { reason, text } of [
  { reason: 'expired', text: 'Tu acceso a esta web ha terminado.' },
  {
    reason: 'permission_denied',
    text: 'No tienes permiso para publicar estos cambios.',
  },
  { reason: 'paused', text: 'La publicación en esta web está en pausa.' },
  { reason: 'on_holiday', text: 'Ahora mismo no puedes publicar en esta web.' },
]) {
  test(`a refused Publish (${reason}) says why, keeps the Draft through a reload, and can be tried again`, async ({
    page,
    openEditor,
    bar,
    editor,
  }) => {
    const api = await mockPublishApi(page);
    api.publish = { status: 403, json: { reason } };
    await openEditor();
    await type(page, 'hero.title', 'Otro título');

    await publishButton(bar).click();

    await expect(editor.getByRole('alert').locator('span')).toHaveText(
      `No se ha podido publicar. ${text} Tu borrador está a salvo. Habla con quien gestiona tu acceso.`,
    );
    await page.reload();
    await expect(bar.getByRole('status')).toHaveText('1 cambio');

    // Once the pause ends, say.
    api.publish = canPublishAgain;
    await publishButton(bar).click();
    await expect(bar.getByRole('status')).toHaveText('Sin cambios');
    await expect(editor.getByRole('alert')).toHaveCount(0);
  });
}

test('a Publish refused for its origin, with no reason, is one the server did not accept', async ({
  page,
  openEditor,
  bar,
  editor,
}) => {
  const api = await mockPublishApi(page);
  api.publish = { status: 403 };
  await openEditor();
  await type(page, 'hero.title', 'Otro título');

  await publishButton(bar).click();

  await expect(editor.getByRole('alert')).toContainText(
    'El servidor no ha aceptado esta publicación.',
  );
  expect(await keptDraft(page)).toEqual(draft);
});

test('a refusal while a Publish is followed says why, and it is followed again once access returns', async ({
  page,
  openEditor,
  signIn,
  bar,
  editor,
}) => {
  await page.clock.install();
  const api = await mockPublishApi(page);
  api.publish = canPublishAgain;
  api.status[sha] = { status: 403, json: { reason: 'no_access' } };
  await openEditor();
  await type(page, 'hero.title', 'Otro título');
  await publishButton(bar).click();
  const asked = () => api.asked.get(sha) ?? 0;
  const current = editor.locator('.progress [aria-current="step"]');
  await expect(current).toHaveText('Validando');
  await type(page, 'hero.title', 'Uno más');
  const unsent = [
    { path: 'hero.title', before: 'Otro título', after: 'Uno más' },
  ];

  await page.clock.fastForward(5_000);

  const alert = editor.getByRole('alert').locator('span');
  const said =
    'Ya no tienes acceso a esta web y no se puede comprobar cómo va la publicación. Tus cambios están guardados. Habla con quien gestiona tu acceso.';
  await expect(alert).toHaveText(said);
  await expect.poll(asked).toBe(1);

  // Asked again, but no more often than every 30 seconds.
  await page.clock.fastForward(20_000);
  await page.waitForTimeout(500);
  expect(asked()).toBe(1);
  await page.clock.fastForward(11_000);
  await expect.poll(asked).toBe(2);
  await expect(alert).toHaveText(said);

  // Over a reload of someone who may not edit, the Publish stays followed.
  await signIn({ status: 403, json: { reason: 'no_access', locale: 'es' } });
  await page.reload();
  await expect(editor.getByRole('alert')).toBeVisible();

  api.status[sha] = {
    status: 200,
    json: { stage: 'live', version: '1.4.3' },
  };
  expect(await keptDraft(page)).toEqual(unsent);
  await signIn();
  await page.reload();
  await expect(current).toHaveText('En la web');
  await expect(editor.getByRole('alert')).toHaveCount(0);
  await expect(bar.getByRole('status')).toHaveText('1 cambio');
});

test('the refusal of a followed Publish goes once the server answers again', async ({
  page,
  openEditor,
  bar,
  editor,
}) => {
  await page.clock.install();
  const api = await mockPublishApi(page);
  api.publish = canPublishAgain;
  api.status[sha] = { status: 403, json: { reason: 'expired' } };
  await openEditor();
  await type(page, 'hero.title', 'Otro título');
  await publishButton(bar).click();
  await expect(editor.locator('.progress')).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(editor.getByRole('alert')).toContainText(
    'Tu acceso a esta web ha terminado y no se puede comprobar',
  );

  api.status[sha] = {
    status: 200,
    json: { stage: 'deploying', version: '1.4.3' },
  };
  await page.clock.fastForward(31_000);

  await expect(editor.locator('.progress [aria-current="step"]')).toHaveText(
    'Subiendo a la web',
  );
  await expect(editor.getByRole('alert')).toHaveCount(0);
});

test('someone who logs in again and may not publish is not told to press Publish', async ({
  page,
  openEditor,
  signIn,
  bar,
  editor,
}) => {
  const api = await mockPublishApi(page);
  api.publish = { status: 401 };
  await page.route('**/_edity/login**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Zitadel</title>',
    }),
  );
  await openEditor();
  await type(page, 'hero.title', 'Otro título');
  await publishButton(bar).click();
  await expect(page).toHaveURL(/\/_edity\/login\?return=%2F$/);

  await signIn({ session: editOnly('permission_denied') });
  await page.goto('/');

  await expect(bar.getByRole('status')).toHaveText('1 cambio');
  await expect(editor.locator('.notice span')).toHaveText(
    /^No tienes permiso para publicar en esta web\./,
  );
  await expect(editor.locator('.notice')).toHaveCount(1);
});

test('a Client who may edit but not follow a Publish is not told they may not edit, and can close it', async ({
  page,
  openEditor,
  bar,
  editor,
}) => {
  await page.clock.install();
  const api = await mockPublishApi(page);
  api.publish = canPublishAgain;
  api.status[sha] = { status: 403, json: { reason: 'permission_denied' } };
  await openEditor({
    session: { ...ana, permissions: ['edit', 'publish'] },
  });
  await type(page, 'hero.title', 'Otro título');
  await publishButton(bar).click();
  await expect(editor.locator('.progress')).toBeVisible();

  await page.clock.fastForward(5_000);

  const alert = editor.getByRole('alert');
  await expect(alert).toHaveText(
    'No tienes permiso para ver cómo va la publicación. Tus cambios están guardados. Habla con quien gestiona tu acceso.',
  );
  // Not ended, and still the Client can close it.
  await editor.locator('.progress').getByRole('button').click();
  await expect(editor.locator('.progress')).toHaveCount(0);
  await expect(alert).toHaveCount(0);
  await page.reload();
  await expect(bar).toBeVisible();
  await expect(editor.locator('.progress')).toHaveCount(0);
});

test('a refusal followed by answers that say nothing is said once', async ({
  page,
  openEditor,
  bar,
  editor,
}) => {
  await page.clock.install();
  const api = await mockPublishApi(page);
  api.publish = canPublishAgain;
  api.status[sha] = { status: 403, json: { reason: 'no_access' } };
  await openEditor();
  await type(page, 'hero.title', 'Otro título');
  await publishButton(bar).click();
  await expect(editor.locator('.progress')).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(editor.getByRole('alert')).toBeVisible();

  api.status[sha] = { status: 503 };
  for (const [wait, asks] of [
    [31_000, 2],
    [6_000, 3],
  ] as const) {
    await page.clock.fastForward(wait);
    await expect.poll(() => api.answered.get(sha)).toBe(asks);
  }

  await expect(editor.locator('.notice')).toHaveCount(1);
  await expect(editor.getByRole('alert')).toContainText(
    'Ya no tienes acceso a esta web',
  );
});
