
import React, { useState, useEffect } from 'react';
import { POPULAR_SERVICES } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

interface ServicesGridProps {
  onServiceSelect?: (id: string) => void;
}

const SkeletonCard = () => (
  <div className="h-80 rounded-3xl bg-gray-200 dark:bg-darkCard animate-pulse flex flex-col justify-end p-8 gap-4">
    <div className="h-8 w-3/4 bg-gray-300 dark:bg-slate-700 rounded-lg"></div>
    <div className="h-4 w-1/2 bg-gray-300 dark:bg-slate-700 rounded-lg"></div>
  </div>
);

// Map Arabic service titles (stored in constants) to translation keys
const titleToKeyMap: Record<string, string> = {
  'تطوير الويب':                     'cat.webdev',
  'Web Development':                 'cat.webdev',
  'التصميم الجرافيكي':               'cat.graphic',
  'Graphic Design':                  'cat.graphic',
  'استشارات الذكاء الاصطناعي':       'cat.ai',
  'AI Consulting':                   'cat.ai',
  'التعليق الصوتي':                  'cat.voiceover',
  'Voice Over':                      'cat.voiceover',
  'تحرير الفيديو':                   'cat.video',
  'Video Editing':                   'cat.video',
  'الأمن السيبراني':                 'cat.cyber',
  'Cyber Security':                  'cat.cyber',
  'العملات الرقمية والبلوكشين':      'cat.crypto',
  'Crypto & Blockchain':             'cat.crypto',
  'علم البيانات':                    'cat.data',
  'Data Science':                    'cat.data',
};

export const ServicesGrid: React.FC<ServicesGridProps> = ({ onServiceSelect }) => {
  const [isLoading, setIsLoading] = useState(true);
  const { t, language } = useLanguage();

  useEffect(() => {
    // Simulate initial loading effect
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const getServiceTitle = (arTitle: string): string => {
    const key = titleToKeyMap[arTitle];
    return key ? t(key, arTitle) : arTitle;
  };

  const handleClick = (id: string, title: string) => {
    if (onServiceSelect) {
      onServiceSelect(id);
    } else {
      const translatedTitle = getServiceTitle(title);
      alert(t("services.browseAlert", "Browse {0} services on Horr").replace('{0}', translatedTitle));
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {POPULAR_SERVICES.map((service) => (
        <div 
          key={service.id} 
          onClick={() => handleClick(service.id, service.title)}
          className="group relative h-80 rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-orange-500/40 transition-all duration-500 hover:scale-[1.02] border border-transparent dark:border-slate-800"
        >
          {/* Background Image */}
          <img 
            src={service.image} 
            alt={getServiceTitle(service.title)} 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          {/* Color Overlay */}
          <div className={`absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity ${service.color} dark:mix-blend-multiply`}></div>
          
          {/* Content */}
          <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            <h3 className="text-white text-2xl font-black leading-tight group-hover:translate-x-2 rtl:group-hover:-translate-x-2 transition-transform duration-300">
              {getServiceTitle(service.title)}
            </h3>
            <div className="flex items-center gap-2 mt-4 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <span className="text-orange-200 text-xs font-black uppercase tracking-widest">{t("services.explore", "Explore Category")}</span>
              <i className="fas fa-arrow-right rtl:rotate-180 text-orange-400 text-xs"></i>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
