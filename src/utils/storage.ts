// src/utils/storage.ts
// 本地存储工具函数

// 保存到localStorage
export const saveToLocalStorage = (key: string, data: any): void => {
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(key, serializedData);
  } catch (error) {
    console.error(`保存到localStorage失败 (${key}):`, error);
  }
};

// 从localStorage读取
export const loadFromLocalStorage = (key: string, defaultValue: any = null): any => {
  try {
    const serializedData = localStorage.getItem(key);
    return serializedData ? JSON.parse(serializedData) : defaultValue;
  } catch (error) {
    console.error(`从localStorage读取失败 (${key}):`, error);
    return defaultValue;
  }
};

// 删除localStorage项
export const removeFromLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`删除localStorage项失败 (${key}):`, error);
  }
};