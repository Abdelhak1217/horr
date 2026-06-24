
import React, { useState, useRef } from 'react';
import { Order, DeliveryFile } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

// --- HELPER FOR FILE ICONS ---
const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return 'fa-file-pdf text-red-500';
    case 'doc': case 'docx': return 'fa-file-word text-blue-500';
    case 'xls': case 'xlsx': return 'fa-file-excel text-green-500';
    case 'zip': case 'rar': return 'fa-file-archive text-yellow-500';
    case 'jpg': case 'jpeg': case 'png': case 'gif': return 'fa-file-image text-orange-500';
    case 'mp4': case 'mov': return 'fa-file-video text-pink-500';
    default: return 'fa-file text-gray-400';
  }
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// --- FREELANCER DELIVERY MODAL ---
interface DeliveryModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onSubmit: (orderId: string, message: string, files: File[]) => void;
}

export const DeliveryModal: React.FC<DeliveryModalProps> = ({ isOpen, order, onClose, onSubmit }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'deliver' | 'history'>('deliver');
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const isDelivered = order.status === 'Delivered';
  const hasHistory = (order.deliveryHistory && order.deliveryHistory.length > 0) || order.delivery;

  const renderDeliveryItem = (delivery: any, isCurrent = false) => (
    <div key={delivery.id} className={`p-6 rounded-2xl border-2 mb-6 ${isCurrent ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800 bg-white dark:bg-darkCard'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
            delivery.status === 'revision_requested' ? 'bg-orange-100 text-orange-600' :
            delivery.status === 'accepted' ? 'bg-green-100 text-green-600' :
            isCurrent ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
          }`}>
            {delivery.status === 'revision_requested' ? t('order.delivery.status.revisionRequested', 'Revision Requested') : 
             delivery.status === 'accepted' ? t('order.delivery.status.accepted', 'Accepted') :
             isCurrent ? t('order.delivery.status.current', 'Current Delivery') : t('order.delivery.status.sent', 'Sent')}
          </span>
          <div className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-wide">{new Date(delivery.deliveredAt).toLocaleString()}</div>
        </div>
        {isCurrent && <i className="fas fa-clock text-blue-500 text-xl"></i>}
        {delivery.status === 'revision_requested' && <i className="fas fa-exclamation-circle text-orange-500 text-xl"></i>}
        {delivery.status === 'accepted' && <i className="fas fa-check-circle text-green-500 text-xl"></i>}
      </div>
      
      <div className="mb-4">
        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed font-medium">{delivery.message}</p>
      </div>

      <div className="space-y-2">
        {delivery.files.map((file: DeliveryFile, i: number) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800">
            <div className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-800 rounded-lg shadow-sm">
              <i className={`fas ${getFileIcon(file.name)}`}></i>
            </div>
            <div className="flex-grow min-w-0">
              <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">{file.name}</p>
              <p className="text-[9px] text-gray-400 uppercase font-bold">{formatFileSize(file.size)}</p>
            </div>
            <i className="fas fa-download text-gray-400 hover:text-orange-600 cursor-pointer"></i>
          </div>
        ))}
      </div>
    </div>
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files || [])]);
    }
  };

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white dark:bg-darkCard rounded-[32px] shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800 flex flex-col max-h-[90vh]">
        
        <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-darkCard rounded-t-[32px]">
          <div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('order.delivery.manageTitle', 'Manage Delivery')}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('order.delivery.orderNo', 'Order #')}{order.id}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>

        {hasHistory && (
          <div className="flex border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/20">
            {!isDelivered && (
              <button 
                onClick={() => setActiveTab('deliver')}
                className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${activeTab === 'deliver' ? 'border-orange-600 text-orange-600 bg-white dark:bg-darkCard' : 'border-transparent text-gray-400'}`}
              >
                {t('order.delivery.tab.newDelivery', 'New Delivery')}
              </button>
            )}
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${activeTab === 'history' || isDelivered ? 'border-orange-600 text-orange-600 bg-white dark:bg-darkCard' : 'border-transparent text-gray-400'}`}
            >
              {t('order.delivery.tab.history', 'Delivery History')}
            </button>
          </div>
        )}

        <div className="flex-grow overflow-y-auto p-8 no-scrollbar bg-gray-50/30 dark:bg-slate-900/5">
          {(activeTab === 'deliver' && !isDelivered) ? (
            <div className="space-y-6">
              {order.revisionRequest && (
                <div className="p-6 bg-orange-50 dark:bg-orange-900/10 rounded-2xl border border-orange-100 dark:border-orange-900/30 mb-6">
                  <h4 className="text-xs font-black text-orange-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <i className="fas fa-redo"></i> {t('order.delivery.revisionRequested', 'Revision Requested')}
                  </h4>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 italic">"{order.revisionRequest.message}"</p>
                  <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase">{new Date(order.revisionRequest.requestedAt).toLocaleString()}</p>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{t('order.delivery.messageLabel', 'Message to Client')}</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white dark:bg-darkBg border-2 border-gray-100 dark:border-slate-800 rounded-2xl p-5 outline-none focus:border-orange-500 text-sm dark:text-white resize-none h-40 transition-all font-medium"
                  placeholder={t('order.delivery.messagePlaceholder', 'Describe your work, changes made, or provide links...')}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">{t('order.delivery.attachFiles', 'Attach Files')}</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 dark:border-slate-700 bg-white dark:bg-darkBg rounded-2xl p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all group"
                >
                  <div className="w-12 h-12 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400 group-hover:text-orange-600 transition-colors">
                    <i className="fas fa-cloud-upload-alt text-xl"></i>
                  </div>
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400">{t('order.delivery.uploadHint', 'Click to upload final delivery files')}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{t('order.delivery.uploadFormats', 'Zip, PDF, Images (Max 100MB)')}</p>
                </div>
                <input type="file" ref={fileInputRef} multiple className="hidden" onChange={handleFileChange} />
                
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {files.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-darkBg rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-8 h-8 bg-gray-50 dark:bg-slate-800 rounded-lg flex items-center justify-center text-gray-500">
                             <i className={`fas ${getFileIcon(file.name)}`}></i>
                          </div>
                          <div className="min-w-0">
                             <span className="block text-xs font-bold text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
                             <span className="block text-[9px] font-bold text-gray-400 uppercase">{formatFileSize(file.size)}</span>
                          </div>
                        </div>
                        <button onClick={() => setFiles(files.filter((_, i) => i !== idx))} className="w-8 h-8 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors">
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button 
                onClick={() => { if(message.trim()) onSubmit(order.id, message, files); else alert(t('order.delivery.alertNoMessage', 'Please write a message.')); }}
                className="w-full py-4 orange-gradient text-white font-black rounded-2xl text-sm uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <i className="fas fa-paper-plane"></i> {t('order.delivery.submitDelivery', 'Submit Delivery')}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
               {/* Timeline View */}
               {order.delivery && renderDeliveryItem(order.delivery, true)}
               {order.deliveryHistory && [...order.deliveryHistory].reverse().map(d => renderDeliveryItem(d, false))}
               
               {!order.delivery && (!order.deliveryHistory || order.deliveryHistory.length === 0) && (
                 <div className="text-center py-12">
                   <p className="text-gray-400 font-bold text-sm">{t('order.delivery.noHistory', 'No delivery history yet.')}</p>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- CLIENT VIEW DELIVERY MODAL ---
interface ViewDeliveryModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onAccept: (orderId: string) => void;
  onRequestRevision: (orderId: string, message: string) => void;
}

export const ViewDeliveryModal: React.FC<ViewDeliveryModalProps> = ({ isOpen, order, onClose, onAccept, onRequestRevision }) => {
  const { t } = useLanguage();
  const [revisionMode, setRevisionMode] = useState(false);
  const [revisionMsg, setRevisionMsg] = useState('');

  if (!isOpen || !order.delivery) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white dark:bg-darkCard rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800 flex flex-col max-h-[90vh]">
        
        <div className="p-8 md:p-10 border-b border-gray-100 dark:border-slate-800 bg-orange-50 dark:bg-orange-900/10">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 bg-white dark:bg-darkCard rounded-2xl flex items-center justify-center text-3xl shadow-sm text-orange-600">
                 <i className="fas fa-box-open"></i>
               </div>
               <div>
                 <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('order.delivery.receivedTitle', 'Delivery Received')}</h3>
                 <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('order.delivery.forOrder', 'For Order #')}{order.id}</p>
               </div>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-orange-600"><i className="fas fa-times text-xl"></i></button>
          </div>
        </div>

        <div className="p-8 md:p-10 overflow-y-auto">
           {!revisionMode ? (
             <div className="space-y-8">
               <div>
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">{t('order.delivery.sellerMessage', 'Seller Message')}</label>
                 <div className="p-6 bg-gray-50 dark:bg-slate-900/50 rounded-2xl text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-medium border border-gray-100 dark:border-slate-800">
                   {order.delivery.message}
                 </div>
               </div>

               <div>
                 <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">{t('order.delivery.deliveredFiles', 'Delivered Files')}</label>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {order.delivery.files.map((file, i) => (
                     <div key={i} className="flex items-center gap-3 p-4 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors cursor-pointer group bg-white dark:bg-darkCard">
                       <div className="w-10 h-10 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shadow-sm">
                         <i className={`fas ${getFileIcon(file.name)}`}></i>
                       </div>
                       <div className="min-w-0">
                         <p className="text-sm font-bold text-gray-700 dark:text-gray-200 truncate">{file.name}</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{formatFileSize(file.size)}</p>
                       </div>
                       <i className="fas fa-download ms-auto text-gray-300 group-hover:text-orange-600"></i>
                     </div>
                   ))}
                 </div>
               </div>

               <div className="flex gap-4 pt-4">
                 <button 
                   onClick={() => setRevisionMode(true)}
                   className="flex-1 py-4 border-2 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 font-black rounded-2xl text-xs uppercase tracking-widest hover:border-orange-500 hover:text-orange-600 transition-all"
                 >
                   {t('order.delivery.requestRevisionBtn', 'Request Revision')}
                 </button>
                 <button 
                   onClick={() => onAccept(order.id)}
                   className="flex-[2] py-4 bg-green-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-green-600 shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-2"
                 >
                   <i className="fas fa-check-circle"></i> {t('order.delivery.acceptCompleteBtn', 'Accept & Complete')}
                 </button>
               </div>
             </div>
           ) : (
             <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                 <button onClick={() => setRevisionMode(false)} className="text-xs font-bold text-gray-400 hover:text-orange-600 flex items-center gap-2 mb-2">
                   <i className="fas fa-arrow-left rtl:rotate-180"></i> {t('order.delivery.backToDelivery', 'Back to Delivery')}
                 </button>
                 <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('order.delivery.requestRevisionTitle', 'Request Revision')}</h3>
                 <p className="text-sm text-gray-500">{t('order.delivery.requestRevisionDesc', 'Please provide clear feedback on what needs to be changed.')}</p>
                 
                 <textarea 
                   value={revisionMsg}
                   onChange={(e) => setRevisionMsg(e.target.value)}
                   className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-2xl p-5 outline-none focus:ring-2 focus:ring-orange-500 text-sm dark:text-white resize-none h-40"
                   placeholder={t('order.delivery.requestRevisionPlaceholder', 'Example: The logo color should be slightly darker, and please center the text...')}
                 />

                 <button 
                    onClick={() => { if(revisionMsg.trim()) onRequestRevision(order.id, revisionMsg); else alert(t('order.delivery.alertNoChanges', 'Please describe the required changes.')); }}
                    className="w-full py-4 bg-orange-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-orange-600 shadow-lg shadow-orange-500/30 transition-all"
                  >
                    {t('order.delivery.submitRevisionBtn', 'Submit Revision Request')}
                  </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

// --- CLIENT REVIEW MODAL ---
interface ReviewModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onSubmit: (orderId: string, rating: number, comment: string) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, order, onClose, onSubmit }) => {
  const { t } = useLanguage();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white dark:bg-darkCard rounded-[32px] p-10 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-slate-800 text-center">
        
        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">{t('order.review.title', 'Rate Your Experience')}</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-8">{t('order.review.desc', 'How was working with {{name}}?').replace('{{name}}', order.partnerName)}</p>

        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((star) => (
            <button 
              key={star}
              onClick={() => setRating(star)}
              className="text-4xl focus:outline-none transition-transform hover:scale-110 active:scale-90"
            >
              <i className={`fas fa-star ${star <= rating ? 'text-yellow-400' : 'text-gray-200 dark:text-slate-700'}`}></i>
            </button>
          ))}
        </div>

        <textarea 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-2xl p-5 outline-none focus:ring-2 focus:ring-orange-500 text-sm dark:text-white resize-none h-32 mb-6"
          placeholder={t('order.review.placeholder', 'Share your feedback...')}
        />

        <button 
          onClick={() => { if(rating > 0) onSubmit(order.id, rating, comment); else alert(t('order.review.alertNoRating', 'Please select a rating')); }}
          className="w-full py-4 orange-gradient text-white font-black rounded-2xl text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all"
        >
          {t('order.review.submit', 'Submit Review')}
        </button>
      </div>
    </div>
  );
};
