-- AlterTable
ALTER TABLE IF EXISTS "library_items"
ALTER COLUMN "hashtags" DROP DEFAULT,
ALTER COLUMN "platforms" DROP DEFAULT;
