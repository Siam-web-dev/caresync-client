"use client";

import { createContext, useContext, useState, useRef, useCallback } from "react";
import { apiClient } from "@/lib/api-client";

const AiChatContext = createContext(null);

export const AI_SUGGESTED_QUESTIONS = [
  "What are the common symptoms of diabetes?",
  "How can I reduce daily stress naturally?",
  "I have recurring migraines — which specialist should I visit?",
  "When should a child's fever be checked by a pediatrician?",
];

export function AiChatProvider({ children }) {
  // Starts empty so initial suggested questions appear ONLY on a new chat
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");
  const [widgetOpen, setWidgetOpen] = useState(false);
  const submittingRef = useRef(false);

  const sendMessage = useCallback(
    async (rawText, { isRetry = false } = {}) => {
      const text = String(rawText || "").trim();
      if (!text || submittingRef.current) return false;

      submittingRef.current = true;
      setLoading(true);
      setError("");
      setLastPrompt(text);

      const historyPayload = messages
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      if (!isRetry) {
        setMessages((prev) => [
          ...prev,
          { id: `u-${Date.now()}`, role: "user", content: text },
        ]);
      }

      try {
        const res = await apiClient.post("/ai/chat", {
          message: text,
          history: historyPayload,
        });
        const data = res?.data || {};
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              data.reply ||
              "I could not generate a response right now. Please try again.",
            departments: data.suggestedDepartments || [],
            doctors: data.recommendedDoctors || [],
          },
        ]);
        return true;
      } catch (err) {
        setError(
          err?.message ||
            "AI Health Assistant is temporarily unavailable. Please try again."
        );
        return false;
      } finally {
        submittingRef.current = false;
        setLoading(false);
      }
    },
    [messages]
  );

  const retryLastMessage = useCallback(() => {
    if (!lastPrompt) return;
    sendMessage(lastPrompt, { isRetry: true });
  }, [lastPrompt, sendMessage]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError("");
    setLastPrompt("");
  }, []);

  return (
    <AiChatContext.Provider
      value={{
        messages,
        loading,
        error,
        lastPrompt,
        widgetOpen,
        setWidgetOpen,
        sendMessage,
        retryLastMessage,
        clearChat,
      }}
    >
      {children}
    </AiChatContext.Provider>
  );
}

export function useAiChat() {
  const ctx = useContext(AiChatContext);
  if (!ctx) {
    throw new Error("useAiChat must be used within AiChatProvider");
  }
  return ctx;
}
