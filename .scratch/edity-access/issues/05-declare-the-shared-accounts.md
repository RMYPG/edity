# 05. Declare the shared accounts and Edity's client

Status: ready-for-agent
Repo: RMYPG/platform
Milestone: First release
Blocked by: 03, 04
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

Declare, on the live Zitadel, the one organization that holds everyone's accounts, Edity's shared Project, its grant, its client and its login policy. All of it sits beside today's arrangement, which keeps working and isn't touched.

## Acceptance criteria

- [ ] The controller reports the new objects ready, and the existing ones unchanged
- [ ] Registration is closed everywhere, checked after a restart of the hosted login
- [ ] The organization that holds the Projects has no accounts
- [ ] Every account's username is its email address
- [ ] The new client's settings reach the server's namespace, and nothing uses them yet
- [ ] No alert fires, and no other application's login changes

## Notes

The organization comes before its grant. Merging deploys this, so the owner approves it by name. Identifiers and addresses are in `platform`'s plan.
