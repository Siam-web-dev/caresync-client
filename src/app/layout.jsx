import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: "CareSync — Next-Gen Telehealth & Specialist Care",
    template: "%s | CareSync",
  },
  description:
    "Book appointments with verified medical specialists, manage telehealth consultations, and access AI-powered healthcare guidance.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-cs-bg text-cs-body font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
