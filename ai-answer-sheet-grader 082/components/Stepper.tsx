import React from 'react';
import { AppStep } from '../types';

interface StepperProps {
  currentStep: AppStep;
}

const steps = [
  { id: AppStep.DEFINE_TEMPLATE, name: 'Define Test' },
  { id: AppStep.DEFINE_LAYOUT, name: 'Define Layout' },
  { id: AppStep.SET_ANSWER_KEY, name: 'Set Key' },
  { id: AppStep.GRADE_SHEETS, name: 'Grade Sheets' },
  { id: AppStep.REVIEW_RESULTS, name: 'Review & Correct' },
  { id: AppStep.VIEW_RESULTS, name: 'View Results' },
];

export const Stepper: React.FC<StepperProps> = ({ currentStep }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''} flex-1`}>
            {currentStep > step.id ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-indigo-600" />
                </div>
                <div className="relative w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full">
                   <svg className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="absolute -bottom-12 sm:-bottom-6 text-xs text-center w-14 sm:w-28 left-1/2 -translate-x-1/2 font-semibold text-indigo-600 dark:text-indigo-400">{step.name}</span>
                </div>
              </>
            ) : currentStep === step.id ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="relative w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-800 border-2 border-indigo-600 dark:border-indigo-500 rounded-full">
                  <span className="h-2.5 w-2.5 bg-indigo-600 dark:bg-indigo-500 rounded-full" aria-hidden="true" />
                  <span className="absolute -bottom-12 sm:-bottom-6 text-xs text-center w-14 sm:w-28 left-1/2 -translate-x-1/2 font-semibold text-indigo-600 dark:text-indigo-400">{step.name}</span>
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="relative w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-full">
                    <span className="absolute -bottom-12 sm:-bottom-6 text-xs text-center w-14 sm:w-28 left-1/2 -translate-x-1/2 font-medium text-slate-500 dark:text-slate-400">{step.name}</span>
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};