# Content Planner Technical Notes

This document describes the current planner behavior implemented in Porus.

## Scope

The planner coordinates scheduling UI in the web app and delayed execution in the API worker stack.

## Scheduling Flow

1. User selects a library item.
2. User chooses platform, date, and time.
3. API validates schedule time and persists ScheduledPost.
4. Worker or scheduler processor executes based on schedule mode.

If users upload multiple files in one library action, each file appears as a separate selectable library item in planner.

## Music-Aware Scheduling

- hasMusic=false: normal auto-publish path.
- hasMusic=true: manual reminder path via notification gateway.

When music mode is active:

- scheduler emits a music_post_reminder event
- successful delivery sets status to NOTIFIED
- final publish is completed by user in Instagram app

## Time Handling

- Storage: UTC in database.
- UI: converted to local timezone.
- New post dialog defaults time to the next hour.

## Frontend UX Constraints

- dialog layout is constrained to avoid overflow on long captions
- library selection rows stay compact (caption preview intentionally omitted)
- platform selection uses checkbox-style controls

## Backend Responsibilities

- planner module: schedule create/read operations
- scheduler module: due job processing and status transitions
- notification module: reminder delivery abstraction and retries

## Related Docs

- CONTENT_LIBRARY.md
- CLOUDFLARE_NOTIFICATIONS.md
- ../instagram-integration-architecture.md
