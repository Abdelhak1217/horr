
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getOrdersForUser } from '../../services/orders';
import { GigCreationForm } from './GigCreationForm';
import { Gig, User, Order } from '../../types';
import { DeliveryModal } from './OrderActionModals';
import { NotificationPage } from '../NotificationPage';
import { Skeleton } from '../Skeleton';
import { FreelancerRequests } from './freelancer/FreelancerRequests';
import { PortfolioUpload } from './freelancer/PortfolioUpload';
import { MyProposalsFreelancer } from '../projects/MyProposalsFreelancer';

interface FreelancerDashboardProps {
  user: User;
  activeMenu: string;
  freelancerGigs?: Gig[];
  onGigCreated: (gig: Gig) => void;
  onGigUpdated: (gig: Gig) => void;
  onGigDeleted: (gigId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onResolveCancellation: (order: Order) => void;
  onDeliverOrder: (orderId: string, message: string, files: File[]) => void;
}

// Simple SVG Line Chart Component for Analytics
const AnalyticsChart = ({ color = '#F97316' }: { color?: string }) => {
  const data = [120, 190, 150, 240, 200, 310, 280];
  const max = Math.max(...data);
  const height = 150;
  const width = 500;

  const points = data.map((d, i) => `${(i * width) / (data.length - 1)},${height - (d / max) * height}`).join(' ');
  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className="w-full h-[180px] mt-6 relative group">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPoints} fill={`url(#grad-${color})`} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          className="drop-shadow-lg"
        />
        {data.map((d, i) => (
          <circle
            key={i}
            cx={(i * width) / (data.length - 1)}
            cy={height - (d / max) * height}
            r="4"
            fill="white"
            stroke={color}
            strokeWidth="2"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          />
        ))}
      </svg>
      <div className="flex justify-between mt-4 text-[9px] font-black text-gray-400 uppercase tracking-widest">
        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
      </div>
    </div>
  );
};

export const FreelancerDashboard: React.FC<FreelancerDashboardProps> = ({
  user,
  activeMenu,
  freelancerGigs = [],
  onGigCreated,
  onGigUpdated,
  onGigDeleted,
  onCancelOrder,
  onResolveCancellation,
  onDeliverOrder
}) => {
  const { t } = useLanguage();
  const [isCreatingGig, setIsCreatingGig] = useState(false);
  const [gigToEdit, setGigToEdit] = useState<Gig | null>(null);
  const [deliveryOrder, setDeliveryOrder] = useState<Order | null>(null);

  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate network waterfall for premium loading feel
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [activeMenu]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const myOrders = await getOrdersForUser(user.id, 'seller');
        setActiveOrders(myOrders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      }
    };
    fetchOrders();
  }, [user.id, activeMenu]);

  const handleGigCreated = (newGig: Gig) => {
    onGigCreated(newGig);
    setIsCreatingGig(false);
  };

  const handleGigUpdatedLocal = (updatedGig: Gig) => {
    onGigUpdated(updatedGig);
    setGigToEdit(null);
  };

  const handleDeleteGig = (gigId: string) => {
    if (confirm(t('freelancer.confirmDeleteGig', 'Are you sure you want to permanently delete this gig?'))) {
      onGigDeleted(gigId);
    }
  };

  const handleDeliverySubmit = (orderId: string, message: string, files: File[]) => {
    onDeliverOrder(orderId, message, files);
    setDeliveryOrder(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Late': return 'bg-red-100 text-red-600';
      case 'Cancellation Requested': return 'bg-orange-100 text-orange-600';
      case 'Cancelled': return 'bg-gray-200 text-gray-500';
      case 'Refunded': return 'bg-blue-100 text-blue-600';
      case 'Disputed': return 'bg-red-500 text-white';
      case 'Delivered': return 'bg-blue-100 text-blue-600';
      case 'Completed': return 'bg-green-100 text-green-600';
      default: return 'bg-orange-100 text-orange-600';
    }
  };

  const getStatusTranslation = (status: string) => {
    switch (status) {
      case 'Late': return t('freelancer.late', 'Late');
      case 'Cancellation Requested': return t('freelancer.cancelRequested', 'Cancellation Requested');
      case 'Cancelled': return t('financial.cancelled', 'Cancelled');
      case 'Refunded': return t('freelancer.refunded', 'Refunded');
      case 'Disputed': return t('freelancer.disputed', 'Disputed');
      case 'Delivered': return t('freelancer.delivered', 'Delivered');
      case 'Completed': return t('financial.completed', 'Completed');
      case 'In Progress': return t('freelancer.inProgress', 'In Progress');
      default: return status;
    }
  };

  if (isCreatingGig || gigToEdit) {
    return (
      <GigCreationForm
        user={user}
        onClose={() => { setIsCreatingGig(false); setGigToEdit(null); }}
        onSuccess={isCreatingGig ? handleGigCreated : handleGigUpdatedLocal}
        initialGig={gigToEdit || undefined}
      />
    );
  }

  // Analytics View
  if (activeMenu === 'analytics') {
    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.performanceAnalytics', 'Performance Analytics')}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-black dark:text-white">{t('freelancer.profileVisits', 'Profile Visits')}</h3>
              <span className="text-2xl font-black text-orange-600">0</span>
            </div>
            <AnalyticsChart color="#F97316" />
          </div>
          <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-black dark:text-white">{t('freelancer.gigImpressions', 'Gig Impressions')}</h3>
              <span className="text-2xl font-black text-blue-500">0</span>
            </div>
            <AnalyticsChart color="#3B82F6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkCard p-10 rounded-[40px] border border-gray-100 dark:border-slate-800">
          <h3 className="text-xl font-black dark:text-white mb-8">{t('freelancer.conversionMetrics', 'Conversion Metrics')}</h3>
          <div className="space-y-8">
            {[
              { label: t('freelancer.inboxResponseRate', 'Inbox Response Rate'), val: '0%', bar: 0, color: 'bg-green-500' },
              { label: t('freelancer.orderCompletionRate', 'Order Completion Rate'), val: '0%', bar: 0, color: 'bg-blue-500' },
              { label: t('freelancer.onTimeDelivery', 'On-Time Delivery'), val: '0%', bar: 0, color: 'bg-orange-600' },
              { label: t('freelancer.positiveRating', 'Positive Rating'), val: '0.0', bar: 0, color: 'bg-yellow-400' }
            ].map((metric, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">
                  <span>{metric.label}</span>
                  <span className="text-gray-900 dark:text-white">{metric.val}</span>
                </div>
                <div className="h-3 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${metric.color} rounded-full transition-all duration-1000`} style={{ width: `${metric.bar}%` }}></div>
                </div>
              </div>
            ))}
          </div>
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
    return <FreelancerRequests user={user} />;
  }

  // Portfolio View
  if (activeMenu === 'portfolio') {
    return <PortfolioUpload user={user} />;
  }

  // Proposals View
  if (activeMenu === 'proposals') {
    return <MyProposalsFreelancer userId={user.id} />;
  }

  // Orders View
  if (activeMenu === 'orders') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.pendingDelivery', 'Orders Pending Delivery')}</h2>
        <div className="grid grid-cols-1 gap-6">
          {activeOrders.map(order => (
            <div key={order.id} className="bg-white dark:bg-darkCard p-8 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusBadge(order.status)}`}>
                    {getStatusTranslation(order.status)}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{t('freelancer.id', 'ID:')} {order.id}</span>
                </div>
                <h3 className="text-lg font-black dark:text-white mb-1">{t(order.title, order.title)}</h3>
                <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                  <span><i className="fas fa-user me-1"></i> {t(order.partnerName, order.partnerName)}</span>
                  <span><i className="fas fa-calendar me-1"></i> {t('freelancer.dueDate', 'Due Date:')} {order.dueDate ? t(order.dueDate, order.dueDate) : ''}</span>
                  <span className="text-green-600 font-black">{order.currency === 'USD' ? '$' : ''}{order.price}{order.currency === 'DZD' ? ' DZD' : ''}</span>
                </div>
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                {order.status === 'In Progress' && (
                  <>
                    <Link
                      to={`/dashboard/freelancer?menu=messages`}
                      className="flex-1 md:flex-none px-6 py-3 border-2 border-gray-200 dark:border-slate-700 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center"
                    >
                      <i className="fas fa-comment-dots me-2"></i> {t('freelancer.message', 'Message')}
                    </Link>
                    <button
                      onClick={() => onCancelOrder(order.id)}
                      className="flex-1 md:flex-none px-6 py-3 border-2 border-red-100 dark:border-red-900/30 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={() => setDeliveryOrder(order)}
                      className="flex-1 md:flex-none px-8 py-3 orange-gradient text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg hover:scale-105 transition-all"
                    >
                      <i className="fas fa-box-open me-2"></i> {t('freelancer.deliverWork', 'Deliver Work')}
                    </button>
                  </>
                )}
                {order.status === 'Cancellation Requested' && (
                  <button
                    onClick={() => onResolveCancellation(order)}
                    className="flex-1 md:flex-none px-8 py-3 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg animate-pulse"
                  >
                    {t('freelancer.resolveOrder', 'Resolve Order')}
                  </button>
                )}
                {order.status === 'Delivered' && (
                  <button
                    onClick={() => setDeliveryOrder(order)}
                    className="flex-1 md:flex-none px-8 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 border border-blue-100 dark:border-blue-900/50 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all"
                  >
                    {t('freelancer.viewDelivery', 'View Delivery')}
                  </button>
                )}
                {order.status === 'Completed' && (
                  <button className="flex-1 md:flex-none px-8 py-3 bg-gray-100 dark:bg-slate-800 text-gray-400 font-black rounded-xl text-[10px] uppercase tracking-widest cursor-default">
                    {t('freelancer.archived', 'Archived')}
                  </button>
                )}
              </div>
            </div>
          ))}
          {activeOrders.length === 0 && (
            <div className="text-center py-24 bg-gray-50 dark:bg-slate-900/20 rounded-[40px] border-2 border-dashed border-gray-200 dark:border-slate-800">
              <i className="fas fa-box-open text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">{t('freelancer.noPendingOrders', 'No pending orders')}</p>
            </div>
          )}
        </div>

        {/* Modal for Orders View */}
        {deliveryOrder && (
          <DeliveryModal
            isOpen={!!deliveryOrder}
            order={deliveryOrder}
            onClose={() => setDeliveryOrder(null)}
            onSubmit={handleDeliverySubmit}
          />
        )}
      </div>
    );
  }

  if (activeMenu === 'gigs') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.myGigs', 'My Gigs')}</h2>
          <button
            onClick={() => setIsCreatingGig(true)}
            className="px-6 py-3 orange-gradient text-white font-black rounded-xl shadow-lg uppercase tracking-widest text-[10px] hover:scale-105 transition-all"
          >
            <i className="fas fa-plus me-2"></i> {t('freelancer.createNewGig', 'Create New Gig')}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6">
          {freelancerGigs.map(gig => (
            <div key={gig.id} className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col md:flex-row gap-6 group hover:border-orange-200 transition-all">
              <div className="w-full md:w-48 h-32 rounded-2xl overflow-hidden shrink-0">
                <img src={gig.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
              </div>
              <div className="flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-2">{t(gig.title, gig.title)}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => setGigToEdit(gig)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 flex items-center justify-center transition-all"><i className="fas fa-edit"></i></button>
                      <button onClick={() => handleDeleteGig(gig.id)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-red-500 flex items-center justify-center transition-all"><i className="fas fa-trash"></i></button>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs font-medium text-gray-500">
                    <span className="flex items-center gap-1"><i className="fas fa-eye text-orange-400 text-xs"></i> {gig.views} {t('freelancer.views', 'Views')}</span>
                    <span className="flex items-center gap-1"><i className="fas fa-shopping-cart text-orange-400 text-xs"></i> {gig.orders} {t('freelancer.orders', 'Orders')}</span>
                    <span className="flex items-center gap-1"><i className="fas fa-star text-yellow-400 text-xs"></i> {gig.seller.rating}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-50 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-lg font-black dark:text-white">${gig.priceUSD} / {gig.priceDZD} DZD</span>
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 text-[9px] font-black uppercase rounded-lg">{t('freelancer.active', 'Active')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // DEFAULT HOME VIEW (Overview)
  if (isLoading) {
    return (
      <div className="space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <Skeleton className="w-96 h-10 mb-2" />
            <Skeleton className="w-80 h-5" />
          </div>
          <Skeleton className="w-32 h-8 rounded-full" />
        </div>

        {/* Profile Completion Skeleton */}
        <Skeleton className="w-full h-48 rounded-[32px]" />

        {/* 4 Metric Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-4">
                <Skeleton className="w-12 h-12 rounded-xl" />
                <Skeleton className="w-10 h-5 rounded-lg" />
              </div>
              <Skeleton className="w-24 h-8 mb-2" />
              <Skeleton className="w-20 h-3" />
            </div>
          ))}
        </div>

        {/* Analytics & Orders Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <Skeleton className="w-48 h-6" />
              <Skeleton className="w-24 h-6 rounded-lg" />
            </div>
            <Skeleton className="w-full h-[180px] rounded-xl" />
          </div>

          <div className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-full">
            <div className="flex justify-between items-center mb-8">
              <Skeleton className="w-40 h-6" />
              <Skeleton className="w-16 h-5 rounded-lg" />
            </div>
            <div className="flex-grow space-y-6">
              {[1, 2, 3].map(j => (
                <div key={j} className="flex flex-col gap-4 p-4 -mx-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
                    <div className="flex-grow">
                      <Skeleton className="w-3/4 h-4 mb-2" />
                      <Skeleton className="w-1/2 h-3" />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-1 pl-16">
                    <Skeleton className="flex-1 h-8 rounded-lg" />
                    <Skeleton className="w-12 h-8 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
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
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight uppercase">{t('freelancer.studioTitle1', 'Freelancer ')}<span className="orange-gradient-text">{t('freelancer.studioTitle2', 'Studio')}</span></h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">{t('freelancer.studioDesc', 'Analyze your professional performance.')}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-full text-xs font-bold shadow-sm">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          {t('freelancer.onlineAvailable', 'Online and Available')}
        </div>
      </div>

      {/* Profile Completion Widget */}
      <div className="bg-orange-900 border border-orange-700/50 p-6 md:p-8 rounded-[32px] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative z-10 flex-grow">
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-white/20 text-white text-[10px] font-black uppercase rounded-lg tracking-widest">{t('freelancer.start', 'Start')}</span>
            <span className="text-orange-200 text-sm font-bold">{t('freelancer.profile60', '60% Complete')}</span>
          </div>
          <h3 className="text-2xl font-black text-white mb-2">أكمل ملفك الشخصي للحصول على المزيد من ال{t('freelancer.orders', 'Orders')}</h3>
          <p className="text-orange-200 text-sm max-w-xl">{t('freelancer.completeProfileDesc', 'Freelancers with complete profiles are 4x more likely to be hired. Add your work and verify your identity to unlock premium badges.')}</p>
        </div>
        <div className="relative z-10 shrink-0 w-full md:w-auto flex flex-col gap-3">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full md:w-auto px-8 py-4 bg-white text-orange-900 font-black rounded-xl text-xs uppercase tracking-widest shadow-xl">{t('freelancer.completeProfileBtn', 'Complete Profile')}</motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full md:w-auto px-8 py-3 bg-transparent text-orange-200 hover:text-white font-bold rounded-xl text-xs transition-colors">{t('freelancer.ignore', 'Dismiss')}</motion.button>
        </div>
        <div className="absolute top-0 end-0 w-64 h-64 bg-orange-500 opacity-20 -me-20 -mt-20 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl text-orange-600"><i className="fas fa-wallet text-xl"></i></div>
            <span className="text-[10px] font-black text-green-500 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">+14%</span>
          </div>
          <div className="text-2xl font-black dark:text-white">$4,250.00</div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('financial.totalEarnings', 'Total Earnings')}</div>
        </div>

        <div className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-xl text-orange-600"><i className="fas fa-briefcase text-xl"></i></div>
            <span className="text-[10px] font-black text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg">Live</span>
          </div>
          <div className="text-2xl font-black dark:text-white">{freelancerGigs.length}</div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('freelancer.activeGigs', 'Active Gigs')}</div>
        </div>

        <div className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600"><i className="fas fa-box-open text-xl"></i></div>
          </div>
          <div className="text-2xl font-black dark:text-white">{activeOrders.length}</div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('freelancer.pendingDelivery', 'Orders Pending Delivery')}</div>
        </div>

        <div className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl text-orange-600"><i className="fas fa-eye text-xl"></i></div>
            <span className="text-[10px] font-black text-green-500 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">+22%</span>
          </div>
          <div className="text-2xl font-black dark:text-white">1,402</div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('freelancer.profileVisits', 'Profile Visits')}</div>
        </div>

        <div className="bg-white dark:bg-darkCard p-6 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-xl text-pink-600"><i className="fas fa-reply text-xl"></i></div>
          </div>
          <div className="text-2xl font-black dark:text-white">0%</div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('freelancer.responseRate', 'Response Rate')}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.earningsTrend', 'Earnings Trend')}</h3>
            <select className="bg-gray-50 dark:bg-slate-900 border-none text-[10px] font-black uppercase rounded-lg px-3 py-2 outline-none">
              <option>{t('freelancer.thisWeek', 'This Week')}</option>
              <option>{t('freelancer.thisMonth', 'This Month')}</option>
            </select>
          </div>
          <AnalyticsChart />
        </div>

        <div className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-full">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('freelancer.pendingDelivery', 'Orders Pending Delivery')}</h3>
            <span className="bg-red-100 dark:bg-red-900/20 text-red-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{activeOrders.length} {t('freelancer.urgent', 'Urgent')}</span>
          </div>
          <div className="flex-grow space-y-6">
            {activeOrders.slice(0, 3).map((order, idx) => (
              <div key={idx} className="flex flex-col gap-4 group p-4 -mx-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-900/50 transition-colors">
                <div className="flex items-center gap-4 cursor-pointer">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center font-black text-lg group-hover:bg-orange-600 group-hover:text-white transition-all shadow-sm">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-bold dark:text-white truncate text-sm group-hover:text-orange-600 transition-colors">{t(order.title, order.title)}</h4>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-0.5">{t('freelancer.dueDate', 'Due Date:')} {order.dueDate ? t(order.dueDate, order.dueDate) : ''} • {t(order.partnerName, order.partnerName)}</p>
                  </div>
                </div>
                <div className="flex gap-3 mt-1 ps-16">
                  <button onClick={() => setDeliveryOrder(order)} className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-md transition-colors">{t('freelancer.deliverNow', 'Deliver Now')}</button>
                  <Link to={`/dashboard/freelancer?menu=messages`} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-500 hover:text-gray-900 dark:hover:text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors flex items-center justify-center"><i className="fas fa-comment"></i></Link>
                </div>
              </div>
            ))}
            {activeOrders.length === 0 && <p className="text-gray-400 text-sm font-medium text-center py-6">{t('freelancer.allDone', 'You are all caught up. Great job!')}</p>}
          </div>
          <button className="w-full mt-6 py-4 border-2 border-orange-500/20 text-orange-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 hover:text-white transition-all shadow-sm">
            عرض جميع ال{t('freelancer.orders', 'Orders')}
          </button>
        </div>
      </div>

      {/* Modals */}
      {deliveryOrder && (
        <DeliveryModal
          isOpen={!!deliveryOrder}
          order={deliveryOrder}
          onClose={() => setDeliveryOrder(null)}
          onSubmit={handleDeliverySubmit}
        />
      )}
    </motion.div>
  );
};
