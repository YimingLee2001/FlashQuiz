<script setup lang="ts">
import { useQuizStore } from '@/stores/quiz';
import { useConfigStore } from '@/stores/config';
import { downloadQuizAsMarkdown } from '@/utils/api';

const quizStore = useQuizStore();
const configStore = useConfigStore();

const downloadQuiz = () => {
  downloadQuizAsMarkdown(quizStore.questions, quizStore.userAnswers, quizStore.explanations);
};

const regenerateQuiz = async () => {
  if (!quizStore.originalMaterial) {
    alert('没有原始学习资料，无法重新生成试卷');
    return;
  }

  if (!confirm('确定要重新生成一套题目吗？当前的作答将被清除。')) {
    return;
  }

  try {
    // 保持原始材料不变，重新生成题目
    const newQuizData = await quizStore.regenerateQuiz();
    quizStore.setQuiz(newQuizData);
  } catch (error: any) {
    console.error('重新生成试卷失败:', error);
    alert(`重新生成试卷失败: ${error.message}`);
  }
};

const resetMaterial = () => {
  if (!confirm('确定要重置资料吗？所有题目和作答将被清除。')) {
    return;
  }

  quizStore.reset();
};
</script>

<template>
  <div v-if="quizStore.isQuizGenerated" class="control-bar">
    <div class="control-buttons">
      <button @click="downloadQuiz" title="下载试卷">
        📥 下载试卷
      </button>
      <button @click="regenerateQuiz" :disabled="quizStore.isRegenerating" title="再来一套">
        <span v-if="quizStore.isRegenerating">🔄 正在生成...</span>
        <span v-else>🔄 再来一套</span>
      </button>
      <button @click="resetMaterial" title="重置资料">
        🗑️ 重置资料
      </button>
    </div>
  </div>
</template>

<style scoped>
.control-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background-color: #ffffff;
  border-top: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
  z-index: 99;
}

.control-buttons {
  display: flex;
  gap: 16px;
}

.control-buttons button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 6px;
  border: 1px solid #dcdfe6;
  background-color: #fff;
  color: #606266;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.control-buttons button:hover {
  background-color: #f5f7fa;
  color: #409eff;
  border-color: #c6e2ff;
}

.control-buttons button:nth-child(1):hover {
  background-color: #f0f9eb;
  color: #67c23a;
  border-color: #b3d8a6;
}

.control-buttons button:nth-child(2):hover {
  background-color: #f4f4f5;
  color: #909399;
  border-color: #d3d4d6;
}

.control-buttons button:nth-child(3):hover {
  background-color: #fef0f0;
  color: #f56c6c;
  border-color: #fbc4c4;
}

/* 为再生按钮添加旋转动画 */
.control-buttons button:nth-child(2)[disabled] {
  opacity: 0.7;
  cursor: not-allowed;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>