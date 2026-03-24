import { Router } from "express";
import { chatController } from "./chat.controller.js";
import { requireAuth } from "../../middleware/auth.js";
import { captionRateLimiter } from "../../shared/security/rate-limit.middleware.js";

const router = Router();

// POST /v1/chat/message
router.post(
  "/message",
  requireAuth,
  captionRateLimiter,
  (req, res, next) => chatController.sendMessage(req, res, next)
);

// GET /v1/chat/recent
router.get(
  "/recent",
  requireAuth,
  (req, res, next) => chatController.getRecentChats(req, res, next)
);

// GET /v1/chat/:chatId
router.get(
  "/:chatId",
  requireAuth,
  (req, res, next) => chatController.getChatHistory(req, res, next)
);

export { router as chatRouter };
