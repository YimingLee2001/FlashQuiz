<script setup lang="ts">
import { ref, computed } from 'vue';
import { useQuizStore } from '@/stores/quiz';
import { useConfigStore } from '@/stores/config';
import { generateQuizFromMaterial } from '@/utils/api';
import QuestionItem from './QuestionItem.vue';

const quizStore = useQuizStore();
const configStore = useConfigStore();
const inputMaterial = ref('');
const isLoading = ref(false);

// 检查配置是否完整
const isConfigComplete = computed(() => {
  return configStore.apiKey && configStore.baseUrl && configStore.model;
});

const generateQuiz = async () => {
  if (!isConfigComplete.value) {
    if (confirm('请先点击右上角配置按钮，填入大模型 Key 和 URL。是否立即去配置？')) {
      // 这里可以触发配置模态框打开，但在当前组件中需要emit事件通知父组件
      // 或者直接提示用户去页面右上角配置
      alert('请点击页面右上角的⚙️按钮进行配置');
      return;
    }
    return;
  }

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
        <QuestionItem
          v-for="(question, index) in quizStore.questions"
          :key="question.id"
          :question="question"
          :userAnswer="quizStore.userAnswers[question.id]"
          :explanation="quizStore.explanations[question.id]"
          :isProcessing="quizStore.processing[question.id]"
          @answerSubmit="(answer) => quizStore.submitAnswer(question.id, answer)"
        />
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
  gap: 16px;
}
</style>