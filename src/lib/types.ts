import type { LucideIcon } from 'lucide-react';

export type QuizOption = {
  value: string;
  label: string;
  image?: string;
  'data-ai-hint'?: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  type: 'image-choice' | 'radio' | 'radio-card';
  options: QuizOption[];
  description?: string;
};

export type Answers = {
  [key: string]: string;
};

    