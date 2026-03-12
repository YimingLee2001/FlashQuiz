<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useQuizStore } from '@/stores/quiz';
import { useConfigStore } from '@/stores/config';
import { generateQuizFromMaterial } from '@/utils/api';
import QuestionItem from './QuestionItem.vue';

const quizStore = useQuizStore();
const configStore = useConfigStore();
const inputMaterial = ref('');
const isLoading = ref(false);
// 添加一个key用于强制重新渲染问题列表
const questionListKey = ref(0);

// 监听quizStore状态变化，当重置或重新生成时清空输入框并更新key
watch(() => quizStore.questions.length, (newLength) => {
  if (newLength === 0) {
    inputMaterial.value = '';
  }
  // 每次题目数量发生变化时，更新key以强制重新渲染
  questionListKey.value = Date.now();
}, { immediate: true });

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

// const regenerateQuiz = async () => {
//   if (!quizStore.originalMaterial) {
//     alert('没有原始学习资料，无法重新生成试卷');
//     return;
//   }

//   if (!confirm('确定要重新生成一套题目吗？当前的作答将被清除。')) {
//     return;
//   }

//   isLoading.value = true;
//   try {
//     // 保持原始材料不变，重新生成题目
//     const newQuizData = await quizStore.regenerateQuiz();
//     quizStore.setQuiz(newQuizData);
//   } catch (error: any) {
//     console.error('重新生成试卷失败:', error);
//     alert(`重新生成试卷失败: ${error.message}`);
//   } finally {
//     isLoading.value = false;
//   }
// };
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
      <div class="questions-list" :key="questionListKey">
        <QuestionItem
          v-for="(question) in quizStore.questions"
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