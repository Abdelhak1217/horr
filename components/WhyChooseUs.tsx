import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export const WhyChooseUs: React.FC = () => {
  const { t, language } = useLanguage();

  const features = [
    { 
      title: t("why.card1.title", "Verified Freelancers"), 
      desc: t("why.card1.desc", "We verify the identity and experience of freelancers to ensure quality work."), 
      icon: "🛡️" 
    },
    { 
      title: t("why.card2.title", "Fully Secure Payment"), 
      desc: t("why.card2.desc", "Your money stays safe and is not released to the seller until you receive and approve the work."), 
      icon: "💳" 
    },
    { 
      title: t("why.card3.title", "24/7 Priority Support"), 
      desc: t("why.card3.desc", "Our support team is always available to help you with any questions or issues."), 
      icon: "🎧" 
    },
    { 
      title: t("why.card4.title", "Money-Back Guarantee"), 
      desc: t("why.card4.desc", "Complete confidence with our satisfaction guarantee and quality assurance policy."), 
      icon: "✅" 
    },
  ];

  return (
    <section className="py-24 bg-white dark:bg-darkBg transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-16 text-center">
          {language === 'ar' ? <>{t('why.whyChoose', 'Why Choose')} <span className="orange-gradient-text">{t('why.horrPlatform', 'Horr Platform')}</span></> : language === 'fr' ? <>Pourquoi choisir <span className="orange-gradient-text">Horr</span></> : <>Why Choose <span className="orange-gradient-text">Horr</span></>}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {features.map((f, i) => (
            <div key={i} className="group p-8 rounded-3xl bg-gray-50 dark:bg-darkCard hover:bg-white dark:hover:bg-darkCard/80 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 border border-transparent hover:border-orange-100 dark:hover:border-orange-500/20 text-center">
              <div className="text-5xl mb-6 transform group-hover:scale-110 transition-transform">{f.icon}</div>
              <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-3 uppercase tracking-tight">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};