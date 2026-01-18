import React from 'react';
import { SupportedLanguage } from '../types';

interface LanguageSelectorProps {
  selectedLanguage: SupportedLanguage;
  onSelect: (lang: SupportedLanguage) => void;
  disabled: boolean;
}

export const supportedLanguages = [
  { id: SupportedLanguage.ENGLISH, label: 'English', sub: 'US/UK' },
  { id: SupportedLanguage.TAMIL, label: 'தமிழ்', sub: 'Tamil' },
  { id: SupportedLanguage.MIXED, label: 'Tanglish', sub: 'Mixed' },
];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onSelect, disabled }) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6 w-full max-w-2xl mx-auto">
      {supportedLanguages.map((lang) => (
        <button
          key={lang.id}
          onClick={() => onSelect(lang.id)}
          disabled={disabled}
          className={`
            flex-1 flex items-center justify-center flex-col py-3 px-4 rounded-xl border transition-all duration-200
            ${selectedLanguage === lang.id 
              ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm ring-1 ring-indigo-600' 
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <span className={`font-semibold ${lang.id === SupportedLanguage.TAMIL ? 'font-tamil text-lg leading-none mt-1' : 'text-base'}`}>
            {lang.label}
          </span>
          <span className="text-xs text-gray-400 font-medium mt-1">{lang.sub}</span>
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;
