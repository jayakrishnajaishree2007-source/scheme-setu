export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export type MessageType =
  | "TEXT"
  | "VOICE"
  | "DOCUMENT_REQUEST"
  | "PROFILE_CONFIRMATION"
  | "ACTION";

export interface ConversationAction {
  id: string;
  label: string;
  actionType: "NAVIGATE" | "UPLOAD_DOC" | "CONFIRM_PROFILE" | "SELECT_SCHOLARSHIP";
  payload?: Record<string, unknown>;
}

export interface ConversationMessage {
  id: string;
  role: MessageRole;
  type: MessageType;
  content: string;
  timestamp: string; // ISO string
  status: "SENDING" | "SENT" | "DELIVERED" | "ERROR";
  actions?: ConversationAction[];
  audioUrl?: string;
  relatedFieldId?: string;
}
