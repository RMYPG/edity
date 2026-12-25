# 12. Switch the sandbox to the new model

Status: ready-for-agent
Repo: RMYPG/platform
Milestone: First release
Blocked by: 05, 06, 08, 10, 11, 14
Covers: stories 1, 2, 10, 18, 20 (see the [spec](../spec.md))

## What to build

Move `edity-sandbox` from the role check to Edity's own permissions, in one change: the server's version, its settings and the Site's entry together. Then prove the first release with real accounts.

## Acceptance criteria

- [ ] The Developer signs in, edits and publishes on the sandbox, and the Publish reaches Live
- [ ] A second account with no access is refused. With `edit` only, it can edit and not publish
- [ ] Removing access, letting it end and pausing the Site each stop the next Publish
- [ ] With the database stopped, the sandbox's page still serves and editing is refused
- [ ] The validation and the page for adding a Site describe the new model, and no longer ask for a role or an organization for each customer
- [ ] How to go back was tried or written down, and it gives nobody more access

## Notes

The owner approves this deployment by name. The previous arrangement stays in place, unused, until ticket 13.
