// Signing out from the Editor (A2). edity-server is mocked with page.route().
import type { BrowserContext, Page } from '@playwright/test';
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

test('with a Draft, the Client is told that it is saved, and it is there when they are back', async ({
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
    'Tienes 1 cambio sin publicar. De momento está guardado en este navegador. ¿Quieres cerrar sesión?',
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
    'Tienes 1 cambio sin publicar. No está guardado en este navegador y se perderá. ¿Quieres cerrar sesión?',
  ]);
  expect(calls.asked).toBe(0);
});

test('when another tab put its own Draft in its place, the Client is told that theirs will be lost', async ({
  page,
  context,
  openEditor,
  bar,
}) => {
  const calls = await mockLogout(page, context);
  const asked = dialogs(page, false);
  await openEditor();
  await editAll(page, 'hero.title');
  await page.keyboard.type('Otro título');
  const other = await context.newPage();
  await other.route('**/_edity/api/session', (route) =>
    route.fulfill({ json: ana }),
  );
  await other.goto('/');
  await expect(other.locator('edity-root').getByRole('region')).toBeVisible();
  await editAll(other, 'hero.title');
  await other.keyboard.type('El de la otra pestaña');
  await expect
    .poll(async () => (await keptDraft(page))?.[0]?.after)
    .toBe('El de la otra pestaña');
  await page.bringToFront();

  await bar.getByRole('button', signOutButton).click();

  expect(asked).toEqual([
    'Tienes 1 cambio sin publicar. No está guardado en este navegador y se perderá. ¿Quieres cerrar sesión?',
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
    // By keyboard, the Client is where they were.
    await expect(bar.getByRole('button', signOutButton)).toBeFocused();

    // What the last try came to goes as the next one starts.
    let answer = () => {};
    const held = new Promise<void>((resolve) => (answer = resolve));
    const retried = await mockLogout(page, context, { held });
    await page.keyboard.press('Enter');
    await expect.poll(() => retried.asked).toBe(1);
    await expect(alert).toHaveCount(0);
    answer();
    await expect(editor).toHaveCount(0);
    expect(await keptDraft(page)).toEqual(draft);
  });
}

test('when the server does not answer, the Client is told after a while, and can close the notice', async ({
  page,
  context,
  openEditor,
  editor,
  bar,
}) => {
  await page.clock.install();
  const calls = await mockLogout(page, context, {
    held: new Promise<void>(() => {}),
  });
  await openEditor();
  await bar.getByRole('button', signOutButton).click();
  await expect.poll(() => calls.asked).toBe(1);
  await page.clock.fastForward(10_000);
  await expect(bar.getByRole('button', signOutButton)).toBeDisabled();

  await page.clock.fastForward(6_000);

  const alert = editor.getByRole('alert');
  await expect(alert).toContainText('No se ha podido cerrar la sesión.');
  await expect(bar.getByRole('button', signOutButton)).toBeEnabled();
  await alert.getByRole('button').click();
  await expect(alert).toHaveCount(0);
});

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

  for (const name of [
    'Descartar',
    'Publicar',
    'Vista de visitante',
    'Cerrar sesión',
  ]) {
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

for (const { locale, name } of [
  { locale: 'es', name: 'Cerrar sesión' },
  { locale: 'en', name: 'Sign out' },
]) {
  for (const width of [700, 600, 390, 360, 320]) {
    test(`in a window ${width} px wide (${locale}), every button of the bar can be reached, and the count read`, async ({
      page,
      context,
      openEditor,
      bar,
    }) => {
      const calls = await mockLogout(page, context, { status: 503 });
      await page.setViewportSize({ width, height: 664 });
      await openEditor({
        session: { ...ana, locale, name: 'María Fernanda de la Cruz' },
      });
      const around = (await bar.boundingBox())!;
      expect(around.x).toBeGreaterThanOrEqual(0);
      expect(around.x + around.width).toBeLessThanOrEqual(width);

      // Nothing covers the count, and none of it is cut.
      const count = bar.getByRole('status');
      expect(
        await count.evaluate((element) => {
          const text = document.createRange();
          text.selectNodeContents(element);
          const { left, right } = text.getBoundingClientRect();
          const box = element.getBoundingClientRect();
          const badge = element.parentElement!.querySelector('.avatar')!;
          const { right: badgeEnd } = badge.getBoundingClientRect();
          const badgeShows = innerWidth > 560;
          return (
            left >= box.left - 1 &&
            right <= box.right + 1 &&
            (!badgeShows || badgeEnd <= box.left)
          );
        }),
      ).toBe(true);

      for (const button of await bar.getByRole('button').all()) {
        await button.scrollIntoViewIfNeeded();
        const box = (await button.boundingBox())!;
        // Browsers scroll by whole pixels.
        expect(box.x).toBeGreaterThan(around.x - 1);
        expect(box.x + box.width).toBeLessThan(around.x + around.width + 1);
      }
      await bar.getByRole('button', { name }).click();
      await expect.poll(() => calls.asked).toBe(1);
    });
  }
}
