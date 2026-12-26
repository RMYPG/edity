# 07. Decide access from the database

Status: resolved
Repo: RMYPG/edity-server
Milestone: First release
Blocked by: 02
Covers: stories 3, 7, 8, 12, 17, 22 (see the [spec](../spec.md))

## What to build

The first path through the new model, from a command to an answer. The Developer runs one command that creates an Organization, its first Administrator, its Site and their Grants. Another command asks whether a Person may do something on a Site, and answers yes or no, why, and for which Organization.

It brings the migrations, taken from the first block of [`tables.sql`](../tables.sql), and the access module with its two questions: may this Actor do this, and which Sites may they do it on.

## Acceptance criteria

- [x] The setup command creates everything or nothing, starting with the Developer's own Person, and asks for a reason
- [x] The answers match the spec's rules for Grants on one Site and on all Sites, several Grants together, caps, end dates, pauses, closed Organizations and retired Sites
- [x] Rights from two Organizations are never combined, and the answer names the one that applied
- [x] A new Site is covered at once by everyone who has all Sites, with no Grant added
- [x] An unknown Permission, kind of Actor or target, and an Actor with a credential, are refused
- [x] If the database can't answer, the answer is no
- [x] Tests run on a real PostgreSQL and check which constraint refused
- [x] A test loads all three blocks of tables and shows that the first is unchanged

## Notes

`mise run ci` needs a PostgreSQL that also works in GitHub Actions. Settle that first: later tickets build on it.

## Comments

2026-12-26: Merged in RMYPG/edity-server [#9](https://github.com/RMYPG/edity-server/pull/9), a real PostgreSQL 18 for the tests without Docker, and [#10](https://github.com/RMYPG/edity-server/pull/10), the ticket. Its migrations replace `tables.sql` as the source of truth.

`internal/access` decides: `Check`, `Sites`, and the reasons `paused`, `permission_denied`, `expired` and `no_access`. Nothing has run against the deployed database yet, and the server doesn't use any of this until ticket 09.
