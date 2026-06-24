import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Conversation, Message, User, Order } from '../../types';
import { getConversations, getMessages, sendMessage } from '../../services/messages';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../contexts/LanguageContext';
interface MessagingViewProps {
  user: User;
}

export const MessagingView: React.FC<MessagingViewProps> = ({ user }) => {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showOrderSidebar, setShowOrderSidebar] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const convs = await getConversations(user.id);
        setConversations(convs);
        if (convs.length > 0 && !activeConvId) {
          setActiveConvId(convs[0].id);
        }
      } catch (err) {
        console.error("Failed to load conversations:", err);
      }
    };
    loadConversations();
  }, [user.id]);

  useEffect(() => {
    const loadActiveMessages = async () => {
      if (!activeConvId) return;
      try {
        const msgs = await getMessages(activeConvId);
        setMessages(prev => ({ ...prev, [activeConvId]: msgs }));
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    };
    loadActiveMessages();
  }, [activeConvId]);

  useEffect(() => {
    const channel = supabase.channel('realtime_messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const newMsgRaw = payload.new;

        setMessages(prev => {
          const convMsgs = prev[newMsgRaw.conversation_id] || [];
          if (convMsgs.find(m => m.id === newMsgRaw.id)) return prev;

          const formattedMsg: Message = {
            id: newMsgRaw.id,
            conversationId: newMsgRaw.conversation_id,
            senderId: newMsgRaw.sender_id,
            text: newMsgRaw.text,
            timestamp: newMsgRaw.created_at,
            isRead: newMsgRaw.is_read
          };

          return {
            ...prev,
            [newMsgRaw.conversation_id]: [...convMsgs, formattedMsg]
          };
        });

        setConversations(prev => prev.map(c => {
          if (c.id === newMsgRaw.conversation_id) {
            const isMe = newMsgRaw.sender_id === user.id;
            // If we are currently staring at this chat, dont bump unread
            const isStaringAtIt = activeConvId === c.id;
            return {
              ...c,
              lastMessage: newMsgRaw.text,
              lastMessageTime: 'Just now',
              unreadCount: isMe ? c.unreadCount : (isStaringAtIt ? 0 : c.unreadCount + 1)
            };
          }
          return c;
        }));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user.id, activeConvId]);

  const activeConv = useMemo(() => conversations.find(c => c.id === activeConvId), [conversations, activeConvId]);
  const activeMessages = useMemo(() => activeConvId ? (messages[activeConvId] || []) : [], [messages, activeConvId]);

  const [linkedOrder, setLinkedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      if (!activeConv?.activeOrderId) {
        setLinkedOrder(null);
        return;
      }
      try {
        const { getOrderDetails } = await import('../../services/orders');
        const orderData = await getOrderDetails(activeConv.activeOrderId);
        if (orderData) {
          setLinkedOrder({
            id: orderData.id,
            title: orderData.title,
            partnerName: '', // not strictly needed for the sidebar UI right now
            partnerId: '',
            buyerId: orderData.buyer_id,
            sellerId: orderData.seller_id,
            price: orderData.price,
            status: orderData.status,
            progress: orderData.progress,
            dueDate: orderData.due_date,
            reviewed: orderData.reviewed,
          } as Order);
        }
      } catch (err) {
        console.error("Failed to load order for conversation:", err);
      }
    };
    loadOrder();
  }, [activeConv?.activeOrderId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMessages, isTyping, activeConvId]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeConvId) return;

    const textToSend = inputText;
    setInputText('');

    try {
      const newMsg = await sendMessage(activeConvId, user.id, textToSend);
      const formattedMsg: Message = {
        id: newMsg.id,
        conversationId: newMsg.conversation_id,
        senderId: newMsg.sender_id,
        text: newMsg.text,
        timestamp: newMsg.created_at,
        isRead: newMsg.is_read
      };

      setMessages(prev => ({
        ...prev,
        [activeConvId]: [...(prev[activeConvId] || []), formattedMsg]
      }));

      setConversations(prev => prev.map(c =>
        c.id === activeConvId
          ? { ...c, lastMessage: textToSend, lastMessageTime: 'Just now', unreadCount: 0 }
          : c
      ));

    } catch (err) {
      console.error("Failed to send message", err);
      alert(t('messaging.sendFailed', 'Failed to send message'));
    }
  };

  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || (activeTab === 'unread' && c.unreadCount > 0);
    return matchesSearch && matchesTab;
  });

  return (
    <div className="h-full w-full flex bg-white dark:bg-darkCard overflow-hidden theme-transition">

      {/* 1. Conversations Column (High Density & Fixed Badge Overlap) */}
      <aside className={`w-full lg:w-[25%] xl:w-[320px] border-e border-gray-100 dark:border-slate-800 flex flex-col shrink-0 ${showMobileChat ? 'hidden lg:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-[13px] font-black text-gray-900 dark:text-white uppercase tracking-widest">{t('messaging.inbox', 'Inbox')}</h2>
            <div className="flex gap-2">
              <button className="w-7 h-7 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 flex items-center justify-center transition-all">
                <i className="fas fa-filter text-[10px]"></i>
              </button>
              <button className="w-7 h-7 rounded-lg orange-gradient text-white flex items-center justify-center shadow-md">
                <i className="fas fa-edit text-[10px]"></i>
              </button>
            </div>
          </div>

          <div className="relative">
            <i className="fas fa-search absolute start-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]"></i>
            <input
              type="text"
              placeholder={t('messaging.search', 'Search...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full ps-9 pe-3 py-2 bg-gray-50 dark:bg-darkBg rounded-xl text-xs font-medium outline-none border border-transparent focus:border-orange-500/20 dark:text-white"
            />
          </div>

          <div className="flex gap-1 p-1 bg-gray-50 dark:bg-darkBg rounded-lg">
            {(['all', 'unread'] as const).map((tab) => {
              const getTabTranslation = (tb: string) => {
                switch (tb) {
                  case 'all': return t('messaging.all', 'All');
                  case 'unread': return t('messaging.unread', 'Unread');
                  default: return tb;
                }
              };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-800 text-orange-600 shadow-sm' : 'text-gray-400'}`}
                >
                  {getTabTranslation(tab)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-grow overflow-y-auto no-scrollbar">
          {filteredConversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => { setActiveConvId(conv.id); setShowMobileChat(true); }}
              className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-all border-b border-gray-50 dark:border-slate-900/30 ${activeConvId === conv.id ? 'bg-orange-50/50 dark:bg-orange-900/5' : 'hover:bg-gray-50 dark:hover:bg-slate-900/10'}`}
            >
              {/* Column 1: Avatar */}
              <div className="relative shrink-0">
                <img src={conv.participant.avatar} className={`w-10 h-10 rounded-xl object-cover ${conv.participant.isOnline ? '' : 'grayscale-[0.6]'}`} alt="" />
                {conv.participant.isOnline && (
                  <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-darkCard rounded-full shadow-sm"></span>
                )}
              </div>

              {/* Column 2: Name and Message Body */}
              <div className="flex-grow min-w-0">
                <div className="flex justify-between items-center mb-0.5 gap-2">
                  <h4 className={`text-sm tracking-tight truncate ${conv.unreadCount > 0 ? 'font-black text-gray-900 dark:text-white' : 'font-bold text-gray-700 dark:text-gray-300'}`}>
                    {t(conv.participant.name, conv.participant.name)}
                  </h4>
                </div>
                <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                  {conv.lastMessage}
                </p>
              </div>

              {/* Column 3: Meta and Badge (Vertical alignment) */}
              <div className="flex flex-col items-end shrink-0 gap-1.5 self-center">
                <span className="text-[9px] font-medium text-gray-400 uppercase tracking-tighter">{conv.lastMessageTime}</span>
                {conv.unreadCount > 0 && (
                  <span className="flex h-4 min-w-[16px] px-1 items-center justify-center bg-orange-600 text-white text-[8px] font-black rounded-full shadow-sm">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* 2. Main Chat Area Column (Compact & Wide) */}
      <main className={`flex-grow flex flex-col h-full bg-gray-50/5 dark:bg-slate-950/5 transition-all overflow-hidden ${!showMobileChat ? 'hidden lg:flex' : 'flex'}`}>
        {activeConv ? (
          <>
            <header className="px-6 py-2.5 bg-white dark:bg-darkCard border-b border-gray-100 dark:border-slate-800 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <button onClick={() => setShowMobileChat(false)} className="lg:hidden text-gray-400 me-2 rtl:rotate-180"><i className="fas fa-arrow-left"></i></button>
                <img src={activeConv.participant.avatar} className="w-8 h-8 rounded-lg border border-orange-50/10" alt="" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-black text-gray-900 dark:text-white text-[13px]">{t(activeConv.participant.name, activeConv.participant.name)}</h3>
                    <span className="text-[8px] font-black text-orange-600 uppercase tracking-widest px-1 py-0.5 bg-orange-50 dark:bg-orange-900/20 rounded">{t('messaging.pro', 'Pro')}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] font-bold text-gray-400 uppercase">{activeConv.participant.isOnline ? t('messaging.online', 'Online') : t('messaging.offline', 'Offline')}</span>
                    <span className="text-gray-300 text-[8px]">•</span>
                    <span className="text-[9px] font-bold text-yellow-500"><i className="fas fa-star text-[8px] me-0.5"></i>{activeConv.participant.rating || '5.0'}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 flex items-center justify-center transition-all"><i className="fas fa-phone-alt text-[10px]"></i></button>
                <button className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 flex items-center justify-center transition-all"><i className="fas fa-video text-[10px]"></i></button>
                <div className="w-px h-5 bg-gray-100 dark:bg-slate-800 mx-1"></div>
                <button onClick={() => setShowOrderSidebar(!showOrderSidebar)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${showOrderSidebar ? 'orange-gradient text-white' : 'bg-gray-50 dark:bg-slate-800 text-gray-400'}`}><i className="fas fa-info-circle text-[11px]"></i></button>
              </div>
            </header>

            <div ref={scrollRef} className="flex-grow px-6 py-8 md:px-16 lg:px-24 overflow-y-auto no-scrollbar scroll-smooth space-y-3">
              <div className="flex flex-col items-center py-4 text-center border-b border-gray-50 dark:border-slate-800/50 mb-4">
                <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-1">{t('messaging.directLink', 'Direct link from Horr')}</h4>
                <div className="px-3 py-1 rounded-full bg-gray-100 dark:bg-slate-800 text-[9px] font-bold text-gray-400 uppercase">{t('messaging.endToEndEncrypted', 'End-to-End Encrypted')}</div>
              </div>

              {activeMessages.map((m) => {
                const isMe = m.senderId === 'me';
                return (
                  <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} w-full`}>
                    <div className={`max-w-[85%] md:max-w-[70%] flex flex-col ${isMe ? 'items-end' : 'items-start'} min-w-0`}>
                      <div className={`group relative ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm relative w-fit max-w-full break-words whitespace-pre-wrap ${isMe
                          ? 'orange-gradient text-white rounded-tr-none rtl:rounded-tr-2xl rtl:rounded-tl-none'
                          : 'bg-white dark:bg-darkCard text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-slate-800 rounded-tl-none rtl:rounded-tl-2xl rtl:rounded-tr-none'
                          }`}>
                          <p className="font-medium">{m.text}</p>
                        </div>

                        <div className={`flex items-center gap-2 mt-1.5 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{m.timestamp}</span>
                          {isMe && <i className={`fas fa-check-double text-[7px] ${m.isRead ? 'text-orange-500' : 'text-gray-300'}`}></i>}
                          <div className={`opacity-0 group-hover:opacity-100 flex gap-2 ${isMe ? 'me-3' : 'ms-3'}`}>
                            <button className="text-gray-300 hover:text-orange-500 transition-colors"><i className="fas fa-reply text-[7px]"></i></button>
                            <button className="text-gray-300 hover:text-red-500 transition-colors"><i className="fas fa-trash-alt text-[7px]"></i></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex justify-start w-full">
                  <div className="bg-white dark:bg-darkCard px-3 py-2 rounded-xl rounded-tl-none rtl:rounded-tl-2xl rtl:rounded-tr-none shadow-sm border border-gray-100 dark:border-slate-800">
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-orange-400 rounded-full animate-bounce"></div>
                      <div className="w-1 h-1 bg-orange-500 rounded-full animate-bounce delay-150"></div>
                      <div className="w-1 h-1 bg-orange-600 rounded-full animate-bounce delay-300"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <footer className="px-6 py-4 bg-white dark:bg-darkCard border-t border-gray-100 dark:border-slate-800 shrink-0">
              <div className="max-w-4xl mx-auto flex flex-col gap-2">
                <div className="relative group">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder={t('messaging.typeMessage', 'Type a message...')}
                    className="w-full bg-gray-50 dark:bg-darkBg border border-transparent focus:border-orange-500/10 rounded-xl p-4 pe-32 text-xs font-medium outline-none text-gray-900 dark:text-white resize-none h-14 no-scrollbar"
                  ></textarea>

                  <div className="absolute end-2 bottom-2 flex items-center gap-1.5">
                    <button onClick={() => fileInputRef.current?.click()} className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"><i className="fas fa-paperclip text-xs"></i></button>
                    <button onClick={handleSendMessage} disabled={!inputText.trim()} className="w-9 h-9 orange-gradient text-white rounded-lg flex items-center justify-center shadow-lg disabled:opacity-30 transition-all"><i className="fas fa-paper-plane text-[10px]"></i></button>
                    <input type="file" ref={fileInputRef} className="hidden" />
                  </div>
                </div>

                <div className="flex justify-between items-center px-2">
                  <div className="flex gap-4 text-[8px] font-black uppercase tracking-widest text-gray-400">
                    <span className="flex items-center gap-1 cursor-pointer hover:text-orange-600"><i className="fas fa-smile"></i></span>
                    <span className="flex items-center gap-1 cursor-pointer hover:text-orange-600 uppercase">{t('messaging.shortcuts', 'Shortcuts')}</span>
                  </div>
                  <span className="text-[8px] font-bold text-gray-300">{t('messaging.pressEnter', 'Press Enter to send')}</span>
                </div>
              </div>
            </footer>
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-10 animate-in zoom-in duration-500">
            <div className="w-20 h-20 orange-gradient rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl mb-5 opacity-40"><i className="fas fa-infinity"></i></div>
            <h2 className="text-lg font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">{t('messaging.selectConversation', 'Select a conversation')}</h2>
          </div>
        )}
      </main>

      {/* 3. Narrow Participant Sidebar (High Density) */}
      {activeConv && showOrderSidebar && (
        <aside className="hidden xl:flex w-[280px] border-s border-gray-100 dark:border-slate-800 flex-col bg-white dark:bg-darkCard shrink-0 animate-in slide-in-from-right-10 duration-500">
          <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex flex-col items-center text-center">
            <div className="relative mb-3">
              <img src={activeConv.participant.avatar} className="w-20 h-20 rounded-[24px] border-4 border-orange-50 dark:border-orange-900/5 shadow-md object-cover" alt="" />
              <div className="absolute -bottom-1 -end-1 w-6 h-6 bg-white dark:bg-darkCard rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-darkCard">
                <i className="fas fa-check-circle text-orange-600 text-[9px]"></i>
              </div>
            </div>
            <h4 className="font-black text-sm dark:text-white uppercase tracking-tight mb-0.5">{t(activeConv.participant.name, activeConv.participant.name)}</h4>
            <span className="text-[8px] font-black text-orange-600 uppercase tracking-[0.2em] mb-6">
              {activeConv.participant.level === 'Elite Specialist' ? t('messaging.eliteSpecialist', 'Elite Specialist') : (activeConv.participant.level || t('messaging.eliteSpecialist', 'Elite Specialist'))}
            </span>

            <div className="grid grid-cols-2 gap-2 w-full px-2">
              <div className="p-3 bg-gray-50/50 dark:bg-slate-900/30 rounded-xl border border-gray-100 dark:border-slate-800 flex flex-col items-center">
                <div className="text-xs font-black text-gray-900 dark:text-white mb-0.5">5.0</div>
                <div className="text-[8px] font-black uppercase text-gray-400 tracking-widest">{t('messaging.rating', 'Rating')}</div>
              </div>
              <div className="p-3 bg-gray-50/50 dark:bg-slate-900/30 rounded-xl border border-gray-100 dark:border-slate-800 flex flex-col items-center">
                <div className="text-xs font-black text-gray-900 dark:text-white mb-0.5">1h</div>
                <div className="text-[8px] font-black uppercase text-gray-400 tracking-widest">{t('messaging.avgResponse', 'Avg Response')}</div>
              </div>
            </div>
          </div>

          <div className="flex-grow p-5 overflow-y-auto no-scrollbar">
            {linkedOrder ? (
              <div className="space-y-5">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t('messaging.projectScope', 'Project Scope')}</h3>
                  <span className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/20 text-green-600 text-[7px] font-black uppercase rounded">{t('messaging.active', 'Active')}</span>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-slate-900/40 rounded-2xl border border-gray-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-[11px] font-black dark:text-white uppercase leading-snug line-clamp-1">{t(linkedOrder.title, linkedOrder.title)}</h4>

                  <div className="flex justify-between items-center py-3 border-y border-gray-100 dark:border-slate-800 border-dashed">
                    <div>
                      <div className="text-[7px] font-black uppercase text-gray-400 mb-0.5">{t('messaging.budget', 'Budget')}</div>
                      <div className="text-base font-black dark:text-white">{linkedOrder.currency === 'USD' ? '$' : ''}{linkedOrder.price}{linkedOrder.currency === 'DZD' ? ' DZD' : ''}</div>
                    </div>
                    <div className="text-end">
                      <div className="text-[7px] font-black uppercase text-gray-400 mb-0.5">{t('messaging.deadline', 'Deadline')}</div>
                      <div className="text-[9px] font-black dark:text-white uppercase truncate max-w-[80px]">{linkedOrder.dueDate || t('messaging.open', 'Open')}</div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[7px] font-black uppercase">
                      <span className="text-gray-400">{t('messaging.progress', 'Progress')}</span>
                      <span className="text-orange-600">{linkedOrder.progress || 0}%</span>
                    </div>
                    <div className="h-1 w-full bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full orange-gradient" style={{ width: `${linkedOrder.progress || 0}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-[8px] font-black uppercase text-gray-400 tracking-widest px-1">{t('messaging.vaultAssets', 'Vault Assets')}</h5>
                  <div className="space-y-1.5">
                    {['Requirement_v1.pdf', 'Design_Ref.zip'].map(file => (
                      <div key={file} className="flex items-center gap-2.5 p-2.5 bg-white dark:bg-darkCard rounded-xl border border-gray-100 dark:border-slate-800 group cursor-pointer hover:border-orange-200 transition-all shadow-sm">
                        <div className="w-7 h-7 rounded-lg bg-gray-50 dark:bg-slate-900/60 flex items-center justify-center text-gray-400 group-hover:text-orange-600"><i className="fas fa-file-invoice text-xs"></i></div>
                        <div className="min-w-0 flex-grow">
                          <span className="block text-[9px] font-black text-gray-800 dark:text-gray-200 truncate uppercase">{file}</span>
                          <span className="block text-[7px] font-bold text-gray-400 uppercase mt-0.5">{t('messaging.ready', 'Ready')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 flex flex-col items-center justify-center text-center bg-gray-50/50 dark:bg-slate-950/10 rounded-2xl border-2 border-dashed border-gray-100 dark:border-slate-800/50">
                <i className="fas fa-box text-lg text-gray-200 mb-2"></i>
                <h4 className="text-[9px] font-black uppercase tracking-widest text-gray-300">{t('messaging.projectNotLinked', 'Project not linked')}</h4>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
