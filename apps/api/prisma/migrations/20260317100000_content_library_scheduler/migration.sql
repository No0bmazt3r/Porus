CREATE TYPE "MediaStatus" AS ENUM ('UPLOADING', 'READY', 'DELETED');
CREATE TYPE "LibraryStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'POSTED', 'FAILED');
CREATE TYPE "ScheduleStatus" AS ENUM ('PENDING', 'PROCESSING', 'DONE', 'FAILED', 'CANCELLED');

CREATE TABLE "media_assets" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "durationSec" DOUBLE PRECISION,
  "bucketName" TEXT NOT NULL,
  "status" "MediaStatus" NOT NULL DEFAULT 'UPLOADING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "library_items" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "assetId" TEXT NOT NULL,
  "caption" TEXT,
  "hashtags" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "platforms" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "status" "LibraryStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "library_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "scheduled_posts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "libraryItemId" TEXT NOT NULL,
  "platform" TEXT NOT NULL,
  "captionOverride" TEXT,
  "scheduledAt" TIMESTAMP(3) NOT NULL,
  "status" "ScheduleStatus" NOT NULL DEFAULT 'PENDING',
  "jobId" TEXT,
  "publishedAt" TIMESTAMP(3),
  "errorMessage" TEXT,
  "attemptCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "instagramPostId" TEXT,
  CONSTRAINT "scheduled_posts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "media_assets_key_key" ON "media_assets"("key");
CREATE UNIQUE INDEX "scheduled_posts_instagramPostId_key" ON "scheduled_posts"("instagramPostId");

CREATE INDEX "media_assets_userId_status_idx" ON "media_assets"("userId", "status");
CREATE INDEX "library_items_userId_status_idx" ON "library_items"("userId", "status");
CREATE INDEX "scheduled_posts_userId_status_scheduledAt_idx" ON "scheduled_posts"("userId", "status", "scheduledAt");

ALTER TABLE "library_items"
ADD CONSTRAINT "library_items_assetId_fkey"
FOREIGN KEY ("assetId") REFERENCES "media_assets"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "scheduled_posts"
ADD CONSTRAINT "scheduled_posts_libraryItemId_fkey"
FOREIGN KEY ("libraryItemId") REFERENCES "library_items"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "scheduled_posts"
ADD CONSTRAINT "scheduled_posts_instagramPostId_fkey"
FOREIGN KEY ("instagramPostId") REFERENCES "instagram_posts"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
