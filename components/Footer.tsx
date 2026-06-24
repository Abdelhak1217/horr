import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export const Footer: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  const footerSections = [
    {
      title: t('footer.section.categories', 'Categories'),
      links: [
        t('footer.link.graphics', 'Graphics & Design'),
        t('footer.link.marketing', 'Digital Marketing'),
        t('footer.link.writing', 'Writing & Translation'),
        t('footer.link.video', 'Video & Animation'),
        t('footer.link.music', 'Music & Audio'),
        t('footer.link.tech', 'Programming & Tech')
      ]
    },
    {
      title: t('footer.section.about', 'About'),
      links: [
        t('footer.link.careers', 'Careers'),
        t('footer.link.press', 'Press & News'),
        t('footer.link.partnerships', 'Partnerships'),
        t('footer.link.privacy', 'Privacy Policy'),
        t('footer.link.terms', 'Terms of Service'),
        t('footer.link.intellectual', 'Intellectual Property Claims')
      ]
    },
    {
      title: t('footer.section.support', 'Support'),
      links: [
        t('footer.link.help', 'Help & Support'),
        t('footer.link.trust', 'Trust & Safety'),
        t('footer.link.selling', 'Selling on Horr'),
        t('footer.link.buying', 'Buying on Horr')
      ]
    },
    {
      title: t('footer.section.community', 'Community'),
      links: [
        t('footer.link.stories', 'Customer Success Stories'),
        t('footer.link.hub', 'Community Hub'),
        t('footer.link.forum', 'Forum'),
        t('footer.link.events', 'Events'),
        t('footer.link.blog', 'Blog'),
        t('footer.link.influencers', 'Influencers')
      ]
    }
  ];

  return (
    <footer className="bg-white dark:bg-darkBg border-t border-gray-100 dark:border-slate-800 pt-20 pb-12 theme-transition">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20">
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="font-black text-gray-900 dark:text-white mb-8 uppercase ltr:tracking-widest rtl:tracking-normal text-xs">{section.title}</h4>
              <ul className="space-y-4">
                {section.links.map(link => (
                  <li key={link}>
                    <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors font-medium text-sm">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-10 border-t border-gray-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex items-center gap-3 md:gap-4">
              <img src="/horr-logo.png" className="h-[65px] md:h-[85px] w-auto object-contain" alt="Horr Logo" />
              <div className="w-[1.5px] h-8 md:h-12 bg-orange-500/50" />
              <span className="text-3xl md:text-5xl font-black tracking-tighter text-gray-900 dark:text-white lowercase">horr</span>
            </div>
            <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">
              © 2026 Horr Technologies, Ltd. {t("footer.rights", "All rights reserved.")}
            </p>
          </div>

          <div className="flex items-center gap-8 text-gray-400 dark:text-gray-500">
            <a href="#" className="hover:text-orange-600 transition-colors"><i className="fab fa-twitter text-xl"></i></a>
            <a href="#" className="hover:text-orange-600 transition-colors"><i className="fab fa-facebook text-xl"></i></a>
            <a href="#" className="hover:text-orange-600 transition-colors"><i className="fab fa-linkedin text-xl"></i></a>
            <a href="#" className="hover:text-orange-600 transition-colors"><i className="fab fa-instagram text-xl"></i></a>
            
            <div className="hidden lg:flex items-center gap-4 ms-4">
               <button 
                onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} 
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-800 rounded-2xl text-xs font-bold hover:bg-gray-50 dark:hover:bg-slate-900 transition-all text-orange-500"
               >
                <i className="fas fa-globe"></i> {language === 'ar' ? 'العربية' : 'English'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-800 rounded-2xl text-xs font-bold hover:bg-gray-50 dark:hover:bg-slate-900 transition-all">
                {t("footer.currency", "USD")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};