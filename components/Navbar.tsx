
import React, { useState, useRef, useEffect } from 'react';
import { ViewType, User, AppNotification } from '../types';
import { NotificationDropdown } from './NotificationDropdown';
import { useNotifications } from '../hooks/useNotifications';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface NavbarProps {
  isScrolled: boolean;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onNavigate: (path: string) => void;
  onSearch?: (query: string) => void;
  user: User | null;
  cartItemCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  isScrolled,
  darkMode,
  setDarkMode,
  onNavigate,
  onSearch,
  user,
  cartItemCount = 0
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [query, setQuery] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);

  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(user?.id);
  const { t } = useLanguage();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && query.trim()) {
      onSearch(query);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white dark:bg-darkBg/95 backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-6'}`}>
        <div className="w-full px-6 md:px-12 lg:px-16 mx-auto flex items-center justify-between gap-8">
          <button onClick={() => onNavigate('/')} className="flex items-center group shrink-0 gap-3 md:gap-4">
            <img src="/horr-logo.png" className="h-[65px] md:h-[85px] w-auto object-contain transform group-hover:scale-105 transition-transform" alt="Horr Logo" />
            <div className="w-[1.5px] h-8 md:h-12 bg-orange-500/50" />
            <span className={`text-3xl md:text-5xl font-black tracking-tighter lowercase ${isScrolled ? 'text-gray-900 dark:text-white' : 'text-white'}`}>horr</span>
          </button>

          {/* Search Input In Nav (Desktop Only) */}
          <form onSubmit={handleSearchSubmit} className={`hidden lg:flex flex-grow max-w-[260px] xl:max-w-sm items-center bg-gray-100 dark:bg-slate-800 rounded-full px-4 xl:px-6 py-2 transition-all mx-4 ${isScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
            <input
              type="text"
              placeholder={t("nav.searchPlaceholder", "What service are you looking for?")}
              className="bg-transparent border-none outline-none w-full text-xs xl:text-sm font-medium dark:text-white text-ellipsis overflow-hidden whitespace-nowrap placeholder:truncate"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="text-gray-500 dark:text-gray-400 hover:text-orange-500 ms-2 xl:ms-4 hover:scale-110 transition-transform shrink-0">
              <i className="fas fa-search"></i>
            </button>
          </form>

          <div className={`hidden md:flex items-center gap-6 font-bold shrink-0 ${isScrolled ? 'text-gray-600 dark:text-gray-300' : 'text-white'}`}>
            <button
              onClick={() => onNavigate('/browse')}
              className="px-4 py-2 hover:text-orange-500 transition-colors text-sm uppercase ltr:tracking-widest rtl:tracking-normal font-black"
            >
              {t("nav.browse", "Browse Services")}
            </button>
            <button
              onClick={() => onNavigate('/projects')}
              className="px-4 py-2 hover:text-orange-500 transition-colors text-sm uppercase ltr:tracking-widest rtl:tracking-normal font-black"
            >
              {t("nav.projects", "Projects")}
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => onNavigate('/checkout')}
              className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-orange-500/10 hover:text-orange-500"
            >
              <i className="fas fa-shopping-cart text-xl"></i>
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -end-1 w-5 h-5 bg-white text-orange-500 rounded-full text-[10px] flex items-center justify-center font-black shadow-md border-2 border-orange-50">
                  {cartItemCount}
                </span>
              )}
            </button>

            <button onClick={() => setDarkMode(!darkMode)} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all hover:text-orange-500 ${isScrolled ? 'bg-orange-500/10 text-orange-500' : 'hover:bg-white/10'}`}>
              <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            <LanguageSwitcher isScrolled={isScrolled} />

            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-orange-500/10 hover:text-orange-500 ${isNotifOpen ? 'text-orange-500 bg-orange-500/10' : ''}`}
                >
                  <i className="fas fa-bell text-xl"></i>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -end-1 w-5 h-5 orange-gradient border-2 border-white dark:border-darkBg rounded-full text-[10px] text-white flex items-center justify-center font-black animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <NotificationDropdown
                    notifications={notifications}
                    onNotificationClick={(id) => markAsRead(id)}
                    onMarkAllAsRead={markAllAsRead}
                    onViewAll={() => onNavigate('notifications')}
                    onClose={() => setIsNotifOpen(false)}
                  />
                )}
              </div>
            )}

            {user ? (
              <div className="flex items-center gap-4">
                {/* User Balance Display */}
                <div className="hidden lg:flex flex-col items-end me-2 text-end">
                  <span className={`text-[9px] font-black uppercase ltr:tracking-widest rtl:tracking-normal ${isScrolled ? 'text-gray-400' : 'text-gray-300'}`}>{t("nav.balance", "Balance")}</span>
                  <span className={`text-sm font-black ${isScrolled ? 'text-gray-900 dark:text-white' : 'text-white'}`}>
                    ${user.balance?.toFixed(2) || '0.00'}
                  </span>
                </div>

                <button onClick={() => onNavigate('/dashboard')} className="px-6 py-2.5 rounded-full orange-gradient text-white text-sm uppercase ltr:tracking-widest rtl:tracking-normal hover:scale-105 transition-all shadow-lg">{t("nav.dashboard", "Dashboard")}</button>
                <img src={user.avatar} className="w-10 h-10 rounded-full border-2 border-orange-500 shadow-sm cursor-pointer" alt="Profile" onClick={() => onNavigate('/dashboard')} />
              </div>
            ) : (
              <>
                <button onClick={() => onNavigate('/login')} className="hover:text-orange-500 text-sm uppercase ltr:tracking-wider rtl:tracking-normal">{t("nav.login", "Login")}</button>
                <button onClick={() => onNavigate('/register')} className="px-6 py-2.5 rounded-full orange-gradient text-white text-sm uppercase ltr:tracking-widest rtl:tracking-normal hover:scale-105 transition-all shadow-lg">{t("nav.register", "Join")}</button>
              </>
            )}
          </div>

          <button onClick={() => setIsMobileMenuOpen(true)} className={`md:hidden text-2xl ${isScrolled ? 'text-gray-900 dark:text-white' : 'text-white'}`}>
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 z-[100] transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className={`absolute end-0 top-0 bottom-0 w-80 bg-white dark:bg-darkBg p-8 transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : 'ltr:translate-x-full rtl:-translate-x-full'}`}>
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-2">
              <img src="/horr-logo.png" className="h-[45px] md:h-[50px] w-auto object-contain" alt="Horr Logo" />
              <div className="w-[1px] h-6 bg-orange-500/50" />
              <span className="text-2xl font-black text-gray-900 dark:text-white lowercase">horr</span>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher isScrolled={true} />
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-2xl dark:text-white"><i className="fas fa-times"></i></button>
            </div>
          </div>
          <div className="space-y-6">
            <button onClick={() => { onNavigate('/'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500">{t("nav.home", "Home")}</button>
            <button onClick={() => { onNavigate('/browse'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500">{t("nav.browse", "Browse Services")}</button>
            <button onClick={() => { onNavigate('/projects'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500">{t("nav.projects", "Projects")}</button>
            <button onClick={() => { onNavigate('/checkout'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500 flex items-center justify-between">
              <span>{t("nav.cart", "Cart")}</span>
              {cartItemCount > 0 && <span className="px-2 py-0.5 orange-gradient rounded-full text-white text-[10px]">{cartItemCount}</span>}
            </button>
            {user ? (
              <>
                <button onClick={() => { onNavigate('/notifications'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500 flex items-center justify-between">
                  <span>{t("nav.notifications", "Notifications")}</span>
                  {unreadCount > 0 && <span className="px-2 py-0.5 orange-gradient rounded-full text-white text-[10px]">{unreadCount}</span>}
                </button>
                <div className="py-4 border-t border-b border-gray-100 dark:border-slate-800">
                  <span className="block text-[10px] font-black uppercase ltr:tracking-widest rtl:tracking-normal text-gray-400 mb-1">{t("nav.balance", "Balance")}</span>
                  <span className="text-2xl font-black dark:text-white">${user.balance?.toFixed(2) || '0.00'}</span>
                </div>
                <button onClick={() => { onNavigate('/dashboard'); setIsMobileMenuOpen(false); }} className="w-full py-4 orange-gradient text-white rounded-2xl font-black uppercase ltr:tracking-widest rtl:tracking-normal">{t("nav.goToDashboard", "Go to Dashboard")}</button>
              </>
            ) : (
              <>
                <button onClick={() => { onNavigate('/login'); setIsMobileMenuOpen(false); }} className="block w-full text-start text-xl font-bold dark:text-white hover:text-orange-500">{t("nav.login", "Login")}</button>
                <button onClick={() => { onNavigate('/register'); setIsMobileMenuOpen(false); }} className="w-full py-4 orange-gradient text-white rounded-2xl font-black uppercase ltr:tracking-widest rtl:tracking-normal">{t("nav.joinNow", "Join Now")}</button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
