import React, { useState, useRef } from 'react';
import { Order } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface RequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export const RequestCancellationModal: React.FC<RequestModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const { t } = useLanguage();
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-md bg-white dark:bg-darkCard rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800">
        <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{t('cancellation.request.title', 'Cancel Order?')}</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          {t('cancellation.request.desc', 'Are you sure you want to request a cancellation? This will send a request to the other party to approve.')}
        </p>
        
        <div className="mb-6">
          <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{t('cancellation.request.reasonLabel', 'Reason for Cancellation')}</label>
          <textarea 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-orange-500 text-sm dark:text-white resize-none h-32"
            placeholder={t('cancellation.request.reasonPlaceholder', 'Please explain why you need to cancel this order...')}
          />
        </div>

        <div className="flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 font-black rounded-xl text-xs uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            {t('cancellation.request.keepOrder', 'Keep Order')}
          </button>
          <button 
            onClick={() => { if(reason.trim()) onConfirm(reason); else alert(t('cancellation.request.alert', 'Please provide a reason')); }}
            className="flex-1 py-3 bg-red-500 text-white font-black rounded-xl text-xs uppercase tracking-widest hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
          >
            {t('cancellation.request.submit', 'Request Cancellation')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ResolutionModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onAccept: (orderId: string) => void;
  onDecline: (orderId: string) => void;
}

export const CancellationResolutionModal: React.FC<ResolutionModalProps> = ({ isOpen, order, onClose, onAccept, onDecline }) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white dark:bg-darkCard rounded-[32px] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800 text-center">
        
        <div className="w-20 h-20 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-500 flex items-center justify-center text-3xl mx-auto mb-6">
          <i className="fas fa-exclamation-triangle"></i>
        </div>

        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">{t('cancellation.resolution.title', 'Cancellation Request')}</h3>
        <p className="text-gray-500 dark:text-gray-400 font-medium mb-8">
          {t('cancellation.resolution.desc', 'The other party has requested to cancel this order.')}
        </p>

        <div className="bg-gray-50 dark:bg-darkBg p-6 rounded-2xl mb-8 text-start border border-gray-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200 dark:border-slate-800">
             <span className="text-xs font-black uppercase text-gray-400 tracking-widest">{t('cancellation.resolution.orderNo', 'Order #')}{order.id}</span>
             <span className="text-sm font-bold dark:text-white">${order.price}</span>
          </div>
          <p className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-2">{t('cancellation.resolution.reasonProvided', 'Reason Provided:')}</p>
          <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{order.cancellationDetails?.reason}"</p>
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={() => onAccept(order.id)}
            className="w-full py-4 bg-green-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-green-600 transition-colors shadow-lg shadow-green-500/30 flex items-center justify-center gap-2"
          >
            <i className="fas fa-check"></i> {t('cancellation.resolution.accept', 'Accept Cancellation')}
          </button>
          <button 
            onClick={() => onDecline(order.id)}
            className="w-full py-4 bg-red-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30 flex items-center justify-center gap-2"
          >
            <i className="fas fa-times"></i> {t('cancellation.resolution.decline', 'Decline & Open Dispute')}
          </button>
          <button 
            onClick={onClose}
            className="mt-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-orange-600"
          >
            {t('cancellation.resolution.close', 'Close / Decide Later')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface DisputeModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onSubmit: (orderId: string, reason: string, files: File[]) => void;
}

export const DisputeModal: React.FC<DisputeModalProps> = ({ isOpen, order, onClose, onSubmit }) => {
  const { t } = useLanguage();
  const [reason, setReason] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-xl bg-white dark:bg-darkCard rounded-[32px] p-8 md:p-12 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('cancellation.dispute.title', 'Open Dispute')}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('cancellation.dispute.desc', 'Send this case to support for review.')}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-orange-600"><i className="fas fa-times text-xl"></i></button>
        </div>

        <div className="space-y-6">
          <div className="bg-orange-50 dark:bg-orange-900/10 p-4 rounded-xl border border-orange-100 dark:border-orange-800/30">
            <p className="text-xs font-medium text-orange-800 dark:text-orange-200">
              <i className="fas fa-info-circle me-2"></i>
              {t('cancellation.dispute.info', 'Support will review your case and respond within 24-48 hours.')}
            </p>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{t('cancellation.dispute.reasonLabel', 'Reason for Dispute')}</label>
            <textarea 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-2xl p-5 outline-none focus:ring-2 focus:ring-orange-500 text-sm dark:text-white resize-none h-32"
              placeholder={t('cancellation.dispute.reasonPlaceholder', 'Why are you declining this cancellation? Please explain your perspective...')}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{t('cancellation.dispute.evidenceLabel', 'Evidence (Optional)')}</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-2xl p-6 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
            >
              {files.length > 0 ? (
                <div className="text-sm font-bold text-orange-600">
                  {files.length === 1 ? t('cancellation.dispute.oneFile', '1 file selected') : files.length === 2 ? t('cancellation.dispute.twoFiles', '2 files selected') : t('cancellation.dispute.manyFiles', '{{count}} files selected').replace('{{count}}', files.length.toString())}
                </div>
              ) : (
                <>
                  <i className="fas fa-cloud-upload-alt text-2xl text-gray-300 mb-2"></i>
                  <p className="text-xs font-bold text-gray-400">{t('cancellation.dispute.uploadEvidence', 'Click to upload screenshots or documents')}</p>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} multiple className="hidden" onChange={handleFileChange} />
          </div>

          <button 
            onClick={() => { if(reason.trim()) onSubmit(order.id, reason, files); else alert(t('cancellation.dispute.alert', 'Please explain the reason.')); }}
            className="w-full py-4 orange-gradient text-white font-black rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            {t('cancellation.dispute.submit', 'Send to Support')}
          </button>
        </div>
      </div>
    </div>
  );
};

