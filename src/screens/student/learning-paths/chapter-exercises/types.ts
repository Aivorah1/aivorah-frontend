// Shapes returned by aivorah-learning-paths-service GET /chapter-exercises/:pdfFile
// (the questions printed at the end of a textbook chapter, as the book prints them).
export type ExerciseType = 'mcq' | 'true_false' | 'fill_blank' | 'match' | 'short' | 'long' | 'activity';
export type Labelled = { label: string; text: string };

export type ExerciseQuestion = {
  number: string;
  text: string;
  type: ExerciseType;
  options?: Labelled[];
  parts?: Labelled[];
  table?: { headers: string[]; rows: string[][] };
  page?: number;
  hasFigure?: boolean;
};

export type ExerciseSection = {
  heading: string;
  instructions?: string;
  page?: number;
  questions: ExerciseQuestion[];
};

export type Verdict = 'correct' | 'partly' | 'not_yet' | 'unchecked';
export type SavedAnswer = { answer: string; verdict: Verdict; feedback: string | null };

export type ChapterExercises = {
  pdfFile: string;
  curriculum: string;
  grade: number;
  subject: string;
  chapterNo: number;
  chapterTitle: string | null;
  pageFrom: number | null;
  pageTo: number | null;
  sections: ExerciseSection[];
  answers: Record<string, SavedAnswer>;
};

export type ChapterExercisesParams = {
  pdfFile: string;
  subject: string;
  grade: string;
  curriculum: string;
  chapterNo?: number;
  chapterTitle?: string;
};
