# 12. Switch the sandbox to the new model

Status: ready-for-agent
Repo: RMYPG/platform
Milestone: First release
Blocked by: 05, 06, 08, 10, 11, 14
Covers: stories 1, 2, 10, 18, 20 (see the [spec](../spec.md))

## What to build

Move `edity-sandbox` from the role check to Edity's own permissions, in one change: the server's version, its settings and the Site's entry together. Then prove the first release with real accounts.

## Acceptance criteria

- [x] The Developer signs in, edits and publishes on the sandbox, and the Publish reaches Live
- [ ] A second account with no access is refused. With `edit` only, it can edit and not publish
- [x] Removing access, letting it end and pausing the Site each stop the next Publish
- [ ] With the database stopped, the sandbox's page still serves and editing is refused
- [ ] The validation and the page for adding a Site describe the new model, and no longer ask for a role or an organization for each customer
- [ ] How to go back was tried or written down, and it gives nobody more access

## Notes

The owner approves this deployment by name. The previous arrangement stays in place, unused, until ticket 13.

## Comments

2026-12-26: What the other tickets left for this one:

- Release the new Editor and update the Site before the server switches (ticket 11).
- The first account of the shared organization: check that its username is its email address (ticket 05).
- The first real sign-in, publish and command against the deployed database (tickets 08, 09 and 10), and the server's own network path to it (ticket 06).

2026-12-28: From ticket 14: with the first account, sign in, sign out and reset a password from the internet, on a phone as well. None of it may ask for the Developer's code. The first Publish also shows that the role check, or what replaces it, still gets its answer.

2026-12-29: The sandbox runs on Edity's own permissions. The Developer signed in, edited and published, and the Publish reached Live with an identifier in the commit and no name. A pause, an ended permission, a removed `publish` and removed access each stopped the next Publish, and the Draft stayed. With `edit` only, editing worked and publishing didn't, on the Developer's own account.

Still to try: a second account, a stopped database, and signing out, which the Editor has no button for yet. A password reset worked from a phone. Going back in the browser after signing in leads to Zitadel's used-up page, which ends nowhere. A page to continue from fixes that.

2026-12-29, later: A fresh sign-in on a phone with the new password reached the Editor.

2026-12-30: The Editor has a "Sign out" button. It ends the session, and the Editor stays away after a reload. The page to continue from works too: the Developer signed in, went back, signed in again, and reached it instead of a dead end. Going back still shows Zitadel's used-up page first, which is [ticket 19](19-sign-in-on-our-own-pages.md).

Still to try: a second account and a stopped database.
