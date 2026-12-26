# 08. Manage access with commands

Status: claimed
Repo: RMYPG/edity-server
Milestone: First release
Blocked by: 07
Covers: stories 6, 9, 10, 18, 19, 21 (see the [spec](../spec.md))

## What to build

Until there are screens, the Developer manages access with commands: give Permissions on chosen Sites or on all, with an end date or without, remove them, remove someone from an Organization, appoint an Administrator, pause and resume a Site or an Organization, rename a Site's address name, erase a Person, and recover an Organization that lost its Administrator.

## Acceptance criteria

- [ ] Each command works in one step, asks for a reason, and leaves an event with what changed
- [ ] The last Administrator can't be removed. Only enabled People who weren't erased count as Administrators
- [ ] Pausing and resuming leaves every Grant as it was
- [ ] A renamed Site keeps everyone's access, is still found by its old name, and no other Site can take that name
- [ ] An erased Person has no name or account left, and their past actions stay, without a name
- [ ] After removing something, the command shows what access the Person still has
- [ ] Two commands at once can't leave an Organization without an Administrator

## Notes

No access is ever changed with SQL by hand: it would leave no event and no reason.

## Comments

2026-12-26: Started, beside ticket 09.
