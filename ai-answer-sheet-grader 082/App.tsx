import React, { useState, useEffect } from 'react';
import { AppStep, AnswerKey, GradedResult, AnalyzedSheet } from './types';
import { Header } from './components/Header';
import { Stepper } from './components/Stepper';
import { AnswerKeyGrid } from './components/AnswerKeyGrid';
import { FileUploader } from './components/FileUploader';
import { ReviewTable } from './components/ReviewTable';
import { ResultsTable } from './components/ResultsTable';
import { analyzeSheet } from './services/geminiService';
import { Spinner } from './components/Spinner';
import { CameraScanner } from './components/CameraScanner';
import { TemplateSelector } from './components/TemplateSelector';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { ApiKeySetup } from './components/ApiKeySetup';

// Helper function to synchronously read the theme from localStorage on initial load.
const getInitialTheme = (): 'light' | 'dark' | null => {
  // Ensure this code only runs on the client side
  if (typeof window === 'undefined') {
    return null;
  }
  const savedTheme = localStorage.getItem('aiGraderTheme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }
  return null;
};

// Helper function to get the API key on initial load.
const getInitialApiKey = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem('geminiApiKey');
};


function App() {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(getInitialTheme);
  const [apiKey, setApiKey] = useState<string | null>(getInitialApiKey);
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.DEFINE_TEMPLATE);
  const [numQuestions, setNumQuestions] = useState<number>(20);
  const [options, setOptions] = useState<string[]>(['A', 'B', 'C', 'D']);
  const [templateImage, setTemplateImage] = useState<File | null>(null);
  const [answerKey, setAnswerKey] = useState<AnswerKey>([]);
  const [filesToGrade, setFilesToGrade] = useState<File[]>([]);
  const [gradedResults, setGradedResults] = useState<GradedResult[]>([]);
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [gradingProgress, setGradingProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);

  // Apply theme class to HTML tag and save to localStorage whenever theme state changes
  useEffect(() => {
    if (theme) {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('aiGraderTheme', theme);
    }
  }, [theme]);

  // Save/remove API key from localStorage when it changes
  useEffect(() => {
    if (apiKey) {
      localStorage.setItem('geminiApiKey', apiKey);
    } else {
      localStorage.removeItem('geminiApiKey');
    }
  }, [apiKey]);


  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const savedState = localStorage.getItem('aiGraderSession');
      if (savedState) {
        const { numQuestions, options, answerKey, gradedResults, currentStep } = JSON.parse(savedState);
        setNumQuestions(numQuestions);
        setOptions(options);
        setAnswerKey(answerKey);
        setGradedResults(gradedResults || []);
        setCurrentStep(currentStep);
      } else {
        // If no saved state, initialize the answer key based on default questions
        setAnswerKey(Array(numQuestions).fill(null));
      }
    } catch (e) {
      console.error("Could not load saved session:", e);
      localStorage.removeItem('aiGraderSession');
      setAnswerKey(Array(numQuestions).fill(null));
    }
  }, []); // Empty dependency array means this runs once on mount

  // Save state to localStorage whenever it changes
  useEffect(() => {
    // Avoid saving the initial blank state on first load
    if (currentStep === AppStep.DEFINE_TEMPLATE && gradedResults.length === 0 && (answerKey.length === 0 || answerKey.every(k => k === null))) {
      return;
    }
    try {
      const sessionData = JSON.stringify({ numQuestions, options, answerKey, gradedResults, currentStep });
      localStorage.setItem('aiGraderSession', sessionData);
    } catch (e) {
      console.error("Could not save session:", e);
    }
  }, [numQuestions, options, answerKey, gradedResults, currentStep]);


  // Re-initialize answer key when numQuestions changes
  useEffect(() => {
    // Only update if the length is actually different to avoid overwriting a loaded key
    if(answerKey.length !== numQuestions) {
        setAnswerKey(Array(numQuestions).fill(null));
    }
  }, [numQuestions]);

  const handleThemeSelect = (selectedTheme: 'light' | 'dark') => {
    setTheme(selectedTheme);
  };

  const handleKeySubmit = (newKey: string) => {
    setApiKey(newKey);
  };
  
  const handleNext = () => {
    setError(null);
    if (currentStep === AppStep.SET_ANSWER_KEY) {
        if(answerKey.some(k => k === null)) {
            setError("Please provide an answer for every question in the key.");
            return;
        }
    }
    if (currentStep < AppStep.VIEW_RESULTS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setError(null);
    if (currentStep > AppStep.DEFINE_TEMPLATE) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStartNewSession = () => {
    localStorage.removeItem('aiGraderSession');
    const defaultNumQuestions = 20;
    setCurrentStep(AppStep.DEFINE_TEMPLATE);
    setNumQuestions(defaultNumQuestions);
    setOptions(['A', 'B', 'C', 'D']);
    setAnswerKey(Array(defaultNumQuestions).fill(null));
    setTemplateImage(null);
    setFilesToGrade([]);
    setGradedResults([]);
    setError(null);
  }

  const handleResetApiKey = () => {
    if (window.confirm('Are you sure you want to change your API key? You will need to re-enter it.')) {
        setApiKey(null);
    }
  };

  const handleGradeSheets = async () => {
    if (!apiKey) {
      setError("API Key is not set. Please click the settings icon to configure it.");
      return;
    }
    if (filesToGrade.length === 0) {
      setError("Please select at least one answer sheet to grade.");
      return;
    }
    setIsGrading(true);
    setError(null);

    const newResults: GradedResult[] = [];
    let fileIndex = 0;
    for (const file of filesToGrade) {
      fileIndex++;
      setGradingProgress(`Grading ${fileIndex} of ${filesToGrade.length}: ${file.name}`);
      try {
        const analyzedSheet: AnalyzedSheet = await analyzeSheet(
          apiKey,
          file,
          templateImage,
          numQuestions,
          options,
        );
        
        // Compare with answer key and calculate score
        let score = 0;
        analyzedSheet.answers.forEach((studentAnswer, index) => {
          if (studentAnswer !== null && studentAnswer === answerKey[index]) {
            score++;
          }
        });
        
        newResults.push({
          studentId: analyzedSheet.studentId,
          score: score,
          total: numQuestions,
          answers: analyzedSheet.answers,
          sheetName: file.name,
        });
      } catch (err) {
        console.error(`Failed to grade ${file.name}:`, err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to grade ${file.name}. ${errorMessage}`);
        // Stop grading on first error
        setIsGrading(false);
        setGradingProgress('');
        return;
      }
    }
    
    setGradedResults(prevResults => [...prevResults, ...newResults]);
    setFilesToGrade([]); // Clear files after grading
    setIsGrading(false);
    setGradingProgress(''); // Clear progress text
    if (newResults.length > 0) {
        setCurrentStep(AppStep.REVIEW_RESULTS);
    }
  };
  
  const handleUpdateStudentId = (index: number, newId: string) => {
    const updatedResults = [...gradedResults];
    updatedResults[index].studentId = newId;
    setGradedResults(updatedResults);
  };
  
  const handleRemoveResult = (index: number) => {
    const updatedResults = [...gradedResults];
    updatedResults.splice(index, 1);
    setGradedResults(updatedResults);
  };
  
  const handleCapture = (file: File) => {
    setFilesToGrade(prevFiles => [...prevFiles, file]);
    setIsScannerOpen(false);
  };


  const renderStepContent = () => {
    switch (currentStep) {
      case AppStep.DEFINE_TEMPLATE:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">1. Define Test Template</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="numQuestions" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Number of Questions
                </label>
                <input
                  type="number"
                  id="numQuestions"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Math.max(1, parseInt(e.target.value) || 1))}
                  className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="options" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Answer Options (comma-separated)
                </label>
                <input
                  type="text"
                  id="options"
                  value={options.join(',')}
                  onChange={(e) => setOptions(e.target.value.split(',').map(opt => opt.trim()).filter(Boolean))}
                  className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>
          </div>
        );
      case AppStep.DEFINE_LAYOUT:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">2. Define Answer Sheet Layout (Optional)</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              To improve accuracy, you can upload a blank or sample answer sheet. 
              The AI will use it as a template to understand the layout. 
              If you skip this, the AI will analyze each sheet's structure directly.
            </p>
            <TemplateSelector
              templateFile={templateImage}
              onFileChange={setTemplateImage}
            />
          </div>
        );
      case AppStep.SET_ANSWER_KEY:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">3. Set Answer Key</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Click on the correct answer for each question. All questions must have a correct answer selected.</p>
            <AnswerKeyGrid
              numQuestions={numQuestions}
              options={options}
              answerKey={answerKey}
              onKeyChange={setAnswerKey}
            />
          </div>
        );
      case AppStep.GRADE_SHEETS:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">4. Upload & Grade Sheets</h2>
            <div className="flex gap-4 mb-4">
              <button
                  onClick={() => setIsScannerOpen(true)}
                  className="flex-1 bg-white dark:bg-slate-700 py-2 px-4 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center justify-center gap-2"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                 Scan with Camera
              </button>
            </div>
            <FileUploader files={filesToGrade} onFilesChange={setFilesToGrade} />
          </div>
        );
      case AppStep.REVIEW_RESULTS:
        return (
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">5. Review & Correct</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">The AI has identified the student IDs below. Please review, edit, or remove any incorrect entries before finalizing.</p>
            <ReviewTable 
                results={gradedResults}
                onUpdateStudentId={handleUpdateStudentId}
                onRemoveResult={handleRemoveResult}
            />
          </div>
        );
      case AppStep.VIEW_RESULTS:
        return (
            <div>
                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4">6. Final Results</h2>
                <ResultsTable results={gradedResults} answerKey={answerKey} />
            </div>
        );
      default:
        return null;
    }
  };
  
  if (!theme) {
    return <ThemeSelectorModal onThemeSelect={handleThemeSelect} />;
  }

  if (!apiKey) {
    return <ApiKeySetup onKeySubmit={handleKeySubmit} />;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen text-slate-800 dark:text-slate-200 flex flex-col">
      <div className="container mx-auto px-4 py-8 sm:py-12 flex-grow">
        <Header theme={theme} onThemeChange={handleThemeSelect} onResetApiKey={handleResetApiKey} />
        <main className="mt-12">
          <div className="max-w-4xl mx-auto mb-12">
            <Stepper currentStep={currentStep} />
          </div>
          <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
            {error && (
                <div className="bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 dark:border-red-600 text-red-700 dark:text-red-300 p-4 mb-6" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            {renderStepContent()}
            <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                {currentStep > AppStep.DEFINE_TEMPLATE && currentStep !== AppStep.VIEW_RESULTS && (
                  <button
                    onClick={handleBack}
                    className="bg-white dark:bg-slate-700 py-2 px-4 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Back
                  </button>
                )}
                 {currentStep === AppStep.VIEW_RESULTS && (
                  <button
                    onClick={handleStartNewSession}
                    className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-md shadow-sm text-sm"
                  >
                    Start New Session
                  </button>
                )}
              </div>
              
              <div>
                {currentStep < AppStep.GRADE_SHEETS && (
                  <button
                    onClick={handleNext}
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Next
                  </button>
                )}
                {currentStep === AppStep.GRADE_SHEETS && (
                  <button
                    onClick={handleGradeSheets}
                    disabled={isGrading || filesToGrade.length === 0}
                    className="ml-3 inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
                  >
                    {isGrading ? <><Spinner /> <span className="ml-2">{gradingProgress || 'Grading...'}</span></> : 'Grade Sheets'}
                  </button>
                )}
                {currentStep === AppStep.REVIEW_RESULTS && (
                    <button
                        onClick={handleNext}
                        className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                       Finalize & View Results
                    </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      <footer className="text-center py-4 text-sm text-slate-500 dark:text-slate-400">
        <p>AI Grader Version 1.0</p>
      </footer>
      {isScannerOpen && <CameraScanner onCapture={handleCapture} onClose={() => setIsScannerOpen(false)} />}
    </div>
  );
}

export default App;