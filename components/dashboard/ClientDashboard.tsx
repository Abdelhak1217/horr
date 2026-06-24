
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Order, User, SavedTalent } from '../../types';

import { ViewDeliveryModal, ReviewModal } from './OrderActionModals';
import { NotificationPage } from '../NotificationPage';
import { Skeleton } from '../Skeleton';
import { ClientRequests } from './client/ClientRequests';
import { MyProjectsClient } from '../projects/MyProjectsClient';

interface ClientDashboardProps {
  activeMenu: string;
  orders?: Order[];
  onCancelOrder: (orderId: string) => void;
  onResolveCancellation: (order: Order) => void;
  user: User;
  onAcceptDelivery: (orderId: string) => void;
  onRequestRevision: (orderId: string, message: string) => void;
  onSubmitReview: (orderId: string, rating: number, comment: string) => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({
  activeMenu, // Currently kept as a prop string that the Layout passes based on URL parsing
  orders = [],
  onCancelOrder,
  onResolveCancellation,
  user,
  onAcceptDelivery,
  onRequestRevision,
  onSubmitReview
}) => {
  const { t } = useLanguage();
  const [deliveryViewOrder, setDeliveryViewOrder] = useState<Order | null>(null);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate network waterfall for premium loading feel
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [activeMenu]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'In Progress': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
      case 'Completed': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
      case 'Cancelled': return 'text-gray-500 bg-gray-200 dark:bg-gray-700';
      case 'Cancellation Requested': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
      case 'Disputed': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
      case 'Refunded': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
      case 'Delivered': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const translateStatus = (status: string) => {
    switch (status) {
      case 'In Progress': return t('freelancer.inProgress', 'In Progress');
      case 'Completed': return t('financial.completed', 'Completed');
      case 'Cancelled': return t('financial.cancelled', 'Cancelled');
      case 'Cancellation Requested': return t('client.cancelRequested', 'Cancellation Requested');
      case 'Disputed': return t('freelancer.disputed', 'Disputed');
      case 'Refunded': return t('freelancer.refunded', 'Refunded');
      case 'Delivered': return 'مسلّم';
      default: return status;
    }
  };

  const renderActionButtons = (order: Order) => {
    if (order.status === 'In Progress') {
      return (
        <div className="flex flex-col xl:flex-row gap-2">
          <Link
            to={`/dashboard/client?menu=messages`}
            className="text-center text-[10px] font-bold text-white bg-orange-600 hover:bg-orange-700 uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm transition-colors"
          >
            <i className="fas fa-comment-dots me-1"></i> {t('freelancer.message', 'Message')}
          </Link>
          <button
            onClick={() => onCancelOrder(order.id)}
            className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase tracking-widest border border-red-200 dark:border-red-900/40 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            إلغاء
          </button>
        </div>
      );
    }

    if (order.status === 'Cancellation Requested') {
      const isRequester = order.cancellationDetails?.requestedBy === user.id;
      if (isRequester) {
        return <span className="text-[10px] font-bold text-gray-400 italic">{t('client.orderPending', 'Order pending...')}</span>;
      } else {
        return (
          <button
            onClick={() => onResolveCancellation(order)}
            className="text-[10px] font-bold text-white bg-orange-500 hover:bg-orange-600 uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm animate-pulse"
          >
            {t('freelancer.resolveOrder', 'Resolve Order')}
          </button>
        );
      }
    }

    if (order.status === 'Delivered') {
      return (
        <div className="flex flex-col xl:flex-row gap-2">
          <button
            onClick={() => setDeliveryViewOrder(order)}
            className="text-[10px] font-bold text-white bg-blue-500 hover:bg-blue-600 uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm"
          >
            عرض التسليم
          </button>
          <Link
            to={`/dashboard/client?menu=messages`}
            className="text-center text-[10px] font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 uppercase tracking-widest px-3 py-1.5 rounded-lg transition-colors"
          >
            {t('freelancer.message', 'Message')}
          </Link>
        </div>
      );
    }

    if (order.status === 'Completed') {
      if (!order.reviewed) {
        return (
          <button
            onClick={() => setReviewOrder(order)}
            className="text-[10px] font-bold text-yellow-600 hover:text-yellow-700 uppercase tracking-widest border border-yellow-200 dark:border-yellow-900/30 px-3 py-1.5 rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/10 transition-colors"
          >
            <i className="fas fa-star me-1"></i> تقييم
          </button>
        );
      } else {
        return <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest"><i className="fas fa-check"></i>{t('client.reviewed', ' Reviewed')}</span>;
      }
    }

    return <span className="text-gray-300"><i className="fas fa-ellipsis-h"></i></span>;
  };

  // Saved Talent View
  if (activeMenu === 'saved') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('client.savedTalents', 'Saved Talents')}</h2>

        <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-darkCard rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 text-center">
          <div className="w-24 h-24 bg-gray-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-6 text-gray-300 dark:text-gray-700">
            <i className="fas fa-user-slash text-4xl"></i>
          </div>
          <h3 className="text-xl font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">{t('client.noSavedTalents', 'No saved talents')}</h3>
          <p className="text-gray-400 text-sm font-medium max-w-sm mb-8 leading-relaxed">{t('client.noSavedDesc', 'You haven\'t saved any freelancers yet. Find the right talent for your next project.')}</p>
          <Link
            to="/"
            className="px-8 py-4 orange-gradient text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-lg hover:shadow-orange-500/40 transition-all hover:-translate-y-1"
          >
            البحث عن المزيد
          </Link>
        </div>

      </div>
    );
  }

  // Notifications View
  if (activeMenu === 'notifications') {
    return <NotificationPage compact={true} />;
  }

  // Requests View
  if (activeMenu === 'requests') {
    return <ClientRequests user={user} />;
  }

  // Projects View
  if (activeMenu === 'projects') {
    return <MyProjectsClient userId={user.id} />;
  }

  // Orders View
  if (activeMenu === 'orders') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.orders', 'Orders')}ي</h2>
        <div className="bg-white dark:bg-darkCard rounded-[32px] overflow-x-auto shadow-sm border border-gray-100 dark:border-slate-800">
          <table className="w-full text-start">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-900/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-slate-800">
                <th className="px-8 py-5">{t('client.project', 'Project')}</th>
                <th className="px-8 py-5">{t('freelancer.studioTitle2', 'Studio')}</th>
                <th className="px-8 py-5">{t('client.budget', 'Budget')}</th>
                <th className="px-8 py-5">{t('settings.status', 'Status')}</th>
                <th className="px-8 py-5">{t('client.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {orders.length > 0 ? (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-8 py-6">
                      <div className="font-bold dark:text-white text-sm">{t(order.title, order.title)}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mt-1">{t('client.id', 'ID:')} {order.id}</div>
                    </td>
                    <td className="px-8 py-6 text-sm text-gray-500 font-medium">{t(order.partnerName, order.partnerName)}</td>
                    <td className="px-8 py-6 text-sm font-black dark:text-white">{order.currency === 'USD' ? '$' : ''}{order.price}{order.currency === 'DZD' ? ' DZD' : ''}</td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                        {translateStatus(order.status)}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {renderActionButtons(order)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-gray-400 font-medium">لم يتم العثور على أي {t('freelancer.orders', 'Orders')}.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modals */}
        {deliveryViewOrder && (
          <ViewDeliveryModal
            isOpen={!!deliveryViewOrder}
            order={deliveryViewOrder}
            onClose={() => setDeliveryViewOrder(null)}
            onAccept={(id) => { onAcceptDelivery(id); setDeliveryViewOrder(null); }}
            onRequestRevision={(id, msg) => { onRequestRevision(id, msg); setDeliveryViewOrder(null); }}
          />
        )}

        {reviewOrder && (
          <ReviewModal
            isOpen={!!reviewOrder}
            order={reviewOrder}
            onClose={() => setReviewOrder(null)}
            onSubmit={(id, rating, comment) => { onSubmitReview(id, rating, comment); setReviewOrder(null); }}
          />
        )}
      </div>
    );
  }

  // Default Overview
  if (isLoading) {
    return (
      <div className="space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div>
            <Skeleton className="w-96 h-10 mb-2" />
            <Skeleton className="w-64 h-5" />
          </div>
          <Skeleton className="w-40 h-14 rounded-2xl" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-6">
              <Skeleton variant="circular" className="w-16 h-16 shrink-0 rounded-2xl" />
              <div className="flex-grow">
                <Skeleton className="w-24 h-3 mb-2" />
                <Skeleton className="w-32 h-8" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {[1, 2].map(i => (
            <div key={i} className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-full">
              <div className="flex justify-between items-center mb-8">
                <Skeleton className="w-48 h-6" />
                <Skeleton className="w-20 h-8 rounded-xl" />
              </div>
              <div className="space-y-6">
                {[1, 2, 3].map(j => (
                  <div key={j} className="flex items-center gap-4 p-4 -mx-4">
                    <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                    <div className="flex-grow">
                      <Skeleton className="w-3/4 h-4 mb-2" />
                      <Skeleton className="w-1/2 h-3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-12"
    >
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight uppercase">{t('client.dashboardTitle1', 'Client ')}<span className="orange-gradient-text">{t('client.dashboardTitle2', 'Dashboard')}</span></h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">{t('client.dashboardDesc', 'Track your projects and manage your freelancers.')}</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black rounded-2xl shadow-xl uppercase tracking-widest text-xs transition-colors"
        >
          <i className="fas fa-plus me-2"></i> {t('client.postProject', 'Post a Project')}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-orange-100 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center text-2xl">
            <i className="fas fa-wallet"></i>
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">{t('financial.totalSpent', 'Total Spent')}</div>
            <div className="flex items-baseline gap-3">
              <div className="text-3xl font-black dark:text-white">${orders.filter(o => o.currency === 'USD').reduce((sum, order) => sum + order.price, 0).toLocaleString()} / {orders.filter(o => o.currency === 'DZD').reduce((sum, order) => sum + order.price, 0).toLocaleString()} DZD</div>
              <span className="text-[10px] font-black text-green-500 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">+12%</span>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center text-2xl">
            <i className="fas fa-box-open"></i>
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">{t('client.activeProjects', 'Active Projects')}</div>
            <div className="text-3xl font-black dark:text-white">{orders.filter(o => o.status === 'In Progress').length}</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-600 to-amber-500 p-8 rounded-[32px] shadow-lg flex flex-col justify-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full mix-blend-overlay blur-2xl"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <div className="text-[10px] font-black uppercase text-orange-200 tracking-widest mb-1">{t('client.profileCompletion', 'Profile Completion')}</div>
              <div className="text-3xl font-black">80%</div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-orange-400 flex items-center justify-center text-xl">
              <i className="fas fa-check"></i>
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-sm text-orange-100 font-medium mb-3">{t('client.addPaymentMethodDesc', 'Add a payment method to reach 100% and enable instant hiring.')}</p>
            <div className="w-full h-2 bg-orange-900/50 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full w-4/5"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('client.activeProjects', 'Active Projects')}</h3>
            <button className="text-[10px] font-black text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors">{t('financial.viewAll', 'View All')}</button>
          </div>
          <div className="flex-grow space-y-6">
            {orders.filter(o => o.status === 'In Progress').slice(0, 3).map(order => (
              <div key={order.id} className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-900/50 p-4 -mx-4 rounded-2xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/20 rounded-xl flex items-center justify-center text-orange-600 text-lg group-hover:bg-orange-600 group-hover:text-white transition-colors shadow-sm">
                    <i className="fas fa-laptop-code"></i>
                  </div>
                  <div>
                    <h4 className="font-bold dark:text-white text-sm group-hover:text-orange-600 transition-colors">{t(order.title, order.title)}</h4>
                    <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">{t('client.deliveryDate', 'Delivery Date:')} {order.dueDate ? t(order.dueDate, order.dueDate) : ''}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold dark:text-white mb-1 whitespace-nowrap">{t('client.progress', 'Progress:')} {order.progress}%</div>
                    <div className="w-24 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 rounded-full" style={{ width: `${order.progress}%` }}></div>
                    </div>
                  </div>
                  <i className="fas fa-chevron-right text-gray-300 group-hover:text-orange-600 transition-colors text-xs ms-2 rtl:rotate-180"></i>
                </div>
              </div>
            ))}
            {orders.filter(o => o.status === 'In Progress').length === 0 && (
              <div className="text-center py-6 text-gray-400 text-sm font-medium">{t('client.noActiveProjects', 'No active projects currently. Time to hire!')}</div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('client.savedTalents', 'Saved Talents')}</h3>
            <Link to="/" className="text-[10px] font-black text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">{t('client.findMore', 'Find More')}</Link>
          </div>
          <div className="flex-grow flex flex-col items-center justify-center text-center py-6">
            <div className="w-16 h-16 bg-gray-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-4 text-gray-300 dark:text-gray-700">
              <i className="fas fa-user-slash text-2xl"></i>
            </div>
            <p className="text-gray-400 text-sm font-medium">{t('client.noSavedYet', 'No saved talents yet.')}</p>
          </div>
        </div>
      </div>
    </motion.div >
  );
};
