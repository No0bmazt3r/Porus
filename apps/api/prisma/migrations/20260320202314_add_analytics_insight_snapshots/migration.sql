-- CreateTable
CREATE TABLE "analytics_insight_snapshots" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "period" VARCHAR(20) NOT NULL,
    "plan" VARCHAR(50) NOT NULL,
    "insights" JSONB NOT NULL,
    "confidence" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "analytics_insight_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "analytics_insight_snapshots_userId_period_plan_key" ON "analytics_insight_snapshots"("userId", "period", "plan");

-- CreateIndex
CREATE INDEX "analytics_insight_snapshots_userId_expiresAt_idx" ON "analytics_insight_snapshots"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "analytics_insight_snapshots_expiresAt_idx" ON "analytics_insight_snapshots"("expiresAt");
