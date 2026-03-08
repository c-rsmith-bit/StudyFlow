export interface Question {
  id?: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  resources: string;
  topic: string;
}

export interface QuestionSet {
  id: string;
  name: string;
  created_at: string;
  questions?: Question[];
}
