-- CreateEnum
CREATE TYPE "MastodonConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED');

-- CreateEnum
CREATE TYPE "MastodonMediaType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "MastodonPostStatus" AS ENUM ('DRAFT', 'POSTED', 'FAILED');

-- CreateTable
CREATE TABLE "mastodon_connections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mastodonAccountId" TEXT NOT NULL,
    "instanceUrl" TEXT NOT NULL,
    "encryptedToken" TEXT NOT NULL,
    "username" TEXT,
    "displayName" TEXT,
    "followersCount" INTEGER,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "MastodonConnectionStatus" NOT NULL DEFAULT 'CONNECTED',
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mastodon_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mastodon_posts" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mastodonStatusId" TEXT,
    "mastodonUrl" TEXT,
    "caption" TEXT NOT NULL,
    "mediaUrls" JSONB NOT NULL,
    "mediaType" "MastodonMediaType" NOT NULL,
    "status" "MastodonPostStatus" NOT NULL DEFAULT 'DRAFT',
    "postedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mastodon_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mastodon_insight_snapshots" (
    "id" TEXT NOT NULL,
    "connectionId" TEXT NOT NULL,
    "mediaId" TEXT,
    "scope" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mastodon_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mastodon_connections_userId_status_idx" ON "mastodon_connections"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "mastodon_connections_userId_mastodonAccountId_instanceUrl_key" ON "mastodon_connections"("userId", "mastodonAccountId", "instanceUrl");

-- CreateIndex
CREATE INDEX "mastodon_posts_connectionId_status_idx" ON "mastodon_posts"("connectionId", "status");

-- CreateIndex
CREATE INDEX "mastodon_insight_snapshots_connectionId_scope_fetchedAt_idx" ON "mastodon_insight_snapshots"("connectionId", "scope", "fetchedAt");

-- AddForeignKey
ALTER TABLE "mastodon_posts" ADD CONSTRAINT "mastodon_posts_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "mastodon_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mastodon_insight_snapshots" ADD CONSTRAINT "mastodon_insight_snapshots_connectionId_fkey" FOREIGN KEY ("connectionId") REFERENCES "mastodon_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
