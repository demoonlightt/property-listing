"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { MessageCircle, MessageSquareText, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl, formatRupiahShort } from "@/lib/format";
import {
  chatService,
  type ChatRecommendation,
} from "@/services/chat.service";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendations?: ChatRecommendation[];
  suggestedCriteria?: { district?: string; maxBudget?: number };
}

const SAMPLE_PROMPTS = [
  "Budget 800 juta, 3 kamar, masuk 2 mobil",
  "Cari rumah SHM siap huni",
  "Simulasi DP untuk rumah 1 M",
] as const;

export function ChatbotDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Ceritakan kriteria rumah yang Anda cari (budget, area, jumlah kamar, atau akses mobil). Saya hanya menampilkan pilihan asli dari katalog saat ini.",
    },
  ]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await chatService.search(trimmed);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: res.reply,
        recommendations: res.recommendations,
        suggestedCriteria: res.suggestedCriteria,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            className="fixed right-4 bottom-20 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#2F5D50]/20 bg-white px-4 text-sm font-semibold text-[#2F5D50] shadow-[0_8px_24px_-6px_rgba(31,36,33,0.18)] transition-colors hover:bg-[#F7F5F0] lg:right-6 lg:bottom-6"
          />
        }
      >
        <MessageSquareText className="size-4.5" />
        <span>Tanya Cari Rumah</span>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex h-full w-full flex-col border-l border-[#E6E2D8] bg-[#F7F5F0] p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-[#E6E2D8] bg-white px-5 py-4 text-left">
          <SheetTitle className="font-serif text-lg font-semibold text-[#1F2421]">
            Tanya Cari Rumah
          </SheetTitle>
          <p className="text-xs text-[#5C635E]">
            Hasil ditarik langsung dari katalog aktif {siteConfig.brandName}.
          </p>
        </SheetHeader>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === "user" ? "flex justify-end" : "flex flex-col gap-3"
              }
            >
              <div
                className={
                  msg.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-[#2F5D50] px-4 py-2.5 text-sm leading-relaxed text-white"
                    : "max-w-[92%] rounded-2xl rounded-bl-sm border border-[#E6E2D8] bg-white px-4 py-3 text-sm leading-relaxed text-[#1F2421]"
                }
              >
                {msg.text}
              </div>

              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="space-y-2.5">
                  {msg.recommendations.map(({ property, reasons, tradeOffs }) => (
                    <div
                      key={property.id}
                      className="rounded-xl border border-[#E6E2D8] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/rumah/${property.slug}`}
                          onClick={() => setOpen(false)}
                          className="line-clamp-2 text-sm font-semibold text-[#1F2421] hover:text-[#2F5D50]"
                        >
                          {property.title}
                        </Link>
                        <span className="tabular-nums-strict shrink-0 text-sm font-bold text-[#2F5D50]">
                          {formatRupiahShort(property.price)}
                        </span>
                      </div>
                      <p className="tabular-nums-strict mt-1 text-xs text-[#5C635E]">
                        {property.district} · LT {property.landArea} / LB{" "}
                        {property.buildingArea} · {property.bedrooms} KT ·{" "}
                        {property.certificate}
                      </p>

                      {reasons.length > 0 && (
                        <p className="mt-2 text-xs text-[#2F5D50]">
                          Cocok: {reasons.join(" · ")}
                        </p>
                      )}
                      {tradeOffs.length > 0 && (
                        <p className="mt-1 text-xs text-[#9A6B12]">
                          Catatan: {tradeOffs.join(" · ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {msg.role === "assistant" && msg.suggestedCriteria && (
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={(() => {
                      const p = new URLSearchParams();
                      if (msg.suggestedCriteria?.district) {
                        p.set("district", msg.suggestedCriteria.district);
                      }
                      if (msg.suggestedCriteria?.maxBudget) {
                        p.set(
                          "maxBudget",
                          String(msg.suggestedCriteria.maxBudget)
                        );
                      }
                      const qs = p.toString();
                      return qs ? `/request?${qs}` : "/request";
                    })()}
                    onClick={() => setOpen(false)}
                    className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1F2421] hover:border-[#2F5D50]"
                  >
                    Simpan sebagai Titip Cari
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Halo ${siteConfig.brandName}, saya baru mencoba pencarian rumah dan ingin berkonsultasi lebih lanjut.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2F5D50] px-3 text-xs font-medium text-white hover:bg-[#244A40]"
                  >
                    <MessageCircle className="size-3.5" />
                    <span>Chat WA</span>
                  </a>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="w-fit rounded-2xl border border-[#E6E2D8] bg-white px-4 py-2.5 text-xs text-[#5C635E]">
              Mencari unit di katalog...
            </div>
          )}
        </div>

        {/* Sample prompts + Input */}
        <div className="border-t border-[#E6E2D8] bg-white p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="rounded-full border border-[#E6E2D8] bg-[#F7F5F0] px-3 py-1.5 text-left text-xs font-medium text-[#1F2421] transition-colors hover:border-[#2F5D50]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Contoh: rumah Bintaro 3 kamar..."
              className="h-11 border-[#E6E2D8] bg-[#F7F5F0] text-sm focus-visible:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#2F5D50] text-white transition-colors hover:bg-[#244A40] disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
