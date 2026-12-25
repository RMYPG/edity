# 04. Close registration with a declared command

Status: ready-for-agent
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

- [ ] After the command and a restart of the hosted login, every way to register that ticket 01 found is refused on the throwaway Zitadel
- [ ] An organization created afterwards, without a policy of its own, is closed too
- [ ] Accounts that exist still sign in
- [ ] Running it again changes nothing, and it reports a setting that someone changed by hand
- [ ] It changes no organization's own policy except those it is given
- [ ] With registration open for one organization, a new account can be created there and nowhere else

## Notes

The hosted login keeps the old settings for about 15 minutes. The command says that it needs a restart to apply at once.
