const fs = require('fs');
const path = 'c:/Users/NXTi/.gemini/antigravity/scratch/MOBIUS2/components/checkout/CheckoutPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add paymentCurrency state
content = content.replace(
  "const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'paypal'>('wallet');",
  `const [paymentCurrency, setPaymentCurrency] = useState<'USD' | 'DZD'>('USD');\n   const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'paypal' | 'baridimob'>('wallet');`
);

// 2. Fix calculation
content = content.replace(
  "const subtotal = cart.reduce((sum, item) => sum + item.price, 0);",
  "const subtotal = cart.reduce((sum, item) => sum + (paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD), 0);\n   const sym = paymentCurrency === 'USD' ? '$' : '';\n   const sfx = paymentCurrency === 'DZD' ? ' DZD' : '';"
);

// 3. Fix handlePayment
content = content.replace(
  `      if (paymentMethod === 'wallet') {
         const currentBalance = user.balance || 0;
         if (currentBalance < total) {
            setErrorMsg(
               t("checkout.insufficientBalance", "Insufficient balance. You need an additional {amount}.")
               .replace('{amount}', \`\$\{(total - currentBalance).toFixed(2)}\`)
            );
            return;
         }
      }`,
  `      if (paymentMethod === 'wallet') {
         const currentBalance = paymentCurrency === 'USD' ? (user.balanceUSD || 0) : (user.balanceDZD || 0);
         if (currentBalance < total) {
            setErrorMsg(
               t("checkout.insufficientBalance", "Insufficient balance. You need an additional {amount}.")
               .replace('{amount}', \`\${sym}\${(total - currentBalance).toFixed(2)}\${sfx}\`)
            );
            return;
         }
      }`
);

// 4. Fix mapping Order
content = content.replace(
  `         price: item.price,
         status: 'In Progress',`,
  `         price: paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD,
         currency: paymentCurrency,
         status: 'In Progress',`
);

// 5. Fix UI price display in cart
content = content.replace(
  `                           <div className="text-xl font-black text-gray-900 dark:text-white self-end sm:self-start">
                              \${item.price}
                           </div>`,
  `                           <div className="text-xl font-black text-gray-900 dark:text-white self-end sm:self-start">
                              {sym}{paymentCurrency === 'USD' ? item.priceUSD : item.priceDZD}{sfx}
                           </div>`
);

// 6. Fix Wallet Balance display in Payment
content = content.replace(
  `                               <span className="text-xs font-medium text-gray-500">{t("checkout.available", "Available:")} \${user?.balance?.toFixed(2) || '0.00'}</span>`,
  `                               <span className="text-xs font-medium text-gray-500">{t("checkout.available", "Available:")} {sym}{(paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD)?.toFixed(2) || '0.00'}{sfx}</span>`
);

content = content.replace(
  `                               <span className="text-lg font-black text-gray-900 dark:text-white">\${user?.balance?.toFixed(2) || '0.00'}</span>`,
  `                               <span className="text-lg font-black text-gray-900 dark:text-white">{sym}{(paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD)?.toFixed(2) || '0.00'}{sfx}</span>`
);

content = content.replace(
  `                               <span className={\`text-sm font-black \${(user?.balance || 0) - total < 0 ? 'text-red-500' : 'text-emerald-600'}\`}>
                                 \${((user?.balance || 0) - total).toFixed(2)}
                              </span>`,
  `                               <span className={\`text-sm font-black \${((paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD) || 0) - total < 0 ? 'text-red-500' : 'text-emerald-600'}\`}>
                                 {sym}{(((paymentCurrency === 'USD' ? user?.balanceUSD : user?.balanceDZD) || 0) - total).toFixed(2)}{sfx}
                              </span>`
);

// 7. Add Baridimob to grid and hide USD specific methods
content = content.replace(
  `                        <button
                           onClick={() => setPaymentMethod('card')}`,
  `                        {paymentCurrency === 'USD' && (
                           <>
                        <button
                           onClick={() => setPaymentMethod('card')}`
);

content = content.replace(
  `                           <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.paypal", "PayPal")}</span>
                        </button>`,
  `                           <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.paypal", "PayPal")}</span>
                        </button>
                        </>)}
                        {paymentCurrency === 'DZD' && (
                        <button
                           onClick={() => setPaymentMethod('baridimob')}
                           className={\`p-6 rounded-[24px] border-2 transition-all text-start flex flex-col gap-4 \${paymentMethod === 'baridimob' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}\`}
                        >
                           <div className="w-10 h-10 rounded-full bg-white dark:bg-darkBg flex items-center justify-center text-yellow-500 shadow-sm">
                              <i className="fas fa-mobile-alt"></i>
                           </div>
                           <span className="font-black dark:text-white uppercase tracking-tight text-sm">{t("checkout.baridimob", "BaridiMob")}</span>
                        </button>
                        )}`
);

content = content.replace(
  `                     {paymentMethod === 'paypal' && (`,
  `                     {paymentMethod === 'baridimob' && (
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

                     {paymentMethod === 'paypal' && (`
);

// 8. Add Currency Toggle to Order Summary
content = content.replace(
  `                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tight mb-8">{t("checkout.summary", "Order Summary")}</h3>`,
  `                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tight mb-6">{t("checkout.summary", "Order Summary")}</h3>
                  <div className="flex bg-gray-50 dark:bg-slate-900/50 rounded-2xl p-1 mb-8">
                    <button onClick={() => { setPaymentCurrency('USD'); setPaymentMethod('wallet'); }} className={\`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all \${paymentCurrency === 'USD' ? 'bg-white dark:bg-darkCard text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}\`}>
                      {t('checkout.payInUSD', 'Pay in USD')}
                    </button>
                    <button onClick={() => { setPaymentCurrency('DZD'); setPaymentMethod('wallet'); }} className={\`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all \${paymentCurrency === 'DZD' ? 'bg-white dark:bg-darkCard text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}\`}>
                      {t('checkout.payInDZD', 'Pay in DZD')}
                    </button>
                  </div>`
);

// 9. Format totals in Order Summary
content = content.replace(
  `                         <span className="font-bold dark:text-white">\${subtotal.toFixed(2)}</span>`,
  `                         <span className="font-bold dark:text-white">{sym}{subtotal.toFixed(2)}{sfx}</span>`
);

content = content.replace(
  `                         <span className="font-bold dark:text-white">\${serviceFee.toFixed(2)}</span>`,
  `                         <span className="font-bold dark:text-white">{sym}{serviceFee.toFixed(2)}{sfx}</span>`
);

content = content.replace(
  `                         <span className="orange-gradient-text">\${total.toFixed(2)}</span>`,
  `                         <span className="orange-gradient-text">{sym}{total.toFixed(2)}{sfx}</span>`
);

content = content.replace(
  `                               {paymentMethod === 'wallet' ? \`\$\{t("checkout.payNow", "Pay Now")} \$\$\{total.toFixed(2)}\` : \`\$\{t("checkout.payNow", "Pay Now")} \$\$\{total.toFixed(2)}\`}
                           </>`,
  `                               {paymentMethod === 'wallet' ? \`\$\{t("checkout.payNow", "Pay Now")} \$\{sym}\$\{total.toFixed(2)}\$\{sfx}\` : \`\$\{t("checkout.payNow", "Pay Now")} \$\{sym}\$\{total.toFixed(2)}\$\{sfx}\`}
                           </>`
);


fs.writeFileSync(path, content, 'utf8');
