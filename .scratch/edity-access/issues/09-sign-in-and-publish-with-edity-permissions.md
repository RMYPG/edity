# 09. Sign in and publish with Edity's own permissions

Status: resolved
Repo: RMYPG/edity-server
Milestone: First release
Blocked by: 07
Covers: stories 1, 2, 3, 5, 10 (see the [spec](../spec.md))

## What to build

Someone signs in to their Site with an account of the shared Zitadel organization, and Edity decides the rest: `view` to sign in, `edit` to load the Editor, `publish` to publish. The role checks, the role setting of each Site and the key that asks Zitadel about roles go away.

## Acceptance criteria

- [x] A Person with access signs in, edits and publishes. One without is refused at each step, with the right reason
- [x] An account seen for the first time, with no access, is told it has no Sites yet
- [x] An account of any other Zitadel organization is refused, even when Zitadel let it in
- [x] An account whose email address isn't confirmed is refused, and told so
- [x] An account is recognized by its issuer and subject only, and its name is refreshed at each login
- [x] Removing access stops the next request, without waiting for the session to end. A Publish already running finishes
- [x] A Change to a kind of Field that has no Permission is refused
- [x] Cookies of the previous format, and of an unknown purpose, are refused
- [x] With the database down, signing in and publishing answer 503, and health and logging out still work
- [x] No code path falls back to the role check

## Notes

The server's image must not reach the running platform before ticket 12: the two need different settings. It is deployed from a pinned version.

## Comments

2026-12-26: Merged in RMYPG/edity-server [#12](https://github.com/RMYPG/edity-server/pull/12). Tests cover every criterion, with a stand-in for Zitadel. The real sign-in is tried in ticket 12.
