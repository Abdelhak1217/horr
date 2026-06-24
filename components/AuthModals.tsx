import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface AuthModalsProps {
  isOpen: boolean;
  type: 'login' | 'join';
  onClose: () => void;
  onSwitch?: (type: 'login' | 'join') => void;
}

export const AuthModals: React.FC<AuthModalsProps> = ({ isOpen, type, onClose, onSwitch }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
      setFormData({ fullName: '', email: '', password: '', confirmPassword: '' });
      setErrors([]);
      setIsSubmitted(false);
      setIsLoading(false);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: string[] = [];
    if (type === 'join' && !formData.fullName.trim()) newErrors.push('fullName');
    if (!formData.email.trim()) newErrors.push('email');
    if (!formData.password.trim()) newErrors.push('password');
    if (type === 'join' && !formData.confirmPassword.trim()) newErrors.push('confirmPassword');
    
    if (type === 'join' && formData.password !== formData.confirmPassword) {
      alert(t("auth.passwordsNotMatch", "Passwords do not match!"));
      newErrors.push('password', 'confirmPassword');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);

    if (validate()) {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsLoading(false);
      
      alert(
        type === 'login' 
          ? t("auth.loginSuccess", "Welcome back to Horr!") 
          : t("auth.registerSuccess", "Successfully joined Horr! Welcome, {name}.").replace('{name}', formData.fullName)
      );
      onClose();
    }
  };

  const hasError = (field: string) => isSubmitted && errors.includes(field);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-5xl bg-white dark:bg-darkCard rounded-[24px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(139,92,246,0.3)] animate-in zoom-in-95 fade-in duration-300 flex flex-col md:flex-row min-h-[600px] theme-transition">
        
        {/* LEFT COLUMN: Image / Decorative */}
        <div className="relative w-full md:w-5/12 hidden md:block overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80" 
            alt="Collaboration" 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[10s] hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-orange-900/90 via-orange-800/60 to-transparent flex flex-col justify-end p-10 text-white">
            <div className="mb-6 w-12 h-12 bg-white/25 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <img src="/horr-logo.png" className="w-8 h-8 object-contain" alt="Horr Logo" />
            </div>
            <h3 className="text-3xl font-black mb-4 leading-tight">{t("auth.modal.leftColTitle", "Join the world's most elite creative network.")}</h3>
            <p className="text-orange-100/80 font-medium">{t("auth.modal.leftColDesc", "Over 10,000 companies rely on Horr to find top talent every day.")}</p>
            
            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3 rtl:space-x-reverse">
                {[1, 2, 3].map(i => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} className="w-8 h-8 rounded-full border-2 border-white/20" alt="User" />
                ))}
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-white/60">{t("auth.modal.trusted", "Trusted by Professionals")}</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Form */}
        <div className="w-full md:w-7/12 p-8 md:p-14 relative flex flex-col justify-center">
          <button 
            onClick={onClose} 
            className="absolute top-8 end-8 text-gray-400 hover:text-orange-600 transition-colors z-10 p-2"
            aria-label={t("detail.close", "Close Window")}
          >
            <i className="fas fa-times text-xl"></i>
          </button>
          
          <div className="mb-10">
            <h2 className="text-3xl font-black mb-3 text-gray-900 dark:text-white">
              {type === 'login' ? t("auth.login.title", "Log in to your account") : t("auth.modal.joinTitle", "Get started with Horr")}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              {type === 'login' ? t("auth.modal.loginDesc", "Delighted to see you again! Please enter your details.") : t("auth.modal.joinDesc", "Create your account and start discovering talent.")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {type === 'join' && (
              <div className="group">
                <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 group-focus-within:text-orange-500 transition-colors">{t("auth.name", "Full Name")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 start-0 ps-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-orange-500 transition-colors">
                    <i className="fas fa-user text-sm"></i>
                  </div>
                  <input 
                    type="text" 
                    className={`w-full ps-12 pe-5 py-4 bg-gray-50 dark:bg-darkBg border-2 ${hasError('fullName') ? 'border-red-500/50' : 'border-transparent'} focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-2xl outline-none transition-all text-gray-900 dark:text-white font-medium`}
                    placeholder={t("checkout.cardHolderPlaceholder", "e.g. John Doe")}
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  />
                </div>
              </div>
            )}

            <div className="group">
              <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 group-focus-within:text-orange-500 transition-colors">{t("auth.email", "Email Address")}</label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-orange-500 transition-colors">
                  <i className="fas fa-envelope text-sm"></i>
                </div>
                <input 
                  type="email" 
                  className={`w-full ps-12 pe-5 py-4 bg-gray-50 dark:bg-darkBg border-2 ${hasError('email') ? 'border-red-500/50' : 'border-transparent'} focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-2xl outline-none transition-all text-gray-900 dark:text-white font-medium`}
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="group">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 group-focus-within:text-orange-500 transition-colors">{t("auth.password", "Password")}</label>
                {type === 'login' && (
                  <button type="button" onClick={() => onSwitch ? onSwitch('join') : null} className="text-[10px] font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 uppercase tracking-wider">
                    {t("auth.forgotPassword", "Forgot your password?")}
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-orange-500 transition-colors">
                  <i className="fas fa-lock text-sm"></i>
                </div>
                <input 
                  type="password" 
                  className={`w-full ps-12 pe-5 py-4 bg-gray-50 dark:bg-darkBg border-2 ${hasError('password') ? 'border-red-500/50' : 'border-transparent'} focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-2xl outline-none transition-all text-gray-900 dark:text-white font-medium`}
                  placeholder="••••••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            {type === 'join' && (
              <div className="group">
                <label className="block text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 group-focus-within:text-orange-500 transition-colors">{t("auth.modal.confirmPassword", "Confirm Password")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 start-0 ps-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-orange-500 transition-colors">
                    <i className="fas fa-shield-alt text-sm"></i>
                  </div>
                  <input 
                    type="password" 
                    className={`w-full ps-12 pe-5 py-4 bg-gray-50 dark:bg-darkBg border-2 ${hasError('confirmPassword') ? 'border-red-500/50' : 'border-transparent'} focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 rounded-2xl outline-none transition-all text-gray-900 dark:text-white font-medium`}
                    placeholder="••••••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
            )}

            <div className="pt-4">
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-orange-500/40 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed transition-all uppercase tracking-widest flex items-center justify-center gap-3"
              >
                {isLoading ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin text-xl"></i>
                    <span>{t("checkout.processing", "Processing...")}</span>
                  </>
                ) : (
                  <span>{type === 'login' ? t("nav.login", "Login") : t("auth.joinNow", "Join Now")}</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-10 text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              {type === 'login' ? t("auth.modal.new", "New to Horr?") : t("auth.hasAccount", "Already have an account?")}
              <button 
                onClick={() => onSwitch ? onSwitch(type === 'login' ? 'join' : 'login') : null}
                className="text-orange-600 dark:text-orange-400 font-black ms-2 hover:underline decoration-2 underline-offset-4"
              >
                {type === 'login' ? t("auth.modal.create", "Create an account") : t("auth.modal.loginNow", "Log in now")}
              </button>
            </p>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-slate-800 flex items-center justify-center gap-6">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t("auth.orContinueWith", "Or continue with")}</span>
            <div className="flex gap-4">
              <button className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <i className="fab fa-google text-sm"></i>
              </button>
              <button className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                <i className="fab fa-apple text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};