import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { Project } from '../../types';
import { getProjects } from '../../services/projects';
import { ProjectCard } from './ProjectCard';
import { CATEGORIES } from '../../constants';

export const ProjectsBoard: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (err) {
        console.error("Failed to load projects", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = activeCategory === 'all' 
    ? projects 
    : projects.filter(p => p.category === activeCategory);

  const getCategoryTranslation = (cat: string) => {
    return t(cat, cat);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darkBg pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">
              {t('projects.board.title', 'Projects')}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              {t('projects.board.subtitle', 'Find the perfect freelance opportunity or post your own project.')}
            </p>
          </div>
          
          {user?.role === 'client' && (
            <Link 
              to="/projects/new"
              className="orange-gradient text-white px-6 py-3 rounded-xl font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              <i className="fas fa-plus me-2"></i>
              {t('projects.postNew', 'Post New Project')}
            </Link>
          )}
        </div>

        {/* Categories Filter */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 mb-8 pb-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-5 py-2.5 rounded-full font-bold uppercase tracking-wider text-xs whitespace-nowrap transition-colors ${
              activeCategory === 'all'
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            {t('projects.allCategories', 'All Categories')}
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-full font-bold uppercase tracking-wider text-xs whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              {getCategoryTranslation(cat)}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white dark:bg-darkCard rounded-3xl p-6 h-48 animate-pulse">
                <div className="w-2/3 h-6 bg-gray-200 dark:bg-slate-800 rounded mb-4"></div>
                <div className="w-1/3 h-4 bg-gray-200 dark:bg-slate-800 rounded mb-8"></div>
                <div className="w-full h-12 bg-gray-200 dark:bg-slate-800 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white dark:bg-darkCard rounded-3xl border border-gray-100 dark:border-slate-800">
            <div className="w-24 h-24 bg-gray-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300 dark:text-gray-600">
              <i className="fas fa-search text-4xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {t('projects.empty.title', 'No projects found')}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {t('projects.empty.desc', 'There are currently no open projects in this category. Check back later or adjust your filters.')}
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
