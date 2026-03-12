<script setup lang="ts">
import { computed } from 'vue';
import type { Question } from '@/types/quiz';

const props = defineProps<{
  question: Question;
  userAnswer?: string;
  explanation?: string;
  isProcessing?: boolean;
}>();

const emit = defineEmits(['answerSubmit']);

const handleSelect = (optionKey: string) => {
  // 如果已经在处理中或者已经有答案了，不再接受新的答案
  if (props.isProcessing || props.userAnswer !== undefined) {
    return;
  }
  emit('answerSubmit', optionKey);
};

// 判断答案是否正确
const isAnswerCorrect = computed(() => {
  if (!props.question.correctAnswer || !props.userAnswer) {
    return null; // 没有答案或正确答案，无法判断
  }
  return props.question.correctAnswer === props.userAnswer;
});
</script>

<template>
  <div class="choice-question">
    <div
      v-for="option in question.options"
      :key="option.key"
      class="option-item"
      :class="{
        selected: userAnswer === option.key,
        disabled: !!userAnswer || isProcessing
      }"
      @click="handleSelect(option.key)"
    >
      <span class="option-key">{{ option.key }}.</span>
      <span class="option-value">{{ option.value }}</span>
    </div>

    <!-- 显示AI解析 -->
    <div
      v-if="explanation"
      class="explanation"
      :class="{ 'incorrect-explanation': isAnswerCorrect === false }"
    >
      <strong>AI解析：</strong>{{ explanation }}
    </div>

    <!-- 显示处理状态 -->
    <div
      v-else-if="isProcessing"
      class="processing-state"
    >
      <strong>AI解析：</strong><em>正在解析中...</em>
    </div>
  </div>
</template>

<style scoped>
.choice-question .option-item {
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.choice-question .option-item:hover {
  background-color: #f5f7fa;
}

.choice-question .option-item.disabled {
  cursor: not-allowed;
  opacity: 0.6;
  background-color: #f5f7fa;
}

.choice-question .option-item.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.option-key {
  font-weight: bold;
  margin-right: 8px;
}

.option-value {
  display: inline-block;
  width: calc(100% - 25px);
}

.explanation {
  margin-top: 12px;
  padding: 12px;
  background-color: #f0f9eb;
  border-left: 4px solid #52c41a;
  border-radius: 0 4px 4px 0;
  color: #303133;
}

.incorrect-explanation {
  background-color: #fef0f0;
  border-left: 4px solid #f56c6c;
}

.processing-state {
  margin-top: 12px;
  padding: 12px;
  background-color: #f5f5f5;
  border-left: 4px solid #909399;
  border-radius: 0 4px 4px 0;
  color: #303133;
  font-style: italic;
}
</style>