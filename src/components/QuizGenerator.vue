<script setup lang="ts">
import { ref } from 'vue';
import { useQuizStore } from '@/stores/quiz';
import { generateQuizFromMaterial } from '@/utils/api';

const quizStore = useQuizStore();
const inputMaterial = ref('');
const isLoading = ref(false);

const generateQuiz = async () => {
  if (!inputMaterial.value.trim()) {
    alert('请输入学习资料');
    return;
  }

  isLoading.value = true;
  try {
    // 调用API生成试卷
    const quizData = await generateQuizFromMaterial(inputMaterial.value);
    quizStore.setQuiz(quizData);
  } catch (error: any) {
    console.error('生成试卷失败:', error);
    alert(`生成试卷失败: ${error.message}`);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="quiz-generator">
    <div v-if="!quizStore.questions.length" class="input-section">
      <h3>输入学习资料</h3>
      <textarea
        v-model="inputMaterial"
        placeholder="请粘贴您的学习资料（文字、文章、笔记等），系统将基于此生成测试题..."
        rows="10"
      ></textarea>
      <button
        @click="generateQuiz"
        :disabled="isLoading"
        class="generate-btn"
      >
        {{ isLoading ? '生成中...' : '生成试卷' }}
      </button>
    </div>

    <div v-else class="quiz-section">
      <h3>AI自适应测试卷</h3>
      <div class="questions-list">
        <div
          v-for="(question, index) in quizStore.questions"
          :key="question.id"
          class="question-item"
        >
          <h4>{{ index + 1 }}. {{ question.content }}</h4>

          <!-- 选择题 -->
          <div v-if="question.type === 'choice'" class="choice-question">
            <div
              v-for="(option, optIndex) in question.options"
              :key="optIndex"
              class="option-item"
              :class="{ selected: quizStore.userAnswers[question.id] === option.key }"
              @click="quizStore.submitAnswer(question.id, option.key)"
            >
              <span class="option-key">{{ option.key }}.</span>
              <span class="option-value">{{ option.value }}</span>
            </div>

            <!-- 显示AI解析 -->
            <div
              v-if="quizStore.explanations[question.id]"
              class="explanation"
            >
              <strong>AI解析：</strong>{{ quizStore.explanations[question.id] }}
            </div>
          </div>

          <!-- 简答题 -->
          <div v-else-if="question.type === 'short_answer'" class="short-answer-question">
            <textarea
              v-model="quizStore.userAnswers[question.id]"
              :placeholder="`请输入您的答案...`"
              rows="4"
            ></textarea>
            <button
              @click="quizStore.submitShortAnswer(question.id)"
              :disabled="!quizStore.userAnswers[question.id]?.trim()"
              class="submit-answer-btn"
            >
              提交答案
            </button>

            <!-- 显示AI解析 -->
            <div
              v-if="quizStore.explanations[question.id]"
              class="explanation"
            >
              <strong>AI解析：</strong>{{ quizStore.explanations[question.id] }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quiz-generator {
  max-width: 800px;
  margin: 0 auto;
}

.input-section h3 {
  margin-bottom: 16px;
  color: #303133;
}

.input-section textarea {
  width: 100%;
  resize: vertical;
  min-height: 200px;
  margin-bottom: 16px;
}

.generate-btn {
  background-color: #409eff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

.generate-btn:hover:not(:disabled) {
  background-color: #3a8ee6;
}

.generate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.quiz-section h3 {
  margin-bottom: 24px;
  color: #303133;
  text-align: center;
}

.questions-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.question-item {
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
}

.question-item h4 {
  margin: 0 0 16px 0;
  color: #303133;
}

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

.choice-question .option-item.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.option-key {
  font-weight: bold;
  margin-right: 8px;
}

.explanation {
  margin-top: 12px;
  padding: 12px;
  background-color: #f0f9eb;
  border-left: 4px solid #52c41a;
  border-radius: 0 4px 4px 0;
  color: #303133;
}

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
</style>