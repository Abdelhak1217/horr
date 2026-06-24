import React, { useState, useEffect } from 'react';
import { getPortfolioItems, addPortfolioItem, deletePortfolioItem } from '../../../services/portfolio';
import { PortfolioItem, User } from '../../../types';
import { useLanguage } from '../../../contexts/LanguageContext';

interface PortfolioUploadProps {
    user: User;
}

export const PortfolioUpload: React.FC<PortfolioUploadProps> = ({ user }) => {
    const { t } = useLanguage();
    const [items, setItems] = useState<PortfolioItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchItems();
    }, [user.id]);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const data = await getPortfolioItems(user.id);
            setItems(data);
        } catch (err) {
            console.error("Failed to fetch portfolio:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title) {
            setError(t('portfolio.errorTitleAndFile', 'Please provide a title and select a file.'));
            return;
        }

        try {
            setUploading(true);
            setError(null);
            await addPortfolioItem(user.id, title, description, file);

            // Reset form
            setTitle('');
            setDescription('');
            setFile(null);

            // Refresh list
            await fetchItems();
        } catch (err: any) {
            console.error("Upload failed", err);
            setError(err.message || t('portfolio.uploadFailed', 'Failed to upload portfolio item'));
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t('portfolio.confirmDelete', 'Are you sure you want to delete this portfolio item?'))) return;

        try {
            await deletePortfolioItem(id);
            setItems(items.filter(item => item.id !== id));
        } catch (err) {
            console.error("Failed to delete item", err);
            alert(t('portfolio.deleteFailed', 'Failed to delete item.'));
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight">{t('portfolio.managePortfolio', 'Manage Portfolio')}</h2>

            {/* Upload Form */}
            <div className="bg-white dark:bg-darkCard p-8 rounded-[32px] shadow-sm border border-gray-100 dark:border-slate-800">
                <h3 className="text-xl font-bold dark:text-white mb-6">{t('portfolio.addNewItem', 'Add New Item')}</h3>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleUpload} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('portfolio.projectTitle', 'Project Title *')}</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-xl p-4 outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                                placeholder={t('portfolio.titlePlaceholder', 'Example: Modern E-commerce Redesign')}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('portfolio.mediaFile', 'Media File (Image/Video) *')}</label>
                            <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                                className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-xl p-3 outline-none focus:ring-2 focus:ring-orange-500 dark:text-white file:me-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('portfolio.description', 'Description (Optional)')}</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-darkBg border-none rounded-xl p-4 outline-none focus:ring-2 focus:ring-orange-500 dark:text-white h-24 resize-none"
                            placeholder={t('portfolio.descriptionPlaceholder', 'Briefly describe your role and what you accomplished...')}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={uploading}
                        className="px-8 py-4 orange-gradient text-white font-black rounded-xl text-sm uppercase tracking-widest hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-3"
                    >
                        {uploading ? (
                            <><i className="fas fa-spinner fa-spin"></i> {t('portfolio.uploading', 'Uploading...')}</>
                        ) : (
                            <><i className="fas fa-cloud-upload-alt"></i> {t('portfolio.uploadBtn', 'Upload to Portfolio')}</>
                        )}
                    </button>
                </form>
            </div>

            {/* Existing Items Grid */}
            <h3 className="text-xl font-bold dark:text-white mt-8 mb-4">{t('portfolio.yourPortfolio', 'Your Portfolio')}</h3>
            {loading ? (
                <div className="flex justify-center py-12">
                    <i className="fas fa-spinner fa-spin text-4xl text-orange-600"></i>
                </div>
            ) : items.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 dark:bg-slate-900/20 rounded-[32px] border-2 border-dashed border-gray-200 dark:border-slate-800">
                    <i className="fas fa-images text-4xl text-gray-300 mb-4"></i>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">{t('portfolio.empty', 'No items in your portfolio yet')}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map(item => (
                        <div key={item.id} className="bg-white dark:bg-darkCard rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm group">
                            <div className="aspect-video w-full bg-black relative">
                                {item.media_type === 'video' ? (
                                    <video src={item.media_url} className="w-full h-full object-cover" controls />
                                ) : (
                                    <img src={item.media_url} alt={item.title} className="w-full h-full object-cover" />
                                )}
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="absolute top-3 end-3 w-8 h-8 bg-red-500/80 hover:bg-red-600 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-lg"
                                    title={t('portfolio.deleteItem', 'Delete item')}
                                >
                                    <i className="fas fa-trash text-sm"></i>
                                </button>
                            </div>
                            <div className="p-4">
                                <h4 className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</h4>
                                {item.description && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{item.description}</p>
                                )}
                                <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-3 font-bold">
                                    {new Date(item.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
