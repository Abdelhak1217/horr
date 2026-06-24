import React from 'react';
import { TRUSTED_COMPANIES } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

export const TrustedBy: React.FC = () => {
  const { t, language } = useLanguage();

  const companyTranslationMap: Record<string, string> = {
    "إينوفيت كورب": "InnovateCorp",
    "ديزاين هاب": "DesignHub",
    "تيك فلو": "TechFlow",
    "إيكو ستايل": "EcoStyle",
    "نكست جين": "NextGen",
    "بيكسل فورج": "PixelForge"
  };

  return (
    <div className="bg-gray-100 dark:bg-darkCard/50 py-6 border-b border-gray-200 dark:border-slate-800 overflow-hidden theme-transition">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-gray-400 font-bold">
        <span className="text-sm uppercase tracking-widest flex-shrink-0">{t("trusted.title", "Trusted by:")}</span>
        <div className="flex items-center gap-16 overflow-hidden">
          {TRUSTED_COMPANIES.concat(TRUSTED_COMPANIES).map((company, idx) => (
            <span key={idx} className="text-xl opacity-60 hover:opacity-100 dark:text-gray-300 transition-opacity whitespace-nowrap cursor-default">
              {t(`trusted.company.${company}`, companyTranslationMap[company] || company)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};