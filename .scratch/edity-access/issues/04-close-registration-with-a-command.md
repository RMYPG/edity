# 04. Close registration with a declared command

Status: ready-for-agent
Repo: RMYPG/zitadel-reconciler
Milestone: First release
Blocked by: 01
Covers: story 5 (see the [spec](../spec.md))

## What to build

Whether people may create their own account is a login policy in Zitadel. Make it something the platform declares: a command, run once like the other instance-wide settings (ADR 0017), that sets registration, outside login providers and domain discovery to closed for the Zitadel organizations it is given.

## Acceptance criteria

- [ ] After the command, the hosted login of the throwaway Zitadel offers no registration and refuses a direct request to it
- [ ] Accounts that exist still sign in
- [ ] Running it again changes nothing, and it reports a setting that someone changed by hand
- [ ] It touches only the organizations it is given
