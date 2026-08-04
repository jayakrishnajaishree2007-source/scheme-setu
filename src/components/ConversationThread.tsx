"use client";

import React, { useEffect, useRef } from "react";
import { ConversationMessage } from "@/types";
import { ConversationBubble } from "./ConversationBubble";

interface ConversationThreadProps {
  messages: ConversationMessage[];
  onQuickReplySelect?: (replyText: string) => void;
  isProcessing?: boolean;
}

export function ConversationThread({
  messages,
  onQuickReplySelect,
  isProcessing = false,
}: ConversationThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  const lastAssistantIdx = messages.reduce((lastIdx, msg, idx) => {
    return msg.role === "ASSISTANT" ? idx : lastIdx;
  }, -1);

  return (
    <div className="w-full flex-1 overflow-y-auto pr-1 py-2">
      {messages.map((msg, idx) => (
        <ConversationBubble
          key={msg.id}
          message={msg}
          isLatestAssistantMessage={idx === lastAssistantIdx}
          onQuickReplySelect={onQuickReplySelect}
          disabled={isProcessing}
        />
      ))}

      {/* Short Thinking Indicator */}
      {isProcessing && (
        <div className="flex justify-start mb-4">
          <div className="rounded-2xl rounded-bl-xs px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-500 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.15s]" />
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.3s]" />
            <span className="text-[11px] font-medium text-slate-400 ml-1">
              Processing profile details...
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
