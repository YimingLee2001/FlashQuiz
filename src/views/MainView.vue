<script setup lang="ts">
import { ref, computed } from 'vue';
import ConfigModal from '@/components/ConfigModal.vue';
import QuizGenerator from '@/components/QuizGenerator.vue';
import BottomControlBar from '@/components/BottomControlBar.vue';
import { useConfigStore } from '@/stores/config';
import { useQuizStore } from '@/stores/quiz';

const configStore = useConfigStore();
const quizStore = useQuizStore();
const showConfigModal = ref(false);

// 检查是否已配置API信息
const isConfigured = computed(() => {
  return configStore.apiKey && configStore.baseUrl && configStore.model;
});

// 重置整个页面状态
const handleQuizReset = () => {
  // 由于quizStore.reset()会重置所有状态，因此不需要额外操作
  // 输入框内容会由QuizGenerator组件内部状态处理
};
</script>

<template>
  <div class="main-container">
    <!-- 顶部配置按钮 -->
    <div class="top-right-config">
      <button
        class="config-btn"
        :class="{ configured: isConfigured }"
        @click="showConfigModal = true"
        title="配置"
      >
        ⚙️
      </button>
    </div>

    <!-- 主内容区 -->
    <div class="content">
      <QuizGenerator v-if="isConfigured" />
      <div v-else class="welcome-message">
        <h2>欢迎使用AI自适应学习测试系统</h2>
        <p>请先点击右上角⚙️按钮配置您的大模型API信息</p>
      </div>
    </div>

    <!-- 配置模态框 -->
    <ConfigModal v-if="showConfigModal" @close="showConfigModal = false" />

    <!-- 底部控制栏 -->
    <BottomControlBar v-if="quizStore.isQuizGenerated" />
  </div>
</template>

<style scoped>
.main-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.top-right-config {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 100;
}

.config-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f2f5;
  color: #606266;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.config-btn:hover {
  transform: scale(1.1);
  background-color: #e6f7ff;
  color: #1890ff;
}

.config-btn.configured {
  background-color: #e6f7ff;
  color: #1890ff;
  box-shadow: 0 0 0 2px #91d5ff;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  padding-top: 60px;
  /* 动态调整底部内边距，仅在有控制栏时预留空间 */
  padding-bottom: v-bind('quizStore.isQuizGenerated ? "80px" : "20px"');
}

.welcome-message {
  text-align: center;
  padding: 40px 20px;
}

.welcome-message h2 {
  color: #303133;
  margin-bottom: 16px;
}

.welcome-message p {
  color: #909399;
  font-size: 16px;
}
</style>