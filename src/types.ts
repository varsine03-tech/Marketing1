export interface SlideNode {
  id: string;
  lessonId: string;
  lessonTitle: string;
  slideTitle: string;
  sectionSubtitle?: string;
  exactText: string[];
  widgetType?: 'demand_supply' | 'money_compare' | 'entrepreneurship_matrix' | 'business_plan' | 'tax_calc' | 'finance_risk';
  illustrationPath: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  slidesCount: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
