/*
  Warnings:

  - You are about to drop the column `companyBrief` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `companyBriefKey` on the `users` table. All the data in the column will be lost.
  - You are about to drop the `chat_messages` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `chats` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `generated_images` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `generation_prompt_history` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `user_credits` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "chat_messages" DROP CONSTRAINT "chat_messages_chatId_fkey";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "companyBrief",
DROP COLUMN "companyBriefKey";

-- DropTable
DROP TABLE "chat_messages";

-- DropTable
DROP TABLE "chats";

-- DropTable
DROP TABLE "generated_images";

-- DropTable
DROP TABLE "generation_prompt_history";

-- DropTable
DROP TABLE "user_credits";
