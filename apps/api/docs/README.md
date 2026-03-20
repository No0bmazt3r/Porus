# API Docs Index

This folder contains backend implementation and operations documentation.

## Core References

- INSTAGRAM_INTEGRATION.md: OAuth, publishing flows, and Graph API details
- SCHEDULER_MODES.md: queue vs database scheduler modes
- AI_CAPTION_GENERATION.md: caption API contract and request format
- API_TEST_CHECKLIST.md: endpoint and workflow validation checklist
- TECHNICAL.md: broader backend architecture overview

## Ops and Deployment

- FREE_VM_DEPLOY.md: low-cost VM deployment approach
- porus-gaps-and-improvements.md: technical debt and planned improvements

## Terminology Sync

These docs should align with root docs terminology:

- Scheduled posts are auto-published when due.
- `scheduled_posts.status` uses: `PENDING`, `PROCESSING`, `PUBLISHED`, `FAILED`, `CANCELLED`.
