import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { t, language } = useLanguage();

  const getStatusBadge = () => {
    switch (project.status) {
      case 'open':
        return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase">{t('project.status.open', 'Open')}</span>;
      case 'in_progress':
        return <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold uppercase">{t('project.status.inProgress', 'In Progress')}</span>;
      case 'completed':
        return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">{t('project.status.completed', 'Completed')}</span>;
      case 'cancelled':
        return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-bold uppercase">{t('project.status.cancelled', 'Cancelled')}</span>;
    }
  };

  const getCategoryTranslation = (cat: string) => {
    return t(cat, cat);
  };

  return (
    <Link 
      to={`/projects/${project.id}`}
      className="block bg-white dark:bg-darkCard rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-slate-800"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t(project.title, project.title)}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded">{getCategoryTranslation(project.category)}</span>
            <span>•</span>
            <span>{new Date(project.createdAt).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-orange-600 dark:text-orange-500 mb-1">
            {project.budget.toLocaleString()} {t('currency', 'DZD')}
          </div>
          {getStatusBadge()}
        </div>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 line-clamp-2 mb-6">
        {t(project.description, project.description)}
      </p>

      <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <img src={project.clientAvatar} alt={project.clientName} className="w-8 h-8 rounded-full bg-gray-200" />
          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{t(project.clientName, project.clientName)}</span>
        </div>
        <div className="text-sm font-medium text-gray-500">
          <i className="far fa-clock me-1"></i>
          {t('project.deadline', 'Deadline')}: {new Date(project.deadline).toLocaleDateString()}
        </div>
      </div>
    </Link>
  );
};
