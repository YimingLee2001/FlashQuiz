// src/utils/validators.ts
// 表单验证工具函数

// 验证API Base URL格式
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// 验证API Key格式（基本长度检查）
export const isValidApiKey = (key: string): boolean => {
  return typeof key === 'string' && key.trim().length >= 10;
};

// 验证模型名称
export const isValidModelName = (model: string): boolean => {
  return typeof model === 'string' && model.trim().length > 0;
};

// 验证题目数量
export const isValidQuestionCount = (count: number, min: number = 1, max: number = 20): boolean => {
  return Number.isInteger(count) && count >= min && count <= max;
};

// 批量验证配置
export const validateConfig = (
  baseUrl: string,
  apiKey: string,
  model: string,
  choiceCount: number,
  shortAnswerCount: number
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!baseUrl || !isValidUrl(baseUrl)) {
    errors.push('请输入有效的API Base URL');
  }

  if (!apiKey || !isValidApiKey(apiKey)) {
    errors.push('请输入有效的API Key');
  }

  if (!model || !isValidModelName(model)) {
    errors.push('请输入有效的模型名称');
  }

  if (!isValidQuestionCount(choiceCount, 1, 20)) {
    errors.push('选择题数量应在1-20之间');
  }

  if (!isValidQuestionCount(shortAnswerCount, 1, 10)) {
    errors.push('简答题数量应在1-10之间');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};