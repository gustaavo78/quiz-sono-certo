export type QuizOption = {
  value: string;
  label: string;
  image?: string;
  data-ai-hint?: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  type: 'image-choice' | 'radio';
  options: QuizOption[];
};

export type Answers = {
  [key: string]: string;
};
