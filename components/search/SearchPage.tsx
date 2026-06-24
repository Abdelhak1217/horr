
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, CATEGORY_ICONS } from '../../constants';
import { SearchFilters, Gig } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface SearchPageProps {
  initialQuery: string;
  onServiceSelect: (id: string) => void;
  onBack: () => void;
  allGigs: Gig[];
}

export const SearchPage: React.FC<SearchPageProps> = ({ initialQuery, onServiceSelect, onBack, allGigs }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { t, language } = useLanguage();

  const titleToKeyMap: Record<string, string> = {
    "تطوير الويب": "cat.webdev", "Web Development": "cat.webdev",
    "التصميم الجرافيكي": "cat.graphic", "Graphic Design": "cat.graphic",
    "استشارات الذكاء الاصطناعي": "cat.ai", "AI Consulting": "cat.ai",
    "التعليق الصوتي": "cat.voiceover", "Voice Over": "cat.voiceover",
    "تحرير الفيديو": "cat.video", "Video Editing": "cat.video",
    "الأمن السيبراني": "cat.cyber", "Cyber Security": "cat.cyber",
    "العملات الرقمية والبلوكشين": "cat.crypto", "Crypto & Blockchain": "cat.crypto",
    "علم البيانات": "cat.data", "Data Science": "cat.data"
  };

  const getCategoryTranslation = (catName: string) => {
    const key = titleToKeyMap[catName];
    return key ? t(key, catName) : catName;
  };

  const [filters, setFilters] = useState<SearchFilters>(() => {
    const isCategory = CATEGORIES.includes(initialQuery);
    return {
      query: isCategory ? '' : initialQuery,
      categories: isCategory ? [initialQuery] : [],
      minPrice: 0,
      maxPrice: 5000,
      deliveryTime: null,
      sellerLevels: [],
      rating: null,
      sortBy: 'relevance'
    };
  });

  useEffect(() => {
    const isCategory = CATEGORIES.includes(initialQuery);
    setFilters(prev => ({
      ...prev,
      query: isCategory ? '' : initialQuery,
      categories: isCategory ? [initialQuery] : []
    }));
  }, [initialQuery]);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, [filters]);

  const filteredResults = useMemo(() => {
    let results = [...allGigs];

    // Query match
    if (filters.query) {
      const q = filters.query.toLowerCase();
      results = results.filter(g => g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q));
    }

    // Category match
    if (filters.categories.length > 0) {
      results = results.filter(g => filters.categories.includes(g.category));
    }

    // Price range
    results = results.filter(g => g.priceUSD >= filters.minPrice && g.priceUSD <= filters.maxPrice);

    // Delivery time
    if (filters.deliveryTime !== null) {
      results = results.filter(g => g.deliveryTime <= (filters.deliveryTime || 30));
    }

    // Seller level
    if (filters.sellerLevels.length > 0) {
      results = results.filter(g => filters.sellerLevels.includes(g.seller.level));
    }

    // Sorting
    results.sort((a, b) => {
      if (filters.sortBy === 'price_low') return a.priceUSD - b.priceUSD;
      if (filters.sortBy === 'price_high') return b.priceUSD - a.priceUSD;
      if (filters.sortBy === 'newest') return b.orders - a.orders;
      return 0;
    });

    return results;
  }, [filters, allGigs]);

  const toggleCategory = (cat: string) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter(c => c !== cat)
        : [...prev.categories, cat]
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      query: '',
      categories: [],
      minPrice: 0,
      maxPrice: 5000,
      deliveryTime: null,
      sellerLevels: [],
      rating: null,
      sortBy: 'relevance'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pt-32 pb-24">
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-gray-400 hover:text-orange-600 transition-all font-black uppercase text-[10px] tracking-[0.2em] group"
        >
          <div className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-800 flex items-center justify-center group-hover:border-orange-500 group-hover:bg-orange-50 dark:group-hover:bg-orange-900/10 transition-all shadow-sm">
            <i className="fas fa-arrow-left group-hover:-translate-x-1 rtl:group-hover:translate-x-1 transition-transform rtl:rotate-180"></i>
          </div>
          <span>{t("search.backToHome", "Back to Home")}</span>
        </button>
      </div>

      <div className="mb-12">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">
          {filters.query ? t("search.resultsFor", "Search results for \"{0}\"").replace('{0}', filters.query) : t("hero.browseAll", "Browse All Services")}
        </h1>
        <p className="text-gray-500 font-medium">
          {t("search.servicesAvailable", "{0} specialized services available on Horr").replace('{0}', filteredResults.length.toString())}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden w-full py-4 bg-white dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-2xl font-black uppercase text-[10px] tracking-widest text-orange-600 shadow-sm flex items-center justify-center gap-3"
        >
          <i className="fas fa-filter"></i> {t("search.filtersAndSorting", "Filters & Sorting")}
        </button>

        <aside className={`fixed inset-0 z-[60] bg-white dark:bg-darkBg lg:relative lg:inset-auto lg:z-auto lg:bg-transparent lg:w-72 lg:block ${isSidebarOpen ? 'block' : 'hidden'}`}>
          <div className="h-full p-6 lg:p-0 overflow-y-auto space-y-10 no-scrollbar">
            <div className="flex justify-between items-center lg:hidden mb-10">
              <span className="text-2xl font-black orange-gradient-text">{t("search.filters", "Filters")}</span>
              <button onClick={() => setIsSidebarOpen(false)} className="text-2xl"><i className="fas fa-times"></i></button>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t("search.filter.category", "Categories")}</h3>
              <div className="space-y-2">
                {CATEGORIES.map(cat => (
                  <label
                    key={cat}
                    className={`category-item-container flex items-center justify-between p-3 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/10 cursor-pointer group transition-all gap-2 ${filters.categories.includes(cat) ? 'selected bg-orange-50 dark:bg-orange-900/10 border-s-2 border-orange-500 rounded-s-none ps-2.5' : ''}`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center transition-all ${filters.categories.includes(cat) ? 'orange-gradient text-white shadow-md' : 'bg-gray-50 dark:bg-slate-800 text-gray-400 group-hover:text-orange-600'}`}>
                        <i className={`fas ${CATEGORY_ICONS[cat] || 'fa-tag'} text-xs`}></i>
                      </div>
                      <span className={`category-item text-sm font-semibold truncate transition-colors ${filters.categories.includes(cat) ? 'text-orange-600 font-black' : 'text-gray-500 group-hover:text-orange-400'}`}>
                        {getCategoryTranslation(cat)}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t("search.filter.price", "Price Range")}</h3>
              <div className="space-y-6">
                <input
                  type="range"
                  min="0"
                  max="5000"
                  step="50"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
                />
                <div className="flex justify-between items-center gap-4">
                  <div className="flex-1 p-3 bg-gray-50 dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-xl">
                    <span className="text-[9px] block text-gray-400 font-black uppercase mb-1">{t("search.filter.minPrice", "Min Price")}</span>
                    <span className="font-bold text-sm text-gray-900 dark:text-white">$0</span>
                  </div>
                  <div className="flex-1 p-3 bg-gray-50 dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-xl">
                    <span className="text-[9px] block text-gray-400 font-black uppercase mb-1">{t("search.filter.maxPrice", "Max Price")}</span>
                    <span className="font-bold text-sm text-gray-900 dark:text-white">${filters.maxPrice}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t("search.filter.delivery", "Delivery Time")}</h3>
              <div className="space-y-2">
                {[
                  { label: t("search.delivery.any", "Any Time"), val: null },
                  { label: t("search.delivery.24h", "Up to 24 hours"), val: 1 },
                  { label: t("search.delivery.3d", "Up to 3 days"), val: 3 },
                  { label: t("search.delivery.7d", "Up to 7 days"), val: 7 }
                ].map(time => (
                  <label key={time.label} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer group transition-all">
                    <input
                      type="radio"
                      name="delivery"
                      checked={filters.deliveryTime === time.val}
                      onChange={() => setFilters({ ...filters, deliveryTime: time.val })}
                      className="w-4 h-4 accent-orange-600 cursor-pointer"
                    />
                    <span className={`text-sm font-semibold transition-colors ${filters.deliveryTime === time.val ? 'text-orange-600 font-black' : 'text-gray-500 group-hover:text-orange-400'}`}>
                      {time.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <button onClick={clearAllFilters} className="w-full py-4 border-2 border-dashed border-gray-200 dark:border-slate-800 text-gray-400 hover:text-red-500 hover:border-red-500 transition-all rounded-2xl text-[10px] font-black uppercase tracking-widest">{t("search.filter.clear", "Clear All Filters")}</button>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden w-full py-5 orange-gradient text-white rounded-2xl font-black uppercase tracking-widest shadow-xl">
              {t("search.showResults", "Show {0} results").replace('{0}', filteredResults.length.toString())}
            </button>
          </div>
        </aside>

        <div className="flex-grow space-y-8">
          <div className="bg-white dark:bg-darkCard rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-center p-4 gap-4">
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-4 whitespace-nowrap">{t("search.activeFilters", "Active Filters:")}</span>
                <div className="flex items-center gap-2">
                  {filters.categories.map(c => (
                    <span key={c} className="bg-orange-600 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-orange-500/20 whitespace-nowrap group">
                      <i className={`fas ${CATEGORY_ICONS[c] || 'fa-tag'} opacity-60`}></i>
                      {getCategoryTranslation(c)}
                      <button onClick={() => toggleCategory(c)} className="hover:scale-125 transition-transform"><i className="fas fa-times"></i></button>
                    </span>
                  ))}
                  {filters.deliveryTime !== null && (
                    <span className="bg-orange-500 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-orange-500/20 whitespace-nowrap">
                      <i className="fas fa-clock opacity-60"></i>
                      {t("search.deliveryDays", "Delivery: {0} days").replace('{0}', filters.deliveryTime.toString())}
                      <button onClick={() => setFilters({ ...filters, deliveryTime: null })} className="hover:scale-125 transition-transform"><i className="fas fa-times"></i></button>
                    </span>
                  )}
                  {filters.categories.length === 0 && filters.deliveryTime === null && <span className="text-[9px] font-bold text-gray-300 italic uppercase">{t("search.none", "None")}</span>}
                </div>
              </div>
              <div className="flex items-center gap-4 border-t md:border-t-0 md:border-s border-gray-100 dark:border-slate-800 ps-0 md:ps-6 pt-4 md:pt-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t("search.sortBy", "Sort By:")}</span>
                <select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })} className="bg-transparent font-black text-sm text-orange-600 outline-none cursor-pointer uppercase tracking-tight">
                  <option value="relevance">{t("search.sort.relevance", "Relevance")}</option>
                  <option value="newest">{t("search.sort.newest", "Newest")}</option>
                  <option value="price_low">{t("search.sort.priceLow", "Price: Low to High")}</option>
                  <option value="price_high">{t("search.sort.priceHigh", "Price: High to Low")}</option>
                </select>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-100 dark:bg-darkCard h-80 rounded-[40px] animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              {filteredResults.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {filteredResults.map(gig => {
                    const getSellerLevelTranslation = (level: string) => {
                      switch (level) {
                        case 'بائع جديد':
                        case 'New Seller': return t('search.newSeller', 'New Seller');
                        case 'مستوى 1':
                        case 'Level 1': return t('search.level1', 'Level 1');
                        case 'مستوى 2':
                        case 'Level 2': return t('search.level2', 'Level 2');
                        case 'الأعلى تقييماً':
                        case 'Top Rated': return t('search.topRated', 'Top Rated');
                        case 'برو':
                        case 'Pro': return t('search.pro', 'Pro');
                        case 'محترف':
                        case 'Professional': return t('search.pro', 'Pro');
                        default: return level;
                      }
                    };
                    return (
                      <Link to={`/gig/${gig.id}`} key={gig.id} className="group bg-white dark:bg-darkCard rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-orange-500/10 border border-gray-100 dark:border-slate-800 transition-all duration-500 cursor-pointer flex flex-col">
                        <div className="relative h-48 overflow-hidden">
                          {/* Fix: Using correct property name 'image' as per Gig interface definition */}
                          <img src={gig.image} alt={gig.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          <div className="absolute top-4 end-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <i className={`fas ${CATEGORY_ICONS[gig.category] || 'fa-tag'} text-[8px]`}></i>
                            {getCategoryTranslation(gig.category)}
                          </div>
                          {gig.seller.level === 'Pro' && (
                            <div className="absolute top-4 start-4 px-3 py-1 orange-gradient rounded-full text-white text-[10px] font-black uppercase tracking-widest shadow-lg">{t("search.pro", "Pro")}</div>
                          )}
                        </div>
                        <div className="p-6 flex-grow flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-3 mb-4">
                              <img src={gig.seller.avatar} className="w-8 h-8 rounded-full border-2 border-orange-500" alt={gig.seller.name} />
                              <div>
                                <div className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tighter">{gig.seller.name}</div>
                                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.1em]">{getSellerLevelTranslation(gig.seller.level)}</div>
                              </div>
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white leading-tight line-clamp-2 group-hover:text-orange-600 transition-colors mb-4">{gig.title}</h3>
                            <div className="flex items-center gap-1 mb-6">
                              <i className="fas fa-star text-yellow-400 text-xs"></i>
                              <span className="text-xs font-black text-gray-900 dark:text-white">{gig.seller.rating}</span>
                              <span className="text-xs text-gray-400">({gig.seller.reviewsCount})</span>
                            </div>
                          </div>
                          <div className="pt-4 border-t border-gray-50 dark:border-slate-800 flex justify-between items-center">
                            <button className="text-gray-300 hover:text-red-500 transition-colors"><i className="far fa-heart text-xl"></i></button>
                            <div className="text-end">
                              <div className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t("search.startsAt", "Starts at")}</div>
                              <div className="text-xl font-black text-gray-900 dark:text-white">${gig.priceUSD} / {gig.priceDZD} DZD</div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-32 bg-gray-50 dark:bg-darkCard/30 rounded-[40px] border-2 border-dashed border-gray-200 dark:border-slate-800">
                  <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-gray-300 text-4xl mx-auto mb-6"><i className="fas fa-search"></i></div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">{t("search.noResultsTitle", "No results found")}</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium">{t("search.noResultsDesc", "Try adjusting your filters or search term to find the right talent.")}</p>
                  <button onClick={clearAllFilters} className="px-8 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all uppercase tracking-widest">{t("search.filter.clear", "Clear All Filters")}</button>
                </div>
              )}
            </>
          )}

          {filteredResults.length > 0 && (
            <div className="flex justify-center pt-10">
              <nav className="flex items-center gap-2">
                <button className="w-12 h-12 rounded-2xl border border-gray-200 dark:border-slate-800 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-all"><i className="fas fa-chevron-left rtl:rotate-180"></i></button>
                <button className="w-12 h-12 rounded-2xl orange-gradient text-white font-black shadow-lg">1</button>
                <button className="w-12 h-12 rounded-2xl border border-gray-200 dark:border-slate-800 font-black text-gray-400 hover:text-orange-600 transition-all">2</button>
                <button className="w-12 h-12 rounded-2xl border border-gray-200 dark:border-slate-800 font-black text-gray-400 hover:text-orange-600 transition-all">3</button>
                <button className="w-12 h-12 rounded-2xl border border-gray-200 dark:border-slate-800 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-all"><i className="fas fa-chevron-right rtl:rotate-180"></i></button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
