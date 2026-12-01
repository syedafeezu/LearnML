export type ExperienceLevel =
  | 'from_scratch'
  | 'software_engineer'
  | 'data_scientist';

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface ChecklistWeek {
  week: string;
  title: string;
  items: ChecklistItem[];
}

export interface MathConcept {
  name: string;
  description: string;
  formulaLatex: string;
}

export interface CodeSnippet {
  title: string;
  language: string;
  description: string;
  code: string;
}

export interface ResearchPaper {
  title: string;
  authors: string;
  year: number;
  arxivUrl: string;
  takeaway: string;
}

export interface VideoResource {
  title: string;
  creator: string;
  duration: string;
  url: string;
}

export interface BookResource {
  title: string;
  authorOrSource: string;
  type: 'PDF' | 'Interactive Book' | 'Notes' | 'Cheat Sheet';
  url: string;
  description: string;
}

export interface StudyModule {
  id: string;
  number: number;
  title: string;
  category: string;
  baseHours: number;
  hoursByLevel: Record<ExperienceLevel, number>;
  pastelClass: string;
  barBorderClass: string;
  barTextClass: string;
  summary: string;
  syllabus: ChecklistWeek[];
  mathConcepts: MathConcept[];
  codeSnippets: CodeSnippet[];
  papers: ResearchPaper[];
  videos: VideoResource[];
  books: BookResource[];
}

export const EXPERIENCE_LEVEL_OPTIONS: {
  value: ExperienceLevel;
  label: string;
  description: string;
}[] = [
  {
    value: 'from_scratch',
    label: 'From scratch (Math + Code)',
    description: 'Full 380h curriculum covering Python, Math, Classical ML, Deep Learning, LLMs, and Production MLOps.',
  },
  {
    value: 'software_engineer',
    label: 'Software Engineer (Skip basic Python)',
    description: 'Reduces Python & software engineering basics while keeping full depth on Math, DL, LLMs, and MLOps.',
  },
  {
    value: 'data_scientist',
    label: 'Data Scientist (Focus on LLMs & MLOps)',
    description: 'Fast-tracks Linear Algebra & Classical ML to focus deeply on PyTorch, Transformers, Post-Training, Inference, RAG & MLOps.',
  },
];
