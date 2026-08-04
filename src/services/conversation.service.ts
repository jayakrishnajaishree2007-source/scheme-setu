import { ConversationMessage, StudentProfile } from "@/types";
import { ProfileFieldId } from "@/lib/conversation/profileFields";
import { processUserTurn, ConversationTurnResult } from "@/lib/conversation/profileEngine";

export interface SendMessageRequest {
  message: string;
  activeField: ProfileFieldId | null;
  studentProfile: StudentProfile;
}

export interface SendMessageResponse {
  turnResult: ConversationTurnResult;
  userMessage: ConversationMessage;
  assistantMessage: ConversationMessage;
}

export interface ConversationService {
  sendMessage(req: SendMessageRequest): Promise<SendMessageResponse>;
}

export class LocalDeterministicConversationService implements ConversationService {
  async sendMessage(req: SendMessageRequest): Promise<SendMessageResponse> {
    const timestamp = new Date().toISOString();
    const messageId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}`;

    const userMessage: ConversationMessage = {
      id: `user-${messageId}`,
      role: "USER",
      type: "TEXT",
      content: req.message,
      timestamp,
      status: "SENT",
    };

    const turnResult = processUserTurn(req.message, req.activeField, req.studentProfile);

    const assistantMessage: ConversationMessage = {
      id: `assistant-${messageId}`,
      role: "ASSISTANT",
      type: "TEXT",
      content: turnResult.assistantMessage,
      actions: turnResult.quickReplies?.map((reply, i) => ({
        id: `reply-${i}`,
        label: reply,
        actionType: "CONFIRM_PROFILE",
      })),
      timestamp: new Date().toISOString(),
      status: "DELIVERED",
    };

    return {
      turnResult,
      userMessage,
      assistantMessage,
    };
  }
}

export const conversationService: ConversationService = new LocalDeterministicConversationService();
