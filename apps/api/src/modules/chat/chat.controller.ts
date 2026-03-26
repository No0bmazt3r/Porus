import { Request, Response, NextFunction } from "express";
import { chatService } from "./chat.service.js";
import { ChatRequest } from "./chat.types.js";
import { getRequestAuth } from "../../middleware/auth.js";

export class ChatController {
  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    const { message, history, context, chatId } = req.body as ChatRequest;
    const auth = getRequestAuth(req);
    const userId = auth?.userId;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      res.status(400).json({ error: "message is required" });
      return;
    }

    try {
      const result = await chatService.chat({ 
        message: message.trim(), 
        history, 
        context, 
        chatId, 
        userId 
      });

      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async getRecentChats(req: Request, res: Response, next: NextFunction): Promise<void> {
    const auth = getRequestAuth(req);
    const userId = auth?.userId;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const chats = await chatService.getRecentChats(userId);
      res.status(200).json({ success: true, data: chats });
    } catch (err) {
      next(err);
    }
  }

  async getChatHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    const auth = getRequestAuth(req);
    const userId = auth?.userId;
    const { chatId } = req.params;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const history = await chatService.getChatHistory(chatId, userId);
      if (!history) {
        res.status(404).json({ error: "Chat not found" });
        return;
      }
      res.status(200).json({ success: true, data: history });
    } catch (err) {
      next(err);
    }
  }
}

export const chatController = new ChatController();
