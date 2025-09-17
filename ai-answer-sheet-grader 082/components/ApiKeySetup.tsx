import React, { useState } from 'react';

interface ApiKeySetupProps {
  onKeySubmit: (apiKey: string) => void;
}

export const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ onKeySubmit }) => {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onKeySubmit(apiKey.trim());
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Configuration Required</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          To use the AI Grader, please enter your Google Gemini API key below.
        </p>
        <div className="mt-6 text-left">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You can get your free key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 underline font-medium">Google AI Studio</a>.
          </p>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
                <label htmlFor="api-key" className="sr-only">Gemini API Key</label>
                <input
                    id="api-key"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your API key here"
                    className="block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
            </div>
            <button
              type="submit"
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
              disabled={!apiKey.trim()}
            >
              Save & Start Grading
            </button>
          </form>
        </div>
         <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
          Your API key is stored securely in your browser's local storage and is never sent anywhere except to Google's API.
        </p>
      </div>
    </div>
  );
};