import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFreelancerById, FullFreelancerProfile, toggleVerifiedStatus } from '../../services/freelancers';
import { Gig } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { RequestServiceModal } from './RequestServiceModal';

export const FreelancerProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { t } = useLanguage();
    const [freelancer, setFreelancer] = useState<FullFreelancerProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [isTogglingVerify, setIsTogglingVerify] = useState(false);

    const handleToggleVerification = async () => {
        if (!freelancer) return;
        setIsTogglingVerify(true);
        const success = await toggleVerifiedStatus(freelancer.id, !freelancer.is_verified);
        if (success) {
            setFreelancer({ ...freelancer, is_verified: !freelancer.is_verified });
        }
        setIsTogglingVerify(false);
    };

    useEffect(() => {
        const fetchProfile = async () => {
            if (!id) return;
            setLoading(true);
            const data = await getFreelancerById(id);
            setFreelancer(data);
            setLoading(false);
        };
        fetchProfile();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-24 pb-12 flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <i className="fas fa-spinner fa-spin text-4xl text-orange-600 mb-4"></i>
                    <p className="text-gray-500 font-medium tracking-wide">{t('freelancer.loadingProfile', 'Loading profile...')}</p>
                </div>
            </div>
        );
    }

    if (!freelancer) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-24 pb-12 flex flex-col items-center justify-center">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase mb-4">{t('freelancer.profileNotFound', 'Profile not found')}</h2>
                <button
                    onClick={() => navigate('/freelancers')}
                    className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition"
                >
                    {t('freelancer.backToDirectory', 'Back to directory')}
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-24 pb-12 transition-colors duration-500 text-start">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Profile Header Card */}
                <div className="bg-white dark:bg-darkCard rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden mb-8">
                    <div className="h-32 md:h-48 bg-gradient-to-r from-orange-600 to-blue-600 relative"></div>
                    <div className="px-6 pb-8 md:px-12 md:pb-12 relative flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-8 -mt-16 md:-mt-20">
                        <div className="bg-white dark:bg-darkCard rounded-full p-2 relative shrink-0 shadow-lg">
                            <img
                                src={freelancer.user.avatar || 'https://via.placeholder.com/150'}
                                alt={freelancer.user.name}
                                className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-gray-50 dark:border-gray-800"
                            />
                            {freelancer.is_verified && (
                                <div className="absolute bottom-4 end-4 bg-blue-500 text-white p-2 rounded-full shadow-md" title={t('freelancer.verified', 'Verified')}>
                                    <i className="fas fa-check"></i>
                                </div>
                            )}
                        </div>
                        <div className="flex-grow text-center md:text-start pt-16 md:pt-0">
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
                                {freelancer.user.name}
                            </h1>
                            <p className="text-xl text-gray-500 dark:text-gray-400 font-medium mb-4">
                                {freelancer.specialty || t('freelancer.professional', 'Professional Freelancer')}
                            </p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm">
                                <div className="flex items-center text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-xl font-medium">
                                    <i className="fas fa-star text-yellow-500 me-2"></i>
                                    {freelancer.rating > 0 ? freelancer.rating.toFixed(1) : t('freelancer.newSeller', 'New Seller')}
                                </div>
                                <div className="flex items-center text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-xl font-medium">
                                    <i className="fas fa-check-double text-green-500 me-2"></i>
                                    {freelancer.completed_projects} {t('freelancer.completed', 'Completed')}
                                </div>
                                {/* Admin Mock Button */}
                                {user?.role === 'client' && (
                                    <button
                                        onClick={handleToggleVerification}
                                        disabled={isTogglingVerify}
                                        className="flex items-center text-white bg-gray-800 hover:bg-gray-900 px-4 py-2 rounded-xl font-medium text-xs uppercase tracking-widest transition disabled:opacity-50"
                                        title={t('freelancer.experimentalAdminAction', 'Experimental admin action')}
                                    >
                                        <i className={`fas ${freelancer.is_verified ? 'fa-times' : 'fa-check'} me-2`}></i>
                                        {freelancer.is_verified ? t('freelancer.revokeVerification', 'Revoke Verification') : t('freelancer.verifyFreelancer', 'Verify Freelancer')}
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="w-full md:w-auto mt-4 md:mt-0 pb-2 flex-shrink-0 flex flex-col gap-3">
                            <button
                                onClick={() => {
                                    if (!user) {
                                        navigate('/login');
                                    } else {
                                        setIsRequestModalOpen(true);
                                    }
                                }}
                                className="w-full md:w-auto px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-2xl shadow-xl transition-all uppercase tracking-widest text-sm"
                            >
                                {t('freelancer.requestService', 'Request Service')}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Details */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wide">{t('freelancer.aboutMe', 'About Me')}</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {freelancer.bio || t('freelancer.noBio', 'No bio provided for this freelancer.')}
                            </p>
                        </div>

                        {freelancer.skills && freelancer.skills.length > 0 && (
                            <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wide">{t('freelancer.skills', 'Skills')}</h3>
                                <div className="flex flex-wrap gap-2">
                                    {freelancer.skills.map((skill, index) => (
                                        <span key={index} className="px-4 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 text-sm font-semibold rounded-xl border border-orange-100 dark:border-orange-800">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wide">{t('freelancer.statistics', 'Statistics')}</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-500 dark:text-gray-400">{t('freelancer.onTimeDelivery', 'On-time Delivery Rate')}</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{freelancer.on_time_rate}%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-500 dark:text-gray-400">{t('freelancer.responseTime', 'Response Time')}</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{freelancer.response_time || t('freelancer.notAvailable', 'N/A')}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-500 dark:text-gray-400">{t('freelancer.memberSince', 'Member Since')}</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{new Date(freelancer.created_at).getFullYear()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Portfolio & Gigs */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Gigs Section */}
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('freelancer.activeGigs', 'Active Gigs')}</h3>
                            </div>
                            {freelancer.gigs && freelancer.gigs.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {freelancer.gigs.map((gig: Gig) => (
                                        <div
                                            key={gig.id}
                                            onClick={() => navigate(`/gig/${gig.id}`)}
                                            className="bg-white dark:bg-darkCard rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 cursor-pointer group hover:shadow-lg transition-all"
                                        >
                                            <div className="aspect-video w-full overflow-hidden">
                                                <img
                                                    src={gig.image || 'https://via.placeholder.com/400x225'}
                                                    alt={gig.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="p-4">
                                                <h4 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{gig.title}</h4>
                                                <div className="flex justify-between items-center mt-4">
                                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t('freelancer.startsFrom', 'Starts from')} <span className="text-orange-600 text-lg font-black">${gig.priceUSD}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 text-center">
                                    <p className="text-gray-500 dark:text-gray-400">{t('freelancer.noActiveGigs', 'No active gigs provided currently.')}</p>
                                </div>
                            )}
                        </div>

                        {/* Portfolio Section */}
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('freelancer.portfolio', 'Portfolio')}</h3>
                            </div>
                            {freelancer.portfolio && freelancer.portfolio.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {freelancer.portfolio.map((item) => (
                                        <div key={item.id} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                                            {item.media_type === 'video' ? (
                                                <video src={item.media_url} className="w-full aspect-video object-cover" muted loop preload="none" />
                                            ) : (
                                                <img src={item.media_url || 'https://via.placeholder.com/400x300'} alt={item.title} className="w-full aspect-video object-cover" />
                                            )}
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all flex flex-col items-center justify-center p-4">
                                                <h4 className="text-white font-bold opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all text-center">{item.title}</h4>
                                                {item.description && <p className="text-gray-300 text-sm mt-2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all text-center delay-75 line-clamp-2">{item.description}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 text-center">
                                    <p className="text-gray-500 dark:text-gray-400">{t('freelancer.noPortfolioItems', 'No portfolio items uploaded yet.')}</p>
                                </div>
                            )}
                        </div>

                        {/* Reviews Section */}
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6">{t('freelancer.clientReviews', 'Client Reviews')}</h3>
                            {freelancer.reviews && freelancer.reviews.length > 0 ? (
                                <div className="space-y-4">
                                    {freelancer.reviews.map((review: any) => (
                                        <div key={review.id} className="bg-white dark:bg-darkCard rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center text-yellow-400 text-sm">
                                                    {[...Array(5)].map((_, i) => (
                                                        <i key={i} className={`fa-star ${i < review.rating ? 'fas' : 'far text-gray-300 dark:text-gray-600'} `}></i>
                                                    ))}
                                                </div>
                                                <span className="text-gray-400 text-xs font-medium">{new Date(review.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-gray-600 dark:text-gray-300 text-sm">{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-darkCard rounded-3xl p-8 border border-gray-100 dark:border-gray-800 text-center">
                                    <p className="text-gray-500 dark:text-gray-400">{t('freelancer.noReviews', 'No reviews yet.')}</p>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>
            <RequestServiceModal
                isOpen={isRequestModalOpen}
                onClose={() => setIsRequestModalOpen(false)}
                freelancerId={freelancer.id}
                clientId={user?.id}
                gigs={freelancer.gigs || []}
            />
        </div>
    );
};
