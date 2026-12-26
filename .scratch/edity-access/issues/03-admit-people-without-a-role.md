# 03. Let one reviewed Project admit people without a role

Status: resolved
Repo: RMYPG/zitadel-reconciler
Milestone: First release
Blocked by: 01
Covers: stories 1, 5 (see the [spec](../spec.md))

## What to build

The controller makes every declared client refuse people without a role in its Project. Edity's shared Project needs the opposite, and only that Project. Allow it as a narrow exception that a reviewer can see in the declaration, and keep today's rule for every other Project.

The project grant still limits sign-in to the shared Zitadel organization. The role that the grant needs is assigned to nobody.

## Acceptance criteria

- [x] A Project declared with the exception admits an account without a role, shown against the throwaway Zitadel of ticket 01
- [x] Every other Project still refuses one, and existing declarations need no change
- [x] The exception can't be declared by accident: leaving it out keeps today's rule
- [x] ADR 0012 and ADR 0018 say what changes for Edity and why, and the contract with the platform is updated

## Comments

2026-12-26: Merged in [RMYPG/zitadel-reconciler#40](https://github.com/RMYPG/zitadel-reconciler/pull/40), not released yet. A Project declares `admitWithoutRole: true`, which is refused without `projectAccessRequired: true`. Its ADR 0023 holds the decision and the cases.

For ticket 05: the platform needs the release that has it, and its new CRD, in or before the change that declares the Project. For ticket 13: with `Retain`, a Project taken out of Git stays open in Zitadel, so take the exception out first and wait until it is Ready.
