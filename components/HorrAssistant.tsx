import React, { useState, useRef, useEffect } from 'react';
import { getGeminiResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

// Intelligent response patterns for instant assistance (Arabic)
const KNOWLEDGE_BASE_AR: Record<string, { patterns: string[], response: string }> = {
  greeting: {
    patterns: ['hello', 'hi', 'hey', 'greetings', 'who are you', 'مرحبا', 'مرحباً', 'أهلاً', 'أهلا', 'من أنت', 'من انت'],
    response: "👋 أهلاً بك! أنا مساعد منصة حر بالذكاء الاصطناعي. يمكنني مساعدتك في العثور على خبراء، أو إدارة خدماتك، أو شرح كيفية عمل منصتنا. ما الذي يدور في ذهنك؟"
  },
  pricing: {
    patterns: ['pricing', 'cost', 'fee', 'how much', 'payment', 'سعر', 'تكلفة', 'رسوم', 'دفع', 'كم سعر'],
    response: "💰 الانضمام إلى منصة حر مجاني تماماً! يدفع العملاء رسوم خدمة بسيطة على الطلبات، ويحتفظ المستقلون بـ 80% من أرباحهم. تتوفر دائماً خيارات العروض المخصصة للمشاريع المعقدة."
  },
  gig_creation: {
    patterns: ['create', 'sell', 'make gig', 'add service', 'become a seller', 'إنشاء', 'انشاء', 'بيع', 'إضافة خدمة', 'اضافة خدمة', 'بائع'],
    response: "🎨 لبدء البيع، انتقل إلى لوحة التحكم وانقر على 'إضافة خدمة جديدة'. ستحتاج إلى عنوان جذاب، ووصف واضح، وصورة عالية الجودة واحدة على الأقل. نصيحة احترافية: استخدم مولد الفيديو بالذكاء الاصطناعي الخاص بنا لزيادة نسبة المشاهدة!"
  },
  support: {
    patterns: ['support', 'help', 'contact', 'human', 'stuck', 'دعم', 'مساعدة', 'تواصل', 'مساعدة بشرية'],
    response: "🆘 أنا هنا على مدار الساعة 24/7! إذا كنت بحاجة إلى مساعدة متخصصة، يمكنك الاتصال بفريق الدعم البشري لدينا على support@horr.com أو فتح تذكرة ذات أولوية من إعدادات حسابك."
  },
  account: {
    patterns: ['account', 'login', 'password', 'reset', 'profile', 'حساب', 'دخول', 'تسجيل', 'كلمة المرور', 'ملف شخصي'],
    response: "🔐 يمكنك إدارة الأمان، والفوترة، وتفاصيل ملفك الشخصي في قسم الإعدادات بلوحة التحكم الخاصة بك. هل تحتاج للتبديل بين وضع المشتري والبائع؟ هناك زر تبديل سريع في أعلى الصفحة!"
  }
};

// Intelligent response patterns for instant assistance (English)
const KNOWLEDGE_BASE_EN: Record<string, { patterns: string[], response: string }> = {
  greeting: {
    patterns: ['hello', 'hi', 'hey', 'greetings', 'who are you', 'مرحبا', 'مرحباً', 'أهلاً', 'أهلا', 'من أنت', 'من انت'],
    response: "👋 Hello there! I am the Horr AI talent explorer. I can help you find experts, manage your services, or explain how our platform works. What's on your mind?"
  },
  pricing: {
    patterns: ['pricing', 'cost', 'fee', 'how much', 'payment', 'سعر', 'تكلفة', 'رسوم', 'دفع', 'كم سعر'],
    response: "💰 Joining Horr is completely free! Clients pay a small service fee on orders, and freelancers keep 80% of their earnings. Custom quotes are always available for complex projects."
  },
  gig_creation: {
    patterns: ['create', 'sell', 'make gig', 'add service', 'become a seller', 'إنشاء', 'انشاء', 'بيع', 'إضافة خدمة', 'اضافة خدمة', 'بائع'],
    response: "🎨 To start selling, head over to your Dashboard and click 'Add New Service'. You will need a catchy title, a clear description, and at least one high-quality image. Pro tip: Use our AI Video Generator to boost visibility!"
  },
  support: {
    patterns: ['support', 'help', 'contact', 'human', 'stuck', 'دعم', 'مساعدة', 'تواصل', 'مساعدة بشرية'],
    response: "🆘 I am here 24/7! If you need professional assistance, you can contact our human support team at support@horr.com or open a priority ticket from your Account Settings."
  },
  account: {
    patterns: ['account', 'login', 'password', 'reset', 'profile', 'حساب', 'دخول', 'تسجيل', 'كلمة المرور', 'ملف شخصي'],
    response: "🔐 You can manage your security, billing, and profile details in the Settings section of your Dashboard. Need to switch between Buyer and Seller modes? There is a quick toggle at the top of the page!"
  }
};

export const HorrAssistant: React.FC = () => {
  const { t, language } = useLanguage();

  const [isOpen, setIsOpen] = useState(() => {
    const savedState = localStorage.getItem('horr_ai_open');
    return savedState === 'true';
  });
  
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('horr_ai_history');
    if (saved) return JSON.parse(saved);
    return [{ 
      role: 'assistant', 
      content: t('assistant.welcomeMsg', 'Welcome to Horr! I am your AI talent explorer. How can I help you grow your business today?'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    t('assistant.suggestion1', 'Search for Talents'),
    t('assistant.suggestion2', 'Service Pricing'),
    t('assistant.suggestion3', 'Account Help'),
    t('assistant.suggestion4', 'Join as Seller')
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync default suggestions when language changes
  useEffect(() => {
    if (messages.length <= 1) {
      setMessages([{ 
        role: 'assistant', 
        content: t('assistant.welcomeMsg', 'Welcome to Horr! I am your AI talent explorer. How can I help you grow your business today?'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
    setSuggestions([
      t('assistant.suggestion1', 'Search for Talents'),
      t('assistant.suggestion2', 'Service Pricing'),
      t('assistant.suggestion3', 'Account Help'),
      t('assistant.suggestion4', 'Join as Seller')
    ]);
  }, [language]);

  // Persistence logic
  useEffect(() => {
    localStorage.setItem('horr_ai_history', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('horr_ai_open', isOpen.toString());
  }, [isOpen]);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const findPatternResponse = (input: string): string | null => {
    const query = input.toLowerCase();
    const kb = language === 'ar' ? KNOWLEDGE_BASE_AR : KNOWLEDGE_BASE_EN;
    for (const key in kb) {
      if (kb[key].patterns.some(p => query.includes(p))) {
        return kb[key].response;
      }
    }
    return null;
  };

  const updateSuggestions = (userInput: string) => {
    const q = userInput.toLowerCase();
    if (q.includes('price') || q.includes('cost') || q.includes('سعر') || q.includes('تكلفة') || q.includes('رسوم')) {
      setSuggestions([t('assistant.priceSub1', 'Withdrawal Rules'), t('assistant.priceSub2', 'Service Fee'), t('assistant.priceSub3', 'Custom Offers')]);
    } else if (q.includes('create') || q.includes('sell') || q.includes('إنشاء') || q.includes('انشاء') || q.includes('بيع') || q.includes('بائع')) {
      setSuggestions([t('assistant.createSub1', 'AI Video Help'), t('assistant.createSub2', 'Gig SEO'), t('assistant.createSub3', 'Portfolio Tips')]);
    } else {
      setSuggestions([t('assistant.suggestion1', 'Search for Talents'), t('assistant.suggestion2', 'Service Pricing'), t('assistant.suggestion3', 'Account Help'), t('assistant.suggestion4', 'Join as Seller')]);
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const textToSend = (overrideInput || input).trim();
    if (!textToSend || isLoading) return;

    const userTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newUserMsg: ChatMessage = { role: 'user', content: textToSend, timestamp: userTimestamp };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsLoading(true);

    // Contextual patterns for instant feedback
    const patternMatch = findPatternResponse(textToSend);
    
    // Simulate thinking delay for natural feel
    await new Promise(resolve => setTimeout(resolve, patternMatch ? 800 : 1500));

    let responseContent: string;
    if (patternMatch) {
      responseContent = patternMatch;
    } else {
      responseContent = await getGeminiResponse(textToSend);
    }

    const aiTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'assistant', content: responseContent, timestamp: aiTimestamp }]);
    setIsLoading(false);
    updateSuggestions(textToSend);
  };

  return (
    <div className="fixed bottom-8 end-8 z-[1000] flex flex-col ltr:items-end rtl:items-start gap-4 pointer-events-none">
      {/* Chat Window */}
      {isOpen && (
        <div className="pointer-events-auto w-[400px] h-[600px] bg-white dark:bg-darkCard rounded-[32px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-gray-100 dark:border-slate-800 flex flex-col overflow-hidden animate-[agentPop_0.3s_ease-out_forwards] mb-2">
          
          {/* Glassmorphic Header */}
          <div className="p-6 orange-gradient text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                  <i className="fas fa-robot"></i>
                </div>
                <span className="absolute -bottom-1 -end-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full animate-pulse shadow-md"></span>
              </div>
              <div>
                <h3 className="font-black uppercase ltr:tracking-widest rtl:tracking-normal text-sm">HORR AI</h3>
                <p className="text-[10px] font-bold opacity-70 uppercase ltr:tracking-tighter rtl:tracking-normal">{t("assistant.online", "Always Online")}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => { if(confirm(t("assistant.clearConfirm", "Do you want to clear chat history?"))) setMessages([{ role: 'assistant', content: t("assistant.cleared", "Memory cleared. How can I help you now?"), timestamp: t("common.now", "Now") }]); }}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-all"
                title={t("assistant.clearTitle", "Clear History")}
              >
                <i className="fas fa-trash-alt text-xs"></i>
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-all"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-6 no-scrollbar bg-gray-50/30 dark:bg-slate-900/10">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} message-bubble-anim`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium leading-relaxed ${
                  m.role === 'user' 
                    ? 'orange-gradient text-white rounded-[24px] rounded-se-none shadow-lg shadow-orange-500/10' 
                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-[24px] rounded-ss-none border border-gray-100 dark:border-slate-700 shadow-sm'
                }`}>
                  {m.content}
                </div>
                <span className="mt-2 text-[9px] font-black text-gray-400 uppercase ltr:tracking-tighter rtl:tracking-normal">{m.timestamp}</span>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start items-center gap-3">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-ss-none shadow-sm flex gap-1.5 border border-gray-100 dark:border-slate-700">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-darkCard">
            {/* Quick Replies */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4">
              {suggestions.map((s, idx) => (
                <button 
                  key={idx} 
                  onClick={() => handleSend(s)}
                  className="px-4 py-2 bg-orange-50 dark:bg-orange-900/10 text-orange-600 border border-orange-100 dark:border-orange-800 rounded-xl text-[10px] font-black uppercase ltr:tracking-widest rtl:tracking-normal whitespace-nowrap hover:bg-orange-600 hover:text-white transition-all active:scale-95"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="relative">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t("assistant.inputPlaceholder", "Ask horr anything...")}
                className="w-full ps-6 pe-14 py-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/30 border-2 border-transparent focus:border-orange-500/20 transition-all font-medium text-sm dark:text-white shadow-inner"
              />
              <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="absolute end-2 top-2 bottom-2 w-10 h-10 orange-gradient text-white rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-all disabled:opacity-50"
              >
                <i className="fas fa-paper-plane text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto w-18 h-18 p-5 orange-gradient text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all ai-pulse-glow group"
        >
          <div className="relative">
            <i className="fas fa-robot text-3xl group-hover:rotate-12 transition-transform"></i>
            <span className="absolute -top-1 -end-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></span>
          </div>
          <span className="absolute -top-12 end-0 bg-white dark:bg-darkCard text-orange-600 text-[10px] font-black px-4 py-2 rounded-full shadow-xl uppercase ltr:tracking-widest rtl:tracking-normal opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-orange-100 dark:border-orange-900/40">
            {t("assistant.needHelp", "Need help?")}
          </span>
        </button>
      )}
    </div>
  );
};
