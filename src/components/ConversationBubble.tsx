"use client";

import React from "react";
import { ConversationMessage } from "@/types";
import { Sparkles, User, ArrowRight } from "lucide-react";
import { QuickReplies } from "./QuickReplies";
import Link from "next/link";
import { Button } from "./ui/button";

interface ConversationBubbleProps {
  message: ConversationMessage;
  onQuickReplySelect?: (replyText: string) => void;
  isLatestAssistantMessage?: boolean;
  disabled?: boolean;
}

export function ConversationBubble({
  message,
  onQuickReplySelect,
  isLatestAssistantMessage = false,
  disabled = false,
}: ConversationBubbleProps) {
  const isUser = message.role === "USER";

  const quickRepliesOptions = message.actions?.map((a) => a.label) || [];

  return (
    <div className={`flex w-full mb-4 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-2xs transition-all ${
          isUser
            ? "bg-blue-600 text-white rounded-br-xs font-normal"
            : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 rounded-bl-xs"
        }`}
      >
        {/* Header Avatar / Label */}
        <div className="font-semibold text-[10px] opacity-75 mb-1.5 flex items-center gap-1.5">
          {isUser ? (
            <>
              <User className="w-3 h-3" /> You
            </>
          ) : (
            <>
              <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-white text-[9px]">
                <Sparkles className="w-2.5 h-2.5" />
              </div>
              <span className="text-blue-600 dark:text-blue-400 font-bold">Scheme Setu AI</span>
            </>
          )}
        </div>

        {/* Message Content */}
        <div className="whitespace-pre-wrap">{message.content}</div>

        {/* Render Quick Replies if available on latest assistant message */}
        {!isUser && isLatestAssistantMessage && quickRepliesOptions.length > 0 && onQuickReplySelect && (
          <QuickReplies
            options={quickRepliesOptions}
            onSelect={onQuickReplySelect}
            disabled={disabled}
          />
        )}

        {/* Completion CTA if message content indicates GO_TO_DOCUMENTS */}
        {!isUser && message.content.includes("verify the documents") && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-start">
            <Link href="/app/documents">
              <Button size="sm" className="gap-1.5 text-xs shadow-md shadow-blue-600/20">
                Continue to Documents <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
