// A single turn in the conversation
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// What the frontend sends
export interface ChatRequest {
  message: string;                  // current user message
  history?: ChatMessage[];          // previous turns (oldest first)
  context?: string;                 // optional brand/product context
  chatId?: string;                  // if provided, append to this chat
  userId: string;                   // required for persistence
}

// What we send back
export interface ChatResponse {
  reply: string;
  chatId: string;                   // return the chatId (new or existing)
  model: string;                    // which model was actually used
  latencyMs: number;
}

// Internal Gemini content part
export interface GeminiPart {
  text: string;
}

export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}
