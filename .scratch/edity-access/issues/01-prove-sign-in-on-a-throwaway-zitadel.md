# 01. Prove sign-in on a throwaway Zitadel

Status: resolved
Repo: RMYPG/zitadel-reconciler
Milestone: First release
Blocked by: None
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

The design puts everyone in one Zitadel organization and lets an account sign in before it has any role. Nothing has shown that Zitadel allows that safely. Show it on a throwaway instance, of the version the platform runs, before anything is built on it.

Extend the integration test's throwaway Zitadel, which starts only Zitadel and PostgreSQL, with the hosted login and a local mail catcher. Create the test Project through that instance's API, since the controller doesn't allow such a Project yet (ticket 03).

## Acceptance criteria

- [x] An account with no role signs in to the shared Project through the hosted login
- [x] An account of another Zitadel organization can't sign in, with the scope left out or altered either
- [x] With registration closed, a provisioned account signs in and nobody can create one
- [x] The same account gives the same subject from two Sites' addresses, and a second account with the same address or username is refused or clearly told apart
- [x] An ordinary account can't list, read or reset other accounts through Zitadel's API
- [x] After suspending an account or changing its address, what still works and what stops is written down
- [x] Each result is recorded under Comments, with the command that repeats it. For any that fails, the spec says what changes

## Notes

Never run this against the live instance, and send no mail outside the local catcher. A failure here changes the design, which is why everything else waits.

Two more checks belong before registration is ever opened, not here: the hosted registration form, and abuse of the mail it sends.

## Comments

2026-12-25: Run on GitHub against a throwaway Zitadel v4.19.2 with its hosted login, in [RMYPG/zitadel-reconciler#38](https://github.com/RMYPG/zitadel-reconciler/pull/38). The results come from [this run](https://github.com/RMYPG/zitadel-reconciler/actions/runs/51839563827), test `TestIntegrationEditySignIn`, one subtest per result. The arrangement works, except that closing registration needs more than the login policy, and one organization isn't kept out by Zitadel. Both change the [spec](../spec.md), and their criteria are met with those changes. The test passes because it asserts what Zitadel does, these two included.

- **Signing in without a role: works.** (`gate 1 an account without a role signs in`) The subject, the organization and the verified address are right, and the token names no role. The same account is refused where a role is checked.
- **Accounts of another organization: refused, with one exception.** (`gate 2 an account of another organization does not`) They are refused with the organization scope present, left out, or naming another organization or none, and with the login page's address altered. The exception is the organization that holds the Projects: Zitadel counts it as having access, so its accounts sign in if the scope is left out. Asking for a token for Zitadel's own API gives an ordinary account one that reads only itself. An instance administrator, whose account is in another organization, can't sign in to the shared Project at all.
- **Closing registration: the login policy isn't enough.** (`gate 3 nobody creates an account`) A provisioned account signs in with registration closed. Three ways to create one remained:
  - The older login, which is served beside the hosted one, has a public page that creates an organization with an account in it. No login policy governs it. Zitadel's instance-wide restriction on public organization registration closes it. Without that restriction, the visitor's account is still refused by the shared Project and can't list, read by identifier or reset the shared organization's accounts, but it can look one up by its exact login name.
  - An organization without a login policy of its own follows the instance's default, which is open.
  - The hosted login remembers the old setting, and still created an account right after the policy closed. Its source says for 15 minutes by default. Restarting it applies the new one at once.

  With the restriction on, every policy closed and the hosted login restarted, the pages and the direct requests tried were all refused.
- **One account, one subject: holds.** (`gate 4 one account is one subject`) Two Sites get the same subject. A second account with the same username is refused, in capitals or in another organization too. A second account with the same address is allowed and has its own subject, so Edity never confuses them. But an ordinary account can give itself someone else's address, and that person can then no longer sign in by address, only by username. It can also take the address as its username, and the address then leads to the wrong account's sign-in. An account whose username is its own address is safe from both.
- **Reaching other accounts: refused.** (`gate 5 an ordinary account reaches no other`) That covers 5 ways to list, 14 calls on another account (reading, resetting, changing, suspending, deleting) and 5 ways to gain rights. Each works for an administrator.
- **After suspending:** (`gate 6 suspension and a new address`) tokens, a code not used yet, the browser's session and new sign-ins all stop. When the suspension ends, new sign-ins work and the old token stays dead. This is Zitadel's side only: a session cookie of Edity's own isn't ended by it.
- **After changing the address:** (same subtest) the subject stays the same, and earlier tokens and the browser's session keep working. The username and the new address sign in at once, even before the new address is confirmed, and Zitadel reports it as unverified until then. The old address stops, unless it was also the username: then it keeps working until the username changes too.

What changed because of this: ticket 04 closes every way to register, ticket 09 refuses other folders' accounts and unconfirmed addresses, and tickets 14 and 15 are new.

To repeat it, with Docker, in `RMYPG/zitadel-reconciler`:

```bash
bash test/zitadel-it.sh up /tmp/zitadel-it
set -a; . /tmp/zitadel-it/env; set +a
ZITADEL_IT_REQUIRED=1 go test -tags integration -run '^TestIntegrationEditySignIn$' -count=1 -v ./internal/reconciler/
bash test/zitadel-it.sh down /tmp/zitadel-it
```
