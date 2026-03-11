// src/stores/quiz.ts
import { defineStore } from 'pinia';
import { QuizState, QuizData } from '@/types/quiz';
import { generateQuizFromMaterial, submitAnswerForGrading } from '@/utils/api';
import { useConfigStore } from './config';

export const useQuizStore = defineStore('quiz', {
  state: (): QuizState => ({
    questions: [],
    userAnswers: {},
    explanations: {},
    originalMaterial: '',
    processing: {},  // 题目解析状态
    isRegenerating: false,  // 重新生成试卷状态
  }),

  getters: {
    isQuizGenerated(): boolean {
      return this.questions.length > 0;
    },
  },

  actions: {
    setQuiz(quizData: QuizData) {
      this.questions = quizData.questions;
      this.originalMaterial = quizData.originalMaterial;
      // 重置答题状态
      this.userAnswers = {};
      this.explanations = {};
      this.processing = {};
      this.isRegenerating = false;
    },

    async submitAnswer(questionId: string, answer: string) {
      // 检查题目是否已经在处理中
      if (this.processing[questionId]) {
        return; // 如果已经在处理中，则直接返回
      }

      // 更新用户答案
      this.userAnswers = { ...this.userAnswers, [questionId]: answer };

      // 设置处理状态
      this.processing = { ...this.processing, [questionId]: true };

      // 获取题目
      const question = this.questions.find(q => q.id === questionId);
      if (!question) {
        // 即使找不到题目，也要恢复处理状态
        this.processing = { ...this.processing, [questionId]: false };
        return;
      }

      // 调用AI获取解析
      try {
        const explanation = await submitAnswerForGrading(
          question,
          answer,
          this.originalMaterial
        );
        // 更新解析
        this.explanations = { ...this.explanations, [questionId]: explanation };
      } catch (error) {
        console.error('获取AI解析失败:', error);
        this.explanations = {
          ...this.explanations,
          [questionId]: 'AI解析暂时不可用，请稍后再试。'
        };
      } finally {
        // 无论成功还是失败都要取消处理状态
        this.processing = { ...this.processing, [questionId]: false };
      }
    },

    submitShortAnswer(questionId: string) {
      const answer = this.userAnswers[questionId];
      if (!answer?.trim()) return;

      // 触发AI解析
      this.submitAnswer(questionId, answer);
    },

    async regenerateQuiz(): Promise<QuizData> {
      if (!this.originalMaterial) {
        throw new Error('没有原始学习资料，无法重新生成试卷');
      }

      // 设置重新生成状态
      this.isRegenerating = true;

      try {
        // 使用现有配置重新生成试卷
        return await generateQuizFromMaterial(this.originalMaterial);
      } finally {
        // 无论成功还是失败都要取消重新生成状态
        this.isRegenerating = false;
      }
    },

    reset() {
      this.questions = [];
      this.userAnswers = {};
      this.explanations = {};
      this.originalMaterial = '';
      this.processing = {};
      this.isRegenerating = false;
    },
  },
});