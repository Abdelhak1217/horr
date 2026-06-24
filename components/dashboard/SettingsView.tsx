import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { User } from '../../types';

interface SettingsViewProps {
  user: User;
}

type SettingsSection = 'profile' | 'security' | 'payment' | 'notifications' | 'privacy' | 'connected' | 'baridimob';

export const SettingsView: React.FC<SettingsViewProps> = ({ user }) => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const sections = [
    { id: 'profile', label: t('settings.profile', 'Profile Settings'), icon: 'fa-user' },
    { id: 'security', label: t('settings.security', 'Account Security'), icon: 'fa-shield-alt' },
    { id: 'payment', label: t('settings.payment', 'Payment Settings'), icon: 'fa-credit-card' },
    { id: 'notifications', label: t('settings.notifications', 'Notifications'), icon: 'fa-bell' },
    { id: 'privacy', label: t('settings.privacy', 'Privacy'), icon: 'fa-eye' },
    { id: 'baridimob', label: t('settings.baridimob', 'BaridiMob Info'), icon: 'fa-money-bill-transfer' },
    { id: 'connected', label: t('settings.connected', 'Connected Accounts'), icon: 'fa-link' },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1200));
    setIsSaving(false);
    setSaveStatus(t('settings.saveSuccess', 'Changes saved successfully!'));
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-8 pb-8 border-b border-gray-100 dark:border-slate-800">
              <div className="relative group">
                <img src={user.avatar} className="w-24 h-24 rounded-[32px] object-cover border-4 border-orange-100 dark:border-orange-900/30" alt="Avatar" />
                <button className="absolute inset-0 bg-black/40 rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-black uppercase tracking-widest">
                  تغيير
                </button>
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('settings.profilePicture', 'Profile Picture')}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mt-1">{t('settings.pictureDesc', 'PNG or JPG, max 5MB. Recommended size 400x400.')}</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.displayName', 'Display Name')}</label>
                <input type="text" defaultValue={user.name} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.jobTitle', 'Job Title')}</label>
                <input type="text" placeholder={t('settings.jobTitlePlaceholder', 'Example: Lead UI Designer')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.bio', 'Bio / Description')}</label>
                <textarea rows={4} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium resize-none" placeholder={t('settings.bioPlaceholder', 'Tell the Hurr community about your experience and skills...')}></textarea>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.languages', 'Languages')}</label>
                <div className="flex flex-wrap gap-2 mb-2">
                    <span className="px-3 py-1 bg-orange-50 dark:bg-orange-900/10 text-orange-600 text-[10px] font-black rounded-lg border border-orange-100 dark:border-orange-800">{t('settings.lang.english', 'English (Fluent)')} <i className="fas fa-times ms-1 cursor-pointer"></i></span>
                    <span className="px-3 py-1 bg-orange-50 dark:bg-orange-900/10 text-orange-600 text-[10px] font-black rounded-lg border border-orange-100 dark:border-orange-800">{t('settings.lang.spanish', 'Spanish (Intermediate)')} <i className="fas fa-times ms-1 cursor-pointer"></i></span>
                </div>
                <input type="text" placeholder={t('settings.addLanguage', 'Add Language...')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.skills', 'Skills')}</label>
                <div className="flex flex-wrap gap-2 mb-2">
                    <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-500 text-[10px] font-black rounded-lg">{t('settings.skill.ui', 'UI Design')} <i className="fas fa-times ms-1 cursor-pointer"></i></span>
                    <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-500 text-[10px] font-black rounded-lg">React <i className="fas fa-times ms-1 cursor-pointer"></i></span>
                    <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-500 text-[10px] font-black rounded-lg">Tailwind <i className="fas fa-times ms-1 cursor-pointer"></i></span>
                </div>
                <input type="text" placeholder={t('settings.addSkills', 'Add Skills...')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={isSaving} className="px-10 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm flex items-center gap-3">
                  {isSaving ? <i className="fas fa-circle-notch fa-spin"></i> : null}
                  {t('settings.saveProfile', 'Save Profile Changes')}
                </button>
              </div>
            </form>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-12 animate-in fade-in duration-500">
            <div className="bg-gray-50 dark:bg-slate-900/50 p-8 rounded-[32px] border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center text-xl">
                        <i className="fas fa-envelope"></i>
                    </div>
                    <div>
                        <h4 className="font-black dark:text-white uppercase tracking-tight">{t('settings.email', 'Email')}</h4>
                        <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <button className="ms-auto text-xs font-black text-orange-600 uppercase tracking-widest hover:underline">{t('settings.change', 'Change')}</button>
                </div>

                <div className="flex items-center justify-between p-6 bg-white dark:bg-darkCard rounded-2xl border border-gray-100 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 text-green-600 flex items-center justify-center">
                            <i className="fas fa-lock"></i>
                        </div>
                        <div>
                            <h4 className="text-sm font-black dark:text-white">{t('settings.twoFactor', 'Two-Factor Authentication (2FA)')}</h4>
                            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-0.5">{t('settings.highlyRecommended', 'Highly Recommended')}</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600"></div>
                    </label>
                </div>
            </div>

            <div className="space-y-8">
                <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.changePassword', 'Change Password')}</h3>
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.currentPassword', 'Current Password')}</label>
                            <input type="password" placeholder="••••••••" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.newPassword', 'New Password')}</label>
                            <input type="password" placeholder="••••••••" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.confirmNewPassword', 'Confirm New Password')}</label>
                            <input type="password" placeholder="••••••••" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button type="submit" className="px-10 py-4 border-2 border-orange-500/20 text-orange-600 font-black rounded-2xl hover:bg-orange-50 transition-all uppercase tracking-widest text-sm">{t('settings.updatePassword', 'Update Password')}</button>
                    </div>
                </form>
            </div>

            <div className="space-y-6">
                 <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.loginHistory', 'Login History')}</h3>
                 <div className="bg-white dark:bg-darkCard rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-800">
                    <table className="w-full text-start">
                        <thead className="bg-gray-50 dark:bg-slate-800/50 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <tr>
                                <th className="px-6 py-4">{t('settings.device', 'Device')}</th>
                                <th className="px-6 py-4">{t('settings.location', 'Location')}</th>
                                <th className="px-6 py-4">{t('settings.date', 'Date')}</th>
                                <th className="px-6 py-4">{t('settings.status', 'Status')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-800 text-xs font-medium">
                            <tr>
                                <td className="px-6 py-4 dark:text-white flex items-center gap-3"><i className="fas fa-desktop text-gray-400"></i> {t('settings.macChrome', 'Mac OS • Chrome Browser')}</td>
                                <td className="px-6 py-4 text-gray-500">{t('settings.sfUsa', 'San Francisco, USA')}</td>
                                <td className="px-6 py-4 text-gray-500">{t('settings.today1024', 'Today, 10:24 AM')}</td>
                                <td className="px-6 py-4 text-green-500 font-black uppercase tracking-tighter">{t('settings.currentSession', 'Current Session')}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4 dark:text-white flex items-center gap-3"><i className="fas fa-mobile-alt text-gray-400"></i> {t('settings.iphone15pro', 'iPhone 15 Pro')}</td>
                                <td className="px-6 py-4 text-gray-500">{t('settings.sfUsa', 'San Francisco, USA')}</td>
                                <td className="px-6 py-4 text-gray-500">{t('settings.yesterday1145', 'Yesterday, 11:45 PM')}</td>
                                <td className="px-6 py-4 text-gray-400 font-black uppercase tracking-tighter">{t('settings.verified', 'Verified')}</td>
                            </tr>
                        </tbody>
                    </table>
                 </div>
            </div>
          </div>
        );
      case 'payment':
        return (
          <div className="space-y-12 animate-in fade-in duration-500">
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.savedMethods', 'Saved Methods')}</h3>
                    <button className="px-5 py-2.5 bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2">
                        <i className="fas fa-plus"></i> {t('settings.addNewCard', 'Add New Card')}
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-8 rounded-[32px] bg-gradient-to-br from-orange-600 to-amber-500 text-white relative overflow-hidden shadow-xl">
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-10">
                                <i className="fab fa-cc-visa text-4xl"></i>
                                <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">{t('settings.default', 'Default')}</span>
                            </div>
                            <div className="text-xl font-bold tracking-[0.2em] mb-8">•••• •••• •••• 4242</div>
                            <div className="flex justify-between items-end">
                                <div>
                                    <div className="text-[9px] font-black uppercase opacity-60 tracking-widest mb-1">{t('settings.cardHolder', 'Card Holder')}</div>
                                    <div className="text-xs font-black uppercase tracking-tight">{user.name}</div>
                                </div>
                                <div>
                                    <div className="text-[9px] font-black uppercase opacity-60 tracking-widest mb-1">{t('settings.expiryDate', 'Expiry Date')}</div>
                                    <div className="text-xs font-black uppercase tracking-tight">12/26</div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 -mr-16 -mt-16 rounded-full blur-3xl"></div>
                    </div>

                    <div className="p-8 rounded-[32px] bg-white dark:bg-darkCard border-2 border-dashed border-gray-100 dark:border-slate-800 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-orange-300 transition-colors">
                        <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-slate-900/50 flex items-center justify-center text-gray-300 group-hover:text-orange-600 group-hover:bg-orange-50 transition-all mb-4">
                            <i className="fas fa-plus text-xl"></i>
                        </div>
                        <p className="text-sm font-black text-gray-400 group-hover:text-orange-600 transition-colors uppercase tracking-widest">{t('settings.linkPaypal', 'Link PayPal Account')}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-8">
                <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.billingAddress', 'Billing Address')}</h3>
                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.streetAddress', 'Street Address')}</label>
                        <input type="text" placeholder={t('settings.streetPlaceholder', '123 Mobius Road')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.city', 'City')}</label>
                        <input type="text" placeholder={t('settings.cityPlaceholder', 'San Francisco')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.stateProvince', 'State / Province')}</label>
                        <input type="text" placeholder={t('settings.statePlaceholder', 'California')} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.zipCode', 'Zip Code')}</label>
                        <input type="text" placeholder="94103" className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.country', 'Country')}</label>
                        <select className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium">
                            <option>{t('settings.usa', 'United States')}</option>
                            <option>{t('settings.uk', 'United Kingdom')}</option>
                            <option>{t('settings.canada', 'Canada')}</option>
                            <option>{t('settings.germany', 'Germany')}</option>
                        </select>
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                        <button type="submit" className="px-10 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl uppercase tracking-widest text-sm">{t('settings.updateBilling', 'Update Billing Info')}</button>
                    </div>
                </form>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="space-y-6">
                <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.emailNotifications', 'Email Notifications')}</h3>
                <div className="space-y-4">
                    {[
                        { label: t('settings.newMessages', 'New Messages'), desc: t('settings.newMessagesDesc', 'Notify me when I receive a new message from a partner.'), default: true },
                        { label: t('settings.orderUpdates', 'Order Updates'), desc: t('settings.orderUpdatesDesc', 'Important and critical alerts about order delivery stages.'), default: true },
                        { label: t('settings.platformNews', 'Platform News'), desc: t('settings.platformNewsDesc', 'Stay updated with the latest features and trends of the Hurr platform.'), default: false },
                    ].map((pref, i) => (
                        <div key={i} className="flex items-center justify-between p-6 bg-white dark:bg-darkCard rounded-[24px] border border-gray-100 dark:border-slate-800">
                            <div>
                                <h4 className="font-black dark:text-white uppercase tracking-tight text-sm">{pref.label}</h4>
                                <p className="text-xs text-gray-500 mt-1">{pref.desc}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" defaultChecked={pref.default} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-6">
                <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.pushNotifications', 'Push Notifications')}</h3>
                <div className="p-8 bg-orange-50 dark:bg-orange-900/10 rounded-[32px] border border-orange-100 dark:border-orange-800 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-white dark:bg-darkCard flex items-center justify-center text-orange-600 text-2xl shadow-sm">
                        <i className="fas fa-mobile-screen"></i>
                    </div>
                    <div className="flex-grow">
                        <h4 className="font-black dark:text-white uppercase tracking-tight">{t('settings.browserPush', 'Browser Push Notifications')}</h4>
                        <p className="text-sm text-gray-500 mt-1">{t('settings.browserPushDesc', 'Receive real-time alerts even while browsing other sites.')}</p>
                    </div>
                    <button className="px-8 py-3 orange-gradient text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-lg">{t('settings.enableBrowserAlerts', 'Enable Browser Alerts')}</button>
                </div>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="space-y-6">
                {[
                    { label: t('settings.profileVisibility', 'Profile Visibility'), desc: t('settings.profileVisibilityDesc', 'Allow companies and recruiters to find and discover your profile.'), default: true },
                    { label: t('settings.showOnlineStatus', 'Show Online Status'), desc: t('settings.showOnlineStatusDesc', 'Allow others to know when you are active and online on the platform.'), default: true },
                ].map((pref, i) => (
                    <div key={i} className="flex items-center justify-between p-8 bg-white dark:bg-darkCard rounded-[32px] border border-gray-100 dark:border-slate-800">
                        <div className="max-w-md">
                            <h4 className="font-black dark:text-white uppercase tracking-tight">{pref.label}</h4>
                            <p className="text-sm text-gray-500 mt-2 font-medium">{pref.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked={pref.default} className="sr-only peer" />
                            <div className="w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600"></div>
                        </label>
                    </div>
                ))}

                <div className="p-8 bg-white dark:bg-darkCard rounded-[32px] border border-gray-100 dark:border-slate-800 space-y-6">
                    <div>
                        <h4 className="font-black dark:text-white uppercase tracking-tight">{t('settings.messagingPermissions', 'Messaging Permissions')}</h4>
                        <p className="text-sm text-gray-500 mt-1 font-medium">{t('settings.messagingPermissionsDesc', 'Control who can start a new conversation with you.')}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {['Everyone', 'Pros Only', 'No One'].map(opt => {
                            const optTranslations: Record<string, string> = {
                              'Everyone': t('settings.everyone', 'Everyone'),
                              'Pros Only': t('settings.prosOnly', 'Pros Only'),
                              'No One': t('settings.noOne', 'No One')
                            };
                            return (
                              <button 
                                  key={opt} 
                                  className={`p-4 rounded-2xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${opt === 'Everyone' ? 'border-orange-600 bg-orange-50 dark:bg-orange-900/10 text-orange-600' : 'border-gray-100 dark:border-slate-800 text-gray-400 hover:border-orange-200'}`}
                              >
                                  {optTranslations[opt]}
                              </button>
                            );
                        })}
                    </div>
                </div>
            </div>
            <div className="pt-8 border-t border-gray-100 dark:border-slate-800">
                <button className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] hover:underline">{t('settings.disableAccount', 'Disable my Hurr platform account')}</button>
            </div>
          </div>
        );
      case 'connected':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
            {[
              { id: 'google', name: 'Google', icon: 'fab fa-google', color: 'text-red-500', connected: true },
              { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook', color: 'text-blue-600', connected: false },
              { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin', color: 'text-blue-700', connected: false },
              { id: 'github', name: 'GitHub', icon: 'fab fa-github', color: 'text-gray-900 dark:text-white', connected: true },
            ].map(social => (
              <div key={social.id} className="p-8 bg-white dark:bg-darkCard rounded-[40px] border border-gray-100 dark:border-slate-800 flex items-center gap-6 group">
                <div className={`w-16 h-16 rounded-3xl bg-gray-50 dark:bg-slate-900/50 flex items-center justify-center text-3xl ${social.color} group-hover:scale-110 transition-transform shadow-inner`}>
                  <i className={social.icon}></i>
                </div>
                <div className="flex-grow">
                  <h4 className="font-black dark:text-white uppercase tracking-tight">{social.name}</h4>
                  <p className="text-xs text-gray-500 mt-1">{social.connected ? t('settings.connectedAsUser', 'Connected as @user') : t('settings.notConnected', 'Not connected')}</p>
                </div>
                <button 
                  className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${social.connected ? 'bg-red-50 dark:bg-red-900/10 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-gray-50 dark:bg-slate-800 text-gray-400 hover:bg-orange-600 hover:text-white'}`}
                >
                  {social.connected ? t('settings.unlink', 'Unlink') : t('settings.linkAccount', 'Link Account')}
                </button>
              </div>
            ))}
          </div>
        );
      case 'baridimob':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div>
              <h3 className="text-xl font-black dark:text-white uppercase tracking-tight">{t('settings.baridimobTitle', 'BaridiMob Account Information')}</h3>
              <p className="text-sm text-gray-500 mt-1 font-medium">{t('settings.baridimobDesc', 'Add your Edahabia card details to receive payments in DZD.')}</p>
            </div>
            
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.firstName', 'First Name (الاسم)')}</label>
                <input type="text" defaultValue={user.baridimob?.firstName} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.lastName', 'Last Name (اللقب)')}</label>
                <input type="text" defaultValue={user.baridimob?.lastName} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.phone', 'Phone Number (رقم الهاتف)')}</label>
                <input type="text" defaultValue={user.baridimob?.phone} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" placeholder="05XX XX XX XX" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.rip', 'BaridiMob Account Number (رقم الحساب البريدي RIP)')}</label>
                <input type="text" defaultValue={user.baridimob?.rip} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" placeholder="00799999..." />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('settings.cle', 'Key (CLÉ)')}</label>
                <input type="text" defaultValue={user.baridimob?.cle} className="w-full px-6 py-4 bg-gray-50 dark:bg-darkBg border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white font-medium" placeholder="XX" />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={isSaving} className="px-10 py-4 orange-gradient text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-sm flex items-center gap-3">
                  {isSaving ? <i className="fas fa-circle-notch fa-spin"></i> : null}
                  {t('settings.saveBaridimob', 'Save BaridiMob Info')}
                </button>
              </div>
            </form>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-700">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight uppercase">{t('settings.title1', 'Account ')}<span className="orange-gradient-text">{t('settings.title2', 'Settings')}</span></h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium mt-2">{t('settings.subtitle', 'Customize your experience on the Hurr platform.')}</p>
        </div>
        
        {saveStatus && (
            <div className="px-6 py-3 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-green-200 dark:border-green-800 animate-in slide-in-from-right-4 duration-300">
                <i className="fas fa-check-circle me-2"></i> {saveStatus}
            </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-12 flex-grow overflow-hidden">
        {/* Settings Sub-Sidebar */}
        <aside className="lg:w-72 shrink-0 flex flex-row lg:flex-col gap-2 overflow-x-auto no-scrollbar lg:overflow-visible">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id as SettingsSection)}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all whitespace-nowrap lg:w-full ${activeSection === section.id ? 'orange-gradient text-white shadow-lg' : 'text-gray-400 hover:bg-white dark:hover:bg-darkCard hover:text-orange-600'}`}
            >
              <i className={`fas ${section.icon} text-sm w-5 text-center`}></i>
              <span>{section.label}</span>
            </button>
          ))}
        </aside>

        {/* Settings Content */}
        <div className="flex-grow bg-white dark:bg-darkCard rounded-[48px] p-8 md:p-12 shadow-sm border border-gray-100 dark:border-slate-800 overflow-y-auto no-scrollbar">
          {renderSection()}
        </div>
      </div>
    </div>
  );
};
