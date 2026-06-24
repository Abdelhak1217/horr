import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SUGGESTIONS, TRENDING_SEARCHES } from '../constants';
import { Suggestion } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface HeroProps {
  onSearch?: (term: string) => void;
  onBrowseAll?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onSearch, onBrowseAll }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();

  const POPULAR_TAGS = [
    { label: t('hero.popular.web', 'Web Dev'), query: 'Web Dev' },
    { label: t('hero.popular.security', 'Cyber Sec'), query: 'Cyber Sec' },
    { label: t('hero.popular.ai', 'AI Consulting'), query: 'AI Consulting' },
    { label: t('hero.popular.crypto', 'Crypto'), query: 'Crypto' }
  ];

  const filteredSuggestions = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return [];

    const queryMap: Record<string, string> = {
      'تطوير': 'development',
      'برمجة': 'programming',
      'ويب': 'web',
      'تطوير الويب': 'web development',
      'أمن': 'security',
      'سيبراني': 'cyber',
      'الأمن السيبراني': 'cyber security',
      'ذكاء': 'ai',
      'اصطناعي': 'consulting',
      'استشارات الذكاء الاصطناعي': 'ai consulting',
      'سحابي': 'cloud',
      'تصميم': 'design',
      'جرافيك': 'graphic',
      'التصميم الجرافيكي': 'graphic design',
      'فيديو': 'video',
      'صوت': 'voice',
      'تعليق صوتي': 'voice over',
      'بيانات': 'data',
      'تسويق': 'seo',
      'web': 'تطوير الويب',
      'design': 'التصميم الجرافيكي',
      'ai': 'استشارات الذكاء الاصطناعي',
      'voice': 'التعليق الصوتي',
      'video': 'تحرير الفيديو',
      'security': 'الأمن السيبراني',
      'data': 'علم البيانات'
    };

    const mappedQ = queryMap[q] || q;

    const matched = SUGGESTIONS.filter(s => {
      const text = t(s.text, s.text).toLowerCase();
      const cat = t(s.category, s.category).toLowerCase();
      return text.includes(q) || cat.includes(q) || text.includes(mappedQ) || cat.includes(mappedQ);
    });

    return matched.map(s => ({
      ...s,
      text: t(s.text, s.text),
      category: t(s.category, s.category)
    }));
  }, [searchTerm, language, t]);

  useEffect(() => {
    setShowAll(false);
  }, [searchTerm]);

  const displayedSuggestions = useMemo(() => {
    return showAll ? filteredSuggestions : filteredSuggestions.slice(0, 4);
  }, [filteredSuggestions, showAll]);

  const showDropdown = isFocused && (searchTerm.length > 0 || TRENDING_SEARCHES.length > 0);

  const handleSearch = (term: string = searchTerm) => {
    if (!term.trim()) return;

    if (onSearch) {
      onSearch(term);
    }
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const selectSuggestion = (suggestionText: string) => {
    setSearchTerm(suggestionText);
    handleSearch(suggestionText);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <section className="relative h-[650px] md:h-[720px] flex items-center z-20">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1920&q=80" alt="Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gray-900/60"></div>
        <div className="absolute inset-0 hero-overlay-gradient"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
        <div className="max-w-3xl">
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] mb-8 drop-shadow-xl">
            <>{t('hero.titlePrefix', 'Horr: Where')} <span className="orange-gradient-text italic">{t('hero.titleHighlight', 'Talent')}</span> {t('hero.titleSuffix', 'Meets Opportunity')}</>
          </h1>
          
          <div className="relative mb-6 group max-w-2xl" ref={suggestionRef}>
            <div className="relative flex items-center">
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onKeyDown={handleKeyDown}
                placeholder={t("hero.searchPlaceholder", "Try 'AI Consulting' or 'Cyber Security'")}
                className={`w-full ps-8 pe-56 py-6 text-xl rounded-2xl shadow-2xl focus:outline-none border-none ring-1 transition-all ${isFocused ? 'ring-orange-500/50' : 'ring-white/20'}`}
              />
              
              {searchTerm && (
                <button 
                  onClick={clearSearch}
                  className="absolute end-48 text-gray-400 hover:text-orange-600 transition-colors p-2"
                >
                  <i className="fas fa-times-circle text-xl"></i>
                </button>
              )}

              <button 
                onClick={() => handleSearch()}
                className="absolute end-2 top-2 bottom-2 px-10 orange-gradient text-white font-black rounded-xl hover:scale-[1.02] active:scale-95 transition-all text-lg shadow-lg"
              >
                {t("hero.searchBtn", "Search")}
              </button>
            </div>

            {showDropdown && (
              <div className="absolute top-full start-0 end-0 mt-3 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[500px] no-scrollbar">
                <div className="py-1 pb-0">
                  {searchTerm.length > 0 ? (
                    <>
                      {filteredSuggestions.length > 0 ? (
                        <>
                          <div className="sticky top-0 bg-white px-4 py-2 text-[9px] uppercase tracking-widest text-gray-400 font-black border-b border-gray-50 flex justify-between z-10">
                            <span>{t("hero.matchingServices", "Matching Services")}</span>
                            <span>{t("hero.foundCount", `Found ${filteredSuggestions.length}`).replace('{n}', String(filteredSuggestions.length))}</span>
                          </div>
                          
                          <div className="flex flex-col">
                            {displayedSuggestions.map((suggestion) => (
                              <button
                                key={suggestion.text}
                                onClick={() => selectSuggestion(suggestion.text)}
                                className="w-full text-start px-4 py-2.5 hover:bg-orange-50 flex items-center gap-3 transition-colors group"
                              >
                                <div className="w-9 h-9 rounded-xl bg-gray-50 dark:bg-slate-100 flex items-center justify-center text-[16px] group-hover:bg-orange-600 group-hover:text-white transition-all shrink-0">
                                  {suggestion.icon}
                                </div>
                                <div className="flex-grow min-w-0">
                                  <span className="text-gray-900 font-semibold block text-[15px] truncate leading-tight mb-0.5">{suggestion.text}</span>
                                  <span className="text-[11px] font-black uppercase tracking-tight text-orange-500">{suggestion.category}</span>
                                </div>
                                <i className="fas fa-arrow-right rtl:rotate-180 text-gray-200 group-hover:text-orange-400 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-all text-xs"></i>
                              </button>
                            ))}
                          </div>
                          
                          {filteredSuggestions.length > 4 && (
                            <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm p-3 pt-1 border-t border-gray-50 z-20">
                              <button 
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setShowAll(!showAll);
                                }}
                                className="w-full py-3 orange-gradient text-white font-bold rounded-xl shadow-lg hover:opacity-95 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(139,92,246,0.3)] active:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2 group text-xs tracking-wider"
                              >
                                {showAll ? (
                                  <>{t("hero.showLess", "Show Less")} <i className="fas fa-chevron-up group-hover:-translate-y-1 transition-transform"></i></>
                                ) : (
                                  <>+ {filteredSuggestions.length - 4} {t("hero.moreServices", "More Services")} <i className="fas fa-chevron-down group-hover:translate-y-1 transition-transform"></i></>
                                )}
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="p-8 text-center">
                          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 text-xl mx-auto mb-3">
                            <i className="fas fa-search"></i>
                          </div>
                          <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t("hero.noSuggestions", "No matching suggestions")}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{t("hero.tryAnother", "Try another keyword")}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2 text-[9px] uppercase tracking-widest text-gray-400 font-black border-b border-gray-50">
                        {t("hero.trending", "Trending on Horr")}
                      </div>
                      <div className="pb-1">
                        {TRENDING_SEARCHES.map((term) => (
                          <button
                            key={term}
                            onClick={() => selectSuggestion(t(term, term))}
                            className="w-full text-start px-5 py-3 hover:bg-orange-50 flex items-center gap-3 transition-colors group"
                          >
                            <i className="fas fa-chart-line text-orange-300 group-hover:text-orange-500 transition-colors text-xs"></i>
                            <span className="text-gray-700 font-semibold text-[14px]">
                              {t(term, term)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 text-white">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-bold text-orange-200/80 text-sm uppercase tracking-widest">{t("hero.popular", "Popular:")}</span>
              {POPULAR_TAGS.map(tag => (
                <button 
                  key={tag.label} 
                  onClick={() => {
                    setSearchTerm(tag.label);
                    handleSearch(tag.query);
                  }}
                  className="px-5 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:orange-gradient hover:border-transparent transition-all font-semibold text-xs uppercase tracking-widest"
                >
                  {tag.label}
                </button>
              ))}
            </div>

            <button 
              onClick={onBrowseAll}
              className="group flex items-center gap-3 text-orange-300 font-black uppercase tracking-[0.2em] text-sm hover:text-white transition-colors"
            >
              {t("hero.browseAll", "Browse All Services")}
              <i className="fas fa-arrow-right rtl:rotate-180 transition-transform group-hover:translate-x-2 rtl:group-hover:-translate-x-2"></i>
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 end-12 text-white text-end hidden xl:block">
        <div className="flex items-center gap-4 justify-end mb-3">
          <div className="flex -space-x-3 rtl:space-x-reverse">
            {[10, 20, 30].map(i => (
              <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="w-10 h-10 rounded-full border-2 border-orange-500 shadow-xl" alt="Pro" />
            ))}
          </div>
          <p className="text-sm font-bold tracking-tight bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">{t("hero.trustedByCount", "Trusted by over 500 Fortune 1000 companies")}</p>
        </div>
        <p className="text-sm text-orange-300 font-medium italic">{t("hero.testimonialQuote", "\"Horr revolutionized how fast we scale our business.\"")}</p>
        <p className="text-xs text-white/60 mt-1 uppercase font-bold tracking-tighter">{t("hero.testimonialAuthor", "— Head of Design, TechFlow")}</p>
      </div>
    </section>
  );
};
