-- Remove music-reminder notification artifacts from scheduler and persistence.

-- Drop tables that reference the old enums first
DROP TABLE IF EXISTS "notification_dead_letters";
DROP TABLE IF EXISTS "user_push_subscriptions";

-- Drop old enum type
DROP TYPE IF EXISTS "NotificationDeadLetterStatus";

-- Add PUBLISHED value to enum to avoid conflicts
ALTER TYPE "ScheduleStatus" ADD VALUE IF NOT EXISTS 'PUBLISHED';

-- Update any posts in invalid states to FAILED
UPDATE "scheduled_posts"
SET "status" = 'FAILED'
WHERE "status"::text IN ('NOTIFIED') OR ("status"::text = 'PROCESSING' AND "has_music" = true);

-- Drop old columns
ALTER TABLE "scheduled_posts"
  DROP COLUMN IF EXISTS "has_music",
  DROP COLUMN IF EXISTS "notified_at";
