# 05. Declare the shared accounts and Edity's client

Status: resolved
Repo: RMYPG/platform
Milestone: First release
Blocked by: 03, 04
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

Declare, on the live Zitadel, the one organization that holds everyone's accounts, Edity's shared Project, its grant, its client and its login policy. All of it sits beside today's arrangement, which keeps working and isn't touched.

## Acceptance criteria

- [x] The controller reports the new objects ready, and the existing ones unchanged
- [x] Registration is closed everywhere, checked after a restart of the hosted login
- [x] The organization that holds the Projects has no accounts
- [ ] Every account's username is its email address
- [x] The new client's settings reach the server's namespace, and nothing uses them yet
- [x] No alert fires, and no other application's login changes

## Notes

The organization comes before its grant. Merging deploys this, so the owner approves it by name. Identifiers and addresses are in `platform`'s plan.

## Comments

2026-12-26: Split in two, because the first half needs only ticket 04:

1. The shared organization, with its entry in the login policy.
2. The Project with its exception, the grant and the client, once ticket 03 is released and the platform runs it. This half also turns off outside login providers and domain discovery for the shared organization, which the design asks for.

2026-12-26: Both halves are live. The controller reports the new Project, grant and client ready, and the existing ones as they were. The registration page says that it is disabled, the organization that holds the Projects has no accounts, no alert fires, and nothing uses the new client yet.

One criterion is left for ticket 12: the shared organization has no account yet, so there is no username to check.
