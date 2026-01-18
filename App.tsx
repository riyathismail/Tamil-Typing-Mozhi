import React, { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';
import TranscriptEditor from './components/TranscriptEditor';
import { useGeminiLive } from './hooks/useGeminiLive';
import { SupportedLanguage, ConnectionState } from './types';

const App: React.FC = () => {
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.TAMIL);
  const [text, setText] = useState<string>('');
  
  // Callback to append new transcription to the editor
  const handleTranscriptionUpdate = useCallback((newText: string) => {
    setText(prev => prev + newText);
  }, []);

  // Define system instructions based on language to guide the model
  const systemInstruction = useMemo(() => {
    const base = "You are a precise speech-to-text transcription tool. Your ONLY job is to output exactly what the user says as text.";
    if (language === SupportedLanguage.TAMIL) {
      return `${base} The user will speak in Tamil. Transcribe strictly in Tamil script. If they speak English words, transliterate or use English script as appropriate for Tamil context. Do not translate.`;
    }
    if (language === SupportedLanguage.ENGLISH) {
      return `${base} The user will speak in English. Transcribe in standard English.`;
    }
    return `${base} The user will speak a mix of Tamil and English (Tanglish). Transcribe exactly as spoken, switching scripts if necessary or using the dominant script.`;
  }, [language]);

  const { connectionState, error, connect, disconnect } = useGeminiLive({
    onTranscriptionUpdate: handleTranscriptionUpdate,
    systemInstruction
  });

  const isRecording = connectionState === ConnectionState.CONNECTED || connectionState === ConnectionState.CONNECTING;

  const toggleRecording = () => {
    if (isRecording) {
      disconnect();
    } else {
      connect();
    }
  };

  const handleClear = () => {
    if (text && window.confirm('Are you sure you want to clear the transcription?')) {
      setText('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 flex flex-col items-center">
        
        <div className="w-full text-center mb-8 mt-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
            Speak. <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Type.</span> Done.
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Experience real-time transcription in Tamil and English powered by Google Gemini.
          </p>
        </div>

        <LanguageSelector 
          selectedLanguage={language} 
          onSelect={setLanguage} 
          disabled={isRecording}
        />

        {error && (
          <div className="w-full max-w-2xl bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-center text-sm font-medium">
            {error}
          </div>
        )}

        <TranscriptEditor 
          text={text} 
          onChange={setText} 
          isRecording={isRecording}
          language={language}
        />

        {/* Sticky Control Bar */}
        <div className="fixed bottom-8 left-0 right-0 flex justify-center items-center z-20 px-4 pointer-events-none">
          <div className="flex items-center gap-4 pointer-events-auto">
            
            {text.length > 0 && !isRecording && (
              <button
                onClick={handleClear}
                className="group flex items-center gap-2 px-6 py-4 rounded-full shadow-lg bg-white border border-gray-200 text-gray-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transform transition-all duration-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                <span className="font-semibold">Clear</span>
              </button>
            )}

            <button
              onClick={toggleRecording}
              className={`
                flex items-center gap-3 px-8 py-4 rounded-full shadow-xl transform transition-all duration-300 hover:scale-105
                ${isRecording 
                  ? 'bg-red-500 hover:bg-red-600 text-white ring-4 ring-red-100' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white ring-4 ring-indigo-100'}
              `}
            >
              {isRecording ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse"><rect x="4" y="4" width="16" height="16" rx="2" /></svg>
                  <span className="font-semibold text-lg">Stop</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                  <span className="font-semibold text-lg">Start Dictation</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 text-center text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} Mozhi Voice. Built with React & Gemini API.
      </footer>
    </div>
  );
};

export default App;