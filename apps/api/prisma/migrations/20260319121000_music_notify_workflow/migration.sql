-- Add notify-me workflow support for scheduled posts
ALTER TYPE "ScheduleStatus" ADD VALUE IF NOT EXISTS 'NOTIFIED';

ALTER TABLE "scheduled_posts"
ADD COLUMN "has_music" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "notified_at" TIMESTAMPTZ;
