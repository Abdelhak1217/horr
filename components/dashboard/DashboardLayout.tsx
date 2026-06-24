
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Gig, Order, AppNotification } from '../../types';
import { ClientDashboard } from './ClientDashboard';
import { FreelancerDashboard } from './FreelancerDashboard';
import { MessagingView } from './MessagingView';
import { SettingsView } from './SettingsView';
import { FinancialView } from './FinancialView';
import { NotificationDropdown } from '../NotificationDropdown';
import { NotificationPage } from '../NotificationPage';
import { useLanguage } from '../../contexts/LanguageContext';

interface DashboardLayoutProps {
  user: User;
  onLogout: () => void;
  onToggleRole: () => void;
  onExit: () => void;
  clientOrders?: Order[];
  freelancerGigs?: Gig[];
  onGigCreated: (gig: Gig) => void;
  onGigUpdated: (gig: Gig) => void;
  onGigDeleted: (gigId: string) => void;
  // New Cancellation Props
  onCancelOrder: (orderId: string) => void;
  onResolveCancellation: (order: Order) => void;
  // Balance update
  onUpdateBalance?: (amount: number) => void;
  // Delivery & Review Props
  onDeliverOrder?: (orderId: string, message: string, files: File[]) => void;
  onAcceptDelivery?: (orderId: string) => void;
  onRequestRevision?: (orderId: string, message: string) => void;
  onSubmitReview?: (orderId: string, rating: number, comment: string) => void;
  // Notification Props
  notifications?: AppNotification[];
  onNotificationClick?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onViewAllNotifications?: () => void;
  onClearAllNotifications?: () => void;
  onSimulateNotification?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  onLogout,
  onToggleRole,
  onExit,
  initialMenu = 'home',
  clientOrders = [],
  freelancerGigs = [],
  onGigCreated,
  onGigUpdated,
  onGigDeleted,
  onCancelOrder,
  onResolveCancellation,
  onUpdateBalance,
  onDeliverOrder,
  onAcceptDelivery,
  onRequestRevision,
  onSubmitReview,
  notifications = [],
  onNotificationClick = () => { },
  onMarkAllAsRead = () => { },
  onViewAllNotifications = () => { },
  onClearAllNotifications = () => { },
  onSimulateNotification = () => { }
}) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { t } = useLanguage();

  // Extract the active menu key from the URL path, e.g., /dashboard/client/orders -> 'orders'
  const pathParts = location.pathname.split('/');
  const activeMenu = pathParts[pathParts.length - 1] || 'home';

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle balance updates locally if no prop provided (fallback)
  const handleBalanceUpdate = (amount: number) => {
    if (onUpdateBalance) {
      onUpdateBalance(amount);
    }
  };

  const clientMenuItems = [
    { id: 'home', label: t('dashboard.overview', 'Overview'), icon: 'fa-th-large' },
    { id: 'orders', label: t('dashboard.orders', 'My Orders'), icon: 'fa-shopping-bag' },
    { id: 'projects', label: t('dashboard.projects', 'My Projects'), icon: 'fa-project-diagram' },
    { id: 'requests', label: t('dashboard.specialRequests', 'My Custom Requests'), icon: 'fa-paper-plane' },
    { id: 'saved', label: t('dashboard.savedTalents', 'Saved Talents'), icon: 'fa-heart' },
    { id: 'finances', label: t('dashboard.paymentMethods', 'Payment Methods'), icon: 'fa-credit-card' },
    { id: 'notifications', label: t('dashboard.notifications', 'Notifications'), icon: 'fa-bell' },
    { id: 'messages', label: t('dashboard.messages', 'Messages'), icon: 'fa-comment-dots' },
    { id: 'settings', label: t('dashboard.settings', 'Settings'), icon: 'fa-cog' },
  ];

  const freelancerMenuItems = [
    { id: 'home', label: t('dashboard.overview', 'Overview'), icon: 'fa-chart-pie' },
    { id: 'gigs', label: t('dashboard.gigs', 'My Services'), icon: 'fa-briefcase' },
    { id: 'requests', label: t('dashboard.incomingRequests', 'Incoming Requests'), icon: 'fa-inbox' },
    { id: 'proposals', label: t('dashboard.proposals', 'My Proposals'), icon: 'fa-file-signature' },
    { id: 'orders', label: t('dashboard.ordersToDeliver', 'Orders to Deliver'), icon: 'fa-box-open' },
    { id: 'portfolio', label: t('dashboard.portfolio', 'Portfolio'), icon: 'fa-images' },
    { id: 'finances', label: t('dashboard.earnings', 'Earnings'), icon: 'fa-wallet' },
    { id: 'analytics', label: t('dashboard.analytics', 'Analytics'), icon: 'fa-chart-line' },
    { id: 'notifications', label: t('dashboard.notifications', 'Notifications'), icon: 'fa-bell' },
    { id: 'messages', label: t('dashboard.messages', 'Messages'), icon: 'fa-comment-dots' },
    { id: 'settings', label: t('dashboard.settings', 'Settings'), icon: 'fa-user-cog' },
  ];

  const menuItems = user.role === 'client' ? clientMenuItems : freelancerMenuItems;

  const renderContent = () => {
    if (activeMenu === 'messages') {
      return <MessagingView user={user} />;
    }

    if (activeMenu === 'settings') {
      return <SettingsView user={user} />;
    }

    if (activeMenu === 'finances') {
      return <FinancialView user={user} onUpdateBalance={handleBalanceUpdate} />;
    }

    if (activeMenu === 'notifications') {
      return (
        <div className="py-10">
          <NotificationPage
            notifications={notifications}
            onNotificationClick={onNotificationClick}
            onMarkAllAsRead={onMarkAllAsRead}
            onClearAll={onClearAllNotifications}
            onSimulate={onSimulateNotification}
            compact={true}
          />
        </div>
      );
    }

    return user.role === 'client' ? (
      <ClientDashboard
        activeMenu={activeMenu}
        orders={clientOrders}
        onCancelOrder={onCancelOrder}
        onResolveCancellation={onResolveCancellation}
        user={user}
        onAcceptDelivery={onAcceptDelivery || (() => { })}
        onRequestRevision={onRequestRevision || (() => { })}
        onSubmitReview={onSubmitReview || (() => { })}
      />
    ) : (
      <FreelancerDashboard
        user={user}
        activeMenu={activeMenu}
        freelancerGigs={freelancerGigs}
        onGigCreated={onGigCreated}
        onGigUpdated={onGigUpdated}
        onGigDeleted={onGigDeleted}
        onCancelOrder={onCancelOrder}
        onResolveCancellation={onResolveCancellation}
        onDeliverOrder={onDeliverOrder || (() => { })}
      />
    );
  };

  // Logic to determine if we should use full screen width (e.g. for Messages)
  const isFullWidthView = activeMenu === 'messages';

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-darkBg">
      <aside className={`fixed lg:relative z-40 h-full transition-all duration-300 ${isSidebarOpen ? 'w-72' : 'w-0 lg:w-24 overflow-hidden'} bg-white dark:bg-darkCard border-e border-gray-100 dark:border-slate-800 flex flex-col`}>
        <div className="p-8 flex items-center gap-2.5">
          <img src="/horr-logo.png" className="h-[30px] w-auto object-contain" alt="Horr Logo" />
          {isSidebarOpen && (
            <>
              <div className="w-[1.5px] h-6 bg-orange-500/50" />
              <span className="text-2xl font-black text-gray-900 dark:text-white lowercase">horr</span>
            </>
          )}
        </div>

        <div className="px-4 mb-4">
          <button
            onClick={onExit}
            aria-label={t("dashboard.backToMarket", "Back to Marketplace")}
            className={`w-full flex items-center gap-5 p-4 rounded-2xl transition-all text-orange-600 bg-orange-50 dark:bg-orange-900/10 hover:bg-orange-100 dark:hover:bg-orange-900/20 border border-orange-100 dark:border-orange-800/30 group shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
          >
            <div className="w-6 text-center text-lg group-hover:-translate-x-1 rtl:group-hover:translate-x-1 transition-transform">
              <i className="fas fa-arrow-left rtl:rotate-180"></i>
            </div>
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${!isSidebarOpen && 'lg:hidden'}`}>{t("dashboard.backToMarket", "Marketplace")}</span>
          </button>
        </div>

        <nav className="flex-grow px-4 space-y-1 overflow-y-auto no-scrollbar">
          {menuItems.map(item => (
            <Link
              key={item.id}
              to={`/dashboard/${user.role}/${item.id}`}
              className={`w-full flex items-center gap-5 p-4 rounded-2xl transition-all outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${activeMenu === item.id ? 'orange-gradient text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800'}`}
            >
              <div className="w-6 text-center text-lg"><i className={`fas ${item.icon}`}></i></div>
              <span className={`text-sm font-bold uppercase tracking-widest ${!isSidebarOpen && 'lg:hidden'}`}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6">
          <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-5 p-4 rounded-2xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all font-bold">
            <i className="fas fa-sign-out-alt w-6 text-center text-lg"></i>
            <span className={`text-sm uppercase tracking-widest ${!isSidebarOpen && 'lg:hidden'}`}>{t("dashboard.logout", "Logout")}</span>
          </button>
        </div>
      </aside>

      <main className="flex-grow flex flex-col h-full overflow-hidden">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-darkCard/80 backdrop-blur-md px-8 py-4 flex justify-between items-center border-b border-gray-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              aria-label={t("dashboard.toggleSidebar", "Toggle Sidebar")}
              className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              <i className="fas fa-bars"></i>
            </button>
            <div className="hidden md:flex items-center bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-2 text-sm text-gray-400">
              <i className="fas fa-search me-3"></i>
              <input type="text" placeholder={t("nav.quickSearch", "Quick Search...")} className="bg-transparent border-none outline-none w-48" />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                aria-label={t("dashboard.notifications", "Notifications")}
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-orange-600/10 hover:text-orange-600 bg-gray-50 dark:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${isNotifOpen ? 'text-orange-600 bg-orange-600/10' : 'text-gray-400'}`}
              >
                <i className="fas fa-bell text-lg"></i>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 w-5 h-5 orange-gradient border-2 border-white dark:border-darkCard rounded-full text-[10px] text-white flex items-center justify-center font-black animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <NotificationDropdown
                  notifications={notifications}
                  onNotificationClick={onNotificationClick}
                  onMarkAllAsRead={onMarkAllAsRead}
                  onViewAll={onViewAllNotifications}
                  onClose={() => setIsNotifOpen(false)}
                />
              )}
            </div>

            <button
              onClick={onToggleRole}
              className="hidden sm:block px-5 py-2 border-2 border-orange-500/20 rounded-full text-[10px] font-black uppercase tracking-widest text-orange-600 hover:bg-orange-600 hover:text-white transition-all"
            >
              {user.role === 'client' ? t('dashboard.switchRoleFreelancer', 'Switch to Freelancer') : t('dashboard.switchRoleClient', 'Switch to Client')}
            </button>
            <div className="flex items-center gap-3">
              <div className="text-end hidden sm:block">
                <div className="text-sm font-black text-gray-900 dark:text-white">{user.name}</div>
                <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                  {t('dashboard.accountType', 'Account Type:') + ' ' + (user.role === 'client' ? t('dashboard.client', 'Client') : t('dashboard.freelancer', 'Freelancer'))}
                </div>
              </div>
              <Link to={`/dashboard/${user.role}/settings`}>
                <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-orange-500 shadow-sm cursor-pointer" alt={t("dashboard.settings", "Profile Settings")} />
              </Link>
            </div>
          </div>
        </header>

        <div className={`flex-grow h-full overflow-y-auto no-scrollbar ${isFullWidthView ? 'p-0' : 'p-6 lg:p-10'}`}>
          <div className={`h-full ${isFullWidthView ? 'max-w-full' : 'max-w-7xl mx-auto'} w-full`}>
            {renderContent()}
          </div>
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-darkCard rounded-[32px] p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-slate-800 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center text-2xl mb-6 mx-auto">
              <i className="fas fa-sign-out-alt"></i>
            </div>
            <h3 className="text-2xl font-black text-center dark:text-white mb-2 uppercase tracking-tight">{t("dashboard.logout", "Logout")}</h3>
            <p className="text-center text-gray-500 mb-8 font-medium">{t("dashboard.logoutConfirm", "Are you sure you want to log out of your account?")}</p>

            <div className="flex gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-2xl font-bold uppercase tracking-widest text-xs transition-colors"
              >
                {t("common.cancel", "Cancel")}
              </button>
              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  onLogout();
                }}
                className="flex-1 py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold uppercase tracking-widest text-xs shadow-lg shadow-red-500/30 transition-colors"
              >
                {t("dashboard.logoutConfirmBtn", "Yes, Log Out")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
