import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Image as ImageIcon, Loader2, User, Bot, X } from "lucide-react";
import { useAnalyzeAssessment } from "@/hooks/use-assessments";
import { AssessmentResult } from "./AssessmentResult";
import { cn } from "@/lib/utils";
import type { AnalyzeResponse } from "@shared/routes";

interface Message {
  id: string;
  role: "user" | "assistant";
  content?: string;
  image?: string; // base64 preview
  result?: AnalyzeResponse;
}

const QUICK_ACTIONS = [
  "Severe Headache",
  "High Fever > 38°C",
  "Shortness of Breath",
  "Chest Pain",
  "Stomach Pain"
];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello. I'm AmanAI, your early health assessment assistant. Please describe your symptoms or upload a photo of the affected area."
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: analyze, isPending } = useAnalyzeAssessment();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPending]);

  const handleSend = async () => {
    if ((!inputValue.trim() && !selectedImage) || isPending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      image: selectedImage || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    const imageToSend = selectedImage; // capture current state
    setSelectedImage(null); // clear preview

    analyze(
      { text: userMessage.content, image: imageToSend || undefined },
      {
        onSuccess: (data) => {
          const aiMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            result: data,
          };
          setMessages((prev) => [...prev, aiMessage]);
        },
        onError: (error) => {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: `I apologize, but I encountered an error analyzing that: ${error.message}. Please try again.`
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      }
    );
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuickAction = (text: string) => {
    setInputValue(text);
    // Optional: auto-send
    // handleSend();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[800px] w-full max-w-3xl mx-auto bg-white/50 backdrop-blur-sm rounded-3xl border border-white/60 shadow-xl overflow-hidden">
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "flex gap-3 max-w-[90%]",
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              {/* Avatar */}
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                msg.role === "user" ? "bg-primary text-white" : "bg-white border border-border text-primary"
              )}>
                {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
              </div>

              {/* Content Bubble */}
              <div className={cn(
                "flex flex-col gap-2",
                msg.role === "user" ? "items-end" : "items-start w-full"
              )}>
                {/* Text/Image Content */}
                {(msg.content || msg.image) && (
                  <div className={cn(
                    "px-5 py-3.5 text-sm sm:text-base shadow-sm",
                    msg.role === "user" 
                      ? "message-bubble-user" 
                      : "message-bubble-ai"
                  )}>
                    {msg.image && (
                      <img 
                        src={msg.image} 
                        alt="Uploaded symptom" 
                        className="max-w-[200px] rounded-lg mb-2 border border-white/20" 
                      />
                    )}
                    {msg.content && <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>}
                  </div>
                )}

                {/* Structured Result */}
                {msg.result && (
                  <AssessmentResult result={msg.result} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isPending && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3 mr-auto max-w-[80%]"
          >
            <div className="w-8 h-8 rounded-full bg-white border border-border text-primary flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="message-bubble-ai px-5 py-4 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Analyzing symptoms...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/80 border-t border-border/50 backdrop-blur-md">
        {/* Image Preview */}
        {selectedImage && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="mb-3 relative inline-block"
          >
            <div className="relative group">
              <img src={selectedImage} alt="Selected" className="h-20 w-20 object-cover rounded-xl border-2 border-primary/20" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 shadow-md hover:bg-destructive/90 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action}
              onClick={() => handleQuickAction(action)}
              disabled={isPending}
              className="whitespace-nowrap px-3 py-1.5 rounded-full bg-secondary/50 border border-secondary text-xs font-medium text-primary hover:bg-secondary hover:border-primary/30 transition-all duration-200 disabled:opacity-50"
            >
              {action}
            </button>
          ))}
        </div>

        {/* Text Input */}
        <div className="flex gap-2 items-end">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-3 rounded-xl bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-50"
            disabled={isPending}
          >
            <ImageIcon size={20} />
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageSelect} 
              accept="image/*" 
              className="hidden" 
            />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Describe your symptoms..."
              disabled={isPending}
              className="w-full px-4 py-3 rounded-xl bg-muted/30 border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none max-h-32 min-h-[50px]"
              rows={1}
              style={{ minHeight: "52px" }}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={(!inputValue.trim() && !selectedImage) || isPending}
            className="p-3 rounded-xl bg-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:shadow-none disabled:transform-none transition-all duration-200"
          >
            {isPending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}
