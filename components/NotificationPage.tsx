
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AppNotification, NotificationType } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNotifications } from '../hooks/useNotifications';

interface NotificationPageProps {
  compact?: boolean;
}

const getIcon = (type: NotificationType) => {
  switch (type) {
    case 'order': return { icon: 'fa-box', color: 'text-orange-600', bg: 'bg-orange-100' };
    case 'message': return { icon: 'fa-comment-dots', color: 'text-blue-600', bg: 'bg-blue-100' };
    case 'delivery': return { icon: 'fa-check-circle', color: 'text-green-600', bg: 'bg-green-100' };
    case 'review': return { icon: 'fa-star', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    case 'payment': return { icon: 'fa-wallet', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    case 'follower': return { icon: 'fa-user-plus', color: 'text-orange-600', bg: 'bg-orange-100' };
    case 'cancellation-request': return { icon: 'fa-exclamation-triangle', color: 'text-red-600', bg: 'bg-red-100' };
    case 'order-delivered': return { icon: 'fa-truck', color: 'text-blue-600', bg: 'bg-blue-100' };
    case 'order-completed': return { icon: 'fa-check-double', color: 'text-green-600', bg: 'bg-green-100' };
    case 'revisions-requested': return { icon: 'fa-redo', color: 'text-orange-600', bg: 'bg-orange-100' };
    default: return { icon: 'fa-bell', color: 'text-gray-600', bg: 'bg-gray-100' };
  }
};

const getTabTranslation = (tab: string, t: any) => {
  switch (tab) {
    case 'all': return t('notifications.tabs.all', 'All');
    case 'unread': return t('notifications.tabs.unread', 'Unread');
    case 'orders': return t('notifications.tabs.orders', 'Orders');
    case 'social': return t('notifications.tabs.social', 'Social');
    default: return tab;
  }
};

const getTypeTranslation = (type: NotificationType, t: any) => {
  switch (type) {
    case 'order': return t('notifications.types.order', 'Order');
    case 'message': return t('notifications.types.message', 'Message');
    case 'delivery': return t('notifications.types.delivery', 'Delivery');
    case 'review': return t('notifications.types.review', 'Review');
    case 'payment': return t('notifications.types.payment', 'Payment');
    case 'follower': return t('notifications.types.follower', 'Follower');
    case 'cancellation-request': return t('notifications.types.cancelRequest', 'Cancel Request');
    case 'order-delivered': return t('notifications.types.orderDelivered', 'Order Delivered');
    case 'order-completed': return t('notifications.types.orderCompleted', 'Order Completed');
    case 'revisions-requested': return t('notifications.types.revisionsReq', 'Revisions Requested');
    default: return type;
  }
};

export const NotificationPage: React.FC<NotificationPageProps> = ({
  compact = false
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const { user } = useAuth();
  const { t } = useLanguage();
  const { notifications, markAsRead, markAllAsRead } = useNotifications(user?.id);

  const filtered = notifications.filter(n => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'orders') return n.type === 'order' || n.type === 'delivery';
    if (activeFilter === 'social') return n.type === 'follower' || n.type === 'review';
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`max-w-4xl mx-auto px-4 ${compact ? 'py-0' : 'py-32'}`}
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
        <div className="w-full text-start">
          <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('notifications.activity', 'Your Activity')}</h1>
          <p className="text-gray-500 font-medium mt-2">{t('notifications.subtitle', 'Manage and track all your updates in one place.')}</p>
        </div>
        <div className="flex gap-4 shrink-0">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => console.log('Simulate not implemented for DB backed notifications')}
            className="px-6 py-3 border-2 border-orange-500/20 text-orange-600 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-orange-50 transition-colors"
          >
            {t('notifications.simulateActivity', 'Simulate Activity')}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={markAllAsRead}
            className="px-6 py-3 bg-orange-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:shadow-lg hover:shadow-orange-500/40 transition-all"
          >
            {t('notifications.markAllAsRead', 'Mark All As Read')}
          </motion.button>
        </div>
      </div>

      <div className="bg-white dark:bg-darkCard rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden theme-transition">
        {/* Tabs */}
        <div className="flex border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
          {['all', 'unread', 'orders', 'social'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-8 py-5 text-[11px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${activeFilter === tab ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50/30 dark:bg-orange-900/10' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
            >
              {getTabTranslation(tab, t)}
            </button>
          ))}
          <div className="flex-grow"></div>
          <button
            onClick={() => console.log('Clear all not implemented')}
            className="px-8 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-red-400 hover:text-red-500"
          >
            {t('notifications.clearAll', 'Clear All')}
          </button>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <div className="py-32 text-center">
              <div className="w-24 h-24 bg-gray-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200 dark:text-gray-700">
                <i className="fas fa-bell-slash text-4xl"></i>
              </div>
              <h3 className="text-xl font-black text-gray-400 uppercase tracking-widest">{t('notifications.emptyTitle', 'Nothing here yet')}</h3>
              <p className="text-gray-400 text-sm mt-2">{t('notifications.emptyDesc', 'Check back later for new updates.')}</p>
            </div>
          ) : (
            filtered.map((n) => {
              const { icon, color, bg } = getIcon(n.type);
              return (
                <div
                  key={n.id}
                  className={`p-8 flex items-start gap-8 transition-all hover:bg-gray-50/50 dark:hover:bg-slate-900/30 cursor-pointer group active:scale-[0.99] ${!n.read ? 'bg-orange-50/20 dark:bg-orange-900/5' : ''}`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className={`w-16 h-16 shrink-0 rounded-[20px] ${bg} flex items-center justify-center ${color} text-2xl shadow-sm group-hover:scale-110 transition-transform`}>
                    <i className={`fas ${icon}`}></i>
                  </div>
                  <div className="flex-grow pt-1 text-start">
                    <div className="flex justify-between items-start mb-2">
                      <p className={`text-lg leading-tight group-hover:text-orange-600 transition-colors ${!n.read ? 'font-black text-gray-900 dark:text-white' : 'font-medium text-gray-500 dark:text-gray-400'}`}>
                        {t(n.message, n.message)}
                      </p>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest shrink-0 ms-4">
                        {n.timestamp}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-4">
                      <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${color}`}>{getTypeTranslation(n.type, t)}</span>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse"></span>
                      )}
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      aria-label="Notification settings"
                      className="w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      onClick={(e) => { e.stopPropagation(); }}
                    >
                      <i className="fas fa-ellipsis-v"></i>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
};
