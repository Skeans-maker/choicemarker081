import React from 'react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
    theme: 'light' | 'dark';
    onThemeChange: (theme: 'light' | 'dark') => void;
    onResetApiKey: () => void;
}


export const Header: React.FC<HeaderProps> = ({ theme, onThemeChange, onResetApiKey }) => {
    return (
        <header className="relative text-center">
            <div className="absolute top-0 right-0 flex items-center space-x-2">
                <button
                    onClick={onResetApiKey}
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900"
                    aria-label="Change API Key"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h2m4 0h-4m4 0v-2a2 2 0 012-2h0a2 2 0 012 2v2m-4 6h.01" />
                    </svg>
                </button>
                <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                AI Answer Sheet <span className="text-indigo-600 dark:text-indigo-400">Grader</span>
            </h1>
            <p className="mt-3 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Flexible, accurate, and fast grading for any multiple-choice test sheet.
            </p>
        </header>
    );
};