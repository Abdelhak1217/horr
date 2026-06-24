import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TrustedBy } from './components/TrustedBy';
import { ServicesGrid } from './components/ServicesGrid';
import { WhyChooseUs } from './components/WhyChooseUs';
import { LiveStats } from './components/LiveStats';
import { Testimonials } from './components/Testimonials';
import { HorrAssistant } from './components/HorrAssistant';
import { Footer } from './components/Footer';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { PasswordResetPage } from './components/auth/PasswordResetPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { ServiceDetail } from './components/ServiceDetail';
import { SearchPage } from './components/search/SearchPage';
import { NotificationPage } from './components/NotificationPage';
import { CheckoutPage } from './components/checkout/CheckoutPage';
import { FreelancerDirectory } from './components/freelancers/FreelancerDirectory';
import { FreelancerProfile } from './components/freelancers/FreelancerProfile';
import { ProjectsBoard } from './components/projects/ProjectsBoard';
import { PostProjectForm } from './components/projects/PostProjectForm';
import { ProjectDetail } from './components/projects/ProjectDetail';
import { User, ViewType, UserRole, AppNotification, NotificationType, Gig, CartItem, Order, SupportTicket, Delivery } from './types';
import { SEARCH_RESULT_GIGS, POPULAR_SERVICES } from './constants';
import { RequestCancellationModal, CancellationResolutionModal, DisputeModal } from './components/dashboard/CancellationModals';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import { getGigs, createGig, updateGig, deleteGig } from './services/gigs';
import { getOrdersForUser, createOrder } from './services/orders';

const App: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [searchQuery, setSearchQuery] = useState('');
  const { user, signOut, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  // Initialize Gigs
  const [allGigs, setAllGigs] = useState<Gig[]>([]);

  // Cancellation Modal States
  const [cancelModalOrder, setCancelModalOrder] = useState<Order | null>(null);
  const [resolveModalOrder, setResolveModalOrder] = useState<Order | null>(null);
  const [disputeModalOrder, setDisputeModalOrder] = useState<Order | null>(null);


  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const gigs = await getGigs();
        setAllGigs(gigs.length > 0 ? gigs : []); // Prevent mock fallback
      } catch (err) {
        console.error("Failed to load catalog", err);
        setAllGigs([]); // fallback to empty to avoid UUID crashes
      }
    };
    fetchCatalog();
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error('Logout failed:', e);
    } finally {
      localStorage.removeItem('conversations');
      localStorage.removeItem('horr_orders');
      localStorage.removeItem('horr_notifications');
      navigate('/login');
      setCart([]);
      alert("تم تسجيل الخروج بنجاح");
    }
  };

  const toggleRole = () => {
    alert('يتم إدارة تبديل الأدوار عبر إعدادات الملف الشخصي في الإصدار الثاني.');
  };

  const updateBalance = (amount: number) => {
    console.log('Balance update disabled for security in DB tier.');
  };

  const handleServiceClick = (id: string) => {
    const gig = allGigs.find(g => g.id === id);
    if (gig) {
      navigate(`/gig/${id}`);
    } else {
      const category = POPULAR_SERVICES.find(s => s.id === id)?.title;
      if (category) {
        handleSearch(category);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigate('/browse');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart Functions
  const handleAddToCart = (item: CartItem) => {
    setCart(prev => [...prev, item]);
    navigate('/checkout');
    window.scrollTo(0, 0);
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckoutComplete = async (newOrders: Order[], totalCost: number) => {
    // Enrich order with IDs and add to orders
    const enrichedOrders = [];

    for (const order of newOrders) {
      const bId = user?.id || 'guest';
      const sId = order.sellerId || 'usr-999';

      try {
        const savedOrder = await createOrder(
          order.gigId || `GIG-${Date.now()}`,
          bId,
          sId,
          order.title,
          order.price,
          order.currency,
          order.dueDate
        );
        enrichedOrders.push(savedOrder);
      } catch (err) {
        console.error("Failed to create order in DB, falling back to local:", err);
        enrichedOrders.push({
          ...order,
          buyerId: bId,
          sellerId: sId,
          partnerId: order.partnerId || 'usr-999'
        });
      }
    }

    setCart([]);

    // Deduct Balance
    if (user) {
      const newBalance = (user.balance || 0) - totalCost;
      // Ensure balance doesn't go negative if checking logic failed (safety net)
      const finalBalance = Math.max(0, newBalance);
      updateBalance(finalBalance);
    }
  };

  const handleGigCreated = async (newGig: Gig) => {
    try {
      const savedGig = await createGig(newGig);
      setAllGigs(prev => [savedGig, ...prev]);
    } catch (err) {
      console.error("Failed to create gig:", err);
      alert(t("app.gigCreateFailed", "Failed to create service. Please try again."));
    }
  };

  const handleGigUpdated = async (updatedGig: Gig) => {
    try {
      await updateGig(updatedGig.id, updatedGig);
      setAllGigs(prev => prev.map(g => g.id === updatedGig.id ? updatedGig : g));
    } catch (err) {
      console.error("Failed to update gig:", err);
      alert(t("app.gigUpdateFailed", "Failed to update service. Please try again."));
    }
  };

  const handleGigDeleted = async (gigId: string) => {
    try {
      await deleteGig(gigId);
      setAllGigs(prev => prev.filter(g => g.id !== gigId));
    } catch (err) {
      console.error("Failed to delete gig:", err);
      alert(t("app.gigDeleteFailed", "Failed to delete service. Please try again."));
    }
  };



  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darkBg">
        <div className="flex flex-col items-center">
          <i className="fas fa-spinner fa-spin text-4xl text-orange-600 mb-4"></i>
          <p className="text-gray-500 font-medium">{t("app.loading", "Loading...")}</p>
        </div>
      </div>
    );
  }

  const isDashboardOrAuth = location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/reset-password');

  return (
    <div className="min-h-screen flex flex-col selection:bg-orange-200 dark:selection:bg-orange-900 bg-white dark:bg-darkBg transition-colors duration-500">
      {!isDashboardOrAuth && (
        <Navbar
          isScrolled={isScrolled || location.pathname !== '/'}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          onNavigate={navigate}
          onSearch={handleSearch}
          user={user}
          cartItemCount={cart.length}
        />
      )}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={
            <>
              <Hero onSearch={handleSearch} onBrowseAll={() => navigate('/browse')} />
              <TrustedBy />
              <div className="max-w-7xl mx-auto px-4 py-24">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                  <div>
                    <h2 className="text-4xl font-black text-gray-900 dark:text-white">{t("services.popularTitle", "Popular Services")}</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">{t("services.popularSubtitle", "Discover the best talents on Horr.")}</p>
                  </div>
                  <button
                    onClick={() => navigate('/browse')}
                    className="text-orange-600 font-bold uppercase tracking-widest text-sm hover:-translate-x-2 transition-transform"
                  >
                    {t("services.exploreMore", "Explore More")} <i className="fas fa-arrow-right ms-2 rtl:rotate-180"></i>
                  </button>
                </div>
                <ServicesGrid onServiceSelect={handleServiceClick} />
              </div>
              <WhyChooseUs />
              <Testimonials />
              <LiveStats />
              <Footer />
            </>
          } />
          <Route path="/login" element={<LoginPage onNavigate={navigate} />} />
          <Route path="/register" element={<RegisterPage onNavigate={navigate} />} />
          <Route path="/reset-password" element={<PasswordResetPage onNavigate={navigate} />} />
          <Route path="/gig/:id" element={
            <ServiceDetail
              onBack={() => navigate(-1)}
              user={user}
              onLoginRequest={() => navigate('/login')}
              onEdit={(gig) => {
                // In a real app this would store the gig ID in a state management store or dashboard URL param
                navigate('/dashboard');
              }}
              onDelete={(id) => {
                const updatedGigs = allGigs.filter(g => g.id !== id);
                setAllGigs(updatedGigs);
                alert('تم حذف الخدمة بنجاح.');
                navigate('/browse');
              }}
              allGigs={allGigs}
              onServiceSelect={(id) => navigate(`/gig/${id}`)}
              onAddToCart={handleAddToCart}
            />
          } />
          <Route path="/browse" element={
            <SearchPage
              initialQuery={searchQuery}
              onServiceSelect={handleServiceClick}
              onBack={() => navigate('/')}
              allGigs={allGigs}
            />
          } />
          <Route path="/freelancers" element={<FreelancerDirectory />} />
          <Route path="/freelancer/:id" element={<FreelancerProfile />} />
          <Route path="/projects" element={<ProjectsBoard />} />
          <Route path="/projects/new" element={<PostProjectForm />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/notifications" element={
            <NotificationPage />
          } />
          <Route path="/checkout" element={
            <CheckoutPage
              cart={cart}
              user={user}
              onRemoveItem={handleRemoveFromCart}
              onCheckout={handleCheckoutComplete}
              onLoginRequest={() => navigate('/login')}
              onNavigate={navigate}
            />
          } />
          <Route path="/dashboard/*" element={user ? (
            <Routes>
              {/* Default redirects to role-specific dashboard home */}
              <Route path="/" element={<Navigate to={`/dashboard/${user.role}/home`} replace />} />
              <Route path="/client/*" element={<Navigate to={`/dashboard/${user.role}/home`} replace />} />
              <Route path="/freelancer/*" element={<Navigate to={`/dashboard/${user.role}/home`} replace />} />
              <Route path="/client/:menu" element={
                user.role === 'client' ? (
                  <DashboardLayout
                    user={user}
                    onLogout={handleLogout}
                    onToggleRole={toggleRole}
                    onExit={() => navigate('/')}
                    freelancerGigs={allGigs.filter(g => g.creatorId === user?.id)}
                    onGigCreated={handleGigCreated}
                    onGigUpdated={handleGigUpdated}
                    onGigDeleted={handleGigDeleted}
                    onUpdateBalance={updateBalance}
                  />
                ) : <Navigate to="/dashboard/freelancer/home" replace />
              } />
              <Route path="/freelancer/:menu" element={
                user.role === 'freelancer' ? (
                  <DashboardLayout
                    user={user}
                    onLogout={handleLogout}
                    onToggleRole={toggleRole}
                    onExit={() => navigate('/')}
                    freelancerGigs={allGigs.filter(g => g.creatorId === user?.id)}
                    onGigCreated={handleGigCreated}
                    onGigUpdated={handleGigUpdated}
                    onGigDeleted={handleGigDeleted}
                    onUpdateBalance={updateBalance}
                  />
                ) : <Navigate to="/dashboard/client/home" replace />
              } />
            </Routes>
          ) : <LoginPage onNavigate={navigate} />} />
          <Route path="*" element={
            <div className="min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase mb-4 tracking-tight">404 - الصفحة غير موجودة</h2>
              <p className="text-gray-500 mb-8 max-w-sm text-center">الصفحة التي تبحث عنها غير موجودة.</p>
              <button
                onClick={() => navigate('/')}
                className="px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-2xl shadow-xl transition-all uppercase tracking-widest text-sm"
              >
                العودة إلى الرئيسية
              </button>
            </div>
          } />
        </Routes>
      </main>
      {location.pathname === '/' && <HorrAssistant />}

    </div>
  );
};

export default App;
