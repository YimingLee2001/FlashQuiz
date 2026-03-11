<script setup lang="ts">
import { computed } from 'vue';
import type { Question } from '@/types/quiz';
import ChoiceQuestion from './ChoiceQuestion.vue';
import ShortAnswerQuestion from './ShortAnswerQuestion.vue';

const props = defineProps<{
  question: Question;
  userAnswer?: string;
  explanation?: string;
  isProcessing?: boolean;
  onAnswerSubmit?: (answer: string) => void;
}>();

const emit = defineEmits(['answerSubmit']);

const handleAnswerSubmit = (answer: string) => {
  if (props.onAnswerSubmit) {
    props.onAnswerSubmit(answer);
  } else {
    emit('answerSubmit', answer);
  }
};
</script>

<template>
  <div class="question-item">
    <h4>{{ question.content }}</h4>

    <!-- 选择题 -->
    <ChoiceQuestion
      v-if="question.type === 'choice'"
      :question="question"
      :userAnswer="userAnswer"
      :explanation="explanation"
      :isProcessing="!!isProcessing"
      @answerSubmit="handleAnswerSubmit"
    />

    <!-- 简答题 -->
    <ShortAnswerQuestion
      v-else-if="question.type === 'short_answer'"
      :question="question"
      :userAnswer="userAnswer"
      :explanation="explanation"
      :isProcessing="!!isProcessing"
      @answerSubmit="handleAnswerSubmit"
    />
  </div>
</template>

<style scoped>
.question-item {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
  margin-bottom: 16px;
}

.question-item h4 {
  margin: 0 0 16px 0;
  color: #303133;
}
</style>