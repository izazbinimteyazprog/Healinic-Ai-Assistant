
import React, { useState, useRef, useEffect } from 'react';
import { Message, UserContext, Product } from '../types';
import { generateHealinicResponse } from '../geminiService';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

interface ChatInterfaceProps {
  userContext: UserContext;
  onUpdateContext: (newContext: UserContext) => void;
  availableProducts: Product[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ userContext, onUpdateContext, availableProducts }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (userContext.chatHistory && userContext.chatHistory.length > 0) {
      return userContext.chatHistory.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
      }));
    }
    return [
      {
        role: 'model',
        content: `স্বাগতম ${userContext.name}! আমি আপনার পার্সোনাল হেলথ কোচ। আজ আপনাকে কিভাবে সাহায্য করতে পারি? আপনি চাইলে ভয়েস কমান্ড ব্যবহার করে কথা বলতে পারেন।`,
        timestamp: new Date()
      }
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceLive, setIsVoiceLive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Live API Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Persistent storage of user context for Live API usage
  const contextRef = useRef(userContext);
  useEffect(() => { contextRef.current = userContext; }, [userContext]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const syncHistory = (newMessages: Message[]) => {
    onUpdateContext({
      ...userContext,
      chatHistory: newMessages
    });
  };

  const handleSend = async (e?: React.FormEvent, forcedValue?: string) => {
    if (e) e.preventDefault();
    
    const text = forcedValue || inputValue;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await generateHealinicResponse(text, userContext, newMessages, availableProducts);
      const modelMsg: Message = {
        role: 'model',
        content: response,
        timestamp: new Date()
      };
      const updatedMessages = [...newMessages, modelMsg];
      setMessages(updatedMessages);
      syncHistory(updatedMessages);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "দুঃখিত, সংযোগে সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Standard Web Speech Recognition (Voice Command)
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট নেই।");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'bn-BD';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
    };

    recognition.start();
  };

  // --- Gemini Live API Logic ---
  const startLiveVoiceSession = async () => {
    setIsVoiceLive(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const outputAudioContext = audioContextRef.current;

    const decode = (base64: string) => {
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
      return bytes;
    };

    const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
      const dataInt16 = new Int16Array(data.buffer);
      const frameCount = dataInt16.length / numChannels;
      const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
      for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
          channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
      }
      return buffer;
    };

    const encode = (bytes: Uint8Array) => {
      let binary = '';
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
      return btoa(binary);
    };

    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: async () => {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
          const source = inputAudioContext.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const l = inputData.length;
            const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
            const pcmBlob = {
              data: encode(new Uint8Array(int16.buffer)),
              mimeType: 'audio/pcm;rate=16000',
            };
            sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
          };
          
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
            const source = outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputAudioContext.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => setIsVoiceLive(false),
        onerror: () => setIsVoiceLive(false),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        systemInstruction: `You are Healinic AI. You are talking to ${contextRef.current.name}. Your tone is warm, helpful, and emphasizes natural health. Use Bangla-English mix. Focus on their goal: ${contextRef.current.goal}.`,
      }
    });
  };

  const stopLiveVoiceSession = () => {
    setIsVoiceLive(false);
    window.location.reload(); // Quick reset for cleanup
  };

  const suggestions = [
    { 
      title: '7-Day Diabetes Plan', 
      desc: 'Get a personalized meal schedule.', 
      text: 'ডায়াবেটিস নিয়ন্ত্রণে ৭ দিনের ডায়েট চার্ট দিন', 
      icon: '🥗',
      show: userContext.concerns.diabetes 
    },
    { 
      title: 'Quick Gastric Relief', 
      desc: 'Natural home remedies.', 
      text: 'গ্যাস্ট্রিক থেকে দ্রুত মুক্তির ঘরোয়া উপায়', 
      icon: '🔥',
      show: userContext.concerns.gastric_issues 
    },
    { 
      title: 'Healthy Morning Routine', 
      desc: 'Start your day right.', 
      text: 'সকালটা সুস্থভাবে শুরু করার রুটিন বলুন', 
      icon: '⏰' 
    },
    { 
      title: 'Weight Loss Tips', 
      desc: 'Scientific lifestyle changes.', 
      text: 'ওজন কমানোর কার্যকরী টিপস দিন', 
      icon: '🏃' 
    },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-50 w-full overflow-hidden relative">
      {/* Voice Mode Overlay */}
      {isVoiceLive && (
        <div className="absolute inset-0 z-50 bg-emerald-950 flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-500">
           <div className="mb-10 relative">
              <div className="w-32 h-32 bg-emerald-500/20 rounded-full animate-ping absolute inset-0"></div>
              <div className="w-32 h-32 bg-emerald-600 rounded-full flex items-center justify-center text-5xl relative z-10 shadow-2xl shadow-emerald-500/50">
                🎤
              </div>
           </div>
           <h3 className="text-white text-2xl font-black mb-2">Live Voice Coaching</h3>
           <p className="text-emerald-300 font-medium mb-12">I am listening... speak naturally in Bangla or English.</p>
           
           <div className="flex gap-4">
              <div className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-12 bg-emerald-300 rounded-full animate-bounce delay-100"></div>
              <div className="w-1.5 h-16 bg-white rounded-full animate-bounce delay-200"></div>
              <div className="w-1.5 h-12 bg-emerald-300 rounded-full animate-bounce delay-300"></div>
              <div className="w-1.5 h-8 bg-emerald-400 rounded-full animate-bounce delay-400"></div>
           </div>

           <button 
             onClick={stopLiveVoiceSession}
             className="mt-20 px-10 py-4 bg-rose-600 text-white font-black rounded-2xl text-xs uppercase tracking-[0.2em] shadow-xl"
           >
             End Live Session
           </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white px-4 py-4 flex justify-between items-center shrink-0 border-b border-gray-100 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg">H</div>
          <div>
            <h2 className="font-black text-gray-800 text-sm tracking-tight leading-none mb-1">Healinic AI Coach</h2>
            <div className="flex items-center gap-1.5">
               <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
               <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">Live Coaching Active</p>
            </div>
          </div>
        </div>
        
        <button 
          onClick={startLiveVoiceSession}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center gap-2 shadow-lg active:scale-95 transition-all"
        >
          <span className="animate-pulse text-emerald-400">●</span> Live Voice
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth"
      >
        <div className="max-w-3xl mx-auto w-full space-y-6 pb-20">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] md:max-w-[75%] px-5 py-4 shadow-sm rounded-[1.5rem] ${
                msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
              }`}>
                <div className="text-sm md:text-base whitespace-pre-wrap leading-relaxed font-medium">
                  {msg.content}
                </div>
                <div className={`text-[8px] mt-2 font-black uppercase tracking-widest opacity-40 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl px-5 py-4 border border-gray-100 shadow-sm flex gap-1.5">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-300"></span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Suggestions & Input */}
      <div className="bg-white border-t border-gray-100 p-3 md:p-6 shrink-0 shadow-[0_-15px_30px_-5px_rgba(0,0,0,0.05)] z-30">
        <div className="max-w-3xl mx-auto w-full space-y-4">
          
          {/* Detailed Insight Suggestions */}
          {!isLoading && (
            <div className="flex space-x-3 overflow-x-auto no-scrollbar pb-2 mask-linear-r">
              {suggestions.filter(s => s.show !== false).map((s, i) => (
                <button 
                  key={i}
                  type="button"
                  onClick={() => handleSend(undefined, s.text)}
                  className="flex-none w-48 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-emerald-50 hover:border-emerald-200 active:scale-95 transition-all text-left group shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xl">{s.icon}</span>
                    <span className="text-[10px] font-black text-gray-800 uppercase tracking-widest line-clamp-1">{s.title}</span>
                  </div>
                  <p className="text-[9px] text-gray-400 font-medium leading-tight group-hover:text-emerald-700">{s.desc}</p>
                </button>
              ))}
            </div>
          )}

          {/* Main Input Bar */}
          <form 
            onSubmit={handleSend}
            className="flex items-center gap-2 bg-slate-100 rounded-[2rem] pl-5 pr-2 py-2 border border-slate-200 focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:bg-white focus-within:border-emerald-500 transition-all shadow-inner"
          >
            <input
              ref={inputRef}
              type="text"
              className="flex-1 bg-transparent py-2.5 focus:outline-none text-sm text-gray-800 placeholder-gray-400 font-semibold"
              placeholder="গাইড পেতে কিছু লিখুন বা ভয়েস বাটন চাপুন..."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
            />
            
            <button
              type="button"
              onClick={startSpeechRecognition}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-white text-gray-400 hover:text-emerald-600 shadow-sm'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
            </button>

            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="bg-emerald-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-xl shadow-emerald-100 active:scale-90"
            >
              <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
            </button>
          </form>
          <p className="text-center text-[7px] text-gray-300 font-black uppercase tracking-[0.4em]">Healinic Health Intelligence Protocol</p>
        </div>
      </div>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .mask-linear-r { mask-image: linear-gradient(to right, black 85%, transparent 100%); }
      `}</style>
    </div>
  );
};

export default ChatInterface;
