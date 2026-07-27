import React, { useState } from "react";
import { Sparkles, Send, Bot, User, HelpCircle, Loader2 } from "lucide-react";

interface SmartAssistantProps {
  businessName: string;
  businessType: string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
}

export default function SmartAssistant({ businessName, businessType }: SmartAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m_welcome",
      sender: "bot",
      text: `Hello! I am your LocalBiz360 Intelligent Assistant, tailored for ${businessName} (${businessType}). Ask me to write promotions, solve shift issues, restock advice, or double-booking operations.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Quick prompt presets based on business type
  const getPromptSuggestions = () => {
    switch (businessType) {
      case "Beauty Salon":
        return [
          "Suggest a marketing promo for loyalty point leaders",
          "What should I do about the styling gel low stock?",
          "How to handle a client who missed her haircut appointment?",
        ];
      case "Medical Clinic":
        return [
          "Write a checklist for dental room preparation",
          "Dr. Adams needs to approve a leave, how will shifts be handled?",
          "How can I safely store our sterile syringe stock?",
        ];
      case "Grocery Store":
        return [
          "How do we prepare curbside pick-up delivery alerts?",
          "What organic farms can we contact to restock apples?",
          "Write a SMS text for low-milk inventory emergency restock",
        ];
      default:
        return [
          "Help me write a customer apology text template",
          "Suggest ways to improve our monthly target projection",
        ];
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "u_" + Date.now(),
      sender: "user",
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": businessName.toLowerCase().replace(/\s+/g, "-"),
        },
        body: JSON.stringify({ message: textToSend }),
      });
      const data = await res.json();
      
      setMessages((prev) => [
        ...prev,
        {
          id: "b_" + Date.now(),
          sender: "bot",
          text: data.reply || "I encountered an error analyzing your business workspace. Please check your configurations.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: "b_err_" + Date.now(),
          sender: "bot",
          text: "Failed to reach Gemini cloud service. Ensure GEMINI_API_KEY secret is defined.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="smart-assistant-view" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 border border-slate-200/80 rounded-xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-1.5">
            <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse" />
            <span>Operational Smart Bot</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Contextual Gemini-powered chat assistant. Inquires directly about your active schedules, inventory, and employees.
          </p>
        </div>
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center space-x-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block animate-ping mr-1"></span>
          <span>Online</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Suggestion panel: Span 1 */}
        <div className="lg:col-span-1 bg-white p-5 border border-slate-200/80 rounded-xl shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center space-x-1">
            <HelpCircle className="h-4 w-4 text-indigo-600" />
            <span>Quick Prompts</span>
          </h3>
          <p className="text-[11px] text-slate-400">Click any prompt to instantly query the AI about your {businessName} data:</p>
          <div className="space-y-2 pt-2">
            {getPromptSuggestions().map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(s)}
                disabled={loading}
                className="w-full p-2.5 text-left border border-slate-200/80 hover:bg-slate-50 disabled:bg-white disabled:text-slate-300 text-[11px] font-semibold text-slate-700 rounded-lg transition-colors cursor-pointer block leading-normal"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Chat window: Span 3 */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden flex flex-col h-[520px]">
          {/* Messages space */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/55">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex space-x-3 max-w-[85%] ${m.sender === "user" ? "ml-auto flex-row-reverse space-x-reverse" : ""}`}
              >
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.sender === "user" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-indigo-600"
                }`}>
                  {m.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className={`p-3.5 rounded-xl text-xs leading-relaxed shadow-xs ${
                  m.sender === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none"
                    : "bg-white border border-slate-200/80 text-slate-800 rounded-tl-none"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex space-x-3 max-w-[85%]">
                <div className="h-8 w-8 rounded-full bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="p-3 bg-white border border-slate-200/80 rounded-xl rounded-tl-none shadow-xs flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                  <span className="text-xs text-slate-400 italic">Gemini is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Form input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-3 border-t border-slate-200 flex items-center bg-white space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder={`Ask anything about ${businessName}...`}
              className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:bg-slate-100 disabled:text-slate-300 cursor-pointer transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
