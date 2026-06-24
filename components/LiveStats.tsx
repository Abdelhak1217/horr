import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface StatItem {
  icon: string;
  valuePrefix?: string;
  target: number;
  valueSuffix: string;
  label: string;
  color: string;
}

const Counter = ({ target, duration = 2000, decimals = 0 }: { target: number; duration?: number; decimals?: number }) => {
  const [count, setCount] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Number((eased * target).toFixed(decimals)));
      if (progress < 1) requestAnimationFrame(animate);
      else setCount(target);
    };
    requestAnimationFrame(animate);
  }, [target, duration, decimals]);

  return <>{count.toFixed(decimals)}</>;
};

export const LiveStats: React.FC = () => {
  const { t, language } = useLanguage();

  const stats: StatItem[] = [
    {
      icon: 'fa-users',
      target: 5,
      valueSuffix: language === 'ar' ? t('stats.kPlus', 'k+') : language === 'fr' ? 'k+' : 'k+',
      label: t('stats.freelancers', 'Freelancers'),
      color: 'from-white/25 to-white/10',
    },
    {
      icon: 'fa-check-circle',
      target: 12,
      valueSuffix: language === 'ar' ? t('stats.kPlus', 'k+') : language === 'fr' ? 'k+' : 'k+',
      label: t('stats.projects', 'Projects Completed'),
      color: 'from-white/25 to-white/10',
    },
    {
      icon: 'fa-globe',
      target: 45,
      valueSuffix: '+',
      label: t('stats.countries', 'Countries'),
      color: 'from-white/25 to-white/10',
    },
    {
      icon: 'fa-star',
      valuePrefix: '',
      target: 4.9,
      valueSuffix: language === 'ar' ? t('stats.outOfFive', '/5') : '/5',
      label: t('stats.rating', 'Average Rating'),
      color: 'from-white/25 to-white/10',
    },
  ];

  return (
    <section className="py-20 orange-gradient text-white relative overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -start-20 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-20 -end-20 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/3 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Title */}
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">
            {language === 'ar'
              ? <><span className="opacity-60">{t('stats.horr', 'Horr')}</span> {t('stats.inNumbers', 'in Numbers')}</>
              : language === 'fr'
              ? <>Horr en <span className="opacity-60">Chiffres</span></>
              : <>Horr in <span className="opacity-60">Numbers</span></>}
          </h2>
          <div className="w-16 h-1 bg-white/40 rounded-full mx-auto mt-4" />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`
                relative group p-6 md:p-8 rounded-3xl text-center
                bg-gradient-to-br ${stat.color}
                border border-white/20
                backdrop-blur-sm
                hover:bg-white/25 hover:-translate-y-1
                transition-all duration-400 cursor-default
              `}
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-5 group-hover:bg-white/25 transition-colors">
                <i className={`fas ${stat.icon} text-xl`} />
              </div>

              {/* Number */}
              <div className="text-3xl md:text-4xl font-black mb-2 tabular-nums leading-none flex items-end justify-center gap-0.5">
                {stat.valuePrefix && <span className="text-2xl">{stat.valuePrefix}</span>}
                <Counter target={stat.target} decimals={stat.target % 1 !== 0 ? 1 : 0} />
                <span className={`${language === 'ar' ? 'text-xl' : 'text-2xl'} font-black opacity-90`}>
                  {stat.valueSuffix}
                </span>
              </div>

              {/* Label */}
              <p className="text-white/70 text-xs md:text-sm font-bold uppercase tracking-wide">
                {stat.label}
              </p>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 start-1/4 end-1/4 h-0.5 bg-white/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
