/*
  Warnings:

  - The values [NOTIFIED] on the enum `ScheduleStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ScheduleStatus_new" AS ENUM ('PENDING', 'PROCESSING', 'DONE', 'FAILED', 'CANCELLED', 'PUBLISHED');
ALTER TABLE "public"."scheduled_posts" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "scheduled_posts" ALTER COLUMN "status" TYPE "ScheduleStatus_new" USING ("status"::text::"ScheduleStatus_new");
ALTER TYPE "ScheduleStatus" RENAME TO "ScheduleStatus_old";
ALTER TYPE "ScheduleStatus_new" RENAME TO "ScheduleStatus";
DROP TYPE "public"."ScheduleStatus_old";
ALTER TABLE "scheduled_posts" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterTable
ALTER TABLE "library_items" ALTER COLUMN "hashtags" DROP DEFAULT,
ALTER COLUMN "platforms" DROP DEFAULT;
