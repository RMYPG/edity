# Workspace

Edity is built in three repositories of `RMYPG`, checked out side by side:

| Repository      | Holds                                                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `edity`         | `@edity/core`, `@edity/astro` and the Editor, the contracts, and the glossary, decisions, specs and issues of all three |
| `edity-server`  | The server, in Go, and its OpenAPI file                                                                                 |
| `edity-sandbox` | The Site that development Publishes go to                                                                               |

## One repository per session

A session writes in the repository it started in. The other two are there to read, and to pass to a task that takes a checkout's path, such as `mise run record:prettier <edity>` in `edity-server`. On the owner's machine they are main checkouts that other sessions share, so a change there belongs to a session of that repository, in a worktree of its own.

## A change that crosses repositories

Each thing two repositories share has one owner. Change it there first, get that merged, then take it in the other, as its own pull request:

| Shared                                                  | Owner          | The other takes it by                                                                                   |
| ------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------- |
| The HTTP API, `api/openapi.yaml`                        | `edity-server` | `mise run api:pin <commit>` here, with a commit of its `main`                                           |
| The contracts, `contracts/`                             | `edity`        | A `contracts/vX.Y.Z` tag, which `edity-server`'s `go.mod` pins                                          |
| The approved tables, `.scratch/edity-access/tables.sql` | `edity`        | A copy in `edity-server`, `internal/database/testdata/tables.sql`                                       |
| How a content file is formatted                         | `edity-server` | `serverPrettier` in `packages/astro/src/prettier.ts`: follow "Content files and Prettier" in its README |
| `@edity/core` and `@edity/astro`                        | `edity`        | A release on npm, which `edity-sandbox`'s `package.json` takes                                          |

## Where Edity ends

These repositories end at what they publish: the npm packages, the contracts tags and the image `ghcr.io/rmypg/edity-server`, with its migrations inside.

`RMYPG/platform` owns everything that runs them: the server's manifests and its Site file in the cluster, each Site's routes, the Zitadel client, the database and its roles, every secret, the image's pin, the Pact Broker and the rollout status service. A change there is made by a session in that repository, under its rules.

When a change here needs one there (a new variable, a new migration to run, a new route, a new image to pin), finish this side and leave a journal handoff for `RMYPG/platform` that says what it has to change and from which commit.
