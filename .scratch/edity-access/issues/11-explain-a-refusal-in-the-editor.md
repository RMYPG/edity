# 11. Explain a refusal in the Editor

Status: ready-for-agent
Repo: RMYPG/edity, RMYPG/edity-server
Milestone: First release
Blocked by: 09
Covers: story 4 (see the [spec](../spec.md))

## What to build

When someone may no longer edit or publish, the Editor says so in their language: their access was removed or has ended, they may edit but not publish, or the Site is paused. Their Draft stays in the browser.

## Acceptance criteria

- [ ] The API returns the reason as a short code, documented in the OpenAPI file
- [ ] The Editor explains removed, ended, not allowed to publish and paused, in each of its languages
- [ ] A code the Editor doesn't know shows a general refusal, so that the server can add reasons later
- [ ] The Draft survives every refusal, and is there after access returns
- [ ] Someone who may edit but not publish learns it before they start, not when they press Publish
