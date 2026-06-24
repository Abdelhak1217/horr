import React, { useState, useEffect } from 'react';
import { getOutgoingRequests } from '../../../services/serviceRequests';
import { ServiceRequest, User } from '../../../types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../contexts/LanguageContext';

interface ClientRequestsProps {
    user: User;
}

export const ClientRequests: React.FC<ClientRequestsProps> = ({ user }) => {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        const fetchRequests = async () => {
            setLoading(true);
            if (user?.id) {
                const data = await getOutgoingRequests(user.id);
                setRequests(data);
            }
            setLoading(false);
        };
        fetchRequests();
    }, [user]);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wide">{t('status.pending', 'Pending')}</span>;
            case 'accepted': return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wide">{t('status.accepted', 'Accepted')}</span>;
            case 'declined': return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold uppercase tracking-wide">{t('status.declined', 'Declined')}</span>;
            case 'completed': return <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold uppercase tracking-wide">{t('status.completed', 'Completed')}</span>;
            case 'cancelled': return <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-bold uppercase tracking-wide">{t('status.cancelled', 'Cancelled')}</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('client.requests.title', 'My Requests')}</h2>
                    <p className="text-gray-500 font-medium mt-2">{t('client.requests.subtitle', 'Manage your custom service inquiries.')}</p>
                </div>
                <button
                    onClick={() => navigate('/freelancers')}
                    className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition"
                >
                    {t('client.requests.findFreelancers', 'Find Freelancers')}
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <i className="fas fa-spinner fa-spin text-3xl text-orange-600"></i>
                </div>
            ) : requests.length > 0 ? (
                <div className="grid gap-4">
                    {requests.map(req => (
                        <div key={req.id} className="bg-white dark:bg-darkCard p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex-grow">
                                <div className="flex items-center gap-3 mb-2">
                                    {getStatusBadge(req.status)}
                                    <span className="text-sm text-gray-400 font-medium">{new Date(req.created_at).toLocaleDateString()}</span>
                                </div>
                                {/* We use any cast here because we joined the profile data in the service request */}
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                                    {t('client.requests.requestSentTo', 'Request sent to')} {(req as any).profiles?.name || t('client.requests.unknownFreelancer', 'Unknown Freelancer')}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">{req.requirements}</p>
                            </div>
                            <div className="flex flex-col items-end shrink-0 gap-2">
                                {req.budget && <div className="text-lg font-black text-gray-900 dark:text-white">{t('client.requests.budgetAmount', 'Budget of $')}{req.budget}</div>}
                                {req.deadline && <div className="text-sm font-medium text-gray-500">{t('client.requests.deliveryDate', 'Delivery Date:')} {new Date(req.deadline).toLocaleDateString()}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-darkCard rounded-3xl p-12 text-center border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <i className="fas fa-paper-plane text-3xl text-gray-400"></i>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t('client.requests.emptyTitle', 'No requests yet')}</h3>
                    <p className="text-gray-500 mb-6">{t('client.requests.emptyDesc', 'You haven\'t sent any custom service requests to freelancers yet.')}</p>
                </div>
            )}
        </div>
    );
};
