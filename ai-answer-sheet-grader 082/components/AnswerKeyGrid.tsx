import React from 'react';
import { AnswerKey } from '../types';

interface AnswerKeyGridProps {
  numQuestions: number;
  options: string[];
  answerKey: AnswerKey;
  onKeyChange: (newKey: AnswerKey) => void;
}

export const AnswerKeyGrid: React.FC<AnswerKeyGridProps> = ({ numQuestions, options, answerKey, onKeyChange }) => {
  const handleOptionClick = (questionIndex: number, option: string) => {
    const newKey = [...answerKey];
    newKey[questionIndex] = newKey[questionIndex] === option ? null : option;
    onKeyChange(newKey);
  };

  return (
    <div className="max-h-96 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-slate-50 dark:bg-slate-900/50">
      <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-700">
        {Array.from({ length: numQuestions }, (_, i) => i).map((questionIndex) => (
          <div key={questionIndex} className="flex items-center justify-between p-3">
            <div className="font-bold text-slate-700 dark:text-slate-200 w-16 text-sm">{`Q${questionIndex + 1}`}</div>
            <div className="flex items-center space-x-2">
              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleOptionClick(questionIndex, option)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-200
                    ${answerKey[questionIndex] === option
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-500 shadow-md'
                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};