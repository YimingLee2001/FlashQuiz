// src/stores/config.ts
import { defineStore } from 'pinia';
import { ConfigState } from '@/types/config';

const DEFAULT_CONFIG: ConfigState = {
  baseUrl: '',
  apiKey: '',
  model: '',
  language: 'zh',
  choiceCount: 5,
  shortAnswerCount: 2,
};

export const useConfigStore = defineStore('config', {
  state: (): ConfigState => {
    // 尝试从localStorage恢复配置
    const savedConfig = localStorage.getItem('flashquiz_config');
    return savedConfig ? { ...DEFAULT_CONFIG, ...JSON.parse(savedConfig) } : { ...DEFAULT_CONFIG };
  },

  actions: {
    saveConfig() {
      // 保存配置到localStorage
      localStorage.setItem('flashquiz_config', JSON.stringify(this.$state));
    },

    loadConfig() {
      // 从localStorage加载配置
      const savedConfig = localStorage.getItem('flashquiz_config');
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig);
        this.$patch(parsed);
      }
    },
  },
});