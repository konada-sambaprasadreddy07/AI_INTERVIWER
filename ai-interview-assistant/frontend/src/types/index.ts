export type ATSReport = {
  ats_score: number;
  matched_skills: string[];
  missing_or_weak_skills: string[];
  relevant_projects: string[];
  relevant_experience: string[];
  important_keywords: string[];
  education_requirements: string[];
  suggestions: string[];
  methodology: string;
};

export type Question = {
  id: string;
  category: string;
  question: string;
  difficulty: string;
};

export type Evaluation = {
  relevance: number;
  technical_accuracy: number;
  completeness: number;
  clarity: number;
  examples: number;
  feedback: string;
};
