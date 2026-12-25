# 13. Retire the role-based arrangement

Status: ready-for-agent
Repo: RMYPG/platform
Milestone: First release
Blocked by: 12
Covers: story 22 (see the [spec](../spec.md))

## What to build

Once the owner accepts the first release, remove what the role check needed: the grant and organization of the sandbox, the old client and Project, and the account that read roles, with its key, its job and its alerts.

## Acceptance criteria

- [ ] The account that read roles is deleted in Zitadel, which is what ends its access, and both of its stored keys are deleted by hand
- [ ] Its job, permissions, settings, tests and alerts go in one change, and no alert fires afterwards
- [ ] The sandbox's grant, old client and Project are gone, in that order, and then its Zitadel organization
- [ ] The exception that ticket 14 left for the role check is gone
- [ ] The sandbox still signs in and publishes
- [ ] The secret nobody reads any more is removed from the repository first, and then from the secret store

## Notes

The platform's operations page for service users has the steps. The owner approves it by name.
