"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Send,
  Trash2,
  Loader2,
  RotateCcw,
  Star,
  Sparkles,
  Bot,
} from "lucide-react";
import { useAiChat, AI_SUGGESTED_QUESTIONS } from "./AiChatProvider";
import { formatCurrency, cn } from "@/lib/utils";

export function AiChatPanelBody({ compact = false, onNavigate }) {
  const {
    messages,
    loading,
    error,
    sendMessage,
    retryLastMessage,
    clearChat,
  } = useAiChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, error]);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput("");
    await sendMessage(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const showInitialSuggestions = messages.length === 0 && !loading;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header toolbar */}
      <div className="px-4 py-2.5 border-b border-cs-border flex items-center justify-between bg-cs-surface-muted shrink-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cs-heading">
          <Sparkles className="w-3.5 h-3.5 text-cs-primary" />
          CareSync Health Guide
        </span>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearChat}
            className="text-[11px] font-semibold text-cs-muted hover:text-cs-danger inline-flex items-center gap-1 transition"
          >
            <Trash2 className="w-3 h-3" /> New Chat
          </button>
        )}
      </div>

      {/* Messages area */}
      <div
        className={cn(
          "flex-1 overflow-y-auto p-4 space-y-3.5",
          compact ? "min-h-[260px] max-h-[380px]" : "min-h-[360px] max-h-[480px]"
        )}
      >
        {showInitialSuggestions ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-4">
            <span className="w-12 h-12 rounded-2xl bg-cs-mint-tint text-cs-primary flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </span>
            <div className="space-y-1 max-w-sm">
              <p className="text-sm font-bold text-cs-heading">
                How can I help with your health today?
              </p>
              <p className="text-xs text-cs-muted">
                Ask about symptoms, preventive care, or which specialist department to consult.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-1 max-w-lg">
              {AI_SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-xs font-semibold px-3.5 py-2 rounded-full border border-cs-border bg-cs-surface hover:bg-cs-mint-tint hover:border-cs-primary/40 text-cs-body hover:text-cs-primary transition text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={cn(
                  "max-w-[86%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed space-y-2.5",
                  msg.role === "user"
                    ? "bg-[#0b4f4a] text-white rounded-br-sm"
                    : "bg-cs-bg border border-cs-border text-cs-heading rounded-bl-sm"
                )}
              >
                <p className="whitespace-pre-line">{msg.content}</p>

                {msg.departments?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.departments.map((d) => (
                      <Link
                        key={d}
                        href={`/doctors?department=${encodeURIComponent(d)}`}
                        onClick={onNavigate}
                        className="px-2.5 py-1 rounded-full bg-cs-mint-tint text-cs-primary text-[11px] font-bold hover:underline"
                      >
                        {d} →
                      </Link>
                    ))}
                  </div>
                )}

                {msg.doctors?.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 pt-2 border-t border-cs-border">
                    {msg.doctors.map((doc) => (
                      <Link
                        key={doc._id}
                        href={`/doctors/${doc._id}`}
                        onClick={onNavigate}
                        className="rounded-xl bg-cs-surface border border-cs-border p-2.5 hover:border-cs-primary transition flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-cs-heading truncate">
                            {doc.fullName}
                          </p>
                          <p className="text-[11px] text-cs-muted truncate">
                            {doc.specialization}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] font-bold text-cs-primary">
                            {formatCurrency(doc.consultationFee)}
                          </p>
                          <p className="text-[10px] inline-flex items-center gap-0.5 text-cs-muted">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            {Number(doc.rating || 0).toFixed(1)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-cs-bg border border-cs-border px-4 py-2.5 text-xs text-cs-muted inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cs-primary" />
              CareSync AI is thinking...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-cs-danger-soft text-cs-danger px-3.5 py-2.5 text-xs flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={retryLastMessage}
              className="font-bold inline-flex items-center gap-1 underline shrink-0"
            >
              <RotateCcw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input box: Enter sends, Shift+Enter newline */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="p-3 border-t border-cs-border flex items-end gap-2 bg-cs-surface shrink-0"
      >
        <textarea
          rows={1}
          maxLength={1000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a health question... (Enter to send)"
          className="flex-1 resize-none rounded-2xl border border-cs-border bg-cs-bg px-4 py-2.5 text-sm text-cs-heading max-h-28 focus:outline-none focus:ring-2 focus:ring-cs-accent/40"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="cs-btn-primary w-10 h-10 shrink-0"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
