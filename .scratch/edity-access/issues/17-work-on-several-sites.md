# 17. Work on several Sites

Status: needs-triage
Repo: RMYPG/edity-server, RMYPG/edity, RMYPG/platform
Milestone: Invitations
Blocked by: 12
Covers: stories 1, 2, 3, 5 (see the [spec](../spec.md))

## What to build

Someone who works on several Sites signs in about once a day, sees all their Sites in one list and opens any of them. Today each Site asks for the password again, and nothing shows a person which Sites they have.

## Acceptance criteria

- [ ] "Your Sites" lists every Site the person may view, under the Organization they reach it through, and nothing else
- [ ] A person with one Site goes straight to it. A person with none is told so, and that it isn't an error
- [ ] After signing in on one Site, opening another within a day doesn't ask for the password
- [ ] Signing out ends every Site's session and the sign-in itself, so that the next person at a shared computer has to sign in
- [ ] A person who reaches a Site through two Organizations acts for the Owner's when it allows the whole action, and otherwise for the Collaborator's that does. They are told when that changes, and rights are never combined
- [ ] A Publish records the Organization it was made for
- [ ] Removing access still stops the next Publish at once, however long ago the person signed in

## Notes

Decided on 2026-12-29. The alternative for two Organizations was to ask every time. Today's server takes the Organization with the lowest identifier, whichever its place on the Site is, so that part changes.

Two things to settle first: the address of the list, since each Site has its own address and its own session, and how signing out of one reaches the others. The spec already asks to settle the address people sign in at before the first real Client.

It can only be tried in full with a second Site.
