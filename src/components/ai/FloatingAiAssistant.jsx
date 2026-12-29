"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bot, X, Sparkles } from "lucide-react";
import { useAiChat } from "./AiChatProvider";
import { AiChatPanelBody } from "./AiChatPanelBody";

const HIDDEN_PREFIXES = [
  "/dashboard",
  "/login",
  "/register",
  "/forgot-password",
  "/payment",
  "/ai-assistant",
];

export function FloatingAiAssistant() {
  const pathname = usePathname() || "";
  const { widgetOpen, setWidgetOpen } = useAiChat();

  const shouldHide = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (shouldHide) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {widgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-[calc(100vw-2.5rem)] sm:w-[390px] h-[520px] max-h-[75vh] cs-card-elevated rounded-3xl overflow-hidden flex flex-col border border-cs-border shadow-2xl"
          >
            <div className="bg-[#0b4f4a] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-[#5eead4]" />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight">AI Assistant</p>
                  <p className="text-[11px] text-white/75">General health guidance only</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWidgetOpen(false)}
                aria-label="Close AI Assistant"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              <AiChatPanelBody compact onNavigate={() => setWidgetOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setWidgetOpen((prev) => !prev)}
        aria-label={widgetOpen ? "Close AI Assistant" : "Open AI Assistant"}
        className="relative inline-flex items-center gap-2.5 rounded-full bg-[#0b4f4a] hover:bg-[#073834] text-white pl-4 pr-5 py-3 shadow-xl transition"
      >
        {!widgetOpen && (
          <span className="absolute -inset-0.5 rounded-full bg-[#14b8a6]/30 animate-ping pointer-events-none" style={{ animationDuration: "2.8s" }} />
        )}
        <span className="relative flex items-center justify-center w-6 h-6">
          {widgetOpen ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5 text-[#5eead4]" />}
        </span>
        <span className="relative text-xs sm:text-sm font-bold whitespace-nowrap">
          {widgetOpen ? "Close" : "AI Assistant"}
        </span>
      </motion.button>
    </div>
  );
}
