import React, { useState, useRef, useEffect } from 'react';
import { TRANSLATIONS, CHAT_BOT_ANSWERS } from '../data/mockData';
import { Language, ChatMessage } from '../types';
import { MessageSquare, X, Send, Sparkles, HelpCircle } from 'lucide-react';

interface SupportChatProps {
  currentLanguage: Language;
}

export default function SupportChat({ currentLanguage }: SupportChatProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: TRANSLATIONS[currentLanguage].supportChatTitle + ". " + TRANSLATIONS[currentLanguage].allIndianLanguages,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Analyze text and respond after delay
    setTimeout(() => {
      const lower = textToSend.toLowerCase();
      let responseText = "Thank you for contacting IndiaOneBus OTRS. Your request has been logged. A live customer representative will be connected within 2 minutes. Please call our 24/7 hotline at 9626416374 for urgent boardings.";

      // Keyword match helper
      for (const group of CHAT_BOT_ANSWERS) {
        if (group.keywords.some(k => lower.includes(k))) {
          responseText = group.answer;
          break;
        }
      }

      const botMsg: ChatMessage = {
        sender: 'bot',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" id="support_chat_widget">
      
      {/* Floating Chat Bubble Toggle */}
      {!isOpen && (
        <button
          id="btn_open_chat"
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-slate-950 hover:bg-slate-900 text-white rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-105 relative cursor-pointer group"
        >
          <MessageSquare className="w-6 h-6 group-hover:rotate-6 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        </button>
      )}

      {/* Floating Chat Window Panel */}
      {isOpen && (
        <div 
          id="chat_window_panel"
          className="w-80 sm:w-96 h-[480px] glass-panel border border-slate-200/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between transition-all"
        >
          {/* Header */}
          <div className="bg-slate-950 px-4 py-4 flex justify-between items-center text-white" id="chat_header">
            <div className="flex items-center gap-2">
              <div className="relative">
                <span className="block w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950 animate-pulse absolute bottom-0 right-0"></span>
                <span className="text-xl">🤖</span>
              </div>
              <div>
                <span className="text-xs font-black block leading-none uppercase tracking-widest text-white">OTRS State Assistant</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-widest">24/7 Active Live Support</span>
              </div>
            </div>
            <button
              id="btn_close_chat"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick FAQ Helpers */}
          <div className="bg-[#F8FAFC] border-b border-slate-200/60 p-2.5 flex gap-2 overflow-x-auto text-[10px] text-slate-600 scrollbar-none" id="chat_quick_faqs">
            {[
              { id: 'faq_cancel', label: '🎟️ Cancel Ticket', text: 'How do I cancel my bus ticket?' },
              { id: 'faq_track', label: '📍 Track Bus', text: 'Where is my live bus location?' },
              { id: 'faq_lady', label: '👩 Lady priority', text: 'Tell me about Single Lady seating reservation.' },
              { id: 'faq_lang', label: '🗣️ Languages', text: 'Can I translate the app to Malayalam or Telugu?' }
            ].map((faq) => (
              <button
                key={faq.id}
                id={faq.id}
                type="button"
                onClick={() => handleSend(faq.text)}
                className="shrink-0 bg-white border border-slate-200 hover:border-slate-800 rounded-full px-3 py-1.5 font-bold whitespace-nowrap transition-all cursor-pointer"
              >
                {faq.label}
              </button>
            ))}
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/50" id="chat_messages_body">
            {messages.map((m, idx) => (
              <div 
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed font-bold ${
                    m.sender === 'user' 
                      ? 'bg-slate-950 text-white rounded-tr-none' 
                      : 'bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[8px] text-slate-400 mt-1 font-black uppercase tracking-wider px-1">{m.timestamp}</span>
              </div>
            ))}

            {/* Typing status dots */}
            {isTyping && (
              <div className="flex flex-col items-start" id="bot_typing_status">
                <div className="bg-[#F8FAFC] border border-slate-200 text-slate-500 rounded-2xl rounded-tl-none px-3.5 py-2.5 text-xs flex items-center gap-1">
                  <span className="block w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="block w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                  <span className="block w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}

            <div ref={chatBottomRef}></div>
          </div>

          {/* Message input footer */}
          <div className="p-3 border-t border-slate-200/60 bg-white" id="chat_footer_row">
            <div className="flex gap-2 items-center">
              <input
                id="input_chat_text"
                type="text"
                placeholder="Ask OTRS assistant anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend(input);
                }}
                className="flex-1 bg-transparent px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none border-b-2 border-slate-200 focus:border-indigo-600 transition-colors"
              />
              <button
                id="btn_submit_chat_msg"
                onClick={() => handleSend(input)}
                className="w-8.5 h-8.5 bg-slate-950 hover:bg-slate-900 text-white rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-center text-[8px] text-slate-400 font-black uppercase mt-2 tracking-widest flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
              <span>India OTRS 24/7 Digital Assistant</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
