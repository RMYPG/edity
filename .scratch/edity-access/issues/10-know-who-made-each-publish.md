# 10. Know who made each Publish

Status: claimed
Repo: RMYPG/edity-server
Milestone: First release
Blocked by: 09
Covers: stories 20, 21 (see the [spec](../spec.md))

## What to build

Record each attempt to publish before calling GitHub, and link it to its commit afterwards. The commit message carries the attempt's random identifier in an `Edity-Publication` trailer, and no longer a name. The spec's "Attributing a Publish" has the rules.

## Acceptance criteria

- [x] After a Publish, a command answers who made a given commit, and for which Organization
- [x] When GitHub's answer is lost, the commit is found by its identifier, also when others came after it, and also after the server restarted
- [x] Two People who publish the same Change at the same moment, with both answers lost, are never confused
- [x] A retry is a new attempt with a new identifier. No attempt is called failed because of its age
- [x] A Publish that finds everything already published records no attempt
- [x] A commit whose identifier has no record is reported as made by an unknown publisher
- [x] Commits that carry a name are still read, and an issue about a failed Publish shows no name
- [ ] An attempt that stays open raises an alert

## Notes

Checking whether a commit landed only at the head of `main`, and by comparing messages, isn't enough: another commit may come after it, and two People's messages can be equal.

## Comments

2026-12-26: The server's part is merged in RMYPG/edity-server [#15](https://github.com/RMYPG/edity-server/pull/15). It logs each attempt that stays open. The alert on that log is in ticket 06's second half.

An attempt ends without a commit only when `main` has moved on, no commit since carries its identifier, and nobody rewrote `main`. If somebody did, the attempt stays open for good. A command that closes such an attempt could come later.
