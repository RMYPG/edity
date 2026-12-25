# 02. Write down the language and the decision

Status: ready-for-agent
Repo: RMYPG/edity
Milestone: First release
Blocked by: 01
Covers: all stories (see the [spec](../spec.md))

## What to build

Give the next tickets their words and their reasons. Add the spec's terms to `CONTEXT.md`, with the new meaning of Client, and record one decision: Edity keeps its own record of who may do what, and Zitadel only says who someone is.

Update version one's requirements that this replaces: the ones about roles at login and at each Publish (A1, A5), the commit's trailer (V3), "no stored Publish state" (V8) and adding a role when connecting a Site (N8). Mark the lines of version two that change.

## Acceptance criteria

- [ ] `CONTEXT.md` holds the spec's terms and nothing about how they are stored
- [ ] An ADR says why permissions leave Zitadel, what was considered (roles in Zitadel, an organization for each customer) and what it costs: a database that editing depends on
- [ ] The version one requirements read correctly for the new model, and say from when
- [ ] No term contradicts another: Limit stays the Developer's, and the Collaborator's is a Permission cap
