import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Project } from '../../types';
import { getProjects } from '../../services/projects';

export const MyProjectsClient: React.FC<{ userId: string }> = ({ userId }) => {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getCategoryTranslation = (cat: string) => {
    return t(cat, cat);
  };

  useEffect(() => {
    const fetchMyProjects = async () => {
      try {
        const allProjects = await getProjects();
        setProjects(allProjects.filter(p => p.clientId === userId));
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMyProjects();
  }, [userId]);

  if (isLoading) {
    return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mt-20"></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('dashboard.projects', 'My Projects')}</h2>
        <Link to="/projects/new" className="px-6 py-2 orange-gradient text-white font-bold rounded-xl text-sm uppercase tracking-widest hover:scale-105 transition-transform shadow-md">
          {t('projects.postNew', 'Post New Project')}
        </Link>
      </div>

      <div className="bg-white dark:bg-darkCard rounded-[32px] overflow-x-auto shadow-sm border border-gray-100 dark:border-slate-800">
        <table className="w-full text-start">
          <thead>
            <tr className="bg-gray-50 dark:bg-slate-900/50 text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 dark:border-slate-800">
              <th className="px-8 py-5">{t('projects.post.projectTitle', 'Project Title')}</th>
              <th className="px-8 py-5">{t('projects.post.budget', 'Budget')}</th>
              <th className="px-8 py-5">{t('projects.proposals', 'Proposals')}</th>
              <th className="px-8 py-5">{t('settings.status', 'Status')}</th>
              <th className="px-8 py-5 text-end">{t('client.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {projects.length > 0 ? (
              projects.map(project => (
                <tr key={project.id} className="hover:bg-gray-50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="font-bold dark:text-white text-sm">{t(project.title, project.title)}</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mt-1">{getCategoryTranslation(project.category)}</div>
                  </td>
                  <td className="px-8 py-6 text-sm font-black dark:text-white">{project.budget.toLocaleString()} DZD</td>
                  <td className="px-8 py-6 text-sm font-bold text-gray-500">
                    <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-md">{project.proposals.length}</span>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      project.status === 'open' ? 'bg-green-100 text-green-700' :
                      project.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {project.status === 'open' ? t('project.status.open', 'Open') : project.status === 'in_progress' ? t('project.status.inProgress', 'In Progress') : project.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-end">
                    <Link to={`/projects/${project.id}`} className="text-[10px] font-bold text-white bg-slate-800 hover:bg-black dark:hover:bg-gray-700 uppercase tracking-widest px-4 py-2 rounded-lg shadow-sm transition-colors">
                      {t('projects.viewDetails', 'View Details')}
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-8 py-16 text-center text-gray-400 font-medium">{t('projects.emptyClient', 'You have not posted any projects yet.')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
