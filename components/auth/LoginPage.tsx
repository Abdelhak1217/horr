import React, { useState } from 'react';
import { ViewType, UserRole } from '../../types';
import { login } from '../../services/auth';
import { useLanguage } from '../../contexts/LanguageContext';

interface LoginPageProps {
  onNavigate: (path: string) => void;
  onLogin?: (email: string, role: UserRole) => void; // Keeping for compatibility if needed, but we'll use actual login now
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t("auth.inputRequired", "Please enter email and password."));
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      // AuthContext will pick this up and set user, so we just navigate to dashboard
      onNavigate('/dashboard');
    } catch (err: any) {
      setError(err.message || t("auth.loginFailed", "Login failed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-32 bg-gray-50 dark:bg-darkBg">
      <div className="max-w-md w-full bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800">
        <div className="text-center mb-10">
          <div className="mx-auto mb-6 flex justify-center">
            <img src="/horr-logo.png" className="w-16 h-16 object-contain" alt="Horr Logo" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">{t("nav.login", "Login")}</h2>
          <p className="text-gray-500 font-medium">{t("auth.welcomeBack", "Welcome back to the Horr network.")}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border-s-4 border-red-500 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-widest text-gray-400">{t("auth.email", "Email Address")}</label>
            <input
              type="email"
              className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-2xl outline-none text-gray-900 dark:text-white transition-all font-medium"
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-black uppercase tracking-widest text-gray-400">{t("auth.password", "Password")}</label>
              <button type="button" onClick={() => onNavigate('auth-reset')} className="text-[10px] font-bold text-orange-600 hover:text-orange-700 uppercase tracking-wider">{t("auth.forgotPassword", "Forgot your password?")}</button>
            </div>
            <input
              type="password"
              className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-2xl outline-none text-gray-900 dark:text-white transition-all font-medium"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center">
            <input type="checkbox" id="remember" className="w-5 h-5 accent-orange-600 rounded cursor-pointer" />
            <label htmlFor="remember" className="ms-3 text-sm font-medium text-gray-600 dark:text-gray-400 cursor-pointer">{t("auth.rememberMe", "Remember me")}</label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-orange-500/40 transition-all uppercase tracking-widest active:scale-95 disabled:opacity-70 flex justify-center items-center"
          >
            {isLoading ? <i className="fas fa-spinner fa-spin"></i> : t("nav.login", "Login")}
          </button>
        </form>

        <div className="mt-8 flex gap-4">
          <button className="flex-1 py-3 border-2 border-gray-100 dark:border-slate-800 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
            <i className="fab fa-google text-red-500"></i> <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{t("auth.google", "Google")}</span>
          </button>
          <button className="flex-1 py-3 border-2 border-gray-100 dark:border-slate-800 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
            <i className="fab fa-facebook text-blue-600"></i> <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{t("auth.facebook", "Facebook")}</span>
          </button>
        </div>

        <p className="mt-10 text-center text-sm font-medium text-gray-500">
          {t("auth.noAccount", "Don't have an account?")} <button onClick={() => onNavigate('auth-register')} className="text-orange-600 font-black ms-2 hover:underline">{t("auth.registerLink", "Sign up now")}</button>
        </p>
      </div>
    </div>
  );
};
