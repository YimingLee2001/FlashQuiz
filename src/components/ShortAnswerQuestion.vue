<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Question } from '@/types/quiz';

const props = defineProps<{
  question: Question;
  userAnswer?: string;
  explanation?: string;
}>();

const emit = defineEmits(['answerSubmit']);

const answer = ref(props.userAnswer || '');

// 监听外部传入的答案变化
watch(() => props.userAnswer, (newVal) => {
  if (newVal !== undefined) {
    answer.value = newVal;
  }
});

const handleSubmit = () => {
  if (answer.value.trim()) {
    emit('answerSubmit', answer.value);
  }
};
</script>

<template>
  <div class="short-answer-question">
    <textarea
      v-model="answer"
      :placeholder="`请输入您的答案...`"
      rows="4"
    ></textarea>
    <button
      @click="handleSubmit"
      :disabled="!answer.trim()"
      class="submit-answer-btn"
    >
      提交答案
    </button>

    <!-- 显示AI解析 -->
    <div
      v-if="explanation"
      class="explanation"
    >
      <strong>AI解析：</strong>{{ explanation }}
    </div>
  </div>
</template>

<style scoped>
.short-answer-question textarea {
  width: 100%;
  resize: vertical;
  margin-bottom: 8px;
}

.submit-answer-btn {
  background-color: #67c23a;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.submit-answer-btn:hover:not(:disabled) {
  background-color: #5daf34;
}

.submit-answer-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.explanation {
  margin-top: 12px;
  padding: 12px;
  background-color: #f0f9eb;
  border-left: 4px solid #52c41a;
  border-radius: 0 4px 4px 0;
  color: #303133;
}
</style>