import React from 'react';
import { GradedResult } from '../types';

interface ReviewTableProps {
  results: GradedResult[];
  onUpdateStudentId: (index: number, newId: string) => void;
  onRemoveResult: (index: number) => void;
}

export const ReviewTable: React.FC<ReviewTableProps> = ({ results, onUpdateStudentId, onRemoveResult }) => {
  if (results.length === 0) {
    return (
        <div className="text-center py-10 px-6 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200">No Sheets to Review</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Grade some sheets to see them here for review.</p>
        </div>
    );
  }
    
  return (
    <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-lg shadow">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
        <thead className="bg-slate-50 dark:bg-slate-700/50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider w-1/3">
              Student ID (Editable)
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Score
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Source File
            </th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
          {results.map((result, index) => (
            <tr key={`${result.sheetName}-${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
              <td className="px-6 py-4 whitespace-nowrap">
                <input
                  type="text"
                  value={result.studentId}
                  onChange={(e) => onUpdateStudentId(index, e.target.value)}
                  className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-sky-50 dark:bg-slate-700"
                  aria-label={`Student ID for ${result.sheetName}`}
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                {result.score} / {result.total}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">
                {result.sheetName}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => onRemoveResult(index)}
                  className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20"
                  aria-label={`Remove result for ${result.sheetName}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};