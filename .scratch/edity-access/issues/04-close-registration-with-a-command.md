# 04. Close registration with a declared command

Status: resolved
Repo: RMYPG/zitadel-reconciler
Milestone: First release
Blocked by: 01
Covers: story 5 (see the [spec](../spec.md))

## What to build

Whether people may create their own account depends on several settings in Zitadel. Make them something the platform declares: a command, run once like the other instance-wide settings (ADR 0017), that closes registration everywhere:

- the login policy of each Zitadel organization it is given, with outside login providers and domain discovery
- the instance's default login policy, which organizations without their own follow
- the instance-wide restriction on public organization registration

It takes the state of each as a value, so that ticket 15 can open registration for one organization and leave the rest closed.

## Acceptance criteria

- [x] After the command and a restart of the hosted login, every way to register that ticket 01 found is refused on the throwaway Zitadel
- [x] An organization created afterwards, without a policy of its own, is closed too
- [x] Accounts that exist still sign in
- [x] Running it again changes nothing, and it reports a setting that someone changed by hand
- [x] It changes no organization's own policy except those it is given
- [x] With registration open for one organization, a new account can be created there and nowhere else

## Notes

The hosted login keeps the old settings for about 15 minutes. The command says that it needs a restart to apply at once.

## Comments

2026-12-26: The command is `login-policy`, from [RMYPG/zitadel-reconciler#39](https://github.com/RMYPG/zitadel-reconciler/pull/39), released in v0.10.0. The platform runs it every hour on a file it keeps in Git, so a setting changed by hand is put back.

Each criterion is tested on a throwaway Zitadel, in [this run](https://github.com/RMYPG/zitadel-reconciler/actions/runs/51848786721): the ways to register, existing accounts signing in, a later organization and the one left open in `TestIntegrationEditySignIn` (`gate 3 nobody creates an account`), and a second run, a change by hand and what stays untouched in `TestIntegrationLoginPolicy`.

What it doesn't close: a login provider, such as Google, that creates accounts automatically. Zitadel's hosted login makes those accounts whatever the login policy says, so that option has to stay off on each provider. This comes from reading Zitadel's source, and no test covers it.

For ticket 05: list the shared organization in that file too, in the change that declares it. For ticket 15: opening registration is one value there, for that organization alone.
