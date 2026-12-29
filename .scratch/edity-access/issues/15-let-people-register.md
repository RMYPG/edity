# 15. Let people register

Status: needs-triage
Repo: RMYPG/platform, RMYPG/zitadel-reconciler
Milestone: Invitations
Blocked by: 12, 14, 17
Covers: stories 1, 5, 23 (see the [spec](../spec.md))

## What to build

Anyone can create an account on the hosted login's page. The account has no access to anything until someone gives it. An invited person follows their link, registers or signs in, and accepts.

Only that page opens, and only for the Zitadel organization of Edity's people.

## Acceptance criteria

- [ ] Someone new registers, confirms their address, signs in, and is told they have no Sites yet
- [ ] Nobody gets past registration with an address they haven't confirmed. The hosted login doesn't require it by default
- [ ] An account that is never confirmed is removed after a set time, so that nobody can keep someone else's address taken
- [ ] The person who owns an address that someone else registered can still get their account
- [ ] Attempts are limited per visitor and in total, since the page has no limit or captcha of its own
- [ ] However many people register, sign-in codes and alerts are still delivered
- [ ] Every other way to register is still refused, creating a Zitadel organization included
- [ ] Registration can be closed again quickly, and the way to do it is written down

## Notes

The Developer chose the open page on 2026-12-25, over accounts made only by invitation and over a sign-up page of Edity's own, which would need a powerful Zitadel credential. Signing in with Google can be added later.

It opens together with invitations, whose tickets don't exist yet. Prove it on the throwaway Zitadel first, as in ticket 01.
