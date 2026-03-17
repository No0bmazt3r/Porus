-- CreateEnum
CREATE TYPE "InstagramConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED');

-- CreateEnum
CREATE TYPE "InstagramTokenType" AS ENUM ('USER', 'PAGE');

-- CreateEnum
CREATE TYPE "InstagramMediaType" AS ENUM ('IMAGE', 'VIDEO', 'REELS', 'CAROUSEL_ALBUM');

-- CreateEnum
CREATE TYPE "InstagramPostStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'POSTED', 'FAILED');

-- CreateTable
CREATE TABLE "instagram_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "igUserId" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "pageName" TEXT,
    "encryptedToken" TEXT NOT NULL,
    "tokenType" "InstagramTokenType" NOT NULL DEFAULT 'PAGE',
    "tokenExpiresAt" TIMESTAMP(3),
    "username" TEXT,
    "name" TEXT,
    "followersCount" INTEGER,
    "status" "InstagramConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "instagram_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instagram_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "instagramMediaId" TEXT,
    "instagramPermalink" TEXT,
    "caption" TEXT NOT NULL,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "InstagramMediaType" NOT NULL,
    "status" "InstagramPostStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "instagram_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instagram_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "instagram_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "instagram_connections_igUserId_idx" ON "instagram_connections"("igUserId");

-- CreateIndex
CREATE UNIQUE INDEX "instagram_connections_userId_igUserId_key" ON "instagram_connections"("userId", "igUserId");

-- CreateIndex
CREATE INDEX "instagram_posts_connectionId_status_idx" ON "instagram_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "instagram_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "instagram_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- AddForeignKey
ALTER TABLE "instagram_posts" ADD CONSTRAINT "instagram_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "instagram_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "instagram_insight_snapshots" ADD CONSTRAINT "instagram_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "instagram_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
