"use client";

import React, { useState, useRef } from "react";
import { Paperclip, Mic, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConversationComposerProps {
  onSendMessage?: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function ConversationComposer({
  onSendMessage,
  disabled = false,
  className = "",
}: ConversationComposerProps) {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!text.trim() || disabled) return;
    if (onSendMessage) {
      onSendMessage(text.trim());
    }
    setText("");
  };

  const hasText = text.trim().length > 0;

  return (
    <div className={cn("w-full flex flex-col items-center gap-2", className)}>
      {/* Composer Input Surface */}
      <div
        className={cn(
          "w-full rounded-2xl border transition-all duration-200 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-xs p-2 sm:p-3 flex items-end gap-2",
          isFocused
            ? "border-blue-500/80 ring-2 ring-blue-500/20 shadow-md"
            : "border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        {/* Document Attachment Button */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => alert("Document upload is coming in the next step.")}
          className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer disabled:pointer-events-none"
          title="Attach document"
          aria-label="Attach document"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          placeholder="Message Scheme Setu AI..."
          rows={1}
          className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none py-1.5 min-h-[36px] max-h-32"
        />

        {/* Right Controls: Microphone & Send */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={disabled}
            onClick={() => alert("Voice input is coming soon.")}
            className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:pointer-events-none"
            title="Voice input"
            aria-label="Voice input"
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!hasText || disabled}
            className={cn(
              "p-2.5 rounded-xl transition-all shadow-xs flex items-center justify-center cursor-pointer",
              hasText && !disabled
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20 active:scale-95"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
            )}
            title="Send message"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Unobtrusive Footnote */}
      <span className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
        Scheme Setu AI can make mistakes. Verify important scholarship information before proceeding.
      </span>
    </div>
  );
}
