import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { Project, ProjectProposal, ProjectMessage } from '../../types';
import { getProjectById, submitProposal, acceptProposal, sendProjectMessage } from '../../services/projects';

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Proposal Form State
  const [proposalMessage, setProposalMessage] = useState('');
  const [proposalPriceUSD, setProposalPriceUSD] = useState('');
  const [proposalPriceDZD, setProposalPriceDZD] = useState('');
  const [proposalDays, setProposalDays] = useState('');
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false);

  // Chat State
  const [chatMessage, setChatMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProject();
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project?.messages]);

  const fetchProject = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await getProjectById(id);
      setProject(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !user || user.role !== 'freelancer') return;

    setIsSubmittingProposal(true);
    try {
      await submitProposal(project.id, {
        freelancerId: user.id,
        freelancerName: user.name,
        freelancerAvatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=111&color=fff`,
        message: proposalMessage,
        priceUSD: Number(proposalPriceUSD),
        priceDZD: Number(proposalPriceDZD),
        estimatedDays: Number(proposalDays)
      });
      alert(t('projects.proposal.success', 'Your proposal has been submitted successfully!'));
      fetchProject(); // Refresh
      setProposalMessage('');
      setProposalPriceUSD('');
      setProposalPriceDZD('');
      setProposalDays('');
    } catch (err) {
      console.error(err);
      alert(t('projects.proposal.error', 'Failed to submit proposal.'));
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  const handleAcceptProposal = async (proposalId: string) => {
    if (!project || !user || user.id !== project.clientId) return;
    if (!window.confirm(t('projects.accept.confirm', 'Are you sure you want to accept this proposal?'))) return;

    try {
      await acceptProposal(project.id, proposalId);
      alert(t('projects.accept.success', 'Proposal accepted! You can now chat with the freelancer.'));
      fetchProject(); // Refresh
    } catch (err) {
      console.error(err);
      alert(t('projects.accept.error', 'Failed to accept proposal.'));
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !user || !chatMessage.trim()) return;

    try {
      await sendProjectMessage(project.id, {
        senderId: user.id,
        senderName: user.name,
        senderAvatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`,
        content: chatMessage.trim()
      });
      setChatMessage('');
      fetchProject(); // Refresh chat
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center pt-24"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;
  }

  if (!project) {
    return <div className="min-h-screen flex items-center justify-center pt-24"><h1>Project not found</h1></div>;
  }

  const isClient = user?.id === project.clientId;
  const isAssignedFreelancer = user?.id === project.assignedFreelancerId;
  const hasSubmittedProposal = project.proposals.some(p => p.freelancerId === user?.id);

  const getCategoryTranslation = (cat: string) => {
    return t(cat, cat);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-32 pb-20">
      <div className="max-w-5xl mx-auto px-4">
        
        <button onClick={() => navigate(-1)} className="text-sm font-bold text-gray-500 hover:text-orange-600 transition-colors uppercase tracking-widest mb-6 flex items-center gap-2">
          <i className={`fas fa-arrow-${language === 'ar' ? 'right' : 'left'}`}></i> {t('common.back', 'Back')}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Project Details Card */}
            <div className="bg-white dark:bg-darkCard rounded-[32px] p-6 md:p-10 shadow-sm border border-gray-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-6">
                <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2">{t(project.title, project.title)}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  project.status === 'open' ? 'bg-green-100 text-green-700' :
                  project.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {project.status === 'open' ? t('project.status.open', 'Open') : project.status === 'in_progress' ? t('project.status.inProgress', 'In Progress') : project.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-8 border-b border-gray-100 dark:border-slate-800 pb-8">
                <div className="flex items-center gap-2">
                  <i className="fas fa-tag"></i> <span className="bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded">{getCategoryTranslation(project.category)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="far fa-calendar-alt"></i> <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-orange-600 dark:text-orange-500 font-bold">
                  <i className="fas fa-money-bill-wave"></i> <span>${project.budgetUSD.toLocaleString()} / {project.budgetDZD.toLocaleString()} {t('currency', 'DZD')}</span>
                </div>
              </div>

              <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-widest mb-4">{t('projects.details', 'Project Details')}</h2>
              <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                {t(project.description, project.description)}
              </div>
            </div>

            {/* Chat Section (Only if in progress and user is client or assigned freelancer) */}
            {project.status === 'in_progress' && (isClient || isAssignedFreelancer) && (
              <div className="bg-white dark:bg-darkCard rounded-[32px] overflow-hidden shadow-sm border border-gray-100 dark:border-slate-800 flex flex-col h-[600px]">
                <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                    <i className="fas fa-comments text-orange-500"></i> {t('projects.chat', 'Project Workspace Chat')}
                  </h2>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-darkBg">
                  {project.messages?.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">{t('projects.chat.empty', 'No messages yet. Start the conversation!')}</div>
                  ) : (
                    project.messages?.map(msg => {
                      const isMe = msg.senderId === user?.id;
                      return (
                        <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <img src={msg.senderAvatar} alt={msg.senderName} className="w-8 h-8 rounded-full" />
                          <div className={`max-w-[70%] rounded-2xl p-4 ${isMe ? 'bg-orange-500 text-white rounded-tr-sm' : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-gray-200 rounded-tl-sm'}`}>
                            <p className="text-[10px] font-bold opacity-70 mb-1 uppercase tracking-wider">{msg.senderName}</p>
                            <p className="text-sm">{msg.content}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-darkCard border-t border-gray-100 dark:border-slate-800 flex gap-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder={t('projects.chat.placeholder', 'Type your message...')}
                    className="flex-1 px-5 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                  <button type="submit" disabled={!chatMessage.trim()} className="w-12 h-12 rounded-xl orange-gradient text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50">
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </form>
              </div>
            )}

            {/* Proposals Section (Only for Client when Open) */}
            {isClient && project.status === 'open' && (
              <div className="bg-white dark:bg-darkCard rounded-[32px] p-6 md:p-10 shadow-sm border border-gray-100 dark:border-slate-800">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6 flex items-center gap-3">
                  <i className="fas fa-inbox text-orange-500"></i>
                  {t('projects.proposals', 'Received Proposals')} ({project.proposals.length})
                </h2>

                {project.proposals.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 bg-gray-50 dark:bg-slate-800/50 rounded-2xl">
                    {t('projects.proposals.empty', 'No proposals received yet.')}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {project.proposals.map(proposal => (
                      <div key={proposal.id} className="border border-gray-100 dark:border-slate-800 rounded-2xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <img src={proposal.freelancerAvatar} alt={proposal.freelancerName} className="w-12 h-12 rounded-full border-2 border-orange-100" />
                            <div>
                              <h3 className="font-bold text-gray-900 dark:text-white">{proposal.freelancerName}</h3>
                              <p className="text-xs text-gray-500">{new Date(proposal.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-black text-lg text-orange-600">${proposal.priceUSD.toLocaleString()}</div>
                            <div className="text-xs text-gray-500">{proposal.estimatedDays} {t('common.days', 'Days')}</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl">
                          {proposal.message}
                        </p>
                        <button 
                          onClick={() => handleAcceptProposal(proposal.id)}
                          className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-colors uppercase tracking-widest text-xs"
                        >
                          <i className="fas fa-check me-2"></i> {t('projects.proposals.accept', 'Accept Proposal & Start Project')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Client Info */}
            <div className="bg-white dark:bg-darkCard rounded-[32px] p-6 shadow-sm border border-gray-100 dark:border-slate-800 text-center">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">{t('projects.clientInfo', 'About the Client')}</h3>
              <img src={project.clientAvatar} alt={project.clientName} className="w-20 h-20 rounded-full mx-auto mb-4 border-4 border-orange-50" />
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{t(project.clientName, project.clientName)}</h4>
              <p className="text-sm text-gray-500">{t('projects.clientRole', 'Project Owner')}</p>
            </div>

            {/* Submit Proposal Form (Freelancers Only) */}
            {user?.role === 'freelancer' && project.status === 'open' && !hasSubmittedProposal && (
              <div className="bg-white dark:bg-darkCard rounded-[32px] p-6 shadow-sm border border-orange-200 dark:border-orange-900/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 dark:bg-orange-900/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                
                <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6 relative z-10">
                  {t('projects.submitProposal', 'Submit a Proposal')}
                </h3>

                <form onSubmit={handleSubmitProposal} className="space-y-4 relative z-10">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('projects.proposal.priceUSD', 'Your Price (USD)')}</label>
                    <input 
                      type="number" required min="10" step="5" value={proposalPriceUSD} onChange={(e) => setProposalPriceUSD(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-darkBg border-none rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('projects.proposal.priceDZD', 'Your Price (DZD)')}</label>
                    <input 
                      type="number" required min="1000" step="500" value={proposalPriceDZD} onChange={(e) => setProposalPriceDZD(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-darkBg border-none rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('projects.proposal.days', 'Estimated Days')}</label>
                    <input 
                      type="number" required min="1" value={proposalDays} onChange={(e) => setProposalDays(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-darkBg border-none rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block">{t('projects.proposal.message', 'Cover Letter')}</label>
                    <textarea 
                      required value={proposalMessage} onChange={(e) => setProposalMessage(e.target.value)}
                      placeholder={t('projects.proposal.messagePlaceholder', 'Why are you the best fit?')}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-darkBg border-none rounded-xl text-sm h-32 resize-none"
                    />
                  </div>
                  <button type="submit" disabled={isSubmittingProposal} className="w-full py-4 orange-gradient text-white font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-widest shadow-md">
                    {isSubmittingProposal ? <i className="fas fa-spinner fa-spin"></i> : t('projects.submitButton', 'Submit Proposal')}
                  </button>
                </form>
              </div>
            )}

            {user?.role === 'freelancer' && hasSubmittedProposal && (
              <div className="bg-green-50 dark:bg-green-900/20 rounded-[32px] p-6 text-center border border-green-100 dark:border-green-900/50">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-4 text-green-500 dark:text-green-400 text-2xl">
                  <i className="fas fa-check"></i>
                </div>
                <h3 className="font-bold text-green-800 dark:text-green-300 mb-2">{t('projects.alreadySubmitted', 'Proposal Submitted')}</h3>
                <p className="text-sm text-green-600 dark:text-green-400">{t('projects.alreadySubmittedDesc', 'You have already submitted a proposal for this project. The client will review it soon.')}</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};
