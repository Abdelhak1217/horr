import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { createProject } from '../../services/projects';
import { CATEGORIES } from '../../constants';

export const PostProjectForm: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budgetUSD, setBudgetUSD] = useState('');
  const [budgetDZD, setBudgetDZD] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [deadline, setDeadline] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      const newProject = await createProject({
        clientId: user.id,
        clientName: user.name,
        clientAvatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ff6b00&color=fff`,
        title,
        description,
        budgetUSD: Number(budgetUSD),
        budgetDZD: Number(budgetDZD),
        category,
        deadline
      });
      
      navigate(`/projects/${newProject.id}`);
    } catch (error) {
      console.error("Failed to post project", error);
      alert(t('projects.post.error', 'Failed to post project. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryTranslation = (cat: string) => {
    const catMap: Record<string, string> = {
      'Web Development': 'cat.webdev',
      'Graphic Design': 'cat.graphic',
      'AI Consulting': 'cat.ai',
      'Voice Over': 'cat.voiceover',
      'Video Editing': 'cat.video',
      'Cyber Security': 'cat.cyber',
      'Crypto & Blockchain': 'cat.crypto',
      'Data Science': 'cat.data'
    };
    const key = catMap[cat];
    return key ? t(key, cat) : cat;
  };

  if (user?.role !== 'client') {
    return (
      <div className="min-h-screen pt-32 pb-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-sm border border-red-100">
          <i className="fas fa-lock text-4xl text-red-500 mb-4"></i>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('projects.clientOnly.title', 'Access Denied')}</h2>
          <p className="text-gray-500">{t('projects.clientOnly.desc', 'Only clients can post new projects.')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4">
        
        <button 
          onClick={() => navigate(-1)}
          className="text-sm font-bold text-gray-500 hover:text-orange-600 transition-colors uppercase tracking-widest mb-6 flex items-center gap-2"
        >
          <i className={`fas fa-arrow-${language === 'ar' ? 'right' : 'left'}`}></i>
          {t('common.back', 'Back')}
        </button>

        <div className="bg-white dark:bg-darkCard rounded-[32px] p-6 md:p-10 shadow-sm border border-gray-100 dark:border-slate-800">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">
            {t('projects.post.title', 'Post a New Project')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            {t('projects.post.subtitle', 'Provide detailed information to attract the best freelancers.')}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title */}
            <div>
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                {t('projects.post.projectTitle', 'Project Title')} *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('projects.post.titlePlaceholder', 'e.g., Build a custom CRM software')}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                {t('projects.post.description', 'Project Description')} *
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('projects.post.descPlaceholder', 'Describe your requirements, goals, and any specific technologies needed...')}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white h-40 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category */}
              <div className="md:col-span-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                  {t('projects.post.category', 'Category')} *
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white appearance-none cursor-pointer"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{getCategoryTranslation(cat)}</option>
                    ))}
                  </select>
                  <i className="fas fa-chevron-down absolute top-1/2 -translate-y-1/2 end-5 text-gray-400 pointer-events-none"></i>
                </div>
              </div>

              {/* Budget USD */}
              <div>
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                  {t('projects.post.budgetUSD', 'Budget (USD)')} *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="10"
                    step="5"
                    value={budgetUSD}
                    onChange={(e) => setBudgetUSD(e.target.value)}
                    placeholder="500"
                    className="w-full ps-12 pe-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white"
                  />
                  <span className="absolute top-1/2 -translate-y-1/2 start-5 text-gray-400 font-bold">$</span>
                </div>
              </div>

              {/* Budget DZD */}
              <div>
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                  {t('projects.post.budgetDZD', 'Budget (DZD)')} *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1000"
                    step="1000"
                    value={budgetDZD}
                    onChange={(e) => setBudgetDZD(e.target.value)}
                    placeholder="50000"
                    className="w-full ps-5 pe-14 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white"
                  />
                  <span className="absolute top-1/2 -translate-y-1/2 end-5 text-gray-400 font-bold">DZD</span>
                </div>
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 block">
                {t('projects.post.deadline', 'Deadline')} *
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-gray-900 dark:text-white"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-5 rounded-xl font-black uppercase tracking-widest text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'orange-gradient hover:scale-[1.02] active:scale-95'
              }`}
            >
              {isSubmitting ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-paper-plane"></i>
              )}
              {t('projects.post.submit', 'Publish Project')}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};
