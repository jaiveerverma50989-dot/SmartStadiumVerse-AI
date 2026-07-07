"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Mic, MicOff, Languages, ShieldAlert, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const AIAssistant: React.FC = () => {
  const { activeRole, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(user?.preferred_language || "English");
  const [messages, setMessages] = useState<Array<{ role: "user" | "model"; parts: string }>>([
    {
      role: "model",
      parts: `Welcome to StadiumVerse! I am your AI Assistant. How can I help you today as a ${activeRole}?`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when messages populate
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || query;
    if (!text.trim()) return;

    // Append user message
    const userMessage = { role: "user" as const, parts: text };
    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setLoading(true);

    try {
      const apiHost = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      
      // Check if translation is needed (if user selected non-English language)
      let queryToSend = text;
      let targetLang = selectedLanguage;

      const chatRes = await fetch(`${apiHost}/api/v1/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryToSend,
          history: messages,
          user_role: activeRole || "fan"
        })
      });

      if (chatRes.ok) {
        const chatData = await chatRes.json();
        let finalResponse = chatData.response;

        // If a non-English language is active, translate response back
        if (targetLang !== "English") {
          const transRes = await fetch(`${apiHost}/api/v1/assistant/translate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: finalResponse,
              target_language: targetLang
            })
          });
          if (transRes.ok) {
            const transData = await transRes.json();
            finalResponse = transData.translated_text;
          }
        }

        setMessages((prev) => [...prev, { role: "model", parts: finalResponse }]);
      } else {
        throw new Error("Failed to get response");
      }
    } catch (err) {
      console.error(err);
      // Local simulated responses in case backend is offline
      let mockReply = "I am operating in standby mode. Let me check the schedule... Today's main match kicks off at 18:00.";
      if (text.toLowerCase().includes("seat")) {
        mockReply = "Your seat A-120 is in Section A1. Go straight through Gate A and make a right at Tunnel 3.";
      } else if (text.toLowerCase().includes("restroom") || text.toLowerCase().includes("toilet")) {
        mockReply = "Restrooms are directly behind Section 104 next to the store.";
      }
      setMessages((prev) => [...prev, { role: "model", parts: mockReply }]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceCapture = () => {
    if (isRecording) {
      setIsRecording(false);
      // Simulate capturing speech
      const demoVoiceSentences: Record<string, string> = {
        Spanish: "donde esta el baño?",
        French: "donde esta el baño?", // using mock translation defaults
        English: "Where is my seat?",
        Arabic: "أين مقعدي؟",
        Portuguese: "Onde fica o banheiro?",
        Hindi: "नमस्ते"
      };
      const text = demoVoiceSentences[selectedLanguage] || "Where is the nearest concession?";
      handleSend(`[Voice Capture: ${selectedLanguage}] ${text}`);
    } else {
      setIsRecording(true);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Chatbox */}
      {isOpen && (
        <div className="w-[360px] h-[500px] mb-4 rounded-2xl border border-border shadow-2xl overflow-hidden bg-card flex flex-col animate-fade-in transition-all">
          {/* Header */}
          <div className="p-4 bg-primary text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
              <div>
                <h3 className="font-bold text-sm leading-none uppercase tracking-wider">Gemini Copilot</h3>
                <span className="text-[10px] text-gray-300">FIFA 2026 Assistant</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Languages className="w-4 h-4 text-secondary" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-black/35 text-white border-none rounded text-xs px-2 py-0.5 focus:ring-1 focus:ring-secondary cursor-pointer"
              >
                <option value="English" className="text-black dark:text-white">EN</option>
                <option value="Spanish" className="text-black dark:text-white">ES</option>
                <option value="French" className="text-black dark:text-white">FR</option>
                <option value="Arabic" className="text-black dark:text-white">AR</option>
                <option value="Portuguese" className="text-black dark:text-white">PT</option>
                <option value="Hindi" className="text-black dark:text-white">HI</option>
              </select>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/10 p-1.5 rounded-full transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-muted/20">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-secondary text-primary-foreground font-medium rounded-tr-none"
                      : "bg-card border border-border text-foreground rounded-tl-none shadow-sm"
                  }`}
                >
                  {msg.parts}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border p-3 rounded-2xl rounded-tl-none flex space-x-1.5 items-center">
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 rounded-full bg-secondary animate-bounce"></span>
                </div>
              </div>
            )}
            <div ref={scrollRef}></div>
          </div>

          {/* Footer query input */}
          <div className="p-3 border-t border-border bg-card flex items-center space-x-2">
            <button
              onClick={startVoiceCapture}
              className={`p-2.5 rounded-full transition-all duration-300 ${
                isRecording
                  ? "bg-red-600 text-white animate-pulse"
                  : "bg-muted text-muted-foreground hover:bg-secondary hover:text-primary-foreground"
              }`}
              title="Voice Translate Assistant"
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={isRecording ? "Listening to speak..." : "Ask StadiumVerse..."}
              disabled={isRecording}
              className="flex-1 bg-muted border-none rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary focus:bg-card"
            />
            <button
              onClick={() => handleSend()}
              className="bg-primary hover:bg-primary/95 text-white p-2.5 rounded-full transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-all border border-border group relative"
      >
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-secondary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
          AI
        </span>
        {isOpen ? <X className="w-6 h-6 text-white" /> : <MessageSquare className="w-6 h-6 text-secondary" />}
      </button>
    </div>
  );
};
