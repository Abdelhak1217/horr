import React from 'react';
import { PopulatedFreelancer } from '../../services/freelancers';
import { useLanguage } from '../../contexts/LanguageContext';

interface FreelancerCardProps {
    freelancer: PopulatedFreelancer;
    onClick: (id: string) => void;
}

export const FreelancerCard: React.FC<FreelancerCardProps> = ({ freelancer, onClick }) => {
    const { t } = useLanguage();
    return (
        <div
            onClick={() => onClick(freelancer.id)}
            className="bg-white dark:bg-darkCard rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 transition-all duration-300 group cursor-pointer flex flex-col h-full text-start"
        >
            <div className="p-6 flex flex-col items-center text-center relative border-b border-gray-100 dark:border-gray-800">
                {freelancer.is_verified && (
                    <div className="absolute top-4 end-4 text-blue-500 bg-blue-50 dark:bg-blue-500/10 p-1.5 rounded-full" title={t('freelancer.verified', 'Verified Freelancer')}>
                        <i className="fas fa-check-circle text-lg"></i>
                    </div>
                )}
                <img
                    src={freelancer.user.avatar || 'https://via.placeholder.com/150'}
                    alt={freelancer.user.name}
                    className="w-24 h-24 rounded-full object-cover mb-4 ring-4 ring-gray-50 dark:ring-gray-800 shadow-md group-hover:ring-orange-100 dark:group-hover:ring-orange-900/30 transition-all"
                />
                <h3 className="text-xl text-gray-900 dark:text-white font-bold group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {freelancer.user.name}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mt-1">
                    {freelancer.specialty || t('freelancer.defaultRole', 'Freelancer')}
                </p>
            </div>

            <div className="p-6 flex-grow flex flex-col justify-between">
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-6 relative ps-4 border-s-2 border-orange-200 dark:border-orange-900/50">
                    {freelancer.bio || t('freelancer.noBio', 'No bio provided.')}
                </p>

                {freelancer.skills && freelancer.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        {freelancer.skills.slice(0, 3).map((skill, index) => (
                            <span key={index} className="px-3 py-1 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-semibold rounded-full border border-gray-100 dark:border-gray-700">
                                {skill}
                            </span>
                        ))}
                        {freelancer.skills.length > 3 && (
                            <span className="px-3 py-1 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-semibold rounded-full border border-gray-100 dark:border-gray-700">
                                +{freelancer.skills.length - 3}
                            </span>
                        )}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-auto">
                    <div className="flex items-center text-sm">
                        <i className="fas fa-star text-yellow-400 me-2"></i>
                        <span className="text-gray-900 dark:text-white font-bold">{freelancer.rating > 0 ? freelancer.rating.toFixed(1) : t('freelancer.new', 'New')}</span>
                    </div>
                    <div className="flex items-center text-sm text-end justify-end">
                        <i className="fas fa-check-double text-orange-600 dark:text-orange-400 me-2"></i>
                        <span className="text-gray-600 dark:text-gray-400 font-medium">{freelancer.completed_projects} {t('freelancer.projects', 'Projects')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
