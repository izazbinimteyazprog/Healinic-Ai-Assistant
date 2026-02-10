
import React, { useState, useRef, useEffect } from 'react';
import { Message, UserContext } from '../types';
import { generateHealinicResponse } from '../geminiService';

interface ChatInterfaceProps {
  userContext: UserContext;
  onUpdateContext: (newContext: UserContext) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ userContext, onUpdateContext }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: `স্বাগতম ${userContext.name}! আপনার প্রোফাইল অনুযায়ী আমি আপনার জন্য একটি কাস্টম প্ল্যান তৈরি করছি। আপনি কি আজ আপনার ডায়েট চার্ট বা ডেইলি রুটিন দেখতে চান?`,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (forcedValue?: string) => {
    const text = forcedValue || inputValue;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await generateHealinicResponse(text, userContext, messages);
      const modelMsg: Message = {
        role: 'model',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    { text: 'আমার ডায়েট চার্ট দিন', icon: '🥗' },
    { text: 'সারাদিনের রুটিন কেমন হবে?', icon: '⏰' },
    { text: 'ডায়াবেটিস নিয়ন্ত্রণে পরামর্শ', icon: '🩸', show: userContext.concerns.diabetes },
    { text: 'উচ্চ রক্তচাপ কমানোর উপায়', icon: '💓', show: userContext.concerns.hypertension },
    { text: 'গ্যাস্ট্রিক থেকে মুক্তির উপায়', icon: '🔥', show: userContext.concerns.gastric_issues },
  ];

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-white px-6 py-4 flex justify-between items-center shrink-0 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white font-bold rotate-3">
              H
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h2 className="font-bold text-gray-800">Healinic Wellness Pro</h2>
            <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Premium AI Assistant</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50"
      >
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] relative ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-2xl rounded-tr-none px-5 py-4 shadow-lg shadow-emerald-100' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm'
            }`}>
              <div className="prose prose-sm max-w-none whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>
              <div className={`text-[9px] mt-2 font-medium opacity-60 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl px-5 py-4 border border-gray-100 rounded-tl-none shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {!isLoading && (
        <div className="px-6 py-3 flex space-x-3 overflow-x-auto no-scrollbar shrink-0 bg-white border-t border-gray-50">
          {suggestions.filter(s => s.show !== false).map((s, i) => (
            <button 
              key={i}
              onClick={() => handleSend(s.text)}
              className="flex-none px-4 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 hover:bg-emerald-100 transition-all active:scale-95 flex items-center gap-2"
            >
              <span>{s.icon}</span>
              {s.text}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-6 border-t border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-2 border border-gray-200 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 transition-all">
          <input
            type="text"
            className="flex-1 bg-transparent py-2 focus:outline-none text-sm text-gray-800 placeholder-gray-400"
            placeholder="আপনার প্রশ্ন বা সমস্যা বলুন..."
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !inputValue.trim()}
            className="bg-emerald-600 text-white p-2.5 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-md shadow-emerald-200 active:scale-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">
          Note: This is an AI lifestyle coach. For medical emergencies, consult a doctor.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
