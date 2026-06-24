
import React, { useState } from 'react';
import { ViewType } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface PasswordResetPageProps {
  onNavigate: (path: string) => void;
}

export const PasswordResetPage: React.FC<PasswordResetPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return alert(t("auth.emailRequired", "Please enter your email."));
    setIsSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-32 bg-gray-50 dark:bg-darkBg">
      <div className="max-w-md w-full bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800">
        {!isSent ? (
          <>
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-orange-600 text-3xl">
                <i className="fas fa-key"></i>
              </div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("auth.forgotPassword", "Forgot your password?")}</h2>
              <p className="text-gray-500 text-sm font-medium">{t("auth.reset.desc", "No worries, we'll send you reset instructions.")}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-widest text-gray-400">{t("auth.email", "Email Address")}</label>
                <input
                  type="email"
                  className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-2xl outline-none text-gray-900 dark:text-white transition-all font-medium"
                  placeholder="you@company.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
              <button type="submit" className="w-full py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-orange-500/40 transition-all uppercase tracking-widest active:scale-95">{t("auth.resetBtn", "Send Password Reset Link")}</button>
            </form>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8 text-green-600 text-4xl">
              <i className="fas fa-check"></i>
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">{t("auth.reset.checkEmail", "Check your email")}</h2>
            <p className="text-gray-500 mb-10 font-medium text-sm">
              {t("auth.reset.sentDesc", "Instructions have been sent to {email}.").split('{email}')[0]}
              <span className="text-gray-900 dark:text-white font-bold">{email}</span>
              {t("auth.reset.sentDesc", "Instructions have been sent to {email}.").split('{email}')[1]}
            </p>
            <button onClick={() => setIsSent(false)} className="text-orange-600 font-black uppercase text-xs tracking-widest hover:underline">{t("auth.reset.tryAgain", "Try again")}</button>
          </div>
        )}
        <button onClick={() => onNavigate('/login')} className="mt-10 w-full text-center text-sm font-bold text-gray-400 hover:text-orange-600 flex items-center justify-center gap-2">
          <i className="fas fa-arrow-left rtl:rotate-180"></i> {t("auth.reset.backToLogin", "Back to Login")}
        </button>
      </div>
    </div>
  );
};
