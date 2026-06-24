import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export const Testimonials: React.FC = () => {
  const { t } = useLanguage();

  const testimonials = [
    {
      quote: t("testimonials.quote1", "Horr helped us find the perfect developer within 24 hours! Speed and quality are simply on another level."),
      author: t("testimonials.author1", "Sarah K."),
      company: t("testimonials.company1", "TechFlow"),
      avatar: "https://i.pravatar.cc/150?u=sarah"
    },
    {
      quote: t("testimonials.quote2", "The quality of talent on Horr is unmatched. We shifted all our creative projects here and never looked back."),
      author: t("testimonials.author2", "Mark R."),
      company: t("testimonials.company2", "InnovateCorp"),
      avatar: "https://i.pravatar.cc/150?u=mark"
    }
  ];

  return (
    <section className="py-24 bg-orange-50 dark:bg-darkCard/30 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-16 text-center">{t("testimonials.title", "Success Stories")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {testimonials.map((tItem, i) => (
            <div key={i} className="bg-white dark:bg-darkCard p-10 rounded-[40px] shadow-xl border border-orange-100 dark:border-orange-500/10 flex flex-col items-center text-center relative overflow-hidden group theme-transition">
              <div className="absolute top-0 start-0 w-full h-1 orange-gradient opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-20 h-20 rounded-full p-1 orange-gradient mb-6">
                <img src={tItem.avatar} className="w-full h-full rounded-full object-cover border-2 border-white dark:border-darkBg" alt={tItem.author} />
              </div>
              <div className="mb-6 text-orange-400 text-3xl">
                <i className="fas fa-quote-left rtl:rotate-180"></i>
              </div>
              <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 italic mb-8">"{tItem.quote}"</p>
              <div className="mt-auto">
                <h4 className="text-xl font-black text-gray-900 dark:text-white">{tItem.author}</h4>
                <p className="text-orange-600 dark:text-orange-400 font-bold tracking-widest text-xs uppercase mt-1">{tItem.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};