# Edity keeps its own record of who may do what

Until this takes effect, a Client may edit a Site because they hold that Site's role, inside a Zitadel organization made for one customer. An account belongs to exactly one such organization. So an agency that looks after the Sites of ten clients needs ten accounts, a business can't invite its own people or the agency it hired (only the Developer can, by hand), the two can't share a Site with different rights, and whoever may edit may also publish. Edity now keeps its own record of who may do what, on which Site, and Zitadel only says who someone is. Everyone's account is in one Zitadel organization kept for Edity's people, and signs in without a role. That Zitadel organization is only a folder of accounts and is not an Organization in Edity's sense.

The new check replaces the role check in one switch on `edity-sandbox`, and the two never run as alternatives for each other. The design is in the [access spec](../../.scratch/edity-access/spec.md).

## Considered Options

- **Roles in Zitadel, several for each Site**: rejected because more roles would separate editing from publishing, but the design turns on rules between Organizations and Sites that a role held by an account doesn't state: one Owner, a Permission cap on a Collaborator, a Grant on all of an Organization's Sites that covers new ones, access that ends on a date, and which Organization someone acts for. Edity would have to keep those itself, and the answer would be split between two places.
- **A Zitadel organization for each customer**: the arrangement this replaces, rejected because an account belongs to exactly one, so people need another account for each business they work for, and only the Developer can give anyone access.

## Consequences

Editing now depends on a database. Edity reads it afresh for each decision and refuses the action if it can't answer, so while it is down nobody can sign in, edit or publish. Published Sites don't depend on it. It has to be run and backed up like any other data that can't be rebuilt.

This replaces ADR-0003's "the save service stays stateless" and ADR-0008's "rooms are the only state the server holds"; the server still never orchestrates CI or deployment. It also replaces ADR-0007's "any Client with the Site's role may Merge and Publish" with a Permission. ADR-0004 stands, but a Zitadel login on its own no longer means access to anything.
