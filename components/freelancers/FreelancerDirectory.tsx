import React, { useState, useEffect } from 'react';
import { getFreelancers, PopulatedFreelancer } from '../../services/freelancers';
import { FreelancerCard } from './FreelancerCard';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';

export const FreelancerDirectory: React.FC = () => {
    const [freelancers, setFreelancers] = useState<PopulatedFreelancer[]>([]);
    const [filteredFreelancers, setFilteredFreelancers] = useState<PopulatedFreelancer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterVerified, setFilterVerified] = useState(false);
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        const fetchProfiles = async () => {
            setLoading(true);
            const data = await getFreelancers();
            setFreelancers(data);
            setFilteredFreelancers(data);
            setLoading(false);
        };
        fetchProfiles();
    }, []);

    useEffect(() => {
        let result = freelancers;
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(f =>
                f.user.name.toLowerCase().includes(lowerQuery) ||
                f.specialty?.toLowerCase().includes(lowerQuery) ||
                f.skills?.some(s => s.toLowerCase().includes(lowerQuery))
            );
        }
        if (filterVerified) {
            result = result.filter(f => f.is_verified);
        }
        setFilteredFreelancers(result);
    }, [searchQuery, filterVerified, freelancers]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-24 pb-12 transition-colors duration-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 uppercase tracking-tight">
                        {t('freelancer.directory.discover', 'Discover Top')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-blue-500">{t('freelancer.directory.talent', 'Talent')}</span>
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300 font-medium leading-relaxed">
                        {t('freelancer.directory.subtitle', 'Find the perfect freelancer for your next big project. Browse highly rated professionals across all categories.')}
                    </p>
                </div>

                {/* Search & Filter Bar */}
                <div className="bg-white dark:bg-darkCard rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 mb-12 transform hover:shadow-md transition-all duration-300">
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-grow w-full md:w-auto relative">
                            <i className="fas fa-search absolute start-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                            <input
                                type="text"
                                placeholder={t('freelancer.directory.searchPlaceholder', 'Search by name, specialty, or skills...')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full ps-12 pe-4 py-4 md:py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 dark:text-white font-medium transition-colors text-start"
                            />
                        </div>

                        <div className="flex shrink-0 items-center justify-between w-full md:w-auto bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 md:py-2">
                            <label className="flex items-center cursor-pointer space-x-3 rtl:space-x-reverse w-full md:w-auto">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={filterVerified}
                                        onChange={(e) => setFilterVerified(e.target.checked)}
                                    />
                                    <div className={`block w-14 h-8 rounded-full transition-colors ${filterVerified ? 'bg-orange-600' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
                                    <div className={`dot absolute start-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${filterVerified ? 'transform translate-x-6 rtl:-translate-x-6' : ''}`}></div>
                                </div>
                                <div className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                                    {t('freelancer.directory.verifiedOnly', 'Verified Only')}
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Results Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="animate-pulse bg-white dark:bg-darkCard rounded-3xl h-96 border border-gray-100 dark:border-gray-800">
                                <div className="p-6 flex flex-col items-center border-b border-gray-100 dark:border-gray-800">
                                    <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full mb-4"></div>
                                    <div className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                                    <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                </div>
                                <div className="p-6 flex-grow flex flex-col gap-4">
                                    <div className="w-full h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                    <div className="flex gap-2">
                                        <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                                        <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredFreelancers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 text-start">
                        {filteredFreelancers.map(freelancer => (
                            <FreelancerCard
                                key={freelancer.id}
                                freelancer={freelancer}
                                onClick={(id) => navigate(`/freelancer/${id}`)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white dark:bg-darkCard rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
                        <i className="fas fa-search text-6xl text-gray-300 dark:text-gray-600 mb-6"></i>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase">{t('freelancer.directory.noResultsTitle', 'No freelancers found')}</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-lg">{t('freelancer.directory.noResultsDesc', 'Try adjusting your search criteria or turning off filters.')}</p>
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setFilterVerified(false);
                            }}
                            className="mt-8 px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-white font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                        >
                            {t('freelancer.directory.clearFilters', 'Clear all filters')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
