
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Review, DetailedGig, User, Gig, CartItem } from '../types';
import { createConversation, sendMessage } from '../services/messages';
import { useLanguage } from '../contexts/LanguageContext';

interface ServiceDetailProps {
  onBack: () => void;
  user: User | null;
  onLoginRequest: () => void;
  gig?: Gig | null;
  onEdit?: (gig: Gig) => void;
  onDelete?: (id: string) => void;
  allGigs?: Gig[];
  onServiceSelect?: (id: string) => void;
  onAddToCart?: (item: CartItem) => void;
}

const ServiceDetailContent: React.FC<ServiceDetailProps> = ({
  onBack,
  user,
  onLoginRequest,
  gig: internalGig,
  onEdit,
  onDelete,
  allGigs = [],
  onServiceSelect,
  onAddToCart
}) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const initialGigState = useMemo(() => {
    if (!internalGig) return null as any;

    return {
      ...internalGig,
      videoUrl: internalGig.videoUrl,
      images: internalGig.image ? [internalGig.image, ...(internalGig.gallery || [])] : [],
      description: internalGig.description || '',
      faqs: (internalGig as any).faqs || [],
      reviews: (internalGig as any).reviews || [],
      ratingStats: (internalGig as any).ratingStats || {
        average: internalGig.seller?.rating || 0,
        total: 0,
        distribution: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 }
      },
      packages: internalGig.packagesData ? [
        {
          type: 'Basic',
          name: t('service.package.basic.name', 'Basic Package'),
          priceUSD: internalGig.packagesData.basic.priceUSD,
          priceDZD: internalGig.packagesData.basic.priceDZD,
          deliveryTime: t('service.package.days', '{{days}} days').replace('{{days}}', internalGig.packagesData.basic.deliveryTime.toString()),
          description: t('service.package.basic.desc', 'Basic features for your project.'),
          revisions: t('service.package.basic.revs', '1 revision'),
          features: [t('service.feature.stdSupport', 'Standard Support'), t('service.feature.basicAssets', 'Basic Assets')]
        },
        {
          type: 'Standard',
          name: t('service.package.standard.name', 'Standard Package'),
          priceUSD: internalGig.packagesData.standard.priceUSD,
          priceDZD: internalGig.packagesData.standard.priceDZD,
          deliveryTime: t('service.package.days', '{{days}} days').replace('{{days}}', internalGig.packagesData.standard.deliveryTime.toString()),
          description: t('service.package.standard.desc', 'Comprehensive professional package.'),
          revisions: t('service.package.standard.revs', '3 revisions'),
          features: [t('service.feature.prioritySupport', 'Priority Support'), t('service.feature.fullAssets', 'Full Assets'), t('service.feature.sourceFiles', 'Source Files')]
        },
        {
          type: 'Premium',
          name: t('service.package.premium.name', 'Premium Package'),
          priceUSD: internalGig.packagesData.premium.priceUSD,
          priceDZD: internalGig.packagesData.premium.priceDZD,
          deliveryTime: t('service.package.days', '{{days}} days').replace('{{days}}', internalGig.packagesData.premium.deliveryTime.toString()),
          description: t('service.package.premium.desc', 'Full enterprise support and elite quality.'),
          revisions: t('service.package.premium.revs', 'Unlimited revisions'),
          features: [t('service.feature.247Support', '24/7 Priority Support'), t('service.feature.unlimitedPages', 'Unlimited Pages'), t('service.feature.vipDelivery', 'VIP Delivery')]
        }
      ] : [
        {
          type: 'Basic',
          name: t('service.package.basic.name', 'Basic Package'),
          priceUSD: internalGig.priceUSD || 0,
          priceDZD: internalGig.priceDZD || 0,
          deliveryTime: t('service.package.days', '{{days}} days').replace('{{days}}', (internalGig.deliveryTime || 3).toString()),
          description: internalGig.description || t('service.package.basic.defaultDesc', 'Standard delivery of the requested service.'),
          revisions: t('service.package.basic.revs', '1 revision'),
          features: [t('service.feature.stdSupport', 'Standard Support')]
        }
      ]
    } as DetailedGig;
  }, [internalGig, t]);

  const [gig, setGig] = useState<DetailedGig>(initialGigState);

  // Construct a unified list of media items (Images + Video)
  const mediaItems = useMemo(() => {
    const items: { type: 'image' | 'video', url: string }[] = [];
    if (!gig) return items;

    // 1. Add Main Image
    if (gig.images && gig.images.length > 0) {
      items.push({ type: 'image', url: gig.images[0] });
    }

    // 2. Add Video if present
    if (gig.videoUrl) {
      items.push({ type: 'video', url: gig.videoUrl });
    }

    // 3. Add remaining gallery images
    if (gig.images && gig.images.length > 1) {
      gig.images.slice(1).forEach(url => items.push({ type: 'image', url }));
    }

    // Fallback if no media exists
    if (items.length === 0) {
      items.push({ type: 'image', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80' });
    }

    return items;
  }, [gig]);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [activePackageTab, setActivePackageTab] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  // Contact Modal State
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [messageSubject, setMessageSubject] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [showInboxToast, setShowInboxToast] = useState(false);

  const [sortBy, setSortBy] = useState<'recent' | 'highest' | 'lowest'>('recent');
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [withCommentsOnly, setWithCommentsOnly] = useState(false);

  // Check if current user is the owner of the gig
  const isOwner = user && gig.creatorId === user.id;

  useEffect(() => {
    if (initialGigState) {
      setGig(initialGigState);
      setActiveMediaIndex(0);
      setActivePackageTab(0);
    }
  }, [initialGigState]);

  const currentPackage = gig.packages[activePackageTab];
  const activeItem = mediaItems[activeMediaIndex];

  const similarGigs = useMemo(() => {
    return allGigs
      .filter(g => g.category === gig.category && g.id !== gig.id)
      .slice(0, 4);
  }, [allGigs, gig.category, gig.id]);

  const filteredReviews = useMemo(() => {
    let result = [...gig.reviews];
    if (starFilter !== null) result = result.filter(r => r.rating === starFilter);
    if (withCommentsOnly) result = result.filter(r => r.comment.trim().length > 0);
    result.sort((a, b) => {
      if (sortBy === 'highest') return b.rating - a.rating;
      if (sortBy === 'lowest') return a.rating - b.rating;
      return 0;
    });
    return result;
  }, [gig.reviews, starFilter, withCommentsOnly, sortBy]);

  const handleShare = (platform: string) => {
    if (platform === 'copy') {
      navigator.clipboard.writeText(window.location.href);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2000);
    } else {
      alert(`Sharing to ${platform}...`);
    }
  };

  const handleContinue = () => {
    if (onAddToCart) {
      const cartItem: CartItem = {
        id: `cart-${Date.now()}`,
        gigId: gig.id,
        title: gig.title,
        priceUSD: currentPackage.priceUSD,
        priceDZD: currentPackage.priceDZD,
        image: gig.image,
        packageType: currentPackage.type,
        deliveryTime: parseInt(currentPackage.deliveryTime),
        sellerName: gig.seller.name,
        sellerId: gig.creatorId
      };
      onAddToCart(cartItem);
    }
  };

  const sendMessageToSeller = async () => {
    if (!user) {
      onLoginRequest();
      return;
    }

    if (!messageContent.trim()) {
      alert(t('service.contact.alertNoMessage', 'Please write a message'));
      return;
    }

    try {
      const conv = await createConversation(user.id, gig.creatorId);
      await sendMessage(conv.id, user.id, messageContent);
    } catch (e) {
      console.error('Error saving message', e);
      alert(t('service.contact.alertFail', 'Failed to send message.'));
    }

    setIsContactModalOpen(false);
    setMessageContent('');
    setMessageSubject('');

    setShowInboxToast(true);
    setTimeout(() => setShowInboxToast(false), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[2000] bg-black/95 flex items-center justify-center p-4 md:p-10" onClick={() => setLightboxOpen(false)}>
          <button className="absolute top-8 right-8 text-white text-3xl hover:text-orange-400 transition-colors">
            <i className="fas fa-times"></i>
          </button>

          <div className="max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {activeItem.type === 'video' ? (
              <video
                src={activeItem.url}
                controls
                autoPlay
                className="max-w-full max-h-[80vh] rounded-xl shadow-2xl"
              />
            ) : (
              <img
                src={activeItem.url}
                className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl animate-in zoom-in duration-300"
                alt="Lightbox"
              />
            )}
          </div>

          <div className="absolute bottom-8 flex gap-4 overflow-x-auto p-4 no-scrollbar max-w-full justify-center">
            {mediaItems.map((item, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(idx); }}
                className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${activeMediaIndex === idx ? 'border-orange-500 scale-110' : 'border-transparent opacity-50'}`}
              >
                {item.type === 'video' ? (
                  <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                    <i className="fas fa-play text-white text-lg"></i>
                  </div>
                ) : (
                  <img src={item.url} className="w-full h-full object-cover" alt={`Thumb ${idx}`} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contact Seller Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsContactModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white dark:bg-darkCard rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('service.contact.title', 'Contact {{name}}').replace('{{name}}', t(gig.seller.name, gig.seller.name))}</h3>
              <button onClick={() => setIsContactModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500 hover:text-orange-600 transition-colors">
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl">
              <img src={gig.seller.avatar} alt={t(gig.seller.name, gig.seller.name)} className="w-12 h-12 rounded-full border-2 border-orange-500" />
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{t('service.contact.to', 'To:')}</p>
                <p className="font-black text-gray-900 dark:text-white">{t(gig.seller.name, gig.seller.name)}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('service.contact.subject', 'Subject')}</label>
                <input
                  type="text"
                  id="messageSubject"
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                  placeholder={t('service.contact.subjectPlaceholder', 'Inquiry about your service...')}
                  className="w-full px-5 py-3 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('service.contact.message', 'Message')}</label>
                <textarea
                  id="messageContent"
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessageToSeller();
                    }
                  }}
                  className="w-full px-5 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm text-gray-900 dark:text-white h-32 resize-none"
                  placeholder={t('service.contact.messagePlaceholder', 'Describe your project requirements or ask a question...')}
                ></textarea>
              </div>

              <button
                id="sendMessageBtn"
                onClick={sendMessageToSeller}
                className="w-full py-4 mt-2 orange-gradient text-white font-black rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2"
              >
                <i className="fas fa-paper-plane ml-2"></i> {t('service.contact.sendBtn', 'Send Message')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Toast */}
      {shareToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[3000] bg-gray-900 text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl animate-in slide-in-from-bottom-4">
          <i className="fas fa-link ml-2 text-orange-400"></i> {t('service.share.copied', 'Link copied to clipboard')}
        </div>
      )}

      {/* Inbox Notification Toast */}
      {showInboxToast && (
        <div className="fixed top-24 right-4 z-[3000] animate-in slide-in-from-right-10 duration-500">
          <div className="bg-white dark:bg-darkCard p-4 pe-10 rounded-2xl shadow-2xl border-s-4 border-orange-600 relative overflow-hidden max-w-sm">
            <button
              onClick={() => setShowInboxToast(false)}
              className="absolute top-2 right-2 text-gray-400 hover:text-orange-600"
            >
              <i className="fas fa-times"></i>
            </button>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center shrink-0">
                <i className="fas fa-check"></i>
              </div>
              <div>
                <h4 className="font-black text-gray-900 dark:text-white text-sm">{t('service.contact.successTitle', 'Message Sent!')}</h4>
                <p className="text-xs text-gray-500 mt-1 font-medium">
                  {t('service.contact.successDesc', 'Your message has been successfully delivered to {{name}}.').replace('{{name}}', t(gig.seller.name, gig.seller.name))}
                  <span className="block mt-2 text-orange-600 font-bold cursor-pointer hover:underline" onClick={() => onBack()}>{t('service.contact.backToDashboard', 'Back to Dashboard')}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-10">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-gray-400 hover:text-orange-600 transition-all font-black uppercase text-[10px] tracking-[0.2em] group"
        >
          <div className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-800 flex items-center justify-center group-hover:border-orange-500 group-hover:bg-orange-50 dark:group-hover:bg-orange-900/10 transition-all shadow-sm">
            <i className="fas fa-arrow-left group-hover:-translate-x-1 rtl:group-hover:translate-x-1 rtl:rotate-180 transition-transform"></i>
          </div>
          <span>{t('service.nav.back', 'Back')}</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest me-2 hidden sm:block">{t('service.share.label', 'Share:')}</span>
          <button onClick={() => handleShare('twitter')} className="w-9 h-9 rounded-full border border-gray-200 dark:border-slate-800 flex items-center justify-center text-gray-400 hover:text-[#1DA1F2] hover:border-[#1DA1F2] transition-all">
            <i className="fab fa-twitter"></i>
          </button>
          <button onClick={() => handleShare('linkedin')} className="w-9 h-9 rounded-full border border-gray-200 dark:border-slate-800 flex items-center justify-center text-gray-400 hover:text-[#0077B5] hover:border-[#0077B5] transition-all">
            <i className="fab fa-linkedin-in"></i>
          </button>
          <button onClick={() => handleShare('copy')} className="w-9 h-9 rounded-full border border-gray-200 dark:border-slate-800 flex items-center justify-center text-gray-400 hover:text-orange-600 hover:border-orange-600 transition-all">
            <i className="fas fa-link"></i>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        <div className="lg:w-[65%] space-y-10">
          <nav className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <span>{gig.category ? t(gig.category, gig.category) : t('service.category.professional', 'Professional Services')}</span>
            <i className="fas fa-chevron-right text-[8px] rtl:rotate-180"></i>
            <span className="text-orange-600">{t('service.nav.details', 'Service Details')}</span>
          </nav>

          <div>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight mb-6 uppercase tracking-tight">
              {t(gig.title, gig.title)}
            </h1>

            <div className="flex items-center gap-4 py-4 border-y border-gray-100 dark:border-slate-800">
              <img src={gig.seller?.avatar} className="w-12 h-12 rounded-full border-2 border-orange-500 shadow-sm" alt={gig.seller ? t(gig.seller.name, gig.seller.name) : ""} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-gray-900 dark:text-white">{gig.seller ? t(gig.seller.name, gig.seller.name) : ""}</span>
                  <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-[10px] font-black text-orange-600 uppercase rounded">
                    {gig.seller?.level ? t(gig.seller.level, gig.seller.level) : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex text-yellow-400 text-xs">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className={`fas fa-star ${i >= Math.floor(gig.ratingStats.average) ? 'text-gray-200 dark:text-slate-700' : ''}`}></i>
                    ))}
                  </div>
                  <span className="text-xs font-black text-yellow-500">{gig.ratingStats.average}</span>
                  <span className="text-xs text-gray-400 font-medium">({gig.ratingStats.total} {t('service.reviews.label', 'reviews')})</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div
              className="relative aspect-video rounded-[32px] overflow-hidden bg-gray-100 dark:bg-darkCard group border border-gray-100 dark:border-slate-800 shadow-xl cursor-zoom-in"
              onClick={() => setLightboxOpen(true)}
            >
              {activeItem.type === 'video' ? (
                <video
                  src={activeItem.url}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeItem.url}
                  className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                  alt="Gig Main"
                />
              )}

              {activeItem.type !== 'video' && (
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-xl">
                    <i className="fas fa-expand-alt"></i>
                  </div>
                </div>
              )}
            </div>

            {mediaItems.length > 1 && (
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {mediaItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveMediaIndex(idx)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${activeMediaIndex === idx ? 'border-orange-500 scale-105 shadow-md' : 'border-transparent grayscale opacity-50 hover:opacity-80'}`}
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full bg-gray-900 flex items-center justify-center group">
                        <i className="fas fa-play text-white group-hover:scale-110 transition-transform"></i>
                      </div>
                    ) : (
                      <img src={item.url} className="w-full h-full object-cover" alt={`Thumb ${idx}`} />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('service.about.title', 'About This Service')}</h2>
            <div
              className="text-gray-600 dark:text-gray-300 leading-relaxed font-medium space-y-4 whitespace-pre-wrap selection:bg-orange-100 dark:selection:bg-orange-900"
              dangerouslySetInnerHTML={{ __html: t(gig.description, gig.description) }}
            ></div>
          </div>

          <div className="space-y-6 pt-10 border-t border-gray-100 dark:border-slate-800">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight flex items-center gap-4">
              {t('service.faq.title', 'FAQ')}
              <i className="fas fa-question-circle text-orange-200"></i>
            </h2>
            <div className="space-y-4">
              {gig.faqs.map((faq, i) => (
                <div key={i} className="border border-gray-100 dark:border-slate-800 rounded-3xl overflow-hidden transition-all hover:border-orange-200 dark:hover:border-orange-900/40">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full px-8 py-6 flex items-center justify-between text-start font-black text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors"
                  >
                    <span className="pe-8">{t(faq.question, faq.question)}</span>
                    <i className={`fas fa-chevron-${openFaq === i ? 'up' : 'down'} text-orange-500 transition-transform`}></i>
                  </button>
                  <div className={`overflow-hidden transition-all duration-300 ${openFaq === i ? 'max-h-96' : 'max-h-0'}`}>
                    <div className="px-8 pb-6 text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                      {t(faq.answer, faq.answer)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="reviews-section" className="space-y-10 pt-10 border-t border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('service.reviews.title', 'Client Reviews')}</h2>
              <div className="flex items-center gap-4">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-orange-600 outline-none"
                >
                  <option value="recent">{t('service.reviews.sort.recent', 'Most Recent')}</option>
                  <option value="highest">{t('service.reviews.sort.highest', 'Highest Rated')}</option>
                  <option value="lowest">{t('service.reviews.sort.lowest', 'Lowest Rated')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-gray-50 dark:bg-darkCard/50 p-10 rounded-[40px] theme-transition shadow-inner border border-gray-100 dark:border-slate-800">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="text-7xl font-black text-gray-900 dark:text-white mb-2 tracking-tighter">{gig.ratingStats.average}</div>
                <div className="flex text-yellow-400 text-2xl mb-4">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className={`fas fa-star ${i >= Math.floor(gig.ratingStats.average) ? 'text-gray-200 dark:text-slate-800' : ''}`}></i>
                  ))}
                </div>
                <div className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">{t('service.reviews.total', 'Total Reviews')} {gig.ratingStats.total}</div>
              </div>
              <div className="space-y-4">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = (gig.ratingStats.distribution as any)[star];
                  const percentage = (count / (gig.ratingStats.total || 1)) * 100;
                  return (
                    <button
                      key={star}
                      onClick={() => setStarFilter(starFilter === star ? null : star)}
                      className={`flex items-center gap-4 w-full group transition-all ${starFilter === star ? 'opacity-100' : starFilter !== null ? 'opacity-40' : 'opacity-100'}`}
                    >
                      <span className="text-[10px] font-black text-gray-400 w-16 text-start uppercase tracking-widest">{star} {t('service.reviews.stars', 'Stars')}</span>
                      <div className="flex-grow h-2.5 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full orange-gradient transition-all duration-1000 shadow-[0_0_10px_rgba(139,92,246,0.5)]" style={{ width: `${percentage}%` }}></div>
                      </div>
                      <span className="text-[10px] font-black text-gray-400 w-10 text-end">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-8">
              {filteredReviews.map((review) => (
                <div key={review.id} className="p-8 bg-white dark:bg-darkCard rounded-[32px] border border-gray-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-xl hover:shadow-orange-500/5 group">
                  <div className="flex items-start gap-4 mb-6">
                    <img src={review.avatar} className="w-14 h-14 rounded-2xl border-2 border-orange-100 dark:border-orange-900/30 object-cover" alt={t(review.author, review.author)} />
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tight">{t(review.author, review.author)}</h4>
                          <div className="flex text-yellow-400 text-[10px] mt-1">
                            {[...Array(5)].map((_, i) => (
                              <i key={i} className={`fas fa-star ${i >= review.rating ? 'text-gray-200 dark:text-slate-800' : ''}`}></i>
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t(review.date, review.date)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium mb-6">"{t(review.comment, review.comment)}"</p>
                  <div className="flex items-center justify-between pt-6 border-t border-gray-50 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                      <button className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-orange-600 transition-colors">
                        <i className="far fa-thumbs-up me-2"></i> {t('service.reviews.helpful', 'Helpful')} ({review.helpfulCount})
                      </button>
                      <button className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-orange-600 transition-colors">
                        <i className="far fa-flag me-2"></i> {t('service.reviews.report', 'Report')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredReviews.length === 0 && (
                <div className="text-center py-20 bg-gray-50/50 dark:bg-slate-900/20 rounded-[40px] border-2 border-dashed border-gray-100 dark:border-slate-800">
                  <i className="fas fa-star-half-alt text-4xl text-gray-200 mb-4"></i>
                  <p className="text-sm font-black text-gray-400 uppercase tracking-widest">{t('service.reviews.none', 'No reviews match your filters')}</p>
                </div>
              )}
            </div>
          </div>

          {similarGigs.length > 0 && (
            <div className="space-y-8 pt-20 border-t border-gray-100 dark:border-slate-800">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('service.similar.title', 'Recommended For You')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {similarGigs.map(g => (
                  <div
                    key={g.id}
                    onClick={() => onServiceSelect?.(g.id)}
                    className="group bg-white dark:bg-darkCard rounded-[32px] overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-orange-500/5 transition-all cursor-pointer"
                  >
                    <div className="h-40 overflow-hidden">
                      <img src={g.image} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                    </div>
                    <div className="p-6">
                      <h4 className="font-bold text-gray-900 dark:text-white line-clamp-2 mb-4 group-hover:text-orange-600 transition-colors">{t(g.title, g.title)}</h4>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-star text-yellow-400 text-[10px]"></i>
                          <span className="text-[10px] font-black dark:text-white">{g.seller.rating}</span>
                        </div>
                        <span className="text-sm font-black dark:text-white">${g.priceUSD} / {g.priceDZD} DZD</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(onEdit || onDelete) && isOwner && (
            <div className="mt-20 pt-10 border-t-2 border-gray-100 dark:border-slate-800 flex flex-col sm:flex-row justify-end gap-6">
              <button
                onClick={() => onDelete && onDelete(gig.id)}
                className="px-10 py-4 bg-white dark:bg-darkCard text-red-600 border-2 border-red-600 font-black rounded-2xl shadow-sm hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-3"
              >
                <i className="fas fa-trash"></i> {t('service.action.delete', 'Delete Service')}
              </button>
              <button
                onClick={() => onEdit && onEdit(internalGig!)}
                className="px-10 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-3"
              >
                <i className="fas fa-edit"></i> {t('service.action.edit', 'Edit Service')}
              </button>
            </div>
          )}
        </div>

        <div className="lg:w-[35%]">
          <div className="sticky top-24 space-y-6">
            <div className="bg-white dark:bg-darkCard rounded-[40px] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden theme-transition ring-1 ring-orange-500/10">
              <div className="flex bg-gray-50 dark:bg-slate-900/50">
                {gig.packages.map((pkg, idx) => (
                  <button key={pkg.type} onClick={() => setActivePackageTab(idx)} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activePackageTab === idx ? 'text-orange-600 border-b-2 border-orange-600 bg-white dark:bg-darkCard' : 'text-gray-400 hover:text-gray-600'}`}>
                    {pkg.type === 'Basic' ? t('service.package.basic', 'Basic') : pkg.type === 'Standard' ? t('service.package.standard', 'Standard') : pkg.type === 'Premium' ? t('service.package.premium', 'Premium') : pkg.type}
                  </button>
                ))}
              </div>
              <div className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{currentPackage.name}</h3>
                  <span className="text-3xl font-black text-gray-900 dark:text-white">${currentPackage.priceUSD} / {currentPackage.priceDZD} DZD</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium leading-relaxed">{currentPackage.description}</p>
                <div className="flex flex-wrap gap-6 text-[10px] font-black uppercase tracking-widest text-gray-900 dark:text-white py-4 border-y border-gray-50 dark:border-slate-800">
                  <span className="flex items-center gap-2"><i className="fas fa-clock text-orange-500"></i> {currentPackage.deliveryTime}</span>
                  <span className="flex items-center gap-2"><i className="fas fa-sync text-orange-500"></i> {currentPackage.revisions}</span>
                </div>
                <ul className="space-y-4">
                  {currentPackage.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs font-bold text-gray-500 dark:text-gray-400">
                      <i className="fas fa-check text-orange-500 mt-0.5"></i>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                {!isOwner && (
                  <button
                    onClick={handleContinue}
                    className="w-full py-5 orange-gradient text-white font-black rounded-2xl shadow-xl hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm"
                  >
                    {t('service.action.continue', 'Continue')} (${currentPackage.priceUSD} / {currentPackage.priceDZD} DZD)
                  </button>
                )}
                <div className="text-center">
                  <button className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-orange-600 transition-colors">{t('service.action.compare', 'Compare Packages')}</button>
                </div>
              </div>
            </div>

            {!isOwner && (
              <div className="bg-white dark:bg-darkCard rounded-[40px] p-8 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                <h4 className="text-xs font-black dark:text-white uppercase tracking-widest mb-4">{t('service.action.contactSeller', 'Contact Seller')}</h4>
                <button
                  onClick={() => setIsContactModalOpen(true)}
                  className="w-full py-4 border-2 border-orange-500/20 text-orange-600 font-black rounded-2xl hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all uppercase tracking-widest text-[10px]"
                >
                  {t('service.action.sendMessage', 'Send Message')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ServiceDetail: React.FC<ServiceDetailProps> = (props) => {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [internalGig, setInternalGig] = useState<Gig | null>(props.gig || null);
  const [isLoading, setIsLoading] = useState(!props.gig && !!id);

  useEffect(() => {
    if (props.gig) {
      setInternalGig(props.gig);
      setIsLoading(false);
      return;
    }
    if (!id) return;

    setIsLoading(true);
    const timer = setTimeout(() => {
      const foundGig = (props.allGigs || []).find(g => g.id === id);
      setInternalGig(foundGig || null);
      setIsLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [id, props.gig, props.allGigs]);

  const handleBack = () => {
    if (props.onBack) props.onBack();
    else navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-6 text-xl font-black text-gray-500 uppercase tracking-widest animate-pulse">{t('service.loading', 'Loading Service...')}</p>
        </div>
      </div>
    );
  }

  if (!internalGig) {
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 min-h-screen flex flex-col items-center justify-center">
        <i className="fas fa-ghost text-6xl text-gray-300 dark:text-gray-700 mb-6"></i>
        <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-4 uppercase tracking-widest">{t('service.notFound.title', 'Service Not Found')}</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md text-center font-medium">{t('service.notFound.desc', 'The service you are looking for may have been removed, set to private, or you followed a broken link.')}</p>
        <button
          onClick={handleBack}
          className="px-8 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-105 transition-all tracking-widest uppercase text-sm"
        >
          {t('service.notFound.back', 'Back to Browse')}
        </button>
      </div>
    );
  }

  return <ServiceDetailContent {...props} gig={internalGig} onBack={handleBack} />;
};
