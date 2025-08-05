export interface Question {
  id: string;
  text: string;
  type: string;
  options?: string[];
  answer?: string;
}
