# 01. Prove sign-in on a throwaway Zitadel

Status: ready-for-agent
Repo: RMYPG/zitadel-reconciler
Milestone: First release
Blocked by: None
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

The design puts everyone in one Zitadel organization and lets an account sign in before it has any role. Nothing has shown that Zitadel allows that safely. Show it on a throwaway instance, of the version the platform runs, before anything is built on it.

Extend the integration test's throwaway Zitadel, which starts only Zitadel and PostgreSQL, with the hosted login and a local mail catcher. Create the test Project through that instance's API, since the controller doesn't allow such a Project yet (ticket 03).

## Acceptance criteria

- [ ] An account with no role signs in to the shared Project through the hosted login
- [ ] An account of another Zitadel organization can't sign in, with the scope left out or altered either
- [ ] With registration closed, a provisioned account signs in and nobody can create one
- [ ] The same account gives the same subject from two Sites' addresses, and a second account with the same address or username is refused or clearly told apart
- [ ] An ordinary account can't list, read or reset other accounts through Zitadel's API
- [ ] After suspending an account or changing its address, what still works and what stops is written down
- [ ] Each result is recorded under Comments, with the command that repeats it. For any that fails, the spec says what changes

## Notes

Never run this against the live instance, and send no mail outside the local catcher. A failure here changes the design, which is why everything else waits.

Two more checks belong before registration is ever opened, not here: the hosted registration form, and abuse of the mail it sends.
