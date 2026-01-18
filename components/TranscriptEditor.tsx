import React, { useEffect, useRef } from 'react';
import { SupportedLanguage } from '../types';

interface TranscriptEditorProps {
  text: string;
  onChange: (text: string) => void;
  isRecording: boolean;
  language: SupportedLanguage;
}

const TranscriptEditor: React.FC<TranscriptEditorProps> = ({ text, onChange, isRecording, language }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when text updates during recording
  useEffect(() => {
    if (isRecording && textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [text, isRecording]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the text?')) {
      onChange('');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto relative group">
      <div className="absolute top-2 right-2 flex gap-2 opacity-100 transition-opacity">
         <button
          onClick={handleCopy}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title="Copy to clipboard"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        </button>
        <button
          onClick={handleClear}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Clear text"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </div>

      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isRecording ? "Listening..." : "Click the microphone to start typing..."}
        className={`
          w-full h-[60vh] p-6 pr-12 rounded-2xl border-2 resize-none outline-none text-lg leading-relaxed shadow-sm transition-all
          ${isRecording ? 'border-indigo-400 ring-4 ring-indigo-50 bg-white' : 'border-gray-200 bg-white focus:border-indigo-300'}
          ${language === SupportedLanguage.TAMIL ? 'font-tamil' : 'font-sans'}
          text-gray-800 placeholder-gray-400
        `}
      />
      
      {isRecording && (
        <div className="absolute bottom-4 right-6 flex items-center gap-2 pointer-events-none">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
          <span className="text-xs font-medium text-red-500 uppercase tracking-wider">Live</span>
        </div>
      )}
    </div>
  );
};

export default TranscriptEditor;
