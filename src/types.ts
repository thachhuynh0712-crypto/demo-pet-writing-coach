export interface PETCriterion {
  score: number; // 0 - 5
  feedback: string;
}

export interface WritingError {
  original: string;
  corrected: string;
  sentence: string;
  explanation: string;
  impact: 'High' | 'Medium' | 'Low'; // Level of impact on comprehension
  category: 'Grammar' | 'Vocabulary' | 'Spelling' | 'Punctuation';
}

export interface RemedialExercise {
  id: string;
  type: 'multiple_choice' | 'fill_in_blank' | 'error_correction';
  question: string;
  options?: string[]; // Used for multiple_choice
  correctAnswer: string;
  explanation: string;
}

export interface PETEvaluation {
  overallScore: number; // 0 - 20
  bandLevel: 'A2' | 'B1' | 'B2' | 'Below A2';
  generalFeedback: string;
  criteria: {
    content: PETCriterion;
    communicativeAchievement: PETCriterion;
    organisation: PETCriterion;
    language: PETCriterion;
  };
  errors: WritingError[];
  exercises: RemedialExercise[];
}

export interface WritingHistoryItem {
  id: string;
  timestamp: string;
  title: string;
  prompt: string;
  studentSubmission: string;
  evaluation: PETEvaluation;
}

export interface SamplePrompt {
  id: string;
  type: 'email' | 'article' | 'story' | 'custom';
  title: string;
  promptText: string;
  wordCountTarget: string;
}
