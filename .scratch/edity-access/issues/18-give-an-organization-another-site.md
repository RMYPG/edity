# 18. Give an Organization another Site

Status: needs-triage
Repo: RMYPG/edity-server, RMYPG/platform
Milestone: Invitations
Blocked by: 12
Covers: stories 8, 15, 17 (see the [spec](../spec.md))

## What to build

A command for the Developer that adds a Site to an Organization that already exists. The setup command makes an Organization, its first Administrator and its Site together, which fits only the first Site.

## Acceptance criteria

- [ ] The Developer adds a second Site to an existing Organization, and no new Organization appears
- [ ] The command first shows who gains access because they have all the Organization's Sites, and with which Permissions
- [ ] People with access to chosen Sites only don't get the new one
- [ ] A Site that already has an Owner is refused
- [ ] It leaves an event with a reason, and running it twice changes nothing
- [ ] The page for adding a Site says when to use this command and when the setup command

## Notes

Decided on 2026-12-29: an Organization stands for a business or a person, never for one Site.

Sharing a Site with a Collaborator and closing an Organization need commands too. They get their own tickets with invitations.
