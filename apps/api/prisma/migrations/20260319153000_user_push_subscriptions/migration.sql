-- CreateTable
CREATE TABLE "user_push_subscriptions" (
    "user_id" TEXT NOT NULL,
    "subscription" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_push_subscriptions_pkey" PRIMARY KEY ("user_id")
);
