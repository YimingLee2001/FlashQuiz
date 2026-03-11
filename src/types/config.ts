// types/config.ts
export interface ConfigState {
  baseUrl: string;
  apiKey: string;
  model: string;
  language: 'zh' | 'en';
  choiceCount: number;
  shortAnswerCount: number;
}