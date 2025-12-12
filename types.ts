export interface KPICriteria {
  score5: string;
  score4: string;
  score3: string;
  score2: string;
  score1: string;
}

export interface KPIItemData {
  id: number;
  title: string;
  description: string;
  weight: number; // Percentage (e.g., 25 for 25%)
  criteria: KPICriteria;
}

export interface EmployeeInfo {
  name: string;
  position: string;
  department: string;
  date: string;
}

export interface KPIState {
  rating: number; // 0 if not rated
  note: string;
}

export interface GradingScale {
  grade: string;
  label: string;
  color: string;
}
