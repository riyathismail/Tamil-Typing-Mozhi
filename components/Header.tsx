import React from 'react';
import { supportedLanguages } from './LanguageSelector';

const Header: React.FC = () => {
  return (
    <header className="w-full bg-white border-b border-gray-100 py-4 px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
          M
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">
          Mozhi <span className="text-indigo-600 font-medium text-base">Voice Type</span>
        </h1>
      </div>
      <div className="text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
        Powered by Gemini 2.5 Live
      </div>
    </header>
  );
};

export default Header;
