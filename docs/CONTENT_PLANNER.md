# Technical Documentation: Content Planner & Scheduling

This document details the architecture and functionality of the Porus Content Planner, including the calendar interface and the backend scheduling engine.

---

## 1. Feature Overview

The Content Planner provides a visual calendar for managing social media posts. It allows users to:
- **View** scheduled content across a monthly/weekly grid.
- **Select** media from the Content Library to create new posts.
- **Schedule** posts for specific dates and times.
- **Manage** post details (captions, platforms, times) before they go live.

---

## 2. Interactive Calendar Interface

The frontend is built with `date-fns` and Shadcn UI components.

### `CalendarGrid`
- **Dynamic Grid:** Generates a 7-column grid (starting Monday) for the current month.
- **Post Previews:** Displays up to 2 post snippets per day, with color-coded badges for different platforms (e.g., Instagram, TikTok, LinkedIn).
- **Date Navigation:** Users can jump between months or return to "Today".
- **Selection:** Clicking a date selects it for a detailed view in the Side Panel or triggers the "New Post" flow.

### `SidePanel`
- **Daily Summary:** Shows a list of all posts scheduled for the selected date.
- **Quick Actions:** Allows users to edit, delete, or manually trigger a post from the calendar view.

---

## 3. Scheduling Workflow

The "New Post" flow bridges the Content Library and the Planner.

1.  **Item Selection:** The `NewPostDialog` filters the Content Library for `Draft` items.
2.  **Configuration:**
    - **Platform:** User selects which connected social account to use.
    - **Date/Time:** User picks a future slot (e.g., Friday at 03:00 PM).
    - **Caption Override:** The user can refine the caption specifically for this scheduled instance.
3.  **Persistence:**
    - On "Schedule", the backend creates a `ScheduledPost` record linked to the `LibraryItem`.
    - The `scheduledAt` timestamp is saved in UTC, and a BullMQ job is enqueued with the corresponding delay.

---

## 4. Backend Scheduling Engine

Scheduling is handled differently depending on the platform's API capabilities.

### Instagram (Server-Side Scheduling)
For Instagram, Porus utilizes Meta's built-in scheduling feature:
- **API Call:** When scheduling, the API sends `publish_time` to the Instagram Graph API.
- **Window:** Posts must be scheduled between **10 minutes and 75 days** in the future.
- **Automatic Trigger:** Meta handles the actual publishing at the specified time. Porus doesn't need a dedicated worker to "click post," but it does use a cron job to sync the status back to `POSTED` after the time has passed.

### Other Platforms (Worker-Side Scheduling)
For platforms without native scheduling APIs:
- **Polling/Cron:** A background worker runs every minute to check the database for posts where `scheduledAt <= NOW()` and `status == SCHEDULED`.
- **Execution:** The worker picks up these records and executes the publishing logic immediately.

---

## 5. Time Management & Timezones

- **Storage:** All scheduled times are stored in **UTC** in the PostgreSQL database.
- **Display:** The frontend converts UTC to the user's local browser timezone for the calendar display.
- **Validation:** The backend validates that the `scheduledAt` time is in the future relative to the server time to prevent scheduling in the past.

---

## 6. Integration with Content Library

The Planner and Library are tightly coupled:
- **State Sync:** When a library item is scheduled, its status in the library may transition from `Draft` to `Scheduled`.
- **Media Access:** The Planner uses the public media URLs generated during the Library upload process to provide the necessary assets to the platform APIs.
