-- CreateEnum
CREATE TYPE "RedditConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "RedditMediaType" AS ENUM ('TEXT', 'LINK', 'IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "RedditPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateTable
CREATE TABLE "reddit_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "redditUsername" TEXT NOT NULL,
    "encryptedToken" TEXT NOT NULL,
    "encryptedRefreshToken" TEXT NOT NULL,
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "linkKarma" INTEGER,
    "commentKarma" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "RedditConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reddit_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reddit_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "redditPostId" TEXT,
    "redditUrl" TEXT,
    "subreddit" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "RedditMediaType" NOT NULL,
    "status" "RedditPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reddit_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reddit_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reddit_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reddit_connections_userId_status_idx" ON "reddit_connections"("userId", "status");

-- CreateIndex
CREATE INDEX "reddit_connections_status_tokenExpiresAt_idx" ON "reddit_connections"("status", "tokenExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "reddit_connections_userId_redditUsername_key" ON "reddit_connections"("userId", "redditUsername");

-- CreateIndex
CREATE INDEX "reddit_posts_connectionId_status_idx" ON "reddit_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "reddit_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "reddit_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- AddForeignKey
ALTER TABLE "reddit_posts" ADD CONSTRAINT "reddit_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "reddit_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reddit_insight_snapshots" ADD CONSTRAINT "reddit_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "reddit_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
