import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageOption {
  code: 'ar' | 'en' | 'fr';
  label: string;
  nativeLabel: string;
  flag: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'ar', label: 'العربية', nativeLabel: 'العربية', flag: '🇸🇦' },
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', nativeLabel: 'Français', flag: '🇫🇷' },
];

interface LanguageSwitcherProps {
  isScrolled?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ isScrolled = true }) => {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: 'ar' | 'en' | 'fr') => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Globe Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
          ${isScrolled
            ? 'bg-orange-500/10 text-orange-500 hover:bg-orange-500/20'
            : 'text-inherit hover:bg-white/10'
          }
          hover:scale-110
          ${isOpen ? (isScrolled ? 'bg-orange-500/20 scale-110' : 'bg-white/10 scale-110') : ''}
          group
        `}
        title="تغيير اللغة / Change Language"
        aria-label="Language Switcher"
      >
        <i
          className={`fas fa-globe text-lg transition-transform duration-500 ${isOpen ? 'rotate-180' : 'group-hover:rotate-12'}`}
        />
        {/* Active language indicator dot */}
        <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 rounded-full bg-orange-500 border-2 border-white dark:border-gray-900 flex items-center justify-center">
          <span className="text-[6px] text-white font-black leading-none">
            {language.toUpperCase().slice(0, 1)}
          </span>
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className={`
            absolute top-12 z-[200] w-52
            bg-white dark:bg-gray-900
            rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800
            overflow-hidden
            animate-fadeInDown
          `}
          style={{
            // Align dropdown correctly for RTL/LTR
            insetInlineEnd: 0,
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 flex items-center gap-2">
            <i className="fas fa-globe text-white text-sm" />
            <span className="text-white text-xs font-black uppercase tracking-widest">Language</span>
          </div>

          {/* Language Options */}
          <div className="py-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 text-start
                  hover:bg-orange-500/10 hover:text-orange-500
                  ${language === lang.code
                    ? 'bg-orange-500/10 text-orange-500'
                    : 'text-gray-700 dark:text-gray-300'
                  }
                `}
              >
                {/* Language name */}
                <div className="flex flex-col items-start">
                  <span className="text-sm font-bold leading-tight">{lang.nativeLabel}</span>
                </div>

                {/* Active checkmark */}
                {language === lang.code && (
                  <i className="fas fa-check text-orange-500 text-xs ms-auto" />
                )}
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
            <p className="text-[10px] text-gray-400 text-center">
              {language === 'ar' ? t('language.savedAuto', 'Language saved automatically') :
               language === 'fr' ? 'Langue sauvegardée automatiquement' :
               'Language saved automatically'}
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeInDown {
          animation: fadeInDown 0.18s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};
