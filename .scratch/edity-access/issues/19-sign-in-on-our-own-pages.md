# 19. Sign in on our own pages

Status: needs-triage
Repo: to be decided, see the notes
Milestone: Later
Blocked by: 12
Covers: story 1 (see the [spec](../spec.md))

## What to build

People sign in and reset their password on pages we control, instead of the ones that come with Zitadel. Zitadel still keeps the accounts and checks the passwords.

Today, pressing Back after signing in opens Zitadel's used-up page again: the password page, or the one for a new password. Those pages stay in the browser's history, and a Site can't remove another site's pages from it. Someone who finishes the sign-in again now reaches the page to continue from. Someone who stops at the old page has to press Forward or open the Site again.

## Acceptance criteria

- [ ] After signing in, pressing Back never shows a form that was already used. It leads to the page before the sign-in, or to one that says the person is signed in and takes them to their Site
- [ ] The same holds after a password reset, on the same device and on another
- [ ] It was tried with the Back button and the Back gesture, on a computer, an iPhone and an Android phone
- [ ] Everything people use today still works: signing in, signing out, resetting a password, confirming an address, and a second step for an account that has one
- [ ] Wrong passwords are limited and locked as today, and no answer tells whether an address has an account
- [ ] No password, code or address reaches a log
- [ ] The credential the pages use at Zitadel can do no more than sign-in needs, and what someone could do with it if it leaked is written down
- [ ] A security update of Zitadel or its login reaches our pages soon, and how is written down
- [ ] Going back to Zitadel's pages is one change, and it was tried

## Notes

The Developer asked for this on 2026-12-30.

Decide first which way to build it:

- **Adapt Zitadel's login.** It is a separate application under the MIT license. Changing how it moves from step to step and how it looks keeps the rest, but each of its updates has to be merged into our copy.
- **Write our own pages** on Zitadel's API for sign-ins. We control everything, and have to build and maintain passwords, second steps and recovery ourselves.
- **Ask Zitadel to change it.** Leaving used steps out of the history helps everyone who uses their login, and nothing stays with us. It doesn't bring our own look, and it may not be accepted.

Try the first criterion with a small trial before choosing. Moving between the login's own steps can leave the history alone, but the last step goes to another address, so a page may still stay behind.

Our own pages need a Zitadel credential that can sign people in. Ticket 15 turned down a sign-up page of Edity's own because of such a credential, so weigh that again here.

Tickets 15 (registering), 16 (recovering an account) and 17 (one sign-in for several Sites) all change what these pages do. Settle this one before building screens for them.
