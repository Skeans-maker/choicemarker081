import React from 'react';
import { GradedResult, AnswerKey } from '../types';

interface ResultsTableProps {
  results: GradedResult[];
  answerKey: AnswerKey;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ results, answerKey }) => {

  const downloadCSV = () => {
    const headers = ['StudentID', 'Score', 'Total', 'Percentage', ...answerKey.map((_, i) => `Q${i+1}`), ...answerKey.map((_, i) => `AnswerKey_Q${i+1}`)];
    const rows = results.map(res => [
      res.studentId,
      res.score,
      res.total,
      `${((res.score / res.total) * 100).toFixed(2)}%`,
      ...res.answers,
      ...answerKey,
    ].join(','));
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    link.href = URL.createObjectURL(blob);
    link.download = 'graded_results.csv';
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="w-full">
        <div className="flex justify-end mb-4">
            <button
                onClick={downloadCSV}
                className="bg-slate-700 dark:bg-slate-600 text-white font-bold py-2 px-4 rounded-md hover:bg-slate-800 dark:hover:bg-slate-500 transition duration-300 flex items-center"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                Export CSV
            </button>
        </div>
        <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-lg shadow">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-700/50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Student ID</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Score</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Percentage</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Source File</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {results.map((result, index) => (
                        <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{result.studentId}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{result.score} / {result.total}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    (result.score / result.total) >= 0.8 ? 'bg-green-100 text-green-800' : 
                                    (result.score / result.total) >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {((result.score / result.total) * 100).toFixed(1)}%
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">{result.sheetName}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};