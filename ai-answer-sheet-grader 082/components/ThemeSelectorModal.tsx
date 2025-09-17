import React from 'react';

interface ThemeSelectorModalProps {
  onThemeSelect: (theme: 'light' | 'dark') => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({ onThemeSelect }) => {
  return (
    <div className="fixed inset-0 bg-slate-100 dark:bg-slate-900 z-50 flex flex-col items-center justify-center p-4 transition-colors duration-300">
      <div className="text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Welcome!
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
          Choose a theme to get started.
        </p>
      </div>
      <div className="mt-12 flex flex-col sm:flex-row gap-8">
        {/* Light Theme Card */}
        <button
          onClick={() => onThemeSelect('light')}
          className="group flex flex-col items-center p-8 rounded-xl border-2 border-slate-300 hover:border-indigo-500 hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        >
          <div className="w-24 h-24 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <span className="mt-4 font-semibold text-slate-700 text-lg group-hover:text-indigo-600">Light Mode</span>
        </button>
        
        {/* Dark Theme Card */}
        <button
          onClick={() => onThemeSelect('dark')}
          className="group flex flex-col items-center p-8 rounded-xl border-2 border-slate-300 dark:border-slate-700 hover:border-indigo-500 hover:bg-slate-800/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        >
          <div className="w-24 h-24 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </div>
          <span className="mt-4 font-semibold text-slate-700 dark:text-slate-300 text-lg group-hover:text-indigo-500">Dark Mode</span>
        </button>
      </div>
      <footer className="absolute bottom-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>AI Grader Version 1.0</p>
      </footer>
    </div>
  );
};