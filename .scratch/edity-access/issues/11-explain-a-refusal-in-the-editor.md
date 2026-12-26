# 11. Explain a refusal in the Editor

Status: resolved
Repo: RMYPG/edity, RMYPG/edity-server
Milestone: First release
Blocked by: 09
Covers: story 4 (see the [spec](../spec.md))

## What to build

When someone may no longer edit or publish, the Editor says so in their language: their access was removed or has ended, they may edit but not publish, or the Site is paused. Their Draft stays in the browser.

## Acceptance criteria

- [x] The API returns the reason as a short code, documented in the OpenAPI file
- [x] The Editor explains removed, ended, not allowed to publish and paused, in each of its languages
- [x] A code the Editor doesn't know shows a general refusal, so that the server can add reasons later
- [x] The Draft survives every refusal, and is there after access returns
- [x] Someone who may edit but not publish learns it before they start, not when they press Publish

## Comments

2026-12-26: Merged in two halves: the server's in RMYPG/edity-server [#14](https://github.com/RMYPG/edity-server/pull/14), the Editor's in [#22](https://github.com/RMYPG/edity/pull/22). Tests cover every criterion, against a stand-in for the server.

The new Editor also works with a server from before this change, so it is released first and the server switches after. The version on npm, 0.1.0, cannot publish at all.
