
import React, { useState, useMemo } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { User, Transaction, TransactionType } from '../../types';


interface FinancialViewProps {
  user: User;
  onUpdateBalance: (amount: number) => void;
}

type Tab = 'overview' | 'deposit' | 'withdraw' | 'transactions' | 'orders' | 'baridimob';

export const FinancialView: React.FC<FinancialViewProps> = ({ user, onUpdateBalance }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Deposit State
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [depositMethod, setDepositMethod] = useState('card');
  const [isProcessingDeposit, setIsProcessingDeposit] = useState(false);

  // Withdraw State
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawMethod, setWithdrawMethod] = useState('paypal');
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);

  // Baridimob State
  const [bdAmount, setBdAmount] = useState<string>('');
  const [bdAction, setBdAction] = useState<'deposit'|'withdraw'>('deposit');
  const [isProcessingBd, setIsProcessingBd] = useState(false);

  // Filters
  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Computed Stats
  const stats = useMemo(() => {
    return {
      earned: transactions.filter(t => t.type === 'sale' && t.status === 'completed').reduce((acc, t) => acc + t.amount, 0),
      spent: transactions.filter(t => t.type === 'purchase' && t.status === 'completed').reduce((acc, t) => acc + t.amount, 0),
      pending: transactions.filter(t => t.status === 'pending').reduce((acc, t) => acc + t.amount, 0),
      refunded: transactions.filter(t => t.type === 'refund').reduce((acc, t) => acc + t.amount, 0),
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (txFilter !== 'all' && t.type !== txFilter) return false;
      // Mock date filtering logic
      if (dateFilter === '7days') {
        // In a real app, compare t.date
      }
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, txFilter, dateFilter]);

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) return alert(t('financial.invalidAmount', 'Please enter a valid amount'));

    setIsProcessingDeposit(true);
    // Simulate API
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: 'deposit',
      amount: amount,
      currency: 'USD',
      status: 'completed',
      date: new Date().toISOString(),
      description: `\${t('financial.topupVia', 'Top up via')} \${depositMethod === 'card' ? t('financial.creditCard', 'Credit Card') : 'PayPal'}`,
      method: depositMethod
    };

    setTransactions([newTx, ...transactions]);
    onUpdateBalance((user.balance || 0) + amount);
    setIsProcessingDeposit(false);
    setDepositAmount('');
    alert(t('financial.fundsAdded', 'Funds added successfully!'));
    setActiveTab('overview');
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    const currentBal = user.balance || 0;

    if (!amount || amount <= 0) return alert(t('financial.invalidAmount', 'Please enter a valid amount'));
    if (amount > currentBal) return alert(t('financial.insufficientFunds', 'Insufficient funds'));

    setIsProcessingWithdraw(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: 'withdrawal',
      amount: amount,
      currency: 'USD',
      status: 'pending', // Withdrawals usually pending first
      date: new Date().toISOString(),
      description: `\${t('financial.withdrawTo', 'Withdraw to')} \${withdrawMethod === 'paypal' ? 'PayPal' : t('financial.bankAccount', 'Bank Account')}`,
      method: withdrawMethod
    };

    setTransactions([newTx, ...transactions]);
    onUpdateBalance(currentBal - amount);
    setIsProcessingWithdraw(false);
    setWithdrawAmount('');
    alert(t('financial.withdrawRequested', 'Withdrawal request submitted successfully!'));
    setActiveTab('overview');
  };

  const handleBaridimobSubmit = async () => {
    const amount = parseFloat(bdAmount);
    if (!amount || amount <= 0) return alert(t('financial.invalidAmount', 'Please enter a valid amount'));

    if (bdAction === 'withdraw') {
       const currentBal = user.balanceDZD || 0;
       if (amount > currentBal) return alert(t('financial.insufficientFunds', 'Insufficient funds'));
    }

    setIsProcessingBd(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      type: bdAction === 'deposit' ? 'deposit' : 'withdrawal',
      amount: amount,
      currency: 'DZD',
      status: 'pending',
      date: new Date().toISOString(),
      description: bdAction === 'deposit' ? 'BaridiMob Deposit' : 'BaridiMob Withdrawal',
      method: 'baridimob'
    };

    setTransactions([newTx, ...transactions]);
    setIsProcessingBd(false);
    setBdAmount('');
    alert(t('financial.baridimobSuccess', 'BaridiMob transaction submitted successfully!'));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-100 dark:bg-green-900/20';
      case 'pending': return 'text-orange-500 bg-orange-100 dark:bg-orange-900/20';
      case 'failed': return 'text-red-500 bg-red-100 dark:bg-red-900/20';
      case 'cancelled': return 'text-gray-500 bg-gray-100 dark:bg-gray-800';
      default: return 'text-gray-500';
    }
  };

  const translateTxStatus = (status: string) => {
    switch (status) {
      case 'completed': return t('financial.completed', 'Completed');
      case 'pending': return t('financial.pending', 'Pending');
      case 'failed': return t('financial.failed', 'Failed');
      case 'cancelled': return t('financial.cancelled', 'Cancelled');
      default: return status;
    }
  };

  const translateTxType = (type: TransactionType) => {
    switch (type) {
      case 'deposit': return t('financial.deposit', 'Deposit');
      case 'withdrawal': return t('financial.withdrawal', 'Withdrawal');
      case 'purchase': return t('financial.purchase', 'Purchase');
      case 'sale': return t('financial.sale', 'Sale');
      case 'fee': return t('financial.fee', 'Fee');
      case 'refund': return t('financial.refund', 'Refund');
      default: return type;
    }
  };

  const getTypeIcon = (type: TransactionType) => {
    switch (type) {
      case 'deposit': return 'fa-arrow-down text-green-500';
      case 'withdrawal': return 'fa-arrow-up text-red-500';
      case 'purchase': return 'fa-shopping-cart text-orange-500';
      case 'sale': return 'fa-hand-holding-usd text-emerald-500';
      case 'fee': return 'fa-percent text-gray-400';
      case 'refund': return 'fa-undo text-blue-500';
    }
  };

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Visa / USD Wallet */}
        <div className="bg-gradient-to-br from-orange-600 to-amber-500 rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
               <i className="fab fa-cc-visa text-4xl"></i>
               <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">USD Wallet</span>
            </div>
            <h3 className="text-xs font-black uppercase tracking-widest opacity-80 mb-2">{t('financial.totalBalance', 'Total Balance')}</h3>
            <div className="text-3xl font-black mb-6 flex flex-col gap-1">
              <span>${(user.balanceUSD || 0).toFixed(2)}</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActiveTab('deposit')} className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-sm transition-all">{t('financial.addFunds', 'Add Funds')}</button>
              <button onClick={() => setActiveTab('withdraw')} className="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-sm transition-all">{t('financial.withdrawBtn', 'Withdraw')}</button>
            </div>
          </div>
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -left-8 -bottom-8 w-40 h-40 bg-orange-500/30 rounded-full blur-3xl"></div>
        </div>

        {/* Baridimob / DZD Wallet */}
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
               <i className="fas fa-money-bill-transfer text-4xl"></i>
               <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">DZD Wallet</span>
            </div>
            <h3 className="text-xs font-black uppercase tracking-widest opacity-80 mb-2">رصيد بريدي موب (DZD)</h3>
            <div className="text-3xl font-black mb-6 flex flex-col gap-1">
              <span>{(user.balanceDZD || 0).toFixed(2)} دج</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActiveTab('baridimob')} className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-sm transition-all">إدارة بريدي موب</button>
            </div>
          </div>
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-darkCard rounded-[32px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 text-green-600 flex items-center justify-center mb-4"><i className="fas fa-arrow-trend-up"></i></div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('financial.totalEarnings', 'Total Earnings')}</h3>
          </div>
          <div className="text-xl font-black text-gray-900 dark:text-white flex flex-col">
              <span>${stats.earned.toFixed(2)}</span>
              <span className="text-sm text-gray-500">{stats.earned.toFixed(2)} دج</span>
          </div>
        </div>

        <div className="bg-white dark:bg-darkCard rounded-[32px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center mb-4"><i className="fas fa-shopping-bag"></i></div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('financial.totalSpent', 'Total Spent')}</h3>
          </div>
          <div className="text-xl font-black text-gray-900 dark:text-white flex flex-col">
              <span>${stats.spent.toFixed(2)}</span>
              <span className="text-sm text-gray-500">{stats.spent.toFixed(2)} دج</span>
          </div>
        </div>

        <div className="bg-white dark:bg-darkCard rounded-[32px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center mb-4"><i className="fas fa-clock"></i></div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('financial.pendingBalance', 'Pending Balance')}</h3>
          </div>
          <div className="text-xl font-black text-gray-900 dark:text-white flex flex-col">
              <span>${stats.pending.toFixed(2)}</span>
              <span className="text-sm text-gray-500">{stats.pending.toFixed(2)} دج</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-darkCard rounded-[40px] p-10 border border-gray-100 dark:border-slate-800 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('financial.recentActivity', 'Recent Activity')}</h3>
          <button onClick={() => setActiveTab('transactions')} className="text-orange-600 font-bold text-xs uppercase tracking-widest hover:underline">{t('financial.viewAll', 'View All')}</button>
        </div>
        <div className="space-y-4">
          {transactions.slice(0, 5).map(tx => (
            <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-900/50 rounded-2xl transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-slate-900 text-lg flex items-center justify-center border border-gray-100 dark:border-slate-800">
                  <i className={`fas ${getTypeIcon(tx.type)}`}></i>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">{t(tx.description, tx.description)}</h4>
                  <p className="text-xs text-gray-500 mt-1">{new Date(tx.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-end">
                <div className={`font-black text-sm ${['deposit', 'sale', 'refund'].includes(tx.type) ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
                  {['deposit', 'sale', 'refund'].includes(tx.type) ? '+' : '-'}${tx.amount.toFixed(2)}
                </div>
                <div className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest mt-1 ${getStatusColor(tx.status)}`}>
                  {translateTxStatus(tx.status)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDeposit = () => (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-300">
      <div className="bg-white dark:bg-darkCard rounded-[40px] p-12 border border-gray-100 dark:border-slate-800 shadow-xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
            <i className="fas fa-plus"></i>
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('financial.addFunds', 'Add Funds')}</h2>
          <p className="text-gray-500 mt-2 font-medium">{t('financial.depositDesc', 'Deposit funds securely into your Hurr wallet.')}</p>
        </div>

        <div className="space-y-8">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('financial.amountUSD', 'Amount (USD)')}</label>
            <div className="relative">
              <span className="absolute start-6 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400">$</span>
              <input
                type="number"
                value={depositAmount}
                onChange={e => setDepositAmount(e.target.value)}
                className="w-full ps-12 pe-6 py-5 bg-gray-50 dark:bg-darkBg border-none rounded-2xl text-2xl font-black text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0.00"
              />
            </div>
            <div className="flex gap-3 mt-4">
              {[50, 100, 200, 500].map(amt => (
                <button key={amt} onClick={() => setDepositAmount(amt.toString())} className="flex-1 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-400 hover:border-orange-500 hover:text-orange-600 transition-all">
                  ${amt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4 block">{t('financial.paymentMethod', 'Payment Method')}</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setDepositMethod('card')}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all ${depositMethod === 'card' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-orange-600"><i className="fas fa-credit-card text-xs"></i></div>
                <span className="text-sm font-bold dark:text-white">{t('financial.creditCard', 'Credit Card')}</span>
              </button>
              <button
                onClick={() => setDepositMethod('paypal')}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all ${depositMethod === 'paypal' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-blue-600"><i className="fab fa-paypal text-xs"></i></div>
                <span className="text-sm font-bold dark:text-white">PayPal</span>
              </button>
            </div>
          </div>

          <button
            onClick={handleDeposit}
            disabled={isProcessingDeposit}
            className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessingDeposit ? <><i className="fas fa-circle-notch fa-spin"></i> {t('financial.processing', 'Processing...')}</> : <><i className="fas fa-lock"></i> {t('financial.confirmDeposit', 'Confirm Deposit')}</>}
          </button>
        </div>
      </div>
    </div>
  );

  const renderWithdraw = () => (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-300">
      <div className="bg-white dark:bg-darkCard rounded-[40px] p-12 border border-gray-100 dark:border-slate-800 shadow-xl">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/20 text-orange-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
            <i className="fas fa-money-bill-transfer"></i>
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('financial.withdrawFunds', 'Withdraw Funds')}</h2>
          <p className="text-gray-500 mt-2 font-medium">{t('financial.withdrawDesc', 'Transfer your earnings to your external account.')}</p>
        </div>

        <div className="bg-gray-50 dark:bg-slate-900/50 p-6 rounded-2xl mb-8 flex justify-between items-center border border-gray-100 dark:border-slate-800">
          <span className="text-xs font-black uppercase text-gray-400 tracking-widest">{t('financial.availableToWithdraw', 'Available to withdraw')}</span>
          <span className="text-xl font-black text-gray-900 dark:text-white">${user.balance?.toFixed(2)}</span>
        </div>

        <div className="space-y-8">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('financial.amountUSD', 'Amount (USD)')}</label>
            <div className="relative">
              <span className="absolute start-6 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400">$</span>
              <input
                type="number"
                value={withdrawAmount}
                onChange={e => setWithdrawAmount(e.target.value)}
                className="w-full ps-12 pe-6 py-5 bg-gray-50 dark:bg-darkBg border-none rounded-2xl text-2xl font-black text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4 block">{t('financial.withdrawMethod', 'Withdrawal Method')}</label>
            <div className="space-y-3">
              {['paypal', 'bank'].map(m => (
                <button
                  key={m}
                  onClick={() => setWithdrawMethod(m)}
                  className={`w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${withdrawMethod === m ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 hover:border-orange-200'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500">
                      <i className={`fas ${m === 'paypal' ? 'fab fa-paypal' : 'fas fa-university'} text-xs`}></i>
                    </div>
                    <div className="text-start">
                      <div className="text-sm font-bold dark:text-white capitalize">{m === 'paypal' ? 'PayPal' : t('financial.bankTransfer', 'Bank Transfer')}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">{m === 'paypal' ? t('financial.instant', 'Instant') : t('financial.businessDays', '3 to 5 business days')}</div>
                    </div>
                  </div>
                  {withdrawMethod === m && <i className="fas fa-check-circle text-orange-600"></i>}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleWithdraw}
            disabled={isProcessingWithdraw}
            className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessingWithdraw ? <><i className="fas fa-circle-notch fa-spin"></i> {t('financial.processing', 'Processing...')}</> : t('financial.requestWithdrawal', 'Request Withdrawal')}
          </button>
        </div>
      </div>
    </div>
  );

  const renderTransactions = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-black dark:text-white uppercase tracking-tight">{t('financial.txHistory', 'Transaction History')}</h2>
        <div className="flex gap-4">
          <select
            value={txFilter}
            onChange={(e) => setTxFilter(e.target.value as any)}
            className="px-4 py-2 bg-white dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-xl text-xs font-bold outline-none cursor-pointer focus:border-orange-500 dark:text-white"
          >
            <option value="all">{t('financial.allTypes', 'All Types')}</option>
            <option value="deposit">{t('financial.deposits', 'Deposits')}</option>
            <option value="withdrawal">{t('financial.withdrawals', 'Withdrawals')}</option>
            <option value="purchase">{t('financial.purchases', 'Purchases')}</option>
            <option value="sale">{t('financial.sales', 'Sales')}</option>
            <option value="refund">{t('financial.refunds', 'Refunds')}</option>
          </select>
          <button className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
            <i className="fas fa-download me-2"></i> تصدير CSV
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-darkCard rounded-[32px] overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-900/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-slate-800">
                <th className="px-8 py-5">{t('financial.txId', 'Transaction ID')}</th>
                <th className="px-8 py-5">{t('settings.date', 'Date')}</th>
                <th className="px-8 py-5">النوع</th>
                <th className="px-8 py-5">{t('financial.description', 'Description')}</th>
                <th className="px-8 py-5">{t('financial.amount', 'Amount')}</th>
                <th className="px-8 py-5">{t('settings.status', 'Status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filteredTransactions.map(tx => (
                <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-8 py-5 font-mono text-xs text-gray-500">{tx.id}</td>
                  <td className="px-8 py-5 text-sm font-medium dark:text-gray-300">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="px-8 py-5">
                    <span className="flex items-center gap-2 text-xs font-bold capitalize text-gray-700 dark:text-gray-300">
                      <i className={`fas ${getTypeIcon(tx.type)}`}></i> {translateTxType(tx.type)}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm dark:text-gray-300">{t(tx.description, tx.description)}</td>
                  <td className={`px-8 py-5 text-sm font-black ${['deposit', 'sale', 'refund'].includes(tx.type) ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
                    {['deposit', 'sale', 'refund'].includes(tx.type) ? '+' : '-'}${tx.amount.toFixed(2)}
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusColor(tx.status)}`}>
                      {translateTxStatus(tx.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center text-gray-400">{t('financial.noTxFound', 'No transactions found matching your filters.')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => {
    // Filter transactions specifically for orders (purchase/sale/refund)
    const orderTxs = transactions.filter(t => ['purchase', 'sale', 'refund'].includes(t.type));

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="bg-white dark:bg-darkCard rounded-[32px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-8">
          <div className="flex-1">
            <h3 className="text-xl font-black dark:text-white uppercase tracking-tight mb-4">{t('financial.orderFinancials', 'Order Financials')}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{t('financial.orderFinDesc', 'Track your expenses, earnings, and refunds related to service orders.')}</p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <div className="text-2xl font-black text-green-500">${stats.earned.toFixed(2)}</div>
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t('financial.totalEarnings', 'Total Earnings')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-orange-600">${stats.spent.toFixed(2)}</div>
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t('financial.totalSpent', 'Total Spent')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-blue-500">${stats.refunded.toFixed(2)}</div>
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{t('financial.refunds', 'Refunds')}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {orderTxs.map(tx => (
            <div key={tx.id} className="bg-white dark:bg-darkCard p-6 rounded-[24px] border border-gray-100 dark:border-slate-800 shadow-sm flex items-center justify-between group hover:border-orange-200 transition-colors">
              <div className="flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-sm ${tx.type === 'refund' ? 'bg-blue-100 text-blue-600' : tx.type === 'sale' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                  <i className={`fas ${tx.type === 'refund' ? 'fa-undo' : tx.type === 'sale' ? 'fa-hand-holding-usd' : 'fa-shopping-bag'}`}></i>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">{t(tx.description, tx.description)}</h4>
                  <p className="text-xs text-gray-500 mt-1 uppercase font-bold tracking-wide flex items-center gap-2">
                    <span>{new Date(tx.date).toLocaleDateString()}</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span>{t('financial.reference', 'Reference:')} {tx.referenceId || t('financial.notAvailable', 'Not Available')}</span>
                  </p>
                </div>
              </div>
              <div className="text-end">
                <div className={`text-xl font-black ${tx.type === 'purchase' ? 'text-gray-900 dark:text-white' : 'text-green-500'}`}>
                  {tx.type === 'purchase' ? '-' : '+'}${tx.amount.toFixed(2)}
                </div>
                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest mt-1 ${getStatusColor(tx.status)}`}>
                  {translateTxStatus(tx.status)}
                </span>
              </div>
            </div>
          ))}
          {orderTxs.length === 0 && (
            <div className="text-center py-12 text-gray-400 font-medium">{t('financial.noOrderHistory', 'No order history available.')}</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('financial.dashboardTitle1', 'Financial ')}<span className="orange-gradient-text">{t('financial.dashboardTitle2', 'Dashboard')}</span></h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-2">{t('financial.dashboardDesc', 'Manage your balance, deposits, and withdrawals.')}</p>
        </div>
      </div>

      <div className="flex border-b border-gray-100 dark:border-slate-800 mb-8 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: t('financial.overview', 'Overview'), icon: 'fa-chart-pie' },
          { id: 'deposit', label: t('financial.deposit', 'Deposit'), icon: 'fa-plus-circle' },
          { id: 'withdraw', label: t('financial.withdrawal', 'Withdrawal'), icon: 'fa-money-bill-transfer' },
          { id: 'transactions', label: t('financial.transactions', 'Transactions'), icon: 'fa-list' },
          { id: 'orders', label: t('financial.ordersRefunds', 'Orders & Refunds'), icon: 'fa-file-invoice-dollar' },
          { id: 'baridimob', label: 'BaridiMob', icon: 'fa-money-bill-transfer' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest flex items-center gap-3 transition-all border-b-2 whitespace-nowrap ${activeTab === tab.id ? 'border-orange-600 text-orange-600 bg-orange-50/50 dark:bg-orange-900/10' : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <i className={`fas ${tab.icon}`}></i>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-grow pb-12">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'deposit' && renderDeposit()}
        {activeTab === 'withdraw' && renderWithdraw()}
        {activeTab === 'transactions' && renderTransactions()}
        {activeTab === 'orders' && renderOrders()}
        {activeTab === 'baridimob' && renderBaridimob()}
      </div>
    </div>
  );
};
