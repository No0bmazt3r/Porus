# Content Library Technical Notes

This document describes the current media and library behavior for Porus.

## Scope

Content Library manages uploaded assets and editable draft content that can later be scheduled.

## Core Models

- MediaAsset: physical file metadata and object storage references
- LibraryItem: content metadata used for planning and publishing (caption, tags, media references)

## Media Handling

- uploads are stored in object storage
- backend records mime type, size, and storage key
- planner consumes stored media references when creating ScheduledPost records
- upload picker and drag-drop both support selecting multiple images in one action
- each selected file is stored as its own MediaAsset and becomes its own LibraryItem

## Storage and Limits

- storage usage is computed from persisted asset sizes
- quota checks happen server-side before accepting uploads
- planner and library share the same quota source of truth

## Library to Planner Hand-off

1. user creates or edits draft content in library
2. planner queries selectable library items
3. scheduler stores selected item metadata for execution time

## Integration Behavior

Current publish integration is Instagram-first.

- library prepares reusable content
- scheduler decides whether to auto-publish or notify for manual music flow

## Related Docs

- CONTENT_PLANNER.md
- ../apps/api/docs/API_TEST_CHECKLIST.md
