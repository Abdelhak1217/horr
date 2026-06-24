import React, { useState } from 'react';
import { ViewType, UserRole } from '../../types';
import { signup } from '../../services/auth';
import { useLanguage } from '../../contexts/LanguageContext';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
  onRegister?: (email: string, role: UserRole) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<'role' | 'form'>('role');
  const [role, setRole] = useState<UserRole>('client');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, language } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError(t("auth.registerFieldsRequired", "Please fill in all fields."));
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await signup(email, password, name, role);
      alert(t("auth.register.successAlert", "Registration successful! You can now log in."));
      onNavigate('/login');
    } catch (err: any) {
      setError(err.message || t("auth.registerFailed", "Registration failed"));
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-32 bg-gray-50 dark:bg-darkBg">
        <div className="max-w-2xl w-full bg-white dark:bg-darkCard p-12 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 text-center">
          <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">{t("auth.register.howToUse", "How do you want to use Horr?")}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-12 font-medium">{t("auth.register.howToUseDesc", "Choose your path and join the most elite network.")}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button
              onClick={() => { setRole('client'); setStep('form'); }}
              className="group p-10 border-4 border-gray-50 dark:border-slate-800 rounded-[32px] hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all text-start"
            >
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform text-3xl">
                <i className="fas fa-search"></i>
              </div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("auth.register.hire", "I want to hire")}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{t("auth.register.hireDesc", "Find specialized experts and grow your business today.")}</p>
            </button>

            <button
              onClick={() => { setRole('freelancer'); setStep('form'); }}
              className="group p-10 border-4 border-gray-50 dark:border-slate-800 rounded-[32px] hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all text-start"
            >
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform text-3xl">
                <i className="fas fa-handshake"></i>
              </div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t("auth.register.work", "I want to offer services")}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{t("auth.register.workDesc", "Monetize your excellent skills and work with top companies.")}</p>
            </button>
          </div>

          <div className="mt-12">
            <button
              onClick={() => onNavigate('/')}
              className="px-8 py-3 bg-white dark:bg-darkCard border-2 border-dashed border-gray-200 dark:border-slate-800 text-gray-500 hover:text-orange-600 hover:border-orange-600 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-sm"
            >
              {t("search.backToHome", "Back to Home")}
            </button>
          </div>

          <p className="text-gray-500 font-medium text-center mt-8">
            {t("auth.hasAccount", "Already have an account?")}{' '}
            <button onClick={() => onNavigate('/login')} className="text-orange-600 hover:text-orange-700 font-bold uppercase tracking-widest text-sm underline underline-offset-4">
              {t("nav.login", "Login")}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-32 bg-gray-50 dark:bg-darkBg">
      <div className="max-w-md w-full bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800">
        <button onClick={() => setStep('role')} className="text-gray-400 hover:text-orange-600 mb-6 font-bold flex items-center gap-2">
          <i className="fas fa-arrow-left rtl:rotate-180"></i> {t("detail.back", "Back")}
        </button>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter">
            {t("auth.register.joinAs", "Join as a {role}").replace('{role}', role === 'client' ? t("dashboard.client", "Client") : t("dashboard.freelancer", "Freelancer"))}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">{t("auth.register.joinAsDesc", "Create your professional profile on Horr.")}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border-s-4 border-red-500 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("auth.name", "Full Name")}</label>
            <input
              type="text"
              className="w-full px-5 py-3.5 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-xl outline-none text-gray-900 dark:text-white transition-all font-medium text-sm"
              placeholder={t("checkout.cardHolderPlaceholder", "e.g. John Doe")}
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("auth.email", "Email Address")}</label>
            <input
              type="email"
              className="w-full px-5 py-3.5 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-xl outline-none text-gray-900 dark:text-white transition-all font-medium text-sm"
              placeholder="name@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("auth.password", "Password")}</label>
            <input
              type="password"
              className="w-full px-5 py-3.5 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-xl outline-none text-gray-900 dark:text-white transition-all font-medium text-sm"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-start">
            <input type="checkbox" id="terms" className="w-4 h-4 mt-1 accent-orange-600 rounded cursor-pointer" required />
            <label htmlFor="terms" className="ms-3 text-xs font-medium text-gray-500 dark:text-gray-400 leading-relaxed">
              <>
                {t('auth.agreeTo', 'I agree to the')} <a href="#" className="text-orange-600 font-bold">{t('auth.terms', 'Terms of Service')}</a> {t('auth.and', 'and')} <a href="#" className="text-orange-600 font-bold">{t('auth.privacy', 'Privacy Policy')}</a>.
              </>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 orange-gradient text-white font-black rounded-xl shadow-lg hover:shadow-orange-500/30 transition-all uppercase tracking-[0.15em] text-xs active:scale-95 flex justify-center items-center"
          >
            {isLoading ? <i className="fas fa-spinner fa-spin"></i> : t("auth.registerBtn", "Sign Up")}
          </button>
        </form>
      </div>
    </div>
  );
};
