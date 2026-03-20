-- Remove music-reminder notification artifacts from scheduler and persistence.
-- Convert now-invalid statuses to FAILED before tightening enum values.
UPDATE "scheduled_posts"
SET
  "status" = 'FAILED',
  "error_message" = COALESCE("error_message", 'Music reminder mode was removed before publish.')
WHERE "status" = 'NOTIFIED';

UPDATE "scheduled_posts"
SET
  "status" = 'FAILED',
  "error_message" = COALESCE("error_message", 'Music reminder mode was removed before publish.')
WHERE "status" = 'PROCESSING'
  AND "has_music" = true;

DROP TABLE IF EXISTS "notification_dead_letters";
DROP TABLE IF EXISTS "user_push_subscriptions";
DROP TYPE IF EXISTS "NotificationDeadLetterStatus";

ALTER TYPE "ScheduleStatus" RENAME TO "ScheduleStatus_old";
CREATE TYPE "ScheduleStatus" AS ENUM ('PENDING', 'PROCESSING', 'DONE', 'FAILED', 'CANCELLED');

ALTER TABLE "scheduled_posts"
  ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "scheduled_posts"
  ALTER COLUMN "status" TYPE "ScheduleStatus"
  USING ("status"::text::"ScheduleStatus");

ALTER TABLE "scheduled_posts"
  ALTER COLUMN "status" SET DEFAULT 'PENDING';

ALTER TABLE "scheduled_posts"
  DROP COLUMN IF EXISTS "has_music",
  DROP COLUMN IF EXISTS "notified_at";

DROP TYPE "ScheduleStatus_old";
