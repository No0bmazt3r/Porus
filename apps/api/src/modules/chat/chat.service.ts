import { env } from "../../shared/env.js";
import { prisma } from "../../shared/prisma.js";
import { ChatMessage, ChatRequest, ChatResponse, GeminiContent } from "./chat.types.js";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

const SYSTEM_PROMPT = `You are Porus Pulse, an expert AI brand strategist and business consultant.
You help users grow their social media presence, develop content strategies, analyse competitors,
and make data-driven decisions. Be concise, actionable, and professional.
Always reply in the same language the user writes in.
Use Markdown for formatting:
- Use **bold** for emphasis or key terms.
- Use bullet points for lists.
- Use ### for sub-headers if needed.
Keep it visually structured and easy to read.`;

export class ChatService {
  private readonly apiKey: string;
  private readonly model: string;

  constructor() {
    this.apiKey = env.GEMINI_API_KEY || "";
    this.model = env.GEMINI_MODEL;

    if (!this.apiKey) {
      console.warn("[ChatService] GEMINI_API_KEY is not set.");
    }
  }

  async chat(req: ChatRequest): Promise<ChatResponse> {
    const start = Date.now();
    if (!this.apiKey) throw new Error("GEMINI_API_KEY is not set.");

    // 1. Get or create Chat record
    let chatId = req.chatId;
    if (!chatId) {
      const newChat = await prisma.chat.create({
        data: {
          userId: req.userId,
          title: req.message.slice(0, 40) + (req.message.length > 40 ? '...' : ''),
        },
      });
      chatId = newChat.id;
    } else {
      // Update title if it's the second message and title is still just the first message
      // (Optional logic, skipping for brevity)
    }

    // 2. Save User Message
    await prisma.chatMessage.create({
      data: {
        chatId: chatId,
        role: 'user',
        content: req.message,
      },
    });

    // 3. Prepare AI Prompt
    const contents: GeminiContent[] = this.buildContents(req);
    const body = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
    };

    const url = `${GEMINI_API_BASE}/models/${this.model}:generateContent?key=${this.apiKey}`;

    // 4. Call Gemini
    const raw = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!raw.ok) {
      const errorText = await raw.text();
      throw new Error(`Gemini API error ${raw.status}: ${errorText}`);
    }

    const data = await raw.json();
    const reply: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "I could not generate a response.";

    // 5. Save AI Message
    await prisma.chatMessage.create({
      data: {
        chatId: chatId,
        role: 'assistant',
        content: reply,
      },
    });

    return {
      reply,
      chatId: chatId,
      model: this.model,
      latencyMs: Date.now() - start,
    };
  }

  async getRecentChats(userId: string) {
    return prisma.chat.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 20,
    });
  }

  async getChatHistory(chatId: string, userId: string) {
    // Verify ownership
    const chat = await prisma.chat.findFirst({
      where: { id: chatId, userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    return chat;
  }

  private buildContents(req: ChatRequest): GeminiContent[] {
    const contents: GeminiContent[] = [];
    if (req.context) {
      contents.push({ role: "user", parts: [{ text: `Brand context: ${req.context}` }] });
      contents.push({ role: "model", parts: [{ text: "Understood." }] });
    }
    for (const msg of req.history ?? []) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }
    contents.push({ role: "user", parts: [{ text: req.message }] });
    return contents;
  }
}

export const chatService = new ChatService();
