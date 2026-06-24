
import React, { useState, useRef, useEffect } from 'react';
import { CATEGORIES } from '../../constants';
import { Gig, User } from '../../types';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../contexts/LanguageContext';

interface GigCreationFormProps {
  onClose: () => void;
  onSuccess: (gig: Gig) => void;
  initialGig?: Gig;
  user: User;
}

type TabType = 'overview' | 'pricing' | 'description' | 'gallery' | 'video' | 'settings' | 'success';

export const GigCreationForm: React.FC<GigCreationFormProps> = ({ onClose, onSuccess, initialGig, user }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [formData, setFormData] = useState({
    title: initialGig ? initialGig.title.replace(/^(I will|سأقوم بـ)\s*/i, '') : '',
    category: initialGig ? initialGig.category : 'Web Development',
    description: initialGig?.description || '',
    packages: {
      basic: { priceUSD: initialGig?.packagesData?.basic.priceUSD || 50, priceDZD: initialGig?.packagesData?.basic.priceDZD || 10000, deliveryTime: initialGig?.packagesData?.basic.deliveryTime || 3 },
      standard: { priceUSD: initialGig?.packagesData?.standard.priceUSD || 200, priceDZD: initialGig?.packagesData?.standard.priceDZD || 40000, deliveryTime: initialGig?.packagesData?.standard.deliveryTime || 5 },
      premium: { priceUSD: initialGig?.packagesData?.premium.priceUSD || 350, priceDZD: initialGig?.packagesData?.premium.priceDZD || 70000, deliveryTime: initialGig?.packagesData?.premium.deliveryTime || 7 },
    },
    image: initialGig ? initialGig.image : '',
    gallery: initialGig?.gallery || [] as string[],
    videoUrl: initialGig?.videoUrl || '',
    tags: ['React', 'Next.js', 'Tailwind'],
    settings: {
      isActive: true,
      instantBooking: true,
      requireRequirements: true
    }
  });

  const mainImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'overview', label: t('gig.tab.overview', 'Overview'), icon: 'fa-info-circle' },
    { id: 'pricing', label: t('gig.tab.pricing', 'Pricing'), icon: 'fa-tag' },
    { id: 'description', label: t('gig.tab.description', 'Description'), icon: 'fa-align-left' },
    { id: 'gallery', label: t('gig.tab.gallery', 'Gallery'), icon: 'fa-images' },
    { id: 'video', label: t('gig.tab.video', 'Promo Video'), icon: 'fa-film' },
    { id: 'settings', label: t('gig.tab.settings', 'Settings'), icon: 'fa-cog' },
  ];

  const getFullTitle = () => {
    const title = formData.title.trim();
    const iWill = t('gig.iWill', 'I will');
    return title.startsWith(iWill) ? title : `${iWill} ${title}`;
  };

  const handleSave = () => {
    const newGig: Gig = {
      id: initialGig ? initialGig.id : `GIG-${Date.now()}`,
      creatorId: initialGig ? initialGig.creatorId : (user?.id || 'guest_' + Date.now()),
      title: getFullTitle(),
      priceUSD: formData.packages.basic.priceUSD,
      priceDZD: formData.packages.basic.priceDZD,
      views: initialGig ? initialGig.views : 0,
      orders: initialGig ? initialGig.orders : 0,
      category: formData.category,
      deliveryTime: formData.packages.basic.deliveryTime,
      image: formData.image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&h=800&q=80',
      description: formData.description,
      gallery: formData.gallery,
      videoUrl: formData.videoUrl,
      packagesData: {
        basic: formData.packages.basic,
        standard: formData.packages.standard,
        premium: formData.packages.premium,
      },
      seller: initialGig ? initialGig.seller : {
        name: user?.name || 'Guest User',
        avatar: user?.avatar || 'https://i.pravatar.cc/150?u=guest',
        rating: 5.0,
        level: 'New Seller',
        reviewsCount: 0
      }
    };

    if (!initialGig) {
      setActiveTab('success');
      setFormData(prev => ({ ...prev, _final: newGig } as any));
    } else {
      onSuccess(newGig);
    }
  };

  const [isUploadingVideo, setIsUploadingVideo] = useState(false);

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        alert(t('gig.video.invalid', 'Please upload a valid video file.'));
        return;
      }

      setIsUploadingVideo(true);
      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('gig-assets')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('gig-assets')
          .getPublicUrl(fileName);

        setFormData(prev => ({ ...prev, videoUrl: publicUrl }));
      } catch (err) {
        console.error("Video upload failed:", err);
        alert(t('gig.video.fail', 'Failed to upload video to server. Please check file size and format.'));
      } finally {
        setIsUploadingVideo(false);
      }
    }
  };

  const updatePackage = (tier: 'basic' | 'standard' | 'premium', field: 'priceUSD' | 'priceDZD' | 'deliveryTime', value: number) => {
    setFormData(prev => ({
      ...prev,
      packages: {
        ...prev.packages,
        [tier]: {
          ...prev.packages[tier],
          [field]: value
        }
      }
    }));
  };

  const handleMainImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormData({ ...formData, image: event.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const remainingSlots = 5 - formData.gallery.length;
      const filesToProcess = Array.from(files).slice(0, remainingSlots);

      filesToProcess.forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setFormData(prev => ({
              ...prev,
              gallery: [...prev.gallery, event.target!.result as string]
            }));
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  if (activeTab === 'success') {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-8 py-20 bg-white dark:bg-darkCard rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 animate-in zoom-in duration-500 max-w-2xl mx-auto w-full">
        <div className="w-32 h-32 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-full flex items-center justify-center text-6xl shadow-inner">
          <i className="fas fa-check"></i>
        </div>
        <div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('gig.success.title', 'Gig Published!')}</h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-4 max-w-md mx-auto">
            {t('gig.success.desc', 'Your new gig is now active. It may take up to 24 hours to appear in search results.')}
          </p>
        </div>
        <button
          onClick={() => onSuccess((formData as any)._final)}
          className="px-12 py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all uppercase tracking-widest"
        >
          {t('gig.success.dashboard', 'Go to Dashboard')}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>

      <div className="relative w-full max-w-5xl bg-white dark:bg-darkCard rounded-[32px] overflow-hidden shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex flex-col h-full max-h-[90vh] theme-transition animate-in slide-in-from-bottom-8 duration-500 box-border">

        <header className="px-8 py-6 orange-gradient text-white flex justify-between items-center shrink-0 w-full">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <i className="fas fa-edit opacity-60"></i>
              {initialGig ? t('gig.header.edit', 'Edit Gig') : t('gig.header.create', 'Create New Gig')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
          >
            <i className="fas fa-times"></i>
          </button>
        </header>

        <nav className="flex bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar shrink-0 w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 md:px-5 py-4 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-b-2 ${activeTab === tab.id
                ? 'text-orange-600 border-orange-600 bg-white dark:bg-darkCard shadow-sm'
                : 'text-gray-400 border-transparent hover:text-gray-600 dark:hover:text-gray-200'
                }`}
            >
              <i className={`fas ${tab.icon} text-sm`}></i>
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="flex-grow overflow-y-auto overflow-x-hidden p-8 md:p-12 no-scrollbar bg-white dark:bg-darkCard w-full">
          {activeTab === 'overview' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.overview.titleLabel', 'Gig Title')}</label>
                <div className="relative group w-full">
                  <div className="absolute start-6 top-6 text-xl font-black text-gray-400 select-none">{t('gig.iWill', 'I will')}</div>
                  <textarea
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full ps-25 pe-8 py-6 bg-gray-50 dark:bg-darkBg border-2 border-transparent focus:border-orange-500 rounded-3xl outline-none text-xl font-black text-gray-900 dark:text-white resize-none h-32 transition-all shadow-inner"
                    placeholder={t('gig.overview.titlePlaceholder', 'do something amazing that people will love...')}
                  ></textarea>
                </div>
                <p className="text-xs text-gray-400 font-medium italic">{t('gig.overview.titleHint', 'Make it catchy and descriptive. Max 80 characters.')}</p>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.overview.categoryLabel', 'Select Category')}</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full">
                  {CATEGORIES.map(cat => {
                    const getCategoryTranslation = (c: string) => {
                      switch (c) {
                        case 'Web Development': return t('category.webDev', 'Web Development');
                        case 'Mobile Development': return t('category.mobileDev', 'Mobile Development');
                        case 'UI/UX Design': return t('category.design', 'UI/UX Design');
                        case 'Logo & Branding': return t('category.branding', 'Logo & Branding');
                        case 'SEO & Marketing': return t('category.marketing', 'SEO & Marketing');
                        case 'Writing & Translation': return t('category.writing', 'Writing & Translation');
                        case 'Video & Animation': return t('category.video', 'Video & Animation');
                        default: return c;
                      }
                    };
                    return (
                      <button
                        key={cat}
                        onClick={() => setFormData({ ...formData, category: cat })}
                        className={`p-4 rounded-2xl border-2 text-[10px] font-black uppercase tracking-widest transition-all break-words text-center ${formData.category === cat ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10 text-orange-600' : 'border-gray-100 dark:border-slate-800 text-gray-400 hover:border-orange-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}
                      >
                        {getCategoryTranslation(cat)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
                {(['basic', 'standard', 'premium'] as const).map((tier) => {
                  const getTierTranslation = (tStr: string) => {
                    switch (tStr) {
                      case 'basic': return t('gig.pricing.basic', 'Basic');
                      case 'standard': return t('gig.pricing.standard', 'Standard');
                      case 'premium': return t('gig.pricing.premium', 'Premium');
                      default: return tStr;
                    }
                  };
                  return (
                    <div key={tier} className="bg-gray-50 dark:bg-darkBg p-8 rounded-[40px] border border-gray-100 dark:border-slate-800 space-y-8 relative group overflow-hidden w-full">
                      <div className="absolute top-0 end-0 w-24 h-24 bg-orange-500/5 -me-12 -mt-12 rounded-full"></div>
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-[0.2em]">{getTierTranslation(tier)}</h4>
                        <i className={`fas ${tier === 'basic' ? 'fa-leaf' : tier === 'standard' ? 'fa-gem' : 'fa-crown'} text-orange-500/30`}></i>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('gig.pricing.price', 'Price ($)')}</label>
                          <div className="flex items-center bg-white dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-orange-500/20">
                            <button onClick={() => updatePackage(tier, 'priceUSD', Math.max(5, formData.packages[tier].priceUSD - 5))} className="w-12 h-12 flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 active:scale-90 transition-all">
                              <i className="fas fa-minus text-xs"></i>
                            </button>
                            <input
                              type="number"
                              value={formData.packages[tier].priceUSD}
                              onChange={(e) => updatePackage(tier, 'priceUSD', parseInt(e.target.value) || 0)}
                              className="w-full bg-transparent text-center font-black text-lg text-gray-900 dark:text-white outline-none py-3"
                            />
                            <button onClick={() => updatePackage(tier, 'priceUSD', formData.packages[tier].priceUSD + 5)} className="w-12 h-12 flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 active:scale-90 transition-all">
                              <i className="fas fa-plus text-xs"></i>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('gig.pricing.priceDZD', 'Price (DZD)')}</label>
                          <div className="flex items-center bg-white dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-orange-500/20">
                            <button onClick={() => updatePackage(tier, 'priceDZD', Math.max(1000, formData.packages[tier].priceDZD - 1000))} className="w-12 h-12 flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 active:scale-90 transition-all">
                              <i className="fas fa-minus text-xs"></i>
                            </button>
                            <input
                              type="number"
                              value={formData.packages[tier].priceDZD}
                              onChange={(e) => updatePackage(tier, 'priceDZD', parseInt(e.target.value) || 0)}
                              className="w-full bg-transparent text-center font-black text-lg text-gray-900 dark:text-white outline-none py-3"
                            />
                            <button onClick={() => updatePackage(tier, 'priceDZD', formData.packages[tier].priceDZD + 1000)} className="w-12 h-12 flex items-center justify-center bg-gray-50 dark:bg-slate-800 text-gray-400 hover:text-orange-600 active:scale-90 transition-all">
                              <i className="fas fa-plus text-xs"></i>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('gig.pricing.deliveryTime', 'Delivery Time (Days)')}</label>
                          <select
                            value={formData.packages[tier].deliveryTime}
                            onChange={(e) => updatePackage(tier, 'deliveryTime', parseInt(e.target.value))}
                            className="w-full px-5 py-4 bg-white dark:bg-darkCard border border-gray-100 dark:border-slate-800 rounded-2xl outline-none text-sm font-black text-gray-700 dark:text-white appearance-none cursor-pointer"
                          >
                            {[1, 2, 3, 4, 5, 7, 10, 14, 21, 30].map(d => (
                              <option key={d} value={d}>
                                {d === 1 ? t('gig.pricing.1day', 'Delivery in 1 day') : d === 2 ? t('gig.pricing.2days', 'Delivery in 2 days') : t('gig.pricing.ndays', 'Delivery in {{days}} days').replace('{{days}}', d.toString())}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'description' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.desc.label', 'Describe your gig in detail')}</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-3xl p-10 h-80 focus:ring-2 focus:ring-orange-500 outline-none text-gray-700 dark:text-gray-300 font-medium resize-none shadow-inner theme-transition leading-relaxed"
                placeholder={t('gig.desc.placeholder', 'Explain what you offer, your workflow, and what the client can expect. Be clear and professional.')}
              ></textarea>
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-gray-400">
                <span>{t('gig.desc.minChars', '120 characters minimum for best results')}</span>
                <span>{formData.description.length} / 2500</span>
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.gallery.mainImage', 'Primary Thumbnail')}</label>
                  {formData.image && <button onClick={() => setFormData({ ...formData, image: '' })} className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline">{t('gig.gallery.removeImage', 'Remove Image')}</button>}
                </div>
                <div
                  onClick={() => !formData.image && mainImageInputRef.current?.click()}
                  className={`relative aspect-video rounded-[40px] overflow-hidden border-2 border-dashed transition-all group cursor-pointer w-full ${formData.image
                    ? 'border-transparent shadow-2xl'
                    : 'border-orange-200 dark:border-orange-900 bg-orange-50/20 dark:bg-orange-900/5 hover:bg-orange-50/50'
                    }`}
                >
                  {formData.image ? (
                    <>
                      <img src={formData.image} className="w-full h-full object-cover" alt="Primary" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <button onClick={(e) => { e.stopPropagation(); mainImageInputRef.current?.click(); }} className="w-14 h-14 bg-white text-orange-600 rounded-full flex items-center justify-center shadow-xl"><i className="fas fa-sync-alt"></i></button>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 text-3xl shadow-sm"><i className="fas fa-cloud-upload-alt"></i></div>
                      <div className="text-center">
                        <span className="block text-sm font-black uppercase tracking-widest text-gray-700 dark:text-white">{t('gig.gallery.clickToUploadMain', 'Click to upload main image')}</span>
                        <span className="text-[10px] font-bold text-gray-400">{t('gig.gallery.dragDrop', 'Drag and drop supported')}</span>
                      </div>
                    </div>
                  )}
                  <input type="file" ref={mainImageInputRef} onChange={handleMainImageUpload} className="hidden" accept="image/*" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.gallery.portfolio', 'Portfolio Gallery (Up to 5 images)')}</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                  {formData.gallery.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group shadow-md border border-gray-100 dark:border-slate-800">
                      <img src={img} className="w-full h-full object-cover" alt={`Portfolio ${idx}`} />
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, gallery: prev.gallery.filter((_, i) => i !== idx) }))}
                        className="absolute top-2 end-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))}
                  {formData.gallery.length < 5 && (
                    <button
                      onClick={() => galleryImageInputRef.current?.click()}
                      className="aspect-square rounded-2xl border-2 border-dashed border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center text-gray-300 hover:text-orange-500 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                    >
                      <i className="fas fa-plus text-xl mb-1"></i>
                      <span className="text-[9px] font-black uppercase">{t('gig.gallery.addMore', 'Add More')}</span>
                    </button>
                  )}
                  <input type="file" ref={galleryImageInputRef} onChange={handleGalleryImageUpload} className="hidden" accept="image/*" multiple />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <div className="p-8 bg-orange-50 dark:bg-orange-900/10 rounded-[32px] border border-orange-100 dark:border-orange-800 flex flex-col items-center text-center space-y-6 w-full">
                <div className="w-20 h-20 rounded-full bg-white dark:bg-darkCard flex items-center justify-center text-orange-600 text-3xl shadow-lg">
                  <i className="fas fa-video"></i>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('gig.video.title', 'Promo Video')}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                    {t('gig.video.desc', 'Upload a high-quality video to showcase your gig. Videos increase engagement by up to 40%.')}
                  </p>
                </div>

                {!formData.videoUrl && (
                  <div className="space-y-4">
                    <button
                      onClick={() => videoInputRef.current?.click()}
                      disabled={isUploadingVideo}
                      className="px-10 py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest flex items-center gap-3 disabled:opacity-50"
                    >
                      {isUploadingVideo ? (
                        <><i className="fas fa-spinner fa-spin"></i> {t('gig.video.uploading', 'Uploading...')}</>
                      ) : (
                        <><i className="fas fa-upload"></i> {t('gig.video.uploadBtn', 'Upload Video')}</>
                      )}
                    </button>
                    <input
                      type="file"
                      ref={videoInputRef}
                      onChange={handleVideoUpload}
                      className="hidden"
                      accept="video/*"
                    />
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                      {t('gig.video.formats', 'Supported formats: MP4, AVI, MOV (Max 50MB)')}
                    </p>
                  </div>
                )}

                {formData.videoUrl && (
                  <div className="w-full space-y-6">
                    <div className="relative aspect-video rounded-[32px] overflow-hidden shadow-2xl border-4 border-white dark:border-darkBg w-full">
                      <video
                        src={formData.videoUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex justify-center gap-4">
                      <button
                        onClick={() => videoInputRef.current?.click()}
                        className="px-8 py-3 bg-white dark:bg-darkCard border-2 border-orange-500/20 text-orange-600 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-orange-50 transition-all"
                      >
                        {t('gig.video.replace', 'Replace Video')}
                      </button>
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, videoUrl: '' }))}
                        className="px-8 py-3 text-red-500 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all"
                      >
                        {t('gig.video.remove', 'Remove Video')}
                      </button>
                    </div>
                    <input
                      type="file"
                      ref={videoInputRef}
                      onChange={handleVideoUpload}
                      className="hidden"
                      accept="video/*"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-300 w-full max-w-full">
              <div className="space-y-4 w-full">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('gig.settings.keywordsLabel', 'Search Keywords')}</label>
                <div
                  className="flex flex-wrap gap-2 p-6 bg-gray-50 dark:bg-darkBg rounded-3xl shadow-inner min-h-[80px] w-full box-border cursor-text transition-all focus-within:ring-2 focus-within:ring-orange-500/50"
                  onClick={() => tagInputRef.current?.focus()}
                >
                  {formData.tags.map(tag => (
                    <span key={tag} className="px-4 py-2 bg-white dark:bg-darkCard rounded-xl text-[10px] font-black uppercase tracking-widest text-orange-600 border border-orange-100 dark:border-orange-900/40 shadow-sm flex items-center gap-2 animate-in zoom-in duration-200">
                      {tag} <i className="fas fa-times opacity-40 cursor-pointer hover:opacity-100 hover:text-red-500 transition-colors" onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) })); }}></i>
                    </span>
                  ))}
                  <input
                    ref={tagInputRef}
                    type="text"
                    className="bg-transparent border-none outline-none text-xs font-bold text-gray-900 dark:text-white px-2 flex-grow min-w-[80px]"
                    placeholder={formData.tags.length === 0 ? t('gig.settings.keywordsPlaceholder', "Add keywords like 'React', 'Design'...") : ""}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = e.currentTarget.value.trim();
                        if (val && !formData.tags.includes(val)) {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, val] }));
                          e.currentTarget.value = '';
                        }
                      } else if (e.key === 'Backspace' && e.currentTarget.value === '' && formData.tags.length > 0) {
                        setFormData(prev => ({ ...prev, tags: prev.tags.slice(0, -1) }));
                      }
                    }}
                  />
                </div>
                <p className="text-[10px] text-gray-400 font-medium">{t('gig.settings.keywordsHint', 'Type and press Enter. Use relevant keywords to make your gig easy to find.')}</p>
              </div>

              <div className="p-8 bg-orange-50 dark:bg-orange-900/5 rounded-[32px] border border-orange-100 dark:border-orange-900/20 space-y-8 w-full box-border">
                <h4 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest">{t('gig.settings.metadataTitle', 'Metadata Settings')}</h4>

                {[
                  { key: 'isActive', label: t('gig.settings.isActive', 'Active Status'), desc: t('gig.settings.isActiveDesc', 'Visible in search results and marketplace') },
                  { key: 'instantBooking', label: t('gig.settings.instantBooking', 'Instant Booking'), desc: t('gig.settings.instantBookingDesc', 'Allow clients to order without prior contact') },
                  { key: 'requireRequirements', label: t('gig.settings.requireRequirements', 'Require Requirements'), desc: t('gig.settings.requireRequirementsDesc', 'Client must submit requirements to start the order') }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between w-full p-4 bg-white dark:bg-darkCard rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm transition-all hover:border-orange-200">
                    <div className="flex-grow min-w-0 pe-4">
                      <h5 className="text-xs font-black dark:text-white uppercase tracking-tight">{setting.label}</h5>
                      <p className="text-[10px] text-gray-500 font-medium mt-1 truncate">{setting.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={formData.settings[setting.key as keyof typeof formData.settings]}
                        onChange={(e) => setFormData(prev => ({ ...prev, settings: { ...prev.settings, [setting.key]: e.target.checked } }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600 shadow-inner"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        <footer className="px-8 py-6 bg-gray-50 dark:bg-slate-900/80 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-4 shrink-0 w-full">
          <button
            onClick={onClose}
            className="px-10 py-4 bg-white dark:bg-darkCard text-gray-500 hover:text-gray-800 dark:hover:text-white font-black border border-gray-200 dark:border-slate-700 rounded-2xl text-[10px] uppercase tracking-widest transition-all"
          >
            {t('gig.footer.cancel', 'Cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-12 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] flex items-center gap-3"
          >
            <i className="fas fa-check-circle"></i>
            {initialGig ? t('gig.footer.save', 'Save Changes') : t('gig.footer.publish', 'Publish Gig')}
          </button>
        </footer>
      </div>
    </div>
  );
};
