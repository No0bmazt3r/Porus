-- CreateEnum
CREATE TYPE "TumblrConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "TumblrMediaType" AS ENUM ('TEXT', 'IMAGE', 'LINK', 'QUOTE', 'VIDEO');

-- CreateEnum
CREATE TYPE "TumblrPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateEnum
CREATE TYPE "PinterestConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "PinterestMediaType" AS ENUM ('IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "PinterestPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateEnum
CREATE TYPE "YoutubeConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "YoutubePostStatus" AS ENUM ('DRAFT', 'UPLOADING', 'POSTED', 'FAILED');

-- CreateEnum
CREATE TYPE "FacebookConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "FacebookMediaType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'LINK', 'CAROUSEL');

-- CreateEnum
CREATE TYPE "FacebookPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateTable
CREATE TABLE "tumblr_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tumblrUserName" TEXT NOT NULL,
    "encryptedToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "blogNames" JSONB,
    "primaryBlogName" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "TumblrConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tumblr_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tumblr_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "tumblrPostId" TEXT,
    "tumblrUrl" TEXT,
    "blogName" TEXT NOT NULL,
    "title" TEXT,
    "caption" TEXT,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "TumblrMediaType" NOT NULL,
    "tags" JSONB,
    "status" "TumblrPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tumblr_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tumblr_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tumblr_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pinterest_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pinterestUserId" TEXT NOT NULL,
    "pinterestUsername" TEXT,
    "encryptedToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "followersCount" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "PinterestConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pinterest_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pinterest_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "pinId" TEXT,
    "pinUrl" TEXT,
    "boardId" TEXT NOT NULL,
    "title" TEXT,
    "caption" TEXT,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "PinterestMediaType" NOT NULL,
    "link" TEXT,
    "status" "PinterestPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pinterest_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pinterest_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pinterest_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "youtube_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "youtubeChannelId" TEXT NOT NULL,
    "channelTitle" TEXT,
    "channelHandle" TEXT,
    "encryptedToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "subscriberCount" INTEGER,
    "viewCount" BIGINT,
    "videoCount" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "YoutubeConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "youtube_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "youtube_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "videoId" TEXT,
    "videoUrl" TEXT,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "mediaUrls" JSONB NOT NULL,
    "tags" JSONB,
    "privacyStatus" TEXT,
    "status" "YoutubePostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "youtube_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "youtube_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "youtube_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "youtube_quota_ledger" (
    "id" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "unitsUsed" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "youtube_quota_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facebook_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "pageName" TEXT,
    "encryptedToken" TEXT NOT NULL,
    "encryptedUserToken" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "userTokenExpiresAt" TIMESTAMP(3),
    "followersCount" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "FacebookConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facebook_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facebook_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "facebookPostId" TEXT,
    "facebookUrl" TEXT,
    "caption" TEXT NOT NULL,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "FacebookMediaType" NOT NULL,
    "link" TEXT,
    "status" "FacebookPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facebook_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facebook_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "facebook_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tumblr_connections_userId_status_idx" ON "tumblr_connections"("userId", "status");

-- CreateIndex
CREATE INDEX "tumblr_connections_status_tokenExpiresAt_idx" ON "tumblr_connections"("status", "tokenExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "tumblr_connections_userId_tumblrUserName_key" ON "tumblr_connections"("userId", "tumblrUserName");

-- CreateIndex
CREATE INDEX "tumblr_posts_connectionId_status_idx" ON "tumblr_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "tumblr_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "tumblr_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- CreateIndex
CREATE INDEX "pinterest_connections_userId_status_idx" ON "pinterest_connections"("userId", "status");

-- CreateIndex
CREATE INDEX "pinterest_connections_status_tokenExpiresAt_idx" ON "pinterest_connections"("status", "tokenExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "pinterest_connections_userId_pinterestUserId_key" ON "pinterest_connections"("userId", "pinterestUserId");

-- CreateIndex
CREATE INDEX "pinterest_posts_connectionId_status_idx" ON "pinterest_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "pinterest_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "pinterest_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- CreateIndex
CREATE INDEX "youtube_connections_userId_status_idx" ON "youtube_connections"("userId", "status");

-- CreateIndex
CREATE INDEX "youtube_connections_status_tokenExpiresAt_idx" ON "youtube_connections"("status", "tokenExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "youtube_connections_userId_youtubeChannelId_key" ON "youtube_connections"("userId", "youtubeChannelId");

-- CreateIndex
CREATE INDEX "youtube_posts_connectionId_status_idx" ON "youtube_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "youtube_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "youtube_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- CreateIndex
CREATE UNIQUE INDEX "youtube_quota_ledger_dateKey_key" ON "youtube_quota_ledger"("dateKey");

-- CreateIndex
CREATE INDEX "facebook_connections_userId_status_idx" ON "facebook_connections"("userId", "status");

-- CreateIndex
CREATE INDEX "facebook_connections_status_tokenExpiresAt_idx" ON "facebook_connections"("status", "tokenExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "facebook_connections_userId_pageId_key" ON "facebook_connections"("userId", "pageId");

-- CreateIndex
CREATE INDEX "facebook_posts_connectionId_status_idx" ON "facebook_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "facebook_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "facebook_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- AddForeignKey
ALTER TABLE "tumblr_posts" ADD CONSTRAINT "tumblr_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "tumblr_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tumblr_insight_snapshots" ADD CONSTRAINT "tumblr_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "tumblr_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pinterest_posts" ADD CONSTRAINT "pinterest_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "pinterest_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pinterest_insight_snapshots" ADD CONSTRAINT "pinterest_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "pinterest_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "youtube_posts" ADD CONSTRAINT "youtube_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "youtube_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "youtube_insight_snapshots" ADD CONSTRAINT "youtube_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "youtube_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facebook_posts" ADD CONSTRAINT "facebook_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "facebook_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facebook_insight_snapshots" ADD CONSTRAINT "facebook_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "facebook_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
