"use client";

import { Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { Toaster } from "react-hot-toast";
import { AiChatProvider } from "@/components/ai/AiChatProvider";
import { FloatingAiAssistant } from "@/components/ai/FloatingAiAssistant";

export function AppProviders({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
        <AiChatProvider>
          {children}
          <Suspense fallback={null}>
            <FloatingAiAssistant />
          </Suspense>
        </AiChatProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "12px",
              background: "var(--cs-surface)",
              color: "var(--cs-heading)",
              border: "1px solid var(--cs-border)",
              boxShadow: "var(--cs-shadow-md)",
              fontSize: "0.875rem",
              fontWeight: 500,
            },
            success: {
              iconTheme: { primary: "#16a34a", secondary: "#ffffff" },
            },
            error: {
              iconTheme: { primary: "#dc2626", secondary: "#ffffff" },
            },
          }}
        />
      </ThemeProvider>
    </MotionConfig>
  );
}
