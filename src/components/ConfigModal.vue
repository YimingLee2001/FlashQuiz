<script setup lang="ts">
import { ref } from 'vue';
import { useConfigStore } from '@/stores/config';
import { testConnection } from '@/utils/api';

const emit = defineEmits(['close']);
const configStore = useConfigStore();

const connectionTestResult = ref<string | null>(null);
const isTesting = ref(false);

const saveConfig = () => {
  configStore.saveConfig();
  emit('close');
};

const testConnectionHandler = async () => {
  if (!configStore.apiKey || !configStore.baseUrl || !configStore.model) {
    connectionTestResult.value = '请先填写完整的API配置信息';
    return;
  }

  isTesting.value = true;
  connectionTestResult.value = null;

  try {
    const result = await testConnection(
      configStore.baseUrl,
      configStore.apiKey,
      configStore.model
    );
    connectionTestResult.value = result;
  } catch (error: any) {
    connectionTestResult.value = `连接失败: ${error.message || '未知错误'}`;
  } finally {
    isTesting.value = false;
  }
};
</script>

<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>⚙️ 配置面板</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <!-- API 设置 -->
        <div class="section">
          <h4>API 设置</h4>
          <div class="form-group">
            <label>Base URL:</label>
            <input
              v-model="configStore.baseUrl"
              type="text"
              placeholder="例如: https://api.openai.com/v1"
            />
          </div>

          <div class="form-group">
            <label>API Key:</label>
            <input
              v-model="configStore.apiKey"
              type="password"
              placeholder="请输入API密钥"
            />
          </div>

          <div class="form-group">
            <label>LLM Model:</label>
            <input
              v-model="configStore.model"
              type="text"
              placeholder="例如: gpt-3.5-turbo"
            />
          </div>
        </div>

        <!-- 语言设置 -->
        <div class="section">
          <h4>语言</h4>
          <div class="form-group">
            <label>
              <input
                type="radio"
                v-model="configStore.language"
                :value="'zh'"
              />
              中文
            </label>
            <label>
              <input
                type="radio"
                v-model="configStore.language"
                :value="'en'"
              />
              English
            </label>
          </div>
        </div>

        <!-- 出题策略设置 -->
        <div class="section">
          <h4>出题策略设置</h4>
          <div class="form-group">
            <label>选择题数量:</label>
            <input
              v-model.number="configStore.choiceCount"
              type="number"
              min="1"
              max="20"
              placeholder="默认5题"
            />
          </div>

          <div class="form-group">
            <label>简答题数量:</label>
            <input
              v-model.number="configStore.shortAnswerCount"
              type="number"
              min="1"
              max="10"
              placeholder="默认2题"
            />
          </div>
        </div>

        <!-- 连接测试结果 -->
        <div v-if="connectionTestResult" class="test-result" :class="{
          'success': connectionTestResult.includes('成功'),
          'error': connectionTestResult.includes('失败') || connectionTestResult.includes('错误')
        }">
          {{ connectionTestResult }}
        </div>
      </div>

      <div class="modal-footer">
        <button @click="testConnectionHandler" :disabled="isTesting">
          {{ isTesting ? '测试中...' : '连接测试' }}
        </button>
        <button @click="saveConfig">保存配置</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #303133;
}

.close-btn {
  font-size: 24px;
  background: none;
  border: none;
  cursor: pointer;
  color: #909399;
}

.close-btn:hover {
  color: #606266;
}

.modal-body {
  padding: 24px;
}

.section {
  margin-bottom: 24px;
}

.section h4 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 8px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #606266;
}

.form-group input[type="text"],
.form-group input[type="password"],
.form-group input[type="number"] {
  width: 100%;
  padding: 10px;
  font-size: 14px;
}

.form-group label {
  margin-right: 16px;
}

.test-result {
  padding: 12px;
  border-radius: 4px;
  margin-top: 16px;
  font-size: 14px;
}

.test-result.success {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.test-result.error {
  background-color: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.modal-footer button {
  padding: 8px 16px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background-color: #fff;
  cursor: pointer;
  font-size: 14px;
}

.modal-footer button:first-child {
  background-color: #ecf5ff;
  color: #409eff;
  border-color: #b3d8ff;
}

.modal-footer button:first-child:hover {
  background-color: #e3f2fd;
}

.modal-footer button:last-child {
  background-color: #409eff;
  color: white;
  border-color: #409eff;
}

.modal-footer button:last-child:hover {
  background-color: #3a8ee6;
}

.modal-footer button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>