"use client";

import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { ConversationComposer } from "@/components/ConversationComposer";
import { ConversationThread } from "@/components/ConversationThread";
import { useApplication } from "@/context/ApplicationContext";
import { conversationService } from "@/services/conversation.service";
import { useState } from "react";

export default function AppMainPage() {
  const {
    studentProfile,
    activeProfileField,
    conversation,
    addMessage,
    updateStudentProfile,
    setActiveProfileField,
    setApplicationStatus,
  } = useApplication();

  const [isProcessing, setIsProcessing] = useState(false);

  const handleSendMessage = async (text: string) => {
    if (isProcessing || !text.trim()) return;

    setIsProcessing(true);

    try {
      const res = await conversationService.sendMessage({
        message: text,
        activeField: activeProfileField,
        studentProfile,
      });

      // Add User Message to thread
      addMessage(res.userMessage);

      // Short UI thinking transition (300ms)
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Apply Profile Updates if accepted
      if (res.turnResult.profileUpdate) {
        updateStudentProfile(res.turnResult.profileUpdate);
      }

      // Update Active Profile Field
      setActiveProfileField(res.turnResult.activeField);

      // Add Assistant Message to thread
      addMessage(res.assistantMessage);

      // Update status if profile collection completed
      if (res.turnResult.profileComplete) {
        setApplicationStatus("COLLECTING_DOCUMENTS");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickReplySelect = (replyText: string) => {
    handleSendMessage(replyText);
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-8rem)] justify-between">
          {/* Active Conversation Thread */}
          <ConversationThread
            messages={conversation}
            onQuickReplySelect={handleQuickReplySelect}
            isProcessing={isProcessing}
          />

          {/* Sticky Conversation Composer */}
          <div className="shrink-0 pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
            <ConversationComposer
              onSendMessage={handleSendMessage}
              disabled={isProcessing}
            />
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
