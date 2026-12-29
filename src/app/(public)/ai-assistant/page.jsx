"use client";

import { Sparkles, AlertTriangle } from "lucide-react";
import { AiChatPanelBody } from "@/components/ai/AiChatPanelBody";

export default function AiAssistantPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="rounded-[2rem] bg-[#0b4f4a] text-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
        <div className="space-y-3 text-center md:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#5eead4] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Powered by Gemini AI
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            Your AI Health Assistant
          </h1>
          <p className="text-sm text-white/80 max-w-lg">
            Ask general health questions, explore symptoms, and get matched with verified CareSync specialists.
          </p>
        </div>
        <img
          src="/images/ai-assistant.jpg"
          alt="CareSync AI Health Assistant mascot"
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover border-2 border-white/15 shrink-0"
        />
      </div>

      <div className="rounded-2xl bg-cs-warning-soft border border-cs-warning/30 p-4 flex items-start gap-3 text-xs text-cs-heading">
        <AlertTriangle className="w-4 h-4 text-cs-warning shrink-0 mt-0.5" />
        <p>
          <strong>Medical Disclaimer:</strong> CareSync AI provides general informational guidance only. It does not provide definitive diagnoses or prescriptions. For emergencies (chest pain, breathing difficulty, severe symptoms), seek immediate emergency medical care.
        </p>
      </div>

      <div className="cs-card-elevated overflow-hidden flex flex-col min-h-[500px]">
        <AiChatPanelBody />
      </div>
    </div>
  );
}
