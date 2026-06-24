
import React from 'react';
import { AppNotification, NotificationType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface NotificationDropdownProps {
  notifications: AppNotification[];
  onNotificationClick: (id: string) => void;
  onMarkAllAsRead: () => void;
  onViewAll: () => void;
  onClose: () => void;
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

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  onNotificationClick,
  onMarkAllAsRead,
  onViewAll,
  onClose
}) => {
  const { t } = useLanguage();
  return (
    <div className="absolute top-full end-0 mt-4 w-96 bg-white dark:bg-darkCard rounded-[24px] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-[100]">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/50">
        <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-widest text-xs">{t('notifications.recentActivities', 'Recent Activities')}</h3>
        <button
          onClick={onMarkAllAsRead}
          className="text-[10px] font-black text-orange-600 hover:text-orange-700 uppercase tracking-widest"
        >
          {t('notifications.markAllRead', 'Mark all as read')}
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto no-scrollbar">
        {notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
              <i className="fas fa-bell-slash text-2xl"></i>
            </div>
            <p className="text-sm font-bold text-gray-400">{t('notifications.empty', 'No notifications yet')}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-slate-800">
            {notifications.slice(0, 10).map((n) => {
              const { icon, color, bg } = getIcon(n.type);
              return (
                <div
                  key={n.id}
                  className={`p-4 flex gap-4 transition-all hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer group ${!n.read ? 'bg-orange-50/30 dark:bg-orange-900/10' : ''}`}
                  onClick={() => { onNotificationClick(n.id); onClose(); }}
                >
                  <div className={`w-10 h-10 shrink-0 rounded-xl ${bg} flex items-center justify-center ${color} text-sm group-hover:scale-110 transition-transform`}>
                    <i className={`fas ${icon}`}></i>
                  </div>
                  <div className="flex-grow">
                    <p className={`text-xs leading-relaxed ${!n.read ? 'font-black text-gray-900 dark:text-white' : 'font-medium text-gray-500 dark:text-gray-400'}`}>
                      {t(n.message, n.message)}
                    </p>
                    <span className="text-[10px] font-bold text-gray-400 block mt-1 uppercase tracking-tighter">
                      {n.timestamp}
                    </span>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full bg-orange-600 mt-2 shrink-0 animate-pulse"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={() => { alert(t('notifications.openingAll', 'Opening all notifications...')); onViewAll(); onClose(); }}
        className="w-full py-4 text-[11px] font-black text-gray-400 hover:text-orange-600 bg-gray-50 dark:bg-slate-900/50 border-t border-gray-100 dark:border-slate-800 uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
      >
        <span>{t('notifications.viewAll', 'View all notifications')}</span>
        <i className="fas fa-arrow-right text-[10px] rtl:rotate-180"></i>
      </button>
    </div>
  );
};
