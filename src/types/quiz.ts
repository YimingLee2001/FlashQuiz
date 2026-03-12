// types/quiz.ts
export interface Option {
  key: string; // 选项键，如 'A', 'B', 'C', 'D'
  value: string; // 选项值
}

export interface Question {
  id: string;
  type: 'choice' | 'short_answer'; // 选择题或简答题
  content: string; // 题目内容
  options?: Option[]; // 仅选择题有选项
  correctAnswer?: string; // 仅选择题有正确答案
  referenceAnswer?: string; // 仅简答题有参考答案
  knowledgePoint?: string; // 相关知识点
}

export interface QuizData {
  questions: Question[];
  originalMaterial: string;
}

export interface QuizState {
  questions: Question[];
  userAnswers: Record<string, string>; // 记录用户的答案
  explanations: Record<string, string>; // 记录AI解析
  originalMaterial: string;
  processing: Record<string, boolean>; // 记录题目是否正在解析中
  isRegenerating: boolean; // 记录是否正在重新生成试卷
}