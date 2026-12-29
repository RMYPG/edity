// Signing out from the Editor (A2). edity-server is mocked with page.route().
import type { BrowserContext, Page } from '@playwright/test';
import {
  editAll,
  expect,
  field,
  keepDraft,
  keptDraft,
  mockPublishApi,
  recordRequests,
  test,
} from './editor.js';

/** The fixture page's title as built. */
const title = 'Fisioterapia que te devuelve el movimiento';

/** A Draft an earlier visit left. */
const draft = [{ path: 'hero.title', before: title, after: 'Otro título' }];

const signOutButton = { name: 'Cerrar sesión' };

/**
 * The server's logout, which ends the session and clears the marker cookie,
 * or answers `status`. `asked` counts the calls. `held` holds back the answer.
 */
async function mockLogout(
  page: Page,
  context: BrowserContext,
  { status = 204, held }: { status?: number; held?: Promise<void> } = {},
) {
  const calls = { asked: 0 };
  await page.unroute('**/_edity/api/auth/logout');
  await page.route('**/_edity/api/auth/logout', async (route) => {
    expect(route.request().method()).toBe('POST');
    calls.asked++;
    await held;
    if (status === 204) {
      await context.clearCookies({ name: 'edity' });
      await page.route('**/_edity/api/session', (session) =>
        session.fulfill({ status: 401 }),
      );
    }
    await route.fulfill({ status });
  });
  return calls;
}

/** The questions the browser asks from now on, each answered with `answer`. */
function dialogs(page: Page, answer: boolean): string[] {
  const asked: string[] = [];
  page.on('dialog', (dialog) => {
    asked.push(dialog.message());
    void (answer ? dialog.accept() : dialog.dismiss());
  });
  return asked;
}

test('signing out leaves the page as a visitor sees it, and loads no Editor again', async ({
  page,
  context,
  openEditor,
  editor,
  bar,
}) => {
  await page.goto('/');
  const visitorsBody = await page.locator('body').innerHTML();
  const calls = await mockLogout(page, context);
  const asked = dialogs(page, true);
  await openEditor();
  const requests = recordRequests(page);

  await bar.getByRole('button', signOutButton).click();

  await expect(editor).toHaveCount(0);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual(['/_edity/api/auth/logout', '/']);
  expect(await page.locator('body').innerHTML()).toBe(visitorsBody);
  expect(calls.asked).toBe(1);
  // There was nothing to lose, so nothing to ask.
  expect(asked).toEqual([]);
});

test('with a Draft, the Client is told that it stays, and it is there when they are back', async ({
  page,
  context,
  signIn,
  openEditor,
  editor,
  bar,
}) => {
  await mockLogout(page, context);
  const asked = dialogs(page, true);
  await openEditor();
  // Still in the Field, as someone who goes straight for the button.
  await editAll(page, 'hero.title');
  await page.keyboard.type('Otro título');

  await bar.getByRole('button', signOutButton).click();

  await expect(editor).toHaveCount(0);
  await expect(field(page, 'hero.title').first()).toHaveText(title);
  expect(asked).toEqual([
    'Tienes 1 cambio sin publicar. Se queda guardado en este navegador para cuando vuelvas a entrar. ¿Quieres cerrar sesión?',
  ]);
  expect(await keptDraft(page)).toEqual(draft);

  await signIn();
  await page.reload();
  await expect(bar.getByRole('status')).toHaveText('1 cambio');
  await expect(field(page, 'hero.title').first()).toHaveText('Otro título');
});

test('a Client who does not agree stays signed in, with their Draft', async ({
  page,
  context,
  openEditor,
  bar,
}) => {
  await keepDraft(page, draft);
  const calls = await mockLogout(page, context);
  const asked = dialogs(page, false);
  await openEditor();

  await bar.getByRole('button', signOutButton).click();

  expect(asked).toHaveLength(1);
  expect(calls.asked).toBe(0);
  await expect(bar.getByRole('status')).toHaveText('1 cambio');
  await expect(bar.getByRole('button', signOutButton)).toBeEnabled();
});

test('when the browser cannot keep the Draft, the Client is told that it will be lost', async ({
  page,
  context,
  openEditor,
  bar,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  const calls = await mockLogout(page, context);
  const asked = dialogs(page, false);
  await openEditor();
  await editAll(page, 'hero.title');
  await page.keyboard.type('Otro título');

  await bar.getByRole('button', signOutButton).click();

  expect(asked).toEqual([
    'Tienes 1 cambio sin publicar. Este navegador no puede guardarlo y se perderá. ¿Quieres cerrar sesión?',
  ]);
  expect(calls.asked).toBe(0);
});

for (const status of [403, 503]) {
  test(`when signing out does not work (${status}), the Client is told, and can go on or try again`, async ({
    page,
    context,
    openEditor,
    editor,
    bar,
  }) => {
    await keepDraft(page, draft);
    await mockLogout(page, context, { status });
    dialogs(page, true);
    await openEditor();

    await bar.getByRole('button', signOutButton).click();

    const alert = editor.getByRole('alert');
    await expect(alert.locator('span')).toHaveText(
      'No se ha podido cerrar la sesión. Vuelve a intentarlo.',
    );
    await expect(bar.getByRole('button', { name: 'Publicar' })).toBeEnabled();
    await expect(field(page, 'hero.title').first()).toHaveAttribute(
      'contenteditable',
      'plaintext-only',
    );
    await alert.getByRole('button').click();
    await expect(alert).toHaveCount(0);

    await mockLogout(page, context);
    await bar.getByRole('button', signOutButton).click();
    await expect(editor).toHaveCount(0);
    expect(await keptDraft(page)).toEqual(draft);
  });
}

test('nothing can be published or edited while the Client is being signed out', async ({
  page,
  context,
  openEditor,
  editor,
  bar,
}) => {
  await keepDraft(page, draft);
  let answer = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  const calls = await mockLogout(page, context, { held });
  dialogs(page, true);
  await openEditor();

  await bar.getByRole('button', signOutButton).click();

  for (const name of ['Descartar', 'Publicar', 'Cerrar sesión']) {
    await expect(bar.getByRole('button', { name })).toBeDisabled();
  }
  await expect(page.locator('[contenteditable]')).toHaveCount(0);
  answer();
  await expect(editor).toHaveCount(0);
  expect(calls.asked).toBe(1);
});

test('nobody can sign out while a Publish is on its way, and can once it is followed', async ({
  page,
  context,
  openEditor,
  editor,
  bar,
}) => {
  await keepDraft(page, draft);
  const calls = await mockLogout(page, context);
  const asked = dialogs(page, true);
  const sha = 'a'.repeat(40);
  const api = await mockPublishApi(page);
  api.status[sha] = {
    status: 200,
    json: { stage: 'validating', version: '1.4.3' },
  };
  let answer = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route('**/_edity/api/publish', async (route) => {
    await held;
    await route.fulfill({ status: 202, json: { sha, version: '1.4.3' } });
  });
  await openEditor();

  await bar.getByRole('button', { name: 'Publicar' }).click();
  await expect(bar.getByRole('button', signOutButton)).toBeDisabled();
  answer();

  // The server goes on with it, whoever is signed in.
  await expect(editor.locator('.progress')).toBeVisible();
  await bar.getByRole('button', signOutButton).click();
  await expect(editor).toHaveCount(0);
  expect(calls.asked).toBe(1);
  expect(asked).toEqual([]);
});

for (const width of [390, 360, 320]) {
  test(`every button of the bar can be reached on a phone ${width} px wide`, async ({
    page,
    openEditor,
    bar,
    isMobile,
  }) => {
    test.skip(!isMobile, 'only a phone is that narrow');
    await page.setViewportSize({ width, height: 664 });
    await openEditor();
    const around = (await bar.boundingBox())!;
    expect(around.x).toBeGreaterThanOrEqual(0);
    expect(around.x + around.width).toBeLessThanOrEqual(width);

    for (const button of await bar.getByRole('button').all()) {
      await button.scrollIntoViewIfNeeded();
      const box = (await button.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(around.x);
      expect(box.x + box.width).toBeLessThanOrEqual(around.x + around.width);
    }
  });
}
