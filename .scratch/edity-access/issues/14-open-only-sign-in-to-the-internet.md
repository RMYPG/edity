# 14. Open only sign-in to the internet

Status: resolved
Repo: RMYPG/platform
Milestone: First release
Blocked by: 01
Covers: stories 1, 21 (see the [spec](../spec.md))

## What to build

People need Zitadel for one thing: signing in. Let the internet reach only that: the hosted login, the sign-in endpoints that browsers and Edity use, and the images the login shows. The console and the APIs that manage accounts are for the Developer alone. The older login is for nobody.

This is what keeps people from giving themselves someone else's email address, which Zitadel accepts before it is confirmed.

## Acceptance criteria

- [x] Signing in, signing out and resetting a password work from the internet
- [x] With a valid token of their own, a person can't change their address or username from the internet
- [x] The console, the management APIs and the older login don't answer the public
- [x] The Developer can still use the console, and there is a tried way back in if that access breaks
- [x] Links in the emails that Zitadel sends lead to the hosted login, or the ones that don't are listed with what replaces them
- [x] The automation that manages Zitadel, and today's role check, keep working
- [x] What is open is a list of what is allowed, so that a path added by a new version of Zitadel starts closed

## Notes

Done before anyone other than the Developer gets an account. Today's role check needs one management call until ticket 12, and ticket 13 removes that exception.

The console calls the APIs from the browser, so try the Developer's access before closing anything. The owner approves the change by name.

## Comments

2026-12-26: The Developer chose to keep the console on its address, behind a second check in front of it, and to keep that easy to undo. The design and a trial that closes nothing are built and wait for their last review.

2026-12-28: Closed, on the Developer's word. The console asks for a code sent to the Developer before Zitadel's own sign-in, and everything that isn't on the list answers "not found". The way back in was tried before closing. A sign-in still starts from the internet as before, and the Developer signed in to the console. Signing in, signing out and resetting a password as a Person need an account, so ticket 12 tries them.

2026-12-30: The Developer signed in and reset their password from the internet, on a phone and on a computer, and signing out works. On the phone none of it asked for the Developer's code.
