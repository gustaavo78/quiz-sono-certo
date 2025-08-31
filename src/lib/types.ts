import type { LucideIcon } from 'lucide-react';

export type QuizOption = {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  type: 'radio' | 'radio-card';
  options: QuizOption[];
  description?: string;
};

export type Answers = {
  [key: string]: string;
};
