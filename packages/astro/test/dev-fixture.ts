import type { EdityOptions } from '@edity/astro';
import { dev } from 'astro';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { vi } from 'vitest';
import {
  copyFixture,
  editFile,
  fromSource,
  type Edits,
} from './build-fixture.js';
import { siteConfig } from './fixture/site-config.js';

export interface DevOptions extends EdityOptions {
  /** Changes to the copy's files before the server starts. */
  readonly edits?: Edits;
}

export interface DevSite {
  /** Reads a file of the copy, such as `src/content/home.schema.json`. */
  read(file: string): Promise<string>;
  /** Changes a file of the copy while the server runs. */
  edit(file: string, edit: (text: string) => string): Promise<void>;
  /**
   * Waits for a content load that is running or queued, then stops the server
   * and removes the copy. Astro queues a load a moment after an edit, so a
   * test waits for what its own edit changes before it stops.
   */
  stop(): Promise<void>;
}

/**
 * Runs `astro dev` on a copy of the fixture Site, with the integration read
 * from source. Astro keeps module-level state between `dev()` and `build()`,
 * so a test file that calls this must not build the fixture too. The server
 * listens on `EDITY_TEST_DEV_PORT`, or on a port the OS picks.
 */
export async function devFixture(options: DevOptions = {}): Promise<DevSite> {
  const { edits, ...edityOptions } = options;
  const { root, remove } = await copyFixture('dev-', edits);
  let server: Awaited<ReturnType<typeof dev>>;
  try {
    server = await dev({
      ...siteConfig(edityOptions),
      root,
      configFile: false,
      logLevel: 'silent',
      server: {
        host: '127.0.0.1',
        port: Number(process.env.EDITY_TEST_DEV_PORT ?? 0),
      },
      vite: { plugins: [fromSource] },
    });
  } catch (error) {
    await remove();
    throw error;
  }
  const read = (file: string) => readFile(join(root, file), 'utf8');
  return {
    read,
    edit: (file, edit) => editFile(root, file, edit),
    stop: async () => {
      try {
        // An edit can leave a load running, and stopping the server closes
        // the module runner its imports go through.
        await contentLoaded();
      } finally {
        await server.stop();
        await remove();
      }
    },
  };
}

// Astro's content layer is not one of its exports, so it is found beside its
// package.json. Node loads it for this file and for `dev()` alike, so both
// see the same layer.
const contentLayerModule = pathToFileURL(
  join(
    dirname(createRequire(import.meta.url).resolve('astro/package.json')),
    'dist/content/instance.js',
  ),
).href;

interface ContentLayers {
  readonly globalContentLayer: {
    /** The running server's content layer. */
    get(): { readonly loading: boolean } | null;
  };
}

/** Resolves once Astro has no content load running or queued. */
async function contentLoaded(): Promise<void> {
  const { globalContentLayer } = (await import(
    /* @vite-ignore */ contentLayerModule
  )) as ContentLayers;
  const layer = globalContentLayer.get();
  if (layer === null) throw new Error('Astro has no content layer to wait for');
  await vi.waitFor(
    () => {
      // Not `if (layer.loading)`: an Astro without it must not pass as done.
      if (layer.loading !== false) {
        throw new Error('Astro is still loading content');
      }
    },
    { timeout: 30_000, interval: 50 },
  );
}
