# Edity access: people, Organizations and Sites

Status: ready-for-agent

Dec 25, 2026 · Mario Rojas Padrón · from a design session

This spec and its [tickets](issues/) hold the state of the work, in every repository it touches. The tables, tested in a prototype, are in [`tables.sql`](tables.sql). What belongs to the private infrastructure (addresses, identifiers, secrets, backups) is in `platform`'s private [plan](https://github.com/RMYPG/platform/blob/main/docs/exec-plans/active/edity-access.md).

## Problem Statement

Today a person may edit a Site because they hold that Site's role in Zitadel, inside a Zitadel organization made for one customer. A person belongs to exactly one such organization, so:

- An agency that looks after the Sites of ten clients needs ten accounts.
- A business can't invite its own people, or the agency it hired. Only the Developer can, by hand.
- A business and its agency can't share a Site with different rights.
- Everyone with access may do everything. Nobody can edit without being able to publish.

## Solution

Edity keeps its own record of who may do what, on which Site. Zitadel only answers who someone is.

Every Site has one Owner, an Organization. An Organization is a business, an agency or one person working alone. Its Administrators give their people Permissions on chosen Sites or on all of them. The Owner may invite another Organization to collaborate, and sets the most its people may do. One account works everywhere.

The first release brings this to `edity-sandbox`, run by the Developer through commands. Invitations by email, screens for managing people, and access tokens come later, without changing what the first release stores.

## User Stories

**People**

1. As a Client, I want one account for every Site I work on, so that I sign in once and don't juggle identities.
2. As a Client, I want to open my Site and edit it without first creating or choosing an Organization, so that I can do what I came for.
3. As a Client who works for two businesses, I want what I may do for one to have no effect on the other, so that neither sees or changes more than it should.
4. As a Client whose access was removed while editing, I want to be told why and keep my Draft, so that I don't lose work.
5. As a person with an account and no access, I want to be told I have no Sites yet, so that I know it isn't an error.
6. As a person who leaves Edity, I want my name erased, so that only an anonymous record of my actions stays.

**Owners**

7. As an Administrator, I want to choose what each of my people may do on each Site, in any combination, so that someone can edit without publishing.
8. As an Administrator, I want to give someone all our Sites at once, new ones included, so that I don't update every person when a Site arrives.
9. As an Administrator, I want access to end on a date, so that temporary help ends by itself.
10. As an Administrator, I want removing someone to stop their next Publish, so that leaving means leaving.
11. As an Owner, I want to be the only one who can share my Site, so that an agency I invite can't invite another.
12. As an Owner, I want to set the most a Collaborator's people may do on my Site, so that the agency's own choices can't exceed it.
13. As an Owner, I want to see the names, and never the email addresses, of a Collaborator's people who have access to my Site, so that I know who works on it.
14. As an Owner, I want to hand my Site over to another Organization, so that it can be sold or given back to a client.

**Agencies**

15. As an agency's Administrator, I want to manage my own people on every Site we collaborate on, so that our clients don't have to.
16. As an agency, I want a client ending our collaboration to remove all our people from that Site at once and nowhere else, so that the rest of our work isn't affected.

**The Developer**

17. As the Developer, I want to create an Organization, its first Administrator and its Site in one step, so that nothing is left half set up.
18. As the Developer, I want to pause an Organization or a Site without deleting anything, so that I can stop changes during a dispute or an incident and resume them exactly as they were.
19. As the Developer, I want to rename a Site's address name without breaking anyone's access, so that names can follow the business.
20. As the Developer, I want to know who made any Publish and for which Organization, so that I can answer when something looks wrong, even if GitHub's answer was lost.
21. As the Developer, I want every change of access recorded with who made it and why, so that history can be trusted.
22. As the Developer, I want an older version of the server to refuse what it doesn't understand, so that rolling back never gives someone more access.

**Later, already allowed for**

23. As an Administrator, I want to invite people by email, or with a link when they have no address to give, so that I don't need the Developer.
24. As an Owner, I want to require my approval before an agency's work is published, so that nothing goes live unseen.
25. As a Developer or an agency, I want access tokens for people and automations that never allow more than their holder may do, so that scripts can work safely.

## Implementation Decisions

**Language.** New terms join `CONTEXT.md` (ticket 02):

| Term | Meaning | Avoid |
| --- | --- | --- |
| **Actor** | Whoever performs an action: a Person, or later an automation | User, account |
| **Person** | One human known to Edity | User, account |
| **Organization** | A business that owns or works on Sites, a business of one included | Tenant, company account |
| **Member** | An Actor belonging to an Organization | Employee, user |
| **Administrator** | A Member trusted with their Organization's people and Permissions. Always a Person | Admin, Developer |
| **Owner** | The one Organization that controls access to a Site | Client, proprietor |
| **Collaborator** | Another Organization invited to work on a Site | Guest, partner |
| **Participation** | An Organization's place on a Site, as Owner or Collaborator | Membership |
| **Permission** | One thing someone may do on a Site | Level, rank |
| **Grant** | Permissions given together to a Member, on one Site or on all the Organization's Sites | Role |
| **Permission cap** | The most a Collaborator's people may do on a Site | Limit |
| **Handover** | A change of a Site's Owner, agreed by both Organizations | Transfer, migration |
| **Client** (changed) | A Person who edits a Site's content | Editor, user, owner |

**Who may do what**

| Action | Owner's Administrator | Collaborator's Administrator | Any Member |
| --- | --- | --- | --- |
| Manage their own Organization's people and Permissions | Yes | Yes | No |
| Share the Site, set caps, dismiss a Collaborator | Yes | No | No |
| Leave a Site | No | Yes | No |
| Hand the Site over | Agrees, with the receiving Administrator. The Developer carries it out | No | No |
| View, edit, publish | As granted | As granted, within the cap | As granted, within the cap for a Collaborator |

An Administrator can manage people without being able to edit anything.

**Organizations and several Sites** (decided on 2026-12-29)

- An Organization stands for a business, an agency or one person working alone. It is never made for a Site: one Organization has as many Sites as it needs.
- It is created once, when the Developer approves the first Site or collaboration of someone who has none yet, and is named after that business or person. Nobody fills in a form for it, and there is no button to create one.
- A person who is only invited gets no Organization of their own.
- The Developer approves every new Site. It joins the Organization that asked for it. A second Organization for the same people is made only when they ask, for example to keep two businesses apart.
- A person with several Sites finds them in one list, "Your Sites", and signs in about once a day, not once per Site (ticket 17).
- When someone is given access, "only this Site" is preselected. "All Sites" is a deliberate choice, says that new Sites are included, and shows who gains access to what before it is confirmed.
- Someone can reach one Site through two Organizations, for example the Owner's and an agency's. Edity uses the Owner's when it allows the whole action, and otherwise the Collaborator's that does. It doesn't ask each time. It tells the person when the Organization they act for changes.
- The email address is the name people sign in with, and no more than that. Changing it changes nobody's access.
- For now an email is enough to reset a password. Ticket 16 asks for more, later.

**The decision**

- One module decides. Everything else asks it whether an Actor may do an action on a target, or which Sites an Actor may do an action on. Its answer says yes or no, a reason, and on behalf of which Organization.
- It reads the database afresh each time. If the database can't answer, the action is refused.
- For each Organization the Actor belongs to that takes part in the Site: add up their unexpired Grants on this Site and on all Sites, then keep only what the cap allows. An Owner has no cap.
- The whole action must be allowed through one Organization. Rights from two are never combined.
- The first release knows three Permissions: `view`, `edit` and `publish`. "Can publish" in a screen means all three rows. A Permission's meaning never grows: when images or links become editable, they get Permissions of their own, and a Change to a kind of Field the server has no Permission for is refused.
- An Organization's pause stops its people from editing and publishing. An Owner's pause also covers its Sites. A Site's pause stops everyone. Viewing and removing access always work.
- Removing access before a Publish is authorized stops it. One already running may finish.
- An Actor of an unknown kind, or one using a credential, is refused by the first release.

**The rule for everything added later.** New tables, new rows or new nullable columns only. New tables may add rights, never take them away: a restriction is the absence of an old Permission plus a new one, or a pause. An older server then refuses what it doesn't understand. Requiring the Owner's approval, for example, takes `publish` out of the cap and puts a new Permission in.

**The tables** are in [`tables.sql`](tables.sql). The database itself refuses a Site without exactly one Owner, a Grant that crosses Organizations, a cap on an Owner, and reusing the old name of another Site. "All Sites" is one Grant evaluated on every check, never copied per Site.

**Sign-in**

- Everyone's account is in one Zitadel organization, kept for Edity's people, whatever Organization they belong to in Edity. A Zitadel organization is only a folder of accounts and has nothing to do with Edity's Organizations. Its accounts can sign in without a role. What they may do is Edity's answer.
- A Person is found by the issuer and the subject of their account, never by email address. Their name is refreshed at each login.
- Nobody outside the platform manages accounts in Zitadel, because someone who can manage accounts there can take over another person's.
- Only accounts of that folder enter. The server asks for it at sign-in and refuses an account of any other, whatever Zitadel answered. Zitadel keeps the Projects in another folder and would let its accounts in (ticket 01), so that one has none.
- Nobody can use an email address that isn't theirs. People can't change their address in Zitadel themselves, because Zitadel accepts a new one before it is confirmed (ticket 01): its console and its account APIs aren't open to them (ticket 14). The Developer changes it for them, for now, and the server refuses an account whose address isn't confirmed. As a second protection the username is always the address, since Zitadel never repeats a username. The two change together.
- People will register themselves, on the hosted login's page and nowhere else, and only into that folder. It opens together with invitations (ticket 15). A new account has no access to anything until someone gives it.
- Until then registration is closed. That takes four things (ticket 01): a closed login policy on every Zitadel organization that has its own, a closed default policy for the rest, the instance-wide restriction on public organization registration, and a restart of the hosted login, which otherwise keeps the old setting for about 15 minutes.
- The session cookie gets a versioned format. Old formats and unknown purposes are refused. Later kinds of visitor get cookies of their own.

**Attributing a Publish**

- The database links the Person and the Organization to the commit of the Publish.
- Each attempt is recorded, with a random identifier, before calling GitHub. The commit message ends with that identifier in an `Edity-Publication` trailer, in place of the name in `Edity-Client`. Messages already in the history are still read.
- When GitHub's answer is lost, the identifier finds the commit on `main` again. Nothing is matched by content, by parent or by age, because each of those could name the wrong Person. A commit whose identifier has no record has an unknown publisher.
- A Publish that finds its Changes already published records nothing: the commit it answers with may be someone else's.

**History.** Every change of access and every Publish attempt appends an event: who, for which Organization, what changed, and a reason when the Developer did it. The server can't alter or delete events. Events hold no names or addresses.

**Moving over.** No Client has an account yet, so nothing is migrated. The new check replaces the role check in one switch on `edity-sandbox`. The two never run as alternatives for each other.

## Testing Decisions

- A good test asks what a person can do from outside: sign in, load the Editor, publish, be refused, with the expected reason. It doesn't check which query ran.
- **The highest seam is the server's HTTP API**, with a real PostgreSQL and the fake OIDC provider and fake GitHub that `edity-server`'s tests already use. Login, Publish and refusals are tested there.
- **A second seam, the access module's own interface,** covers the combinations that would be slow and unclear over HTTP: Grants, caps, dates, pauses, two Organizations. It also runs on a real PostgreSQL, since the database enforces half of the rules.
- **A lost answer from GitHub** is tested at the Publish seam that exists today, with the fake repository.
- Constraint tests assert which constraint refused, not only that something did. In the prototype, refusals for the wrong reason passed unnoticed until then.
- One test loads the three blocks of tables in order and asserts that no column, key or index of the first changed.
- Sign-in is proven against a real, throwaway Zitadel with its hosted login (ticket 01), since the fake provider can't show how Zitadel treats an account without a role.

## Out of Scope

- Inviting by email or link, the screens for people and Sites, and Handover as a command. They come after the first release is accepted.
- Working with a Collaborator. The tables and the decision already honour stories 11 and 13 to 16, but the first release offers no way to share a Site.
- Agencies inviting themselves in, approval before publishing, access tokens, automations, teams, guests, Permissions for one page, scheduled Publishes and payment. The model allows for them. None is built.
- "Everyone except", a Site with two Owners, and Organizations inside Organizations.
- Opening registration, which comes with invitations (ticket 15).
- Editing content while the database is down. Published Sites don't depend on it.

## Further Notes

- **Open questions.** Each has a default that the tickets assume: an invitation may be accepted with another account once an Administrator approves; Administrators may appoint others and give themselves Permissions; after a Handover the new Owner chooses who stays.
- **Before the first real Client,** settle the address people sign in at, because passkeys are tied to it.
- **Version two** changes when this is built: its requirement R5, trailers naming every contributor, becomes records in the database, and "any Client with the Site's role" in R4 and B1 becomes a Permission. H1's list of what the Hub reads gains the database.
- After the first release is accepted, invitations get their own tickets here. Ticket 15, opening registration, goes with them. Tickets 17 and 18, for people and Organizations with several Sites, come before it.
