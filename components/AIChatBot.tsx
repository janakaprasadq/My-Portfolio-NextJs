"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquareCode,
  X,
  Send,
  RotateCcw,
  ExternalLink,
  FileText,
  MessageCircle,
  Terminal,
} from "lucide-react";
import { trackCustomEvent } from "@/components/AnalyticsTracker";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "🚀 What is Janaka's primary tech stack?",
  "💼 Tell me about his experience at Zebra Technologies",
  "📁 What are his top full-stack projects?",
  "📄 How can I download his CV or contact him?",
];

// Helper to format basic markdown (bold, links, bullet points, inline code)
function FormattedMessage({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-[#e5ece8]/90 font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        // Bullet point
        const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("* ");
        // Numbered list
        const isNumbered = /^\d+\.\s/.test(trimmed);

        const content = isBullet ? trimmed.slice(2) : isNumbered ? trimmed.replace(/^\d+\.\s/, "") : line;

        // Simple formatting for bold, inline code, and links
        const formatted = renderInlineFormatting(content);

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start space-x-2 pl-1">
              <span className="text-[#e87a24] text-[10px] mt-1 shrink-0">▸</span>
              <span className="flex-1">{formatted}</span>
            </div>
          );
        }

        if (isNumbered) {
          const numberMatch = trimmed.match(/^(\d+)\./);
          const num = numberMatch ? numberMatch[1] : "•";
          return (
            <div key={idx} className="flex items-start space-x-2 pl-1">
              <span className="text-[#e87a24] font-mono text-[10px] mt-0.5 shrink-0">{num}.</span>
              <span className="flex-1">{formatted}</span>
            </div>
          );
        }

        return <p key={idx}>{formatted}</p>;
      })}
    </div>
  );
}

function renderInlineFormatting(str: string) {
  // Regex to match markdown links [text](url), bold **text**, and code `code`
  const regex = /(\[.*?\]\(.*?\)|\*\*.*?\*\*|`.*?`)/g;
  const parts = str.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Link: [text](url)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      const [, text, url] = linkMatch;
      const isInternal = url.startsWith("/") || url.startsWith("#");
      return (
        <a
          key={index}
          href={url}
          target={isInternal ? "_self" : "_blank"}
          rel={isInternal ? undefined : "noopener noreferrer"}
          className="text-[#e87a24] underline hover:text-[#f38a38] transition-colors inline-flex items-center gap-0.5 font-medium"
        >
          {text}
          {!isInternal && <ExternalLink size={10} className="inline ml-0.5 opacity-70" />}
        </a>
      );
    }

    // Bold: **text**
    const boldMatch = part.match(/^\*\*(.*?)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={index} className="font-semibold text-white">
          {boldMatch[1]}
        </strong>
      );
    }

    // Code: `code`
    const codeMatch = part.match(/^`(.*?)`$/);
    if (codeMatch) {
      return (
        <code
          key={index}
          className="px-1 py-0.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24] rounded text-[11px] font-mono"
        >
          {codeMatch[1]}
        </code>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

export default function AIChatBot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi there! 👋 I am **Janaka AI**, your direct engineering guide to Janaka's work, tech stack, and background.\n\nAsk me anything or choose a quick prompt below!",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  // Hide in admin and auth pages
  if (pathname.startsWith("/admin") || pathname.startsWith("/auth")) {
    return null;
  }

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    setInput("");
    trackCustomEvent("/ai-chat/query");

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: query,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const assistantMsgId = (Date.now() + 1).toString();
    // Add empty assistant message that will stream in
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMsgId,
        role: "assistant",
        content: "",
      },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to receive stream response");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, content: accumulatedText } : msg
          )
        );
      }
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content:
                  "I encountered a temporary connection glitch. You can reach out directly to Janaka at contactjpmails@gmail.com or via WhatsApp!",
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Conversation cleared! Feel free to ask me anything about Janaka's projects, experience, or skills.",
      },
    ]);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            trackCustomEvent("/ai-chat/toggle");
            setIsOpen((prev) => !prev);
          }}
          aria-label={isOpen ? "Close AI Copilot" : "Open AI Copilot"}
          className="group relative flex items-center bg-[#101415] hover:bg-[#141a18] text-[#e5ece8] border border-[#1e2624] hover:border-[#e87a24] px-4 py-2.5 shadow-2xl transition-all cursor-pointer font-sans"
        >
          {/* Subtle Accent Glow */}
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e87a24] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#e87a24]"></span>
          </span>

          <div className="flex items-center gap-2">
            <MessageSquareCode size={15} className="text-[#e87a24]" />
            <span className="text-xs font-semibold tracking-wide uppercase font-mono text-[#e5ece8]">
              {isOpen ? "Close Chat" : "Ask Janaka"}
            </span>
          </div>
        </motion.button>
      </div>

      {/* Expandable Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-6 z-50 w-[92vw] sm:w-[420px] h-[550px] max-h-[82vh] bg-[#0e1213] border border-[#1e2624] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-[#101415] border-b border-[#1e2624] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-[#141a18] border border-[#1e2624] flex items-center justify-center text-[#e87a24]">
                  <MessageSquareCode size={15} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold text-[#e5ece8] tracking-wider uppercase font-mono">
                      Janaka AI Copilot
                    </h3>
                    <span className="flex items-center gap-1 text-[10px] text-[#25D366] font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] inline-block animate-pulse"></span>
                      online
                    </span>
                  </div>
                  <p className="text-[10px] text-[#81918a] font-mono">Powered by Google Gemini</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Reset conversation"
                  aria-label="Reset chat"
                  className="p-1.5 text-[#81918a] hover:text-[#e5ece8] hover:bg-[#141a18] transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-1.5 text-[#81918a] hover:text-[#e87a24] hover:bg-[#141a18] transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Quick Action Navigation Bar */}
            <div className="px-3 py-1.5 bg-[#0a0d0e] border-b border-[#1e2624] flex items-center justify-between text-[11px] font-mono text-[#81918a]">
              <div className="flex items-center gap-1">
                <Terminal size={11} className="text-[#e87a24]" />
                <span>interactive context</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/cv/janaka-prasad-cv-v2.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#e5ece8] flex items-center gap-1 text-[10px]"
                >
                  <FileText size={10} />
                  <span>CV</span>
                </a>
                <span className="text-[#1e2624]">|</span>
                <a
                  href="https://wa.me/94713031383"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#25D366] flex items-center gap-1 text-[10px]"
                >
                  <MessageCircle size={10} />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
              {messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div
                    key={message.id}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[88%] p-3 text-xs ${
                        isUser
                          ? "bg-[#141a18] border border-[#2d3834] text-[#e5ece8]"
                          : "bg-[#101415] border border-[#1e2624] text-[#e5ece8]"
                      }`}
                    >
                      {message.content ? (
                        <FormattedMessage text={message.content} />
                      ) : (
                        <div className="flex items-center gap-1.5 py-1 text-[#81918a]">
                          <span className="w-1.5 h-1.5 bg-[#e87a24] rounded-full animate-bounce"></span>
                          <span className="w-1.5 h-1.5 bg-[#e87a24] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                          <span className="w-1.5 h-1.5 bg-[#e87a24] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Starter Prompt Chips (only shown if just 1 message) */}
              {messages.length === 1 && (
                <div className="pt-2">
                  <p className="text-[10px] font-mono text-[#81918a] uppercase tracking-wider mb-2">
                    Suggested Questions
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {STARTER_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(prompt)}
                        className="text-left text-xs bg-[#101415] hover:bg-[#141a18] border border-[#1e2624] hover:border-[#e87a24]/60 text-[#81918a] hover:text-[#e5ece8] p-2 transition-all cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <div className="p-3 bg-[#101415] border-t border-[#1e2624]">
              <div className="relative flex items-center bg-[#0a0d0e] border border-[#1e2624] focus-within:border-[#e87a24] transition-colors">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about Janaka's experience, skills..."
                  disabled={isLoading}
                  className="w-full bg-transparent px-3 py-2.5 text-xs text-[#e5ece8] placeholder-[#53625b] outline-none font-sans"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="mr-2 p-1.5 bg-[#141a18] text-[#e87a24] hover:bg-[#e87a24] hover:text-[#0a0d0e] disabled:opacity-30 disabled:hover:bg-[#141a18] disabled:hover:text-[#e87a24] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send size={13} />
                </button>
              </div>
              <p className="text-[9px] text-[#53625b] font-mono mt-1.5 text-center">
                Responses are generated by Gemini using verified portfolio data.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
