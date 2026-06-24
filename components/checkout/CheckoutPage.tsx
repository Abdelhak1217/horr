import React, { useState, useEffect } from 'react';
import { CartItem, Order, User, ViewType } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface CheckoutPageProps {
   cart: CartItem[];
   user: User | null;
   onRemoveItem: (id: string) => void;
   onCheckout: (orders: Order[], totalAmount: number) => void;
   onLoginRequest: () => void;
   onNavigate: (view: ViewType) => void;
}

type CheckoutStep = 'cart' | 'payment' | 'success';

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
   cart,
   user,
   onRemoveItem,
   onCheckout,
   onLoginRequest,
   onNavigate
}) => {
   const { t, language } = useLanguage();
   const [step, setStep] = useState<CheckoutStep>('cart');
   const [paymentCurrency, setPaymentCurrency] = useState<'USD' | 'DZD'>('USD');
   const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'paypal' | 'baridimob'>('wallet');
   const [isProcessing, setIsProcessing] = useState(false);
   const [errorMsg, setErrorMsg] = useState<string | null>(null);

   const subtotal = cart.reduce((sum, item) => sum + (paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD), 0);
   const serviceFee = subtotal * 0.05; // 5% fee
   const total = subtotal + serviceFee;

   const sym = paymentCurrency === 'USD' ? '$' : '';
   const sfx = paymentCurrency === 'DZD' ? ' DZD' : '';

   // Reset payment method if changing currency
   useEffect(() => {
      if (paymentCurrency === 'DZD' && (paymentMethod === 'paypal' || paymentMethod === 'card')) {
          setPaymentMethod('wallet'); 
      }
      if (paymentCurrency === 'USD' && paymentMethod === 'baridimob') {
          setPaymentMethod('wallet');
      }
   }, [paymentCurrency]);

   const handlePayment = async () => {
      if (!user) {
         onLoginRequest();
         return;
      }

      setErrorMsg(null);

      // Balance Deduction Logic
      if (paymentMethod === 'wallet') {
         const currentBalance = paymentCurrency === 'USD' ? (user.balanceUSD || 0) : (user.balanceDZD || 0);
         if (currentBalance < total) {
            setErrorMsg(
               t("checkout.insufficientBalance", "Insufficient balance. You need an additional {amount}.")
               .replace('{amount}', `${sym}${(total - currentBalance).toFixed(2)}${sfx}`)
            );
            return;
         }
      }

      setIsProcessing(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsProcessing(false);

      const ordersToCreate: Order[] = cart.map(item => ({
         id: `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
         title: item.title,
         partnerName: item.sellerName,
         price: paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD,
         currency: paymentCurrency,
         status: 'In Progress',
         dueDate: new Date(Date.now() + item.deliveryTime * 24 * 60 * 60 * 1000).toLocaleDateString(),
         buyerId: user.id,
         sellerId: item.sellerId,
         partnerId: item.sellerId,
         gigId: item.gigId
      }));

      onCheckout(ordersToCreate, total);
      setStep('success');
   };

   const addDummyFunds = () => {
      alert(t("checkout.addFundsAlert", "To add funds, please go to your Dashboard > Earnings/Payments section."));
   };

   if (cart.length === 0 && step !== 'success') {
      return (
         <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
            <div className="text-center bg-white dark:bg-darkCard p-16 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 animate-in zoom-in duration-500">
               <div className="w-24 h-24 bg-gray-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                  <i className="fas fa-shopping-cart text-4xl"></i>
               </div>
               <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-4">{t("checkout.emptyTitle", "Your Cart is Empty")}</h2>
               <p className="text-gray-500 dark:text-gray-400 font-medium mb-10">{t("checkout.emptyDesc", "Explore our marketplace to find the perfect talent.")}</p>
               <button
                  onClick={() => onNavigate('search')}
                  className="px-10 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all uppercase tracking-widest text-sm"
               >
                  {t("nav.browse", "Browse Services")}
               </button>
            </div>
         </div>
      );
   }

   if (step === 'success') {
      return (
         <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
            <div className="text-center max-w-lg bg-white dark:bg-darkCard p-12 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 animate-in zoom-in duration-500">
               <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner text-5xl">
                  <i className="fas fa-check"></i>
               </div>
               <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-4">{t("checkout.successTitle", "Payment Successful!")}</h2>
               <p className="text-gray-500 dark:text-gray-400 font-medium mb-10 leading-relaxed">
                  {t("checkout.successDesc", "Your order has been placed securely. Funds have been debited from your account.")}
               </p>
               <button
                  onClick={() => onNavigate('dashboard')}
                  className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all uppercase tracking-widest text-sm"
               >
                  {t("checkout.gotoDashboard", "Go to Dashboard")}
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="max-w-7xl mx-auto px-4 pt-32 pb-20">
         <div className="flex items-center gap-4 mb-12 text-gray-400 font-black uppercase tracking-widest text-[10px]">
            <span className={step === 'cart' ? 'text-orange-600' : ''}>{t("checkout.step.review", "1. Review Cart")}</span>
            <i className="fas fa-chevron-right rtl:rotate-180 text-[8px]"></i>
            <span className={step === 'payment' ? 'text-orange-600' : ''}>{t("checkout.step.payment", "2. Payment Method")}</span>
            <i className="fas fa-chevron-right rtl:rotate-180 text-[8px]"></i>
            <span className={step === 'success' ? 'text-orange-600' : ''}>{t("checkout.step.confirm", "3. Confirmation")}</span>
         </div>

         <div className="flex flex-col lg:flex-row gap-12">
            {/* Main Content Area */}
            <div className="lg:w-2/3 space-y-8 animate-in slide-in-from-left-4 rtl:slide-in-from-right-4 duration-500">
               <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  {step === 'cart' ? t("checkout.reviewOrder", "Review your order") : t("checkout.securePayment", "Secure Payment")}
               </h1>

               {step === 'cart' && (
                  <div className="space-y-6">
                     {cart.map((item) => (
                        <div key={item.id} className="bg-white dark:bg-darkCard p-6 rounded-[32px] border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-6 items-start">
                           <div className="w-full sm:w-32 h-32 rounded-2xl overflow-hidden shrink-0">
                              <img src={item.image} className="w-full h-full object-cover" alt={item.title} />
                           </div>
                           <div className="flex-grow">
                              <div className="flex justify-between items-start">
                                 <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-2 line-clamp-2">{t(item.title, item.title)}</h3>
                                 <button onClick={() => onRemoveItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <i className="fas fa-times"></i>
                                 </button>
                              </div>
                              <div className="flex flex-wrap gap-4 mt-2 mb-4">
                                 <span className="px-3 py-1 bg-orange-50 dark:bg-orange-900/10 text-orange-600 text-[10px] font-black uppercase tracking-widest rounded-lg">{t(item.packageType, item.packageType)}</span>
                                 <span className="flex items-center gap-1 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                    <i className="fas fa-clock"></i> {t("checkout.deliveryIn", "Delivery in {days} days").replace('{days}', String(item.deliveryTime))}
                                 </span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{t("checkout.seller", "Seller:")}</span>
                                 <span className="text-xs font-bold dark:text-white">{t(item.sellerName, item.sellerName)}</span>
                              </div>
                           </div>
                           <div className="text-xl font-black text-gray-900 dark:text-white self-end sm:self-start">
                              {sym}{paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD}{sfx}
                           </div>
                        </div>
                     ))}
                  </div>
               )}

               {step === 'payment' && (
                  <div className="space-y-8">
                     {errorMsg && (
                        <div className="p-4 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-between border border-red-200 dark:border-red-900/50">
                           <div className="flex items-center gap-3">
                              <i className="fas fa-exclamation-circle text-lg"></i>
                              <span className="text-sm font-bold">{errorMsg}</span>
                           </div>
                           <button onClick={addDummyFunds} className="text-[10px] font-black uppercase tracking-widest underline hover:text-red-800">{t("checkout.addFunds", "Add Funds")}</button>
                        </div>
                     )}

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                           onClick={() => setPaymentMethod('wallet')}
                           className={`p-6 rounded-[24px] border-2 transition-all text-start flex flex-col gap-4 ${paymentMethod === 'wallet' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
                        >
                           <div className="w-10 h-10 rounded-full bg-white dark:bg-darkBg flex items-center justify-center text-emerald-500 shadow-sm">
                              <i className="fas fa-wallet"></i>
                           </div>
                           <div>
                              <span className="block font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.walletBalance", "My Balance")}</span>
                              <span className="text-xs font-medium text-gray-500">{t("checkout.available", "Available:")} {sym}{(paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD)?.toFixed(2) || '0.00'}{sfx}</span>
                           </div>
                        </button>

                        {paymentCurrency === 'USD' && (
                           <>
                              <button
                                 onClick={() => setPaymentMethod('card')}
                                 className={`p-6 rounded-[24px] border-2 transition-all text-start flex flex-col gap-4 ${paymentMethod === 'card' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
                              >
                                 <div className="w-10 h-10 rounded-full bg-white dark:bg-darkBg flex items-center justify-center text-orange-600 shadow-sm">
                                    <i className="fas fa-credit-card"></i>
                                 </div>
                                 <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.creditCard", "Credit Card")}</span>
                              </button>
                              <button
                                 onClick={() => setPaymentMethod('paypal')}
                                 className={`p-6 rounded-[24px] border-2 transition-all text-start flex flex-col gap-4 ${paymentMethod === 'paypal' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
                              >
                                 <div className="w-10 h-10 rounded-full bg-white dark:bg-darkBg flex items-center justify-center text-blue-600 shadow-sm">
                                    <i className="fab fa-paypal"></i>
                                 </div>
                                 <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.paypal", "PayPal")}</span>
                              </button>
                           </>
                        )}

                        {paymentCurrency === 'DZD' && (
                           <button
                              onClick={() => setPaymentMethod('baridimob')}
                              className={`p-6 rounded-[24px] border-2 transition-all text-start flex flex-col gap-4 ${paymentMethod === 'baridimob' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
                           >
                              <div className="w-10 h-10 rounded-full bg-white dark:bg-darkBg flex items-center justify-center text-yellow-500 shadow-sm">
                                 <i className="fas fa-mobile-alt"></i>
                              </div>
                              <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.baridimob", "BaridiMob")}</span>
                           </button>
                        )}
                     </div>

                     {paymentMethod === 'wallet' && (
                        <div className="bg-emerald-50 dark:bg-emerald-900/10 p-8 rounded-[32px] border border-emerald-100 dark:border-emerald-900/30">
                           <div className="flex items-center gap-4 mb-6">
                              <div className="w-12 h-12 rounded-full bg-white dark:bg-darkCard flex items-center justify-center text-emerald-600 text-xl shadow-sm">
                                 <i className="fas fa-coins"></i>
                              </div>
                              <div>
                                 <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tight">{t("checkout.payWithWallet", "Pay with Account Balance")}</h4>
                                 <p className="text-xs text-gray-500 mt-1">{t("checkout.walletDesc", "Instant payment with zero processing fees.")}</p>
                              </div>
                           </div>
                           <div className="flex justify-between items-center bg-white dark:bg-darkCard p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t("checkout.currentBalance", "Current Balance")}</span>
                              <span className="text-lg font-black text-gray-900 dark:text-white">{sym}{(paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD)?.toFixed(2) || '0.00'}{sfx}</span>
                           </div>
                           <div className="flex justify-between items-center mt-2 px-4">
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t("checkout.afterPurchase", "After Purchase")}</span>
                              <span className={`text-sm font-black ${((paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD) || 0) - total < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                                 {sym}{(((paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD) || 0) - total).toFixed(2)}{sfx}
                              </span>
                           </div>
                        </div>
                     )}

                     {paymentMethod === 'card' && (
                        <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] border border-gray-100 dark:border-slate-800 space-y-6">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("checkout.cardNumber", "Card Number")}</label>
                              <div className="relative">
                                 <input type="text" placeholder="0000 0000 0000 0000" className="w-full ps-12 pe-4 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium transition-all" />
                                 <i className="fas fa-credit-card absolute start-5 top-1/2 -translate-y-1/2 text-gray-400"></i>
                              </div>
                           </div>
                           <div className="grid grid-cols-2 gap-6">
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("checkout.expirationDate", "Expiration Date")}</label>
                                 <input type="text" placeholder="MM/YY" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium transition-all" />
                              </div>
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("checkout.cvv", "Security Code (CVV)")}</label>
                                 <input type="text" placeholder="123" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium transition-all" />
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("checkout.cardHolder", "Cardholder Name")}</label>
                              <input type="text" placeholder={t("checkout.cardHolderPlaceholder", "e.g. John Doe")} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium transition-all" />
                           </div>
                        </div>
                     )}

                     {paymentMethod === 'baridimob' && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/10 p-8 rounded-[32px] border border-yellow-100 dark:border-yellow-900/30">
                           <div className="flex items-center gap-4 mb-6">
                              <div className="w-12 h-12 rounded-full bg-white dark:bg-darkCard flex items-center justify-center text-yellow-600 text-xl shadow-sm">
                                 <i className="fas fa-mobile-alt"></i>
                              </div>
                              <div>
                                 <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tight">{t("checkout.payWithBaridimob", "Pay with BaridiMob")}</h4>
                                 <p className="text-xs text-gray-500 mt-1">{t("checkout.baridimobDesc", "Enter your phone number connected to Edahabia card.")}</p>
                              </div>
                           </div>
                           <div className="space-y-4">
                              <div className="space-y-2">
                                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("checkout.phoneNumber", "Phone Number")}</label>
                                 <input type="text" placeholder="05XX XX XX XX" className="w-full px-6 py-4 bg-white dark:bg-darkBg border border-yellow-100 dark:border-yellow-900/50 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium transition-all" />
                              </div>
                           </div>
                        </div>
                     )}

                     {paymentMethod === 'paypal' && (
                        <div className="bg-blue-50 dark:bg-blue-900/10 p-8 rounded-[32px] border border-blue-100 dark:border-blue-900/30 text-center">
                           <p className="text-blue-800 dark:text-blue-200 font-medium text-sm mb-4">{t("checkout.paypalRedirect", "You will be redirected to PayPal to complete your secure transaction.")}</p>
                           <button className="px-8 py-3 bg-[#0070BA] text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-lg hover:bg-[#005ea6] transition-colors">
                              {t("checkout.paypalBtn", "Continue with PayPal")}
                           </button>
                        </div>
                     )}
                  </div>
               )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:w-1/3 animate-in slide-in-from-right-4 rtl:slide-in-from-left-4 duration-500 delay-100">
               <div className="bg-white dark:bg-darkCard p-8 rounded-[40px] shadow-xl border border-gray-100 dark:border-slate-800 sticky top-32">
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tight mb-6">{t("checkout.summary", "Order Summary")}</h3>
                  
                  <div className="flex bg-gray-50 dark:bg-slate-900/50 rounded-2xl p-1 mb-8">
                    <button onClick={() => setPaymentCurrency('USD')} className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${paymentCurrency === 'USD' ? 'bg-white dark:bg-darkCard text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                      {t('checkout.payInUSD', 'Pay in USD')}
                    </button>
                    <button onClick={() => setPaymentCurrency('DZD')} className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${paymentCurrency === 'DZD' ? 'bg-white dark:bg-darkCard text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                      {t('checkout.payInDZD', 'Pay in DZD')}
                    </button>
                  </div>

                  <div className="space-y-4 mb-8">
                     <div className="flex justify-between items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                        <span>{t("checkout.subtotal", "Subtotal")}</span>
                        <span className="font-bold dark:text-white">{sym}{subtotal.toFixed(2)}{sfx}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                        <span>{t("checkout.fee", "Service Fee (5%)")}</span>
                        <span className="font-bold dark:text-white">{sym}{serviceFee.toFixed(2)}{sfx}</span>
                     </div>
                     <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-between items-center text-lg font-black text-gray-900 dark:text-white">
                        <span>{t("checkout.total", "Total")}</span>
                        <span className="orange-gradient-text">{sym}{total.toFixed(2)}{sfx}</span>
                     </div>
                  </div>

                  {step === 'cart' ? (
                     <button
                        onClick={() => setStep('payment')}
                        className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm"
                     >
                        {t("checkout.proceedToPayment", "Proceed to Payment")}
                     </button>
                  ) : (
                     <button
                        onClick={handlePayment}
                        disabled={isProcessing}
                        className={`w-full py-5 font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed ${paymentMethod === 'wallet' ? 'bg-emerald-500 text-white shadow-emerald-500/30' : 'orange-gradient text-white shadow-orange-500/40'}`}
                     >
                        {isProcessing ? (
                           <>
                              <i className="fas fa-circle-notch fa-spin"></i> {t("checkout.processing", "Processing...")}
                           </>
                        ) : (
                           <>
                              <i className={paymentMethod === 'wallet' ? 'fas fa-coins' : 'fas fa-lock'}></i>
                              {t("checkout.payNow", "Pay Now")} {sym}{total.toFixed(2)}{sfx}
                           </>
                        )}
                     </button>
                  )}

                  <div className="mt-8 flex items-center justify-center gap-2 text-gray-400 text-xs font-medium">
                     <i className="fas fa-shield-alt"></i>
                     <span>{t("checkout.secure", "SSL Secured Transaction")}</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};
