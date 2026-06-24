import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Project, ProjectProposal } from '../../types';
import { getProjects } from '../../services/projects';

export const MyProposalsFreelancer: React.FC<{ userId: string }> = ({ userId }) => {
  const { t } = useLanguage();
  const [proposals, setProposals] = useState<{ project: Project, proposal: ProjectProposal }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyProposals = async () => {
      try {
        const allProjects = await getProjects();
        const myProps: { project: Project, proposal: ProjectProposal }[] = [];
        
        allProjects.forEach(project => {
          const myProposal = project.proposals.find(p => p.freelancerId === userId);
          if (myProposal) {
            myProps.push({ project, proposal: myProposal });
          }
        });
        
        // Sort by newest first
        myProps.sort((a, b) => new Date(b.proposal.createdAt).getTime() - new Date(a.proposal.createdAt).getTime());
        setProposals(myProps);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyProposals();
  }, [userId]);

  if (isLoading) {
    return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mt-20"></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('dashboard.proposals', 'My Proposals')}</h2>
        <Link to="/projects" className="px-6 py-2 orange-gradient text-white font-bold rounded-xl text-sm uppercase tracking-widest hover:scale-105 transition-transform shadow-md">
          {t('projects.browseMore', 'Browse More Projects')}
        </Link>
      </div>

      <div className="bg-white dark:bg-darkCard rounded-[32px] overflow-x-auto shadow-sm border border-gray-100 dark:border-slate-800">
        <table className="w-full text-start">
          <thead>
            <tr className="bg-gray-50 dark:bg-slate-900/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-slate-800">
              <th className="px-8 py-5">{t('projects.post.projectTitle', 'Project')}</th>
              <th className="px-8 py-5">{t('projects.proposal.price', 'Proposed Price')}</th>
              <th className="px-8 py-5">{t('projects.proposal.date', 'Submitted On')}</th>
              <th className="px-8 py-5">{t('settings.status', 'Status')}</th>
              <th className="px-8 py-5 text-end">{t('client.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {proposals.length > 0 ? (
              proposals.map(({ project, proposal }) => (
                <tr key={proposal.id} className="hover:bg-gray-50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="font-bold dark:text-white text-sm">{project.title}</div>
                    <div className="text-[10px] text-gray-400 font-bold mt-1 flex items-center gap-2">
                      <img src={project.clientAvatar} alt={project.clientName} className="w-4 h-4 rounded-full" />
                      {project.clientName}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-black text-orange-600 dark:text-orange-500">${proposal.priceUSD.toLocaleString()} / {proposal.priceDZD.toLocaleString()} DZD</td>
                  <td className="px-8 py-6 text-sm font-bold text-gray-500">
                    {new Date(proposal.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      proposal.status === 'accepted' ? 'bg-green-100 text-green-700' :
                      proposal.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {proposal.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-end">
                    <Link to={`/projects/${project.id}`} className="text-[10px] font-bold text-white bg-slate-800 hover:bg-black dark:hover:bg-gray-700 uppercase tracking-widest px-4 py-2 rounded-lg shadow-sm transition-colors">
                      {proposal.status === 'accepted' ? t('projects.viewChat', 'View Workspace') : t('projects.viewDetails', 'View Details')}
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-8 py-16 text-center text-gray-400 font-medium">{t('projects.emptyFreelancer', 'You have not submitted any proposals yet.')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
