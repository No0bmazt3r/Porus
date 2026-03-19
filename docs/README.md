# Documentation Index

This index lists canonical project docs and shared terminology.

## Canonical Product Docs

- CONTENT_LIBRARY.md: content ingestion, storage behavior, and library item lifecycle
- CONTENT_PLANNER.md: scheduling flow, planner UX behavior, and music-aware modes
- CLOUDFLARE_NOTIFICATIONS.md: Worker notification contract and retry expectations
- ../instagram-integration-architecture.md: Instagram architecture and reliability model

## Working Rules for Terminology

Use these names consistently across docs and code comments:

- hasMusic: indicates manual music reminder mode
- NOTIFIED: status after reminder dispatch succeeds
- music_post_reminder: reminder event sent to Worker
- NotificationDeadLetterStatus values:
  - PENDING_RETRY
  - DELIVERED
  - FAILED_MAX_RETRIES
  - SKIPPED

## Additional Planning Docs

- porus-implementation-plan.md
