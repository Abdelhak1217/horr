import React, { useState, useEffect } from 'react';
import { getIncomingRequests, updateServiceRequestStatus } from '../../../services/serviceRequests';
import { createOrder } from '../../../services/orders';
import { ServiceRequest, User } from '../../../types';
import { useLanguage } from '../../../contexts/LanguageContext';

interface FreelancerRequestsProps {
    user: User;
}

export const FreelancerRequests: React.FC<FreelancerRequestsProps> = ({ user }) => {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    const fetchRequests = async () => {
        setLoading(true);
        if (user?.id) {
            const data = await getIncomingRequests(user.id);
            setRequests(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchRequests();
    }, [user]);

    const handleStatusChange = async (request: ServiceRequest, newStatus: ServiceRequest['status']) => {
        try {
            await updateServiceRequestStatus(request.id, newStatus);

            if (newStatus === 'accepted') {
                const title = request.requirements ?
                    request.requirements.substring(0, 50) + (request.requirements.length > 50 ? '...' : '') :
                    'Custom Request';
                await createOrder(
                    request.gig_id || '',
                    request.client_id,
                    request.freelancer_id,
                    title,
                    request.budgetUSD || 0,
                    'USD',
                    request.deadline
                );
            }

            // Update local state to reflect change without refetching immediately
            setRequests(requests.map(req =>
                req.id === request.id ? { ...req, status: newStatus } : req
            ));
        } catch (error) {
            console.error("Failed to update status:", error);
            alert(t('freelancer.requests.error', 'Failed to update request status. Please try again.'));
        }
    };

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
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('freelancer.requests.title', 'Incoming Requests')}</h2>
                    <p className="text-gray-500 font-medium mt-2">{t('freelancer.requests.subtitle', 'Manage custom project inquiries from clients.')}</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <i className="fas fa-spinner fa-spin text-3xl text-orange-600"></i>
                </div>
            ) : requests.length > 0 ? (
                <div className="grid gap-4">
                    {requests.map(req => (
                        <div key={req.id} className="bg-white dark:bg-darkCard p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="flex-grow">
                                <div className="flex items-center gap-3 mb-2">
                                    {getStatusBadge(req.status)}
                                    <span className="text-sm text-gray-400 font-medium">{new Date(req.created_at).toLocaleDateString()}</span>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                                    {t('freelancer.requests.requestFrom', 'Request from')} {(req as any).profiles?.name || t('freelancer.requests.unknownClient', 'Unknown Client')}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm whitespace-pre-wrap">{req.requirements}</p>

                                {(req.budget || req.deadline) && (
                                    <div className="flex items-center gap-6 mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                                        {req.budgetUSD && (
                                            <div>
                                                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{t('freelancer.requests.budget', 'Budget')} (USD)</div>
                                                <div className="text-lg font-black text-green-600">${req.budgetUSD}</div>
                                            </div>
                                        )}
                                        {req.budgetDZD && (
                                            <div>
                                                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{t('freelancer.requests.budget', 'Budget')} (DZD)</div>
                                                <div className="text-lg font-black text-green-600">{req.budgetDZD} دج</div>
                                            </div>
                                        )}
                                        {req.deadline && (
                                            <div>
                                                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{t('freelancer.requests.deadline', 'Deadline')}</div>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white">{new Date(req.deadline).toLocaleDateString()}</div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            {req.status === 'pending' && (
                                <div className="flex flex-row md:flex-col shrink-0 gap-3 w-full md:w-auto mt-4 md:mt-0">
                                    <button
                                        onClick={() => handleStatusChange(req, 'accepted')}
                                        className="flex-1 md:w-full px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors shadow-sm"
                                    >
                                        {t('freelancer.requests.accept', 'Accept')}
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(req, 'declined')}
                                        className="flex-1 md:w-full px-6 py-3 bg-white dark:bg-gray-800 text-red-500 hover:text-red-700 font-bold rounded-xl border border-gray-200 dark:border-gray-700 transition-colors shadow-sm"
                                    >
                                        {t('freelancer.requests.decline', 'Decline')}
                                    </button>
                                </div>
                            )}
                            {req.status !== 'pending' && (
                                <div className="shrink-0 text-sm font-bold text-gray-400 uppercase tracking-widest mt-4 md:mt-0">
                                    {t('freelancer.requests.settled', 'Settled')}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-darkCard rounded-3xl p-12 text-center border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <i className="fas fa-inbox text-3xl text-gray-400"></i>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t('freelancer.requests.emptyTitle', 'No requests yet')}</h3>
                    <p className="text-gray-500 mb-6">{t('freelancer.requests.emptyDesc', 'You do not have any pending service requests from clients.')}</p>
                </div>
            )}
        </div>
    );
};
