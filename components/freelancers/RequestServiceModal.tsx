import React, { useState } from 'react';
import { createServiceRequest } from '../../services/serviceRequests';
import { Gig, ServiceRequest } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface RequestServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    freelancerId: string;
    clientId: string | undefined;
    gigs: Gig[];
}

export const RequestServiceModal: React.FC<RequestServiceModalProps> = ({ isOpen, onClose, freelancerId, clientId, gigs }) => {
    const { t } = useLanguage();
    const [selectedGigId, setSelectedGigId] = useState<string>('');
    const [requirements, setRequirements] = useState('');
    const [budget, setBudget] = useState<string>('');
    const [deadline, setDeadline] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clientId) {
            alert(t('requestService.loginRequired', 'You must be logged in to send a request.'));
            return;
        }

        setIsSubmitting(true);
        try {
            const requestData: Partial<ServiceRequest> = {
                client_id: clientId,
                freelancer_id: freelancerId,
                requirements,
                status: 'pending',
            };

            if (selectedGigId) requestData.gig_id = selectedGigId;
            if (budget) requestData.budgetUSD = parseFloat(budget);
            if (deadline) requestData.deadline = deadline;

            await createServiceRequest(requestData);
            alert(t('requestService.success', 'Request sent successfully!'));
            onClose();
        } catch (error) {
            console.error(error);
            alert(t('requestService.fail', 'Failed to send request. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative bg-white dark:bg-darkCard w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all text-start">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                        {t('requestService.title', 'Request Service')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-2 text-xl"
                    >
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="overflow-y-auto p-6 md:p-8 flex-grow">
                    <form id="requestForm" onSubmit={handleSubmit} className="space-y-6">

                        {/* Gig Selection (Optional) */}
                        {gigs.length > 0 && (
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2">
                                    {t('requestService.selectGig', 'Select Gig (Optional)')}
                                </label>
                                <select
                                    value={selectedGigId}
                                    onChange={(e) => setSelectedGigId(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 transition-all font-medium"
                                >
                                    <option value="">-- {t('requestService.customRequest', 'Custom Request (No specific gig)')} --</option>
                                    {gigs.map(gig => (
                                        <option key={gig.id} value={gig.id}>{gig.title} ({t('requestService.startsFrom', 'starts from')} ${gig.priceUSD})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Requirements Box */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2">
                                {t('requestService.projectRequirements', 'Project Requirements *')}
                            </label>
                            <textarea
                                required
                                rows={5}
                                value={requirements}
                                onChange={(e) => setRequirements(e.target.value)}
                                placeholder={t('requestService.reqPlaceholder', 'Describe what you want to do in detail...')}
                                className="w-full bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 transition-all resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Budget */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2">
                                    {t('requestService.targetBudget', 'Target Budget ($) Optional')}
                                </label>
                                <div className="relative">
                                    <span className="absolute start-4 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                        placeholder={t('requestService.budgetPlaceholder', 'Example: 500')}
                                        className="w-full bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-xl ps-10 pe-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 transition-all text-start"
                                    />
                                </div>
                            </div>

                            {/* Deadline */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2">
                                    {t('requestService.preferredDeadline', 'Preferred Deadline (Optional)')}
                                </label>
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(e) => setDeadline(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 transition-all"
                                />
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-end space-x-4 rtl:space-x-reverse">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all"
                    >
                        {t('requestService.cancel', 'Cancel')}
                    </button>
                    <button
                        type="submit"
                        form="requestForm"
                        disabled={isSubmitting}
                        className="px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-lg shadow-orange-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                    >
                        {isSubmitting ? (
                            <><i className="fas fa-spinner fa-spin me-2"></i> {t('requestService.sending', 'Sending...')}</>
                        ) : (
                            <><i className="fas fa-paper-plane me-2"></i> {t('requestService.sendRequest', 'Send Request')}</>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
};
