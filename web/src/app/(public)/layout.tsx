import type { ReactNode } from "react";
import { ChatbotDrawer } from "@/components/chat/ChatbotDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F7F5F0] text-[#1F2421]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatbotDrawer />
    </div>
  );
}
