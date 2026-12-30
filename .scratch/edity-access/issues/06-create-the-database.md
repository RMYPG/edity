# 06. Create Edity's database

Status: claimed
Repo: RMYPG/platform
Milestone: First release
Blocked by: 01
Covers: stories 20, 21 (see the [spec](../spec.md))

## What to build

Give `edity-server` a PostgreSQL database of its own, run like the platform's other application databases: backed up, monitored, reachable only by the server, and with separate credentials for migrating, for serving and for the Developer's commands.

## Acceptance criteria

- [x] The database is healthy, archives continuously and has taken its first backup
- [x] A restore to a point in time has been carried out and written down, and it leaves every Organization paused until its access is confirmed
- [ ] The server's credential can add events and reserved Site names but not change or delete them
- [ ] Only the server and its commands can connect
- [ ] Memory was measured on the node before and after

## Notes

A restore brings back access that was removed since the backup, and nothing outside the database records those removals. That is why it ends with everyone paused.

The owner puts the passwords in the secret store and approves the deployment.

## Comments

2026-12-26: Split in two, because two criteria need later tickets:

1. The database, its credentials, network rules, backups and the steps to restore it.
2. The rights on events and reserved names, which ticket 07's migrations give, the Jobs that run migrations and commands, and a restore that leaves everyone paused, which needs ticket 08's command.

2026-12-26: The first half is live: the database is healthy, archives, and its first backup completed. The first connection to it found that neither the server's role nor the commands' could connect: the operator that creates the database takes that right from everyone but its owner. RMYPG/edity-server [#16](https://github.com/RMYPG/edity-server/pull/16) grants it in a migration, and the tests' databases now start the same way. The second half is built and waits for its review.

2026-12-28: The second half is built and waits. The Developer chose one way to run migrations for every application, with [goose](https://github.com/pressly/goose), and wants this database's first live migration to use it. The migration files are ready for it since RMYPG/edity-server [#17](https://github.com/RMYPG/edity-server/pull/17).

2026-12-29: The Developer restored a copy to a point in time, and every comparison with the original matched. The restore's steps left the copy's Organization paused, and nothing changed in the live database. The copy was removed afterwards.
