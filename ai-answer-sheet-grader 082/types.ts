export enum AppStep {
  DEFINE_TEMPLATE = 1,
  DEFINE_LAYOUT = 2,
  SET_ANSWER_KEY = 3,
  GRADE_SHEETS = 4,
  REVIEW_RESULTS = 5,
  VIEW_RESULTS = 6,
}

export type AnswerKey = (string | null)[];

export interface GradedResult {
  studentId: string;
  score: number;
  total: number;
  answers: (string | null)[];
  sheetName: string;
}

// Represents the AI's analysis of a student's answer sheet
export interface AnalyzedSheet {
  studentId: string;
  answers: (string | null)[]; // e.g., ['A', 'C', null, 'B', ...]
}
