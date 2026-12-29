# 16. Recover an account with more than an email

Status: needs-triage
Repo: RMYPG/platform, RMYPG/edity-server
Milestone: Later
Blocked by: 15
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

Someone who forgot their password gets back in without help, and someone who only holds their mailbox doesn't. Today the hosted login's "Forgot password" sends a code by email, and whoever reads it gets the account with all its access.

That is how most products work, and it stays so for now. It isn't enough for good, because a mailbox can change hands: a company gives a former employee's address to someone new, a mail provider reuses an old one, or somebody gets into it.

## Acceptance criteria

- [ ] After a reset by email alone, the account can't edit, publish or manage people until a second proof
- [ ] Someone with a passkey on another device recovers without waiting for anybody
- [ ] Someone without a second proof has a way back that a person checks, and it leaves an event and a reason
- [ ] The old address and every signed-in device are told about a reset, and Edity's own sessions end with it
- [ ] An account nobody used for a long time isn't handed over by a reset alone
- [ ] Someone who only forgot their password, with their usual phone or computer at hand, needs no more than one extra step
- [ ] What Zitadel's hosted login can enforce, and what Edity has to, was tried on a throwaway Zitadel first

## Notes

The owner asked for this on 2026-12-29. The two proposals it came from differed: one lets an email be enough and blocks accounts that weren't used for a year, the other never lets an email be enough. The first holds until this ticket is taken up.

A person who can manage people but not publish needs the same protection, since they can give access.
