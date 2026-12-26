/**
 * edity-server's API, as openapi-typescript generates it from the pinned
 * api/openapi.yaml. Do not edit: run `mise run api:generate`.
 */

export interface paths {
    readonly "/_edity/login": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Log in
         * @description Starts logging in: redirects to Zitadel, with OIDC's authorization
         *     code flow and PKCE (A1), and asks the person to authenticate there
         *     even if Zitadel already has a session for them. The browser navigates
         *     here; the Editor does not fetch it.
         */
        readonly get: operations["login"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/_edity/api/auth/callback": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Finish logging in
         * @description Where Zitadel sends the browser back after a login. Zitadel tells who
         *     the person is, and Edity's own database what they may do: when they
         *     may view the Site, it sets the session cookie and the `edity=1` marker
         *     and goes back to the path the login was asked to `return` to (A1). The
         *     browser navigates here; the Editor does not fetch it.
         */
        readonly get: operations["finishLogin"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/_edity/api/auth/logout": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Log out
         * @description Ends the Client's session and clears both cookies (A2). It does so
         *     whether or not the request carried a session.
         */
        readonly post: operations["logout"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/_edity/api/session": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Who is logged in
         * @description The Client the session is for, when they may edit the Site, and what
         *     else they may do. The session cookie is `HttpOnly`, so the Editor asks
         *     here before it starts, and removes itself on a 401 (A4).
         *
         *     Whoever may not edit gets a 403 with the reason, even if they may view
         *     the Site or publish: the Editor has nothing to offer them but that
         *     reason. So a 200 always means that the Editor may start, also to a
         *     client that doesn't read `permissions`.
         */
        readonly get: operations["getSession"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/_edity/api/publish": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly get?: never;
        readonly put?: never;
        /**
         * Publish a Draft
         * @description Publishes the Changes of a Draft on one page (P3). The server reads
         *     the page's content and Field definitions from the Site repository at
         *     `main` HEAD, and validates the Changes against them (V1). A Change
         *     whose stored value is no longer its `before` is a Conflict (V2),
         *     unless the stored value is its `after` already: that Change is
         *     already published, whatever its `before`, and has nothing to commit.
         *     The Changes that merge become one commit on top of that HEAD, with a
         *     patch bump of the Site's `package.json`, which a workflow in the
         *     Site repository then cuts as a Release (V3).
         *
         *     A session can outlive the Client's access, so the server asks Edity's
         *     database at each Publish whether they may publish: once the request is
         *     validated, before it counts against the Site's rate limit, and again
         *     just before it commits, when it knows what kinds of Field the Changes
         *     write. Access removed until then stops the Publish. A Publish that is
         *     past it finishes.
         *
         *     The Release ships everything on `main`. Once it has answered, the
         *     server reports on an issue of the Site repository the commits since
         *     the last Release that the edity-publisher GitHub App did not make and
         *     that change more than content (V7). Reporting them never delays or
         *     fails the Publish.
         */
        readonly post: operations["publish"];
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
    readonly "/_edity/api/publish/{sha}": {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /**
         * Progress of a Publish
         * @description Where the Release of a Publish's commit is, and whether the Site runs
         *     it (P4). The server works it out on each request from GitHub and,
         *     once the commit is released, from the platform's rollout status
         *     service, and stores nothing (V8), so the progress survives a reload
         *     and a restart of the server. A commit counts as released once its
         *     Release or a newer one contains it, and as live once the Site runs
         *     one of them (P8).
         *
         *     Requests for the same commit within 5 seconds get the same answer, so
         *     polling more often than that tells nothing more.
         *
         *     The server answers `failed` only once an issue on the Site repository
         *     tells the Developer what failed (V6), so the Editor can tell the
         *     Client that the Developer has been notified (P5).
         */
        readonly get: operations["getPublishStatus"];
        readonly put?: never;
        readonly post?: never;
        readonly delete?: never;
        readonly options?: never;
        readonly head?: never;
        readonly patch?: never;
        readonly trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description The Client a session is for. */
        readonly Session: {
            /** @description The Client's name, as Zitadel had it when they last logged in. */
            readonly name: string;
            /**
             * @description The Client's locale in Zitadel, such as `es` or `en-GB`, which the
             *     Editor's language follows (N6), or the Site's `locale` in the
             *     Sites file when the Client has none.
             */
            readonly locale: string;
            /** @description The Site's `id` in the server's Sites file, such as `edity-sandbox`. */
            readonly site: string;
            /**
             * @description What the Client may do on the Site now, each once. A pause leaves
             *     out what it stops. In a session `edit` is always there.
             *
             *     - `view`: follow a Publish's progress.
             *     - `edit`: edit the Site's content in the Editor.
             *     - `publish`: publish what they edit.
             *
             *     A newer server may add others.
             * @example [
             *       "view",
             *       "edit",
             *       "publish"
             *     ]
             */
            readonly permissions: readonly string[];
            /**
             * @description Why the Client may not publish, when `publish` is not among
             *     `permissions`, and only then.
             */
            readonly reason?: components["schemas"]["Reason"];
        };
        /** @description Why the Client may not do what they asked for. */
        readonly Refusal: {
            readonly reason: components["schemas"]["Reason"];
        };
        /** @description Why the Client may not edit the Site, and the language to say it in. */
        readonly SessionRefusal: {
            readonly reason: components["schemas"]["Reason"];
            /** @description The Client's locale, as in `Session`. */
            readonly locale: string;
        };
        /**
         * @description The code of a reason: one of `KnownReason`, or one that a newer server
         *     added, which a client takes as a refusal like any other.
         */
        readonly Reason: components["schemas"]["KnownReason"] | string;
        /**
         * @description The reasons this version of the server gives. When several apply, it is
         *     the first of them:
         *
         *     - `paused`: a pause of the Site or of an Organization is all that stops
         *       the Client.
         *     - `permission_denied`: they have access to the Site, but not for this.
         *       Also a Publish that writes a List with a kind of Field inside that no
         *       Permission covers. A Change straight to such a Field is a 422.
         *     - `expired`: their access ended on its date.
         *     - `no_access`: they have none: it was removed or never given, or the
         *       Site or the Organization is closed.
         * @enum {string}
         */
        readonly KnownReason: "paused" | "permission_denied" | "expired" | "no_access";
        /** @description The Changes of a Draft on one page, as Publish sends them (P3). */
        readonly PublishRequest: {
            /**
             * @description The page's name, its content collection's. Its content is
             *     `src/content/<page>.json` in the Site repository, and its generated
             *     JSON Schema `src/content/<page>.schema.json`.
             * @example home
             */
            readonly page: string;
            /** @description The Draft's Changes, in the order the Client made them. */
            readonly changes: readonly components["schemas"]["Change"][];
        };
        /**
         * @description One Change of a Draft: an edit to a Field, or to the structure of a
         *     List, which is one Change for the whole List (S7).
         */
        readonly Change: {
            /**
             * @description The content path of the Field or List. The path of an Item that is
             *     an object, such as `plans.1`, names neither.
             */
            readonly path: components["schemas"]["ContentPath"];
            /**
             * @description The value the Client changed: the one in the content the page was
             *     built from when they first made the Change. The server compares it
             *     with the stored value to find Conflicts (V2).
             */
            readonly before: components["schemas"]["ContentValue"];
            /** @description The value in the Draft. */
            readonly after: components["schemas"]["ContentValue"];
        };
        /**
         * @description Where a Field, a List or an Item is in a page's content: its keys and
         *     Item indices, dot-separated.
         * @example hero.title
         * @example services
         * @example plans.1.price
         * @example plans.1.features.0
         */
        readonly ContentPath: string;
        /** @description A value in a page's content, the Editor's `ContentValue`. */
        readonly ContentValue: string | number | ContentValueArray | {
            readonly [key: string]: components["schemas"]["ContentValue"];
        };
        /** @description A Publish that was committed, or, when every Change was already published, the page's last Publish. */
        readonly Published: {
            /** @description The commit's sha, to follow its progress with `getPublishStatus`. */
            readonly sha: components["schemas"]["Sha"];
            /** @description The version of the Release the commit becomes, which its progress also gives. */
            readonly version: components["schemas"]["Version"];
            /** @description The Changes that did not merge. Left out when every Change merged. */
            readonly conflicts?: readonly components["schemas"]["Conflict"][];
        };
        /** @description A Publish in which nothing merged. */
        readonly Conflicts: {
            /** @description Every Change of the Publish that is a Conflict, which is all of them but those already published. */
            readonly conflicts: readonly components["schemas"]["Conflict"][];
        };
        /**
         * @description A Change whose stored value at `main` HEAD is no longer its `before`,
         *     because a newer Release changed it too (V2). It stays in the Draft.
         */
        readonly Conflict: {
            /** @description The Change's path, as Publish sent it. */
            readonly path: components["schemas"]["ContentPath"];
        };
        /** @description A Publish that breaks the page's Field definitions. */
        readonly Violations: {
            /** @description Everything the Changes break of the page's Field definitions. */
            readonly violations: readonly components["schemas"]["Violation"][];
        };
        /**
         * @description What a Change breaks of the page's Field definitions, named as
         *     `@edity/core`'s `Violation` names it in its `rule`, so the Editor
         *     shows the server's verdicts as it shows its own.
         */
        readonly Violation: {
            /**
             * @description The content path of the value that breaks it: the Change's,
             *     or one inside it, such as `plans.1.features` inside a Change to
             *     `plans`.
             */
            readonly path: components["schemas"]["ContentPath"];
            /**
             * @description What the value breaks: one of the Limits of its Field or List,
             *     or, for `type`, `unknown` and `oneLine`, what the Field
             *     definitions hold whatever their Limits.
             *
             *     - `type`: not what the Field definitions hold there: text, a
             *       number, a List's Items or an Item's Fields.
             *     - `unknown`: a key the Field definitions do not have, or a Change
             *       whose path is not one of the page's Fields or Lists.
             *     - `oneLine`: text with no visible character, or with a line break.
             *     - `maxChars`: text with more visible characters than its Limit.
             *     - `min`, `max`: a number out of its range.
             *     - `decimals`: a number with more decimal places than its Limit.
             *     - `minItems`, `maxItems`: a List with fewer or more Items than its
             *       bounds.
             *
             *     The server does not check line Limits: only a browser can measure
             *     lines.
             * @enum {string}
             */
            readonly limit: "type" | "unknown" | "oneLine" | "maxChars" | "min" | "max" | "decimals" | "minItems" | "maxItems";
        };
        /** @description Where the Release of a Publish's commit is (P4). */
        readonly PublishStatus: {
            /**
             * @description - `validating`: the Site's CI runs on the commit, or is about to.
             *     - `releasing`: CI passed, and the Release is being cut: no
             *       `v<version>` tag contains the commit yet. The tag is pushed only
             *       once its image exists.
             *     - `released`: the commit's Release exists, or a newer one that
             *       contains the commit (P8), even if the commit's own CI or
             *       Release failed, and the platform has yet to pick up its version
             *       or a newer one.
             *     - `deploying`: the platform has picked up the Release or a newer
             *       one, and the Site does not run it yet.
             *     - `live`: the Site runs the Release or a newer one (P8), whatever
             *       else holds.
             *     - `failed`: a CI run on the commit failed, or the Release on
             *       Publish run that cuts its Release did, or nothing came of it in
             *       time: no CI run 10 minutes after the commit, or no Release 30
             *       minutes after CI passed while no Release on Publish run is
             *       under way, on a Site whose Release on Publish runs are named
             *       after their commits. A CI run that waits for a runner keeps the
             *       commit `validating`. Once released, the rollout of the version
             *       the platform picked up failed, or the platform reports a failure
             *       while it has not picked up the Release, as when the image scan
             *       fails, or the Site still runs an older version 60 minutes after
             *       the Release was tagged: these two count only while the Site runs
             *       a known older version, not while it runs none, as when its Pod
             *       restarts or the cluster recovers. The changes are saved but not
             *       live, and
             *       the Developer has been told: an issue on the Site repository
             *       says what failed and links to the run, or quotes the rollout
             *       status service (P5, V6). The server answers `failed` only once
             *       that issue is written, and 503 until then. It is not the end: a
             *       newer Release that contains the commit makes it `released`, and
             *       the Site running the Release or a newer one makes it `live`.
             * @enum {string}
             */
            readonly stage: "validating" | "releasing" | "released" | "deploying" | "live" | "failed";
            /** @description The version of the Release the commit becomes. */
            readonly version: components["schemas"]["Version"];
        };
        /**
         * @description A Git commit's sha, in lowercase hex.
         * @example 4f9d2c1a7b3e8f60d5a9c2b1e7f40386a5d1c9e2
         */
        readonly Sha: string;
        /**
         * @description A Release's version: the `version` in the Site's `package.json` at the
         *     commit, such as `1.4.3`, whose Release is tagged `v1.4.3`.
         * @example 1.4.3
         */
        readonly Version: string;
        /** @description A message for the Developer, in English. The Editor tells the Client what happened in their own language from the status alone (P5). */
        readonly Message: string;
    };
    responses: {
        /**
         * @description No session, or one that no longer counts: it expired, the Client was
         *     logged out everywhere, or an earlier version of the server wrote it.
         *     The Client logs in again (A3).
         */
        readonly NoSession: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
        /**
         * @description The request's `Origin` is not one of the Site's own, it is a `POST`
         *     without an `Origin`, or it is a `GET` without an `Origin` whose
         *     `Sec-Fetch-Site` says it comes from another origin (A4).
         */
        readonly ForeignOrigin: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
        /**
         * @description The request comes from another origin, as in `ForeignOrigin`, or the
         *     Client may not do what it asks for. Viewing the Site covers a Publish's
         *     progress, and publishing takes a Permission of its own besides the one
         *     to edit. The session stays, since access can come back. Nothing was
         *     committed.
         *
         *     What the Client may not do is answered as JSON, with the reason. A
         *     request from another origin, which the Editor never makes, is answered
         *     in text.
         */
        readonly Refused: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                /**
                 * @example {
                 *       "reason": "no_access"
                 *     }
                 */
                readonly "application/json": components["schemas"]["Refusal"];
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
        /**
         * @description Edity's database could not be reached, so whether the Client may do it
         *     is not known for now. The session stays.
         */
        readonly AccessUnknown: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
        /** @description The hostname is not one of a configured Site's. */
        readonly UnknownSite: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
        /** @description Zitadel could not be reached, so the Client can't log in for now. No session. */
        readonly ZitadelUnavailable: {
            headers: {
                readonly [name: string]: unknown;
            };
            content: {
                readonly "text/plain": components["schemas"]["Message"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    readonly login: {
        readonly parameters: {
            readonly query?: {
                /**
                 * @description Where on the Site to come back to once logged in, such as
                 *     `/precios`, so the Client is back on the page whose Draft they were
                 *     editing (A3). Only a path on the Site's own origin counts: anything
                 *     that could lead elsewhere, such as `//other.example` or
                 *     `https://other.example/`, or is longer than 1024 bytes, counts as
                 *     left out. The Site's home, `/`, when it is left out.
                 * @example /precios
                 */
                readonly return?: string;
            };
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description To Zitadel, to log in. */
            readonly 302: {
                headers: {
                    /** @description Zitadel's authorization endpoint, with the login's parameters. */
                    readonly Location: string;
                    /**
                     * @description The `edity_login` cookie that holds the login under way until
                     *     Zitadel sends the browser back to `finishLogin`, for 10
                     *     minutes. It is `HttpOnly` and scoped to the callback.
                     */
                    readonly "Set-Cookie": string;
                    readonly [name: string]: unknown;
                };
                content?: never;
            };
            readonly 404: components["responses"]["UnknownSite"];
            readonly 503: components["responses"]["ZitadelUnavailable"];
        };
    };
    readonly finishLogin: {
        readonly parameters: {
            readonly query?: {
                /** @description Zitadel's authorization code, when the login succeeded. */
                readonly code?: string;
                /** @description The login's state, which ties this callback to the login this browser started. */
                readonly state?: string;
                /** @description Zitadel's OAuth 2.0 error code, when the login failed or the Client cancelled it. */
                readonly error?: string;
                /** @description Zitadel's description of the error. */
                readonly error_description?: string;
            };
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description Logged in, back on the Site. */
            readonly 303: {
                headers: {
                    /** @description The path the login was asked to `return` to, or `/`. */
                    readonly Location: string;
                    /**
                     * @description The session cookie `edity_session`, `HttpOnly`, and the marker
                     *     `edity=1`, both for 30 days (A2), and clears the login's
                     *     `edity_login` cookie. The response has one `Set-Cookie` header
                     *     for each.
                     */
                    readonly "Set-Cookie": string;
                    readonly [name: string]: unknown;
                };
                content?: never;
            };
            /**
             * @description Not the end of a login this browser started: its `state` is
             *     missing or not this browser's, the login took over 10 minutes,
             *     it has no `code`, Zitadel answered an `error` or refused the
             *     `code`, or what Zitadel answered does not check out. No session.
             */
            readonly 400: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description The person who logged in may not view the Site, or their account
             *     can't be let in. No session, and any session the browser had is
             *     cleared (A1). The browser shows the message as a page, so it says
             *     why in words, for the person themselves. For the Developer they
             *     tell, it ends with one of these codes in brackets:
             *
             *     - `permission_denied`: they have access to the Site, but not to
             *       view it.
             *     - `expired`: their access ended on its date.
             *     - `no_access`: they have none, such as someone who logs in for the
             *       first time, whom the message tells that they have no Sites yet.
             *     - `wrong_account`: the account is of another Zitadel organization
             *       than Edity's people.
             *     - `email_unverified`: the account's email address isn't confirmed.
             *
             *     It has no code when the account has no name that can be shown to
             *     other people: none, an email address, or characters nobody sees.
             *     The Editor never reads this answer, and the message says what the
             *     Developer has to fix.
             */
            readonly 403: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            readonly 404: components["responses"]["UnknownSite"];
            /**
             * @description Zitadel or Edity's database could not be reached, so the Client
             *     can't log in for now. No session. When it is the database, any
             *     session the browser had is cleared too: someone else may have
             *     logged in.
             */
            readonly 503: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
        };
    };
    readonly logout: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description Logged out. */
            readonly 204: {
                headers: {
                    /**
                     * @description Clears the session cookie `edity_session` and the marker
                     *     `edity`. The response has one `Set-Cookie` header for each.
                     */
                    readonly "Set-Cookie": string;
                    readonly [name: string]: unknown;
                };
                content?: never;
            };
            readonly 403: components["responses"]["ForeignOrigin"];
            readonly 404: components["responses"]["UnknownSite"];
        };
    };
    readonly getSession: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description The Client is logged in, and may edit the Site. */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "application/json": components["schemas"]["Session"];
                };
            };
            readonly 401: components["responses"]["NoSession"];
            /**
             * @description The Client may not edit the Site, whatever else they may do there.
             *     The session stays, since access can come back. The answer has the
             *     Client's language besides the reason, since the Editor has no
             *     session to take it from.
             *
             *     A request from another origin, as in `ForeignOrigin`, is answered
             *     in text.
             */
            readonly 403: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "reason": "paused",
                     *       "locale": "es"
                     *     }
                     */
                    readonly "application/json": components["schemas"]["SessionRefusal"];
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            readonly 404: components["responses"]["UnknownSite"];
            readonly 503: components["responses"]["AccessUnknown"];
        };
    };
    readonly publish: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path?: never;
            readonly cookie?: never;
        };
        /** @description The Draft's Changes on the page. */
        readonly requestBody: {
            readonly content: {
                /**
                 * @example {
                 *       "page": "home",
                 *       "changes": [
                 *         {
                 *           "path": "hero.title",
                 *           "before": "Fisioterapia a domicilio",
                 *           "after": "Fisioterapia en casa"
                 *         },
                 *         {
                 *           "path": "plans.1.price",
                 *           "before": 45,
                 *           "after": 49.5
                 *         },
                 *         {
                 *           "path": "services",
                 *           "before": [
                 *             "Masaje",
                 *             "Punción seca"
                 *           ],
                 *           "after": [
                 *             "Punción seca",
                 *             "Masaje",
                 *             "Pilates"
                 *           ]
                 *         }
                 *       ]
                 *     }
                 */
                readonly "application/json": components["schemas"]["PublishRequest"];
            };
        };
        readonly responses: {
            /**
             * @description Committed. Every Change merged but those in `conflicts`, which the
             *     Editor keeps in the Draft, and those already published, which are
             *     neither in `conflicts` nor in the commit. The commit becomes a
             *     Release once the Site's CI passes on it (ADR-0003).
             *
             *     When every Change is already published, as when the Client
             *     publishes again a Draft whose answer they missed, nothing is
             *     committed, and `sha` and `version` are the page's last Publish:
             *     the newest commit on `main` that the edity-publisher GitHub App
             *     made to the page's content, at its version, which the Editor
             *     follows as its own. When the App made none, the Changes are
             *     answered as though none were already published: each merges, or
             *     is a Conflict when the stored value is not its `before`.
             */
            readonly 202: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "sha": "4f9d2c1a7b3e8f60d5a9c2b1e7f40386a5d1c9e2",
                     *       "version": "1.4.3",
                     *       "conflicts": [
                     *         {
                     *           "path": "hero.title"
                     *         }
                     *       ]
                     *     }
                     */
                    readonly "application/json": components["schemas"]["Published"];
                };
            };
            /**
             * @description Not a Publish: the body is not JSON sent as `application/json`,
             *     or not of the shape of `PublishRequest`, or two of its Changes
             *     are for one Field or List, or one is inside the other's, which
             *     the Editor never sends. Nothing was committed.
             */
            readonly 400: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description No session, or one that no longer counts. Nothing was committed. The
             *     Client logs in again (A3).
             */
            readonly 401: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            readonly 403: components["responses"]["Refused"];
            readonly 404: components["responses"]["UnknownSite"];
            /**
             * @description Nothing merged, so nothing was committed: every Change is a
             *     Conflict (V2), or already published. `conflicts` lists the
             *     Conflicts alone.
             */
            readonly 409: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "conflicts": [
                     *         {
                     *           "path": "hero.title"
                     *         },
                     *         {
                     *           "path": "services"
                     *         }
                     *       ]
                     *     }
                     */
                    readonly "application/json": components["schemas"]["Conflicts"];
                };
            };
            /**
             * @description The body is larger than a Publish can be, a mebibyte. Nothing
             *     was committed.
             */
            readonly 413: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description Some Change breaks the page's Field definitions at `main` HEAD, or
             *     is not for one of its Fields or Lists (V1). A page with no content
             *     at `main` HEAD has neither, so each of its Changes is `unknown`.
             *     The content the Changes that merge would make must pass the
             *     Field definitions as a whole, so a violation can also be where no
             *     Change is, in content already on `main` (N3). Nothing was
             *     committed.
             */
            readonly 422: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "violations": [
                     *         {
                     *           "path": "hero.title",
                     *           "limit": "maxChars"
                     *         },
                     *         {
                     *           "path": "plans.1.features",
                     *           "limit": "maxItems"
                     *         }
                     *       ]
                     *     }
                     */
                    readonly "application/json": components["schemas"]["Violations"];
                };
            };
            /**
             * @description The Site has published too often lately (V5). Nothing was
             *     committed.
             */
            readonly 429: {
                headers: {
                    /** @description How many seconds to wait before the Site can publish again. */
                    readonly "Retry-After": number;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description The Site repository can't be published as it is: its content or
             *     Field definitions at `main` HEAD can't be read, its
             *     `package.json` has no `X.Y.Z` version to bump, or the
             *     edity-publisher GitHub App is not installed on it or lacks a
             *     permission. Nothing was committed, and the Developer has to fix
             *     the repository.
             */
            readonly 500: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description The Publish did not go through for now: Edity's database could not
             *     say whether the Client may publish, GitHub could not
             *     be reached or is limiting the server's requests, or `main` kept
             *     moving while the server committed. The session stays, and the
             *     Client can publish again later. Nothing was committed, with one
             *     exception: when GitHub did not tell whether it made the commit,
             *     the commit may be on `main`. Publishing the same Draft again
             *     then commits nothing more, and answers with that Publish.
             */
            readonly 503: {
                headers: {
                    /** @description How many seconds to wait before publishing again, when the server knows. */
                    readonly "Retry-After"?: number;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
        };
    };
    readonly getPublishStatus: {
        readonly parameters: {
            readonly query?: never;
            readonly header?: never;
            readonly path: {
                /**
                 * @description The commit's sha, as Publish answered it.
                 * @example 4f9d2c1a7b3e8f60d5a9c2b1e7f40386a5d1c9e2
                 */
                readonly sha: components["schemas"]["Sha"];
            };
            readonly cookie?: never;
        };
        readonly requestBody?: never;
        readonly responses: {
            /** @description The Release's progress. */
            readonly 200: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "stage": "releasing",
                     *       "version": "1.4.3"
                     *     }
                     */
                    readonly "application/json": components["schemas"]["PublishStatus"];
                };
            };
            readonly 401: components["responses"]["NoSession"];
            readonly 403: components["responses"]["Refused"];
            /**
             * @description The hostname is not one of a configured Site's, or `sha` is not
             *     the commit of a Publish on the Site: the Site repository has no
             *     such commit, or the edity-publisher GitHub App did not author it.
             */
            readonly 404: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description The edity-publisher GitHub App is not installed on the Site
             *     repository, or lacks a permission, or the repository's Issues are
             *     turned off, so a failed Release can't be told to the Developer,
             *     or the platform's rollout status service is not configured for
             *     the Site. The Developer has to fix it. It is not an answer that
             *     the Publish failed: the Editor asks again later.
             */
            readonly 500: {
                headers: {
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
            /**
             * @description Edity's database could not say whether the Client may view the
             *     Site, GitHub could not be reached or is limiting the server's
             *     requests, or the platform's rollout status service could not be reached or
             *     could not answer for the cluster, so the progress is not known for
             *     now, or the Publish failed and the issue that tells the Developer
             *     is not written yet (P5). The Editor asks again later. An answer
             *     the rollout status service does not give never makes a Publish
             *     `failed`.
             */
            readonly 503: {
                headers: {
                    /** @description How many seconds to wait before asking again, when the server knows. */
                    readonly "Retry-After"?: number;
                    readonly [name: string]: unknown;
                };
                content: {
                    readonly "text/plain": components["schemas"]["Message"];
                };
            };
        };
    };
}
export interface ContentValueArray extends ReadonlyArray<components["schemas"]["ContentValue"]> {
}
