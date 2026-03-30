import { useState } from "react";
import { motion } from "framer-motion";
import { Bot, Send, Lightbulb, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

const suggestions = [
  "စပါးခင်းကို ဘယ်အချိန် ရေလောင်းသင့်လဲ?",
  "ခရမတီအတွက် အကောင်းဆုံး ဓာတ်မြေသြဇာ?",
  "ရောဂါကို သဘာဝနည်းဖြင့် ဘယ်လို ကာကွယ်မလဲ?",
];

// Initialize Groq
const apiKey = import.meta.env.VITE_GROQ_API_KEY;
const groq = new Groq({
  apiKey,
  dangerouslyAllowBrowser: true,
});

const AIAdvisoryCard = () => {
  const [messages, setMessages] = useState<ChatCompletionMessageParam[]>([
    {
      role: "assistant",
      content: "မင်္ဂလာပါ! ကျွန်တော်က သင့်ရဲ့ AI စိုက်ပျိုးရေး အကြံပေးပါ။ 🌾",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || isLoading) return;

    const userMessage: ChatCompletionMessageParam = {
      role: "user",
      content: msg,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const conversation: ChatCompletionMessageParam[] = [
        {
          role: "system",
          content:
            "You are a concise agricultural assistant. Answer in Burmese. Keep replies short because you are appearing in a small UI card.",
        },
        ...messages,
        userMessage,
      ];

      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile", // ← updated
        messages: conversation,
        temperature: 0.6,
        max_tokens: 500,
      });

      const response =
        completion.choices[0]?.message?.content || "အဖြေရရှိရာတွင် အဆင်မပြေပါ။";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response },
      ]);
    } catch (error) {
      console.error("Groq Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Groq API ချိတ်ဆက်မှု အဆင်မပြေပါ။ ခေတ္တစောင့်ပြီး ထပ်မံစမ်းကြည့်ပါ။",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="rounded-2xl bg-card p-6 shadow-card flex flex-col"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
          <Bot className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">🤖 AI အကြံပေး</h3>
          <p className="text-xs text-muted-foreground">စမတ် စိုက်ပျိုးရေး AI</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 mb-4 max-h-48 overflow-y-auto pr-2">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                msg.role === "user"
                  ? "gradient-hero text-primary-foreground rounded-br-md"
                  : "bg-muted text-foreground rounded-bl-md"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted p-3 rounded-2xl rounded-bl-md">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => handleSend(s)}
            className="text-[10px] px-3 py-1.5 rounded-full bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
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
          className="flex-1"
          disabled={isLoading}
        />
        <Button
          onClick={() => handleSend()}
          size="icon"
          disabled={isLoading}
          className="gradient-hero text-primary-foreground border-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
};

export default AIAdvisoryCard;