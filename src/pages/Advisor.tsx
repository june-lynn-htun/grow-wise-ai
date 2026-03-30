import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Loader2, Bot, Lightbulb } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import BottomNav from "@/components/BottomNav";
import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

const suggestions = [
  "စပါးခင်းကို ဘယ်အချိန် ရေလောင်းသင့်လဲ?",
  "ခရမတီအတွက် အကောင်းဆုံး ဓာတ်မြေသြဇာ?",
  "ရောဂါကို သဘာဝနည်းဖြင့် ဘယ်လို ကာကွယ်မလဲ?",
];

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

const Advisor = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatCompletionMessageParam[]>([
    {
      role: "assistant",
      content: "မင်္ဂလာပါ! ကျွန်တော်က သင့်ရဲ့ AI စိုက်ပျိုးရေး အကြံပေးပါ။ 🌾",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;

    const userMessage: ChatCompletionMessageParam = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a concise agricultural assistant in Burmese." },
          ...messages,
          userMessage
        ],
      });
      const response = completion.choices[0]?.message?.content || "အဖြေမရရှိပါ။";
      setMessages((prev) => [...prev, { role: "assistant", content: response }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background overflow-hidden relative">
      
      {/* 1. HEADER */}
      <div className="gradient-hero px-5 pt-10 pb-4 shrink-0 shadow-md z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="text-primary-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary-foreground" />
            <h1 className="text-lg font-bold text-primary-foreground">AI အကြံပေး</h1>
          </div>
        </div>
      </div>

      {/* 2. SCROLLABLE CHAT AREA */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/50"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${
                  msg.role === "user" ? "gradient-hero text-primary-foreground rounded-br-none" : "bg-white border text-foreground rounded-bl-none"
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
           <div className="flex justify-start">
             <div className="bg-white border p-3 rounded-2xl">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
             </div>
           </div>
        )}
      </div>

      {/* 3. INPUT AREA (Positioned above Taskbar) */}
      <div className="shrink-0 bg-white border-t px-4 pt-4 pb-20 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-20">
        <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => handleSend(s)}
              className="whitespace-nowrap text-[10px] px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 hover:bg-primary hover:text-white transition-colors"
            >
              <Lightbulb className="w-3 h-3 inline mr-1" />
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="မေးခွန်းမေးပါ..."
            className="flex-1 bg-slate-50 border-slate-200 h-12 rounded-xl focus-visible:ring-primary shadow-inner"
            disabled={isLoading}
          />
          <Button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="gradient-hero text-primary-foreground h-12 w-12 rounded-xl shrink-0 shadow-lg"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* 4. TASK BAR (BottomNav) */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <BottomNav />
      </div>
    </div>
  );
};

export default Advisor;
