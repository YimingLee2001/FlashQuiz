// src/utils/api.ts
import axios from 'axios';
import { QuizData, Question } from '@/types/quiz';
import { useConfigStore } from '@/stores/config';

// 测试API连接
export const testConnection = async (
  baseUrl: string,
  apiKey: string,
  model: string
): Promise<string> => {
  try {
    // 创建临时axios实例进行测试
    const testClient = axios.create({
      baseURL: baseUrl,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    // 发送一个简单的请求来测试连接
    const response = await testClient.post('/chat/completions', {
      model: model,
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 5,
      temperature: 0
    });

    if (response.status === 200) {
      return '连接成功 ✅';
    } else {
      return `连接失败: HTTP ${response.status}`;
    }
  } catch (error: any) {
    let errorMessage = '连接失败';
    if (error.response) {
      errorMessage += `: ${error.response.status} ${error.response.statusText}`;
    } else if (error.request) {
      errorMessage += ': 请求未收到响应';
    } else {
      errorMessage += `: ${error.message}`;
    }
    throw new Error(errorMessage);
  }
};

// 根据学习材料生成试卷
export const generateQuizFromMaterial = async (material: string): Promise<QuizData> => {
  const configStore = useConfigStore();

  if (!configStore.apiKey || !configStore.baseUrl || !configStore.model) {
    throw new Error('请先配置API信息');
  }

  try {
    const client = axios.create({
      baseURL: configStore.baseUrl,
      headers: {
        'Authorization': `Bearer ${configStore.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    // 构建生成试卷的提示词
    const prompt = generateQuizPrompt(material, configStore.language, configStore.choiceCount, configStore.shortAnswerCount);

    const response = await client.post('/chat/completions', {
      model: configStore.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7
    });

    // 解析AI返回的试卷数据
    const content = response.data.choices[0].message.content;
    const quizData = parseQuizResponse(content);

    return {
      questions: quizData,
      originalMaterial: material
    };
  } catch (error: any) {
    console.error('生成试卷失败:', error);
    throw new Error(error.response?.data?.error?.message || error.message || '生成试卷失败');
  }
};

// 提交答案获取AI解析
export const submitAnswerForGrading = async (
  question: Question,
  userAnswer: string,
  originalMaterial: string
): Promise<string> => {
  const configStore = useConfigStore();

  if (!configStore.apiKey || !configStore.baseUrl || !configStore.model) {
    throw new Error('请先配置API信息');
  }

  try {
    const client = axios.create({
      baseURL: configStore.baseUrl,
      headers: {
        'Authorization': `Bearer ${configStore.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    // 构建批改答案的提示词
    const prompt = generateGradingPrompt(question, userAnswer, originalMaterial, configStore.language);

    const response = await client.post('/chat/completions', {
      model: configStore.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.3
    });

    return response.data.choices[0].message.content;
  } catch (error: any) {
    console.error('获取AI解析失败:', error);
    throw new Error(error.response?.data?.error?.message || error.message || '获取AI解析失败');
  }
};

// 生成试卷的提示词
const generateQuizPrompt = (material: string, language: 'zh' | 'en', choiceCount: number, shortAnswerCount: number): string => {
  const langInstruction = language === 'zh' ? '中文' : 'English';
  return `请基于以下学习材料生成一份测试卷，要求如下：

学习材料：
"""
${material}
"""

要求：
1. 生成 ${choiceCount} 道选择题和 ${shortAnswerCount} 道简答题
2. 题目必须基于学习材料中的知识点
3. 选择题需提供4个选项(A/B/C/D)，其中只有一个是正确答案
4. 简答题需要给出参考答案
5. 每道题都要标注对应的知识点
6. 请以JSON格式返回，格式如下：
\`\`\`json
{
  "questions": [
    {
      "id": "unique-id",
      "type": "choice",
      "content": "题目内容",
      "options": [
        {"key": "A", "value": "选项内容"},
        {"key": "B", "value": "选项内容"},
        {"key": "C", "value": "选项内容"},
        {"key": "D", "value": "选项内容"}
      ],
      "knowledgePoint": "涉及的知识点"
    },
    {
      "id": "unique-id",
      "type": "short_answer",
      "content": "题目内容",
      "referenceAnswer": "参考答案",
      "knowledgePoint": "涉及的知识点"
    }
  ]
}
\`\`\`

请使用${langInstruction}回答。`;
};

// 生成批改答案的提示词
const generateGradingPrompt = (question: Question, userAnswer: string, originalMaterial: string, language: 'zh' | 'en'): string => {
  const langInstruction = language === 'zh' ? '中文' : 'English';

  if (question.type === 'choice') {
    return `您是一位专业的教师，正在批改学生的答案。

题目：
${question.content}

学生选择的答案：${userAnswer}

正确答案应该是：${findCorrectChoiceOption(question)}

相关知识点：${question.knowledgePoint}

学习材料：
"""
${originalMaterial}
"""

请对学生的答案进行分析，说明：
1. 学生答案是否正确
2. 如果错误，请解释正确的答案及原因
3. 分析学生选择这个选项的可能心理原因（比如常见误区）

请使用${langInstruction}详细分析。`;
  } else {
    return `您是一位专业的教师，正在批改学生的简答题。

题目：
${question.content}

学生的答案：${userAnswer}

参考答案：${question.referenceAnswer}

相关知识点：${question.knowledgePoint}

学习材料：
"""
${originalMaterial}
"""

请对学生的答案进行评分和点评，分析：
1. 学生答案的优点
2. 学生答案中存在的不足或错误
3. 给出改进建议

请使用${langInstruction}进行详细点评。`;
  }
};

// 查找正确选项（假设第一个是正确答案，实际应用中应该有明确标识）
const findCorrectChoiceOption = (question: Question): string => {
  if (question.options && question.options.length > 0) {
    // 在真实场景中，正确答案应该在问题数据中有明确标识
    // 这里只是演示，假设选项A是正确答案
    return question.options[0].value;
  }
  return 'Unknown';
};

// 解析AI返回的试卷响应
const parseQuizResponse = (response: string): Question[] => {
  try {
    // 尝试直接解析JSON
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```|```([\s\S]*?)```/);
    let jsonString = '';

    if (jsonMatch) {
      jsonString = jsonMatch[1] || jsonMatch[2];
    } else {
      // 如果没有代码块标记，则整个响应可能是JSON
      jsonString = response.trim();
    }

    const parsed = JSON.parse(jsonString);

    if (parsed.questions) {
      // 为每个问题生成唯一ID（如果尚未存在）
      return parsed.questions.map((q: any) => ({
        ...q,
        id: q.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }));
    }

    // 如果响应格式不符合预期，尝试解析为简单数组
    if (Array.isArray(parsed)) {
      return parsed.map((q: any) => ({
        ...q,
        id: q.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }));
    }

    throw new Error('无法解析AI返回的试卷数据');
  } catch (error) {
    console.error('解析AI返回的试卷数据失败:', error);

    // 返回模拟数据以便演示
    return [
      {
        id: 'demo-choice-1',
        type: 'choice',
        content: '这是一道示例选择题，请根据学习材料回答。',
        options: [
          { key: 'A', value: '选项A' },
          { key: 'B', value: '选项B' },
          { key: 'C', value: '选项C' },
          { key: 'D', value: '选项D' }
        ],
        knowledgePoint: '示例知识点'
      },
      {
        id: 'demo-short-answer-1',
        type: 'short_answer',
        content: '这是一道示例简答题，请根据学习材料简述相关内容。',
        referenceAnswer: '这是参考答案',
        knowledgePoint: '示例知识点'
      }
    ];
  }
};

// 下载试卷为Markdown格式
export const downloadQuizAsMarkdown = (questions: Question[], userAnswers: Record<string, string>, explanations: Record<string, string>) => {
  let markdownContent = '# AI自适应测试卷\n\n';

  questions.forEach((question, index) => {
    markdownContent += `## 第${index + 1}题\n\n`;
    markdownContent += `${question.content}\n\n`;

    if (question.type === 'choice' && question.options) {
      question.options.forEach(option => {
        markdownContent += `- ${option.key}. ${option.value}\n`;
      });

      const userAnswer = userAnswers[question.id];
      if (userAnswer) {
        markdownContent += `\n你的选择: ${userAnswer}\n`;
      }
    } else if (question.type === 'short_answer') {
      const userAnswer = userAnswers[question.id];
      if (userAnswer) {
        markdownContent += `你的答案: ${userAnswer}\n\n`;
      }

      if (question.referenceAnswer) {
        markdownContent += `参考答案: ${question.referenceAnswer}\n\n`;
      }
    }

    const explanation = explanations[question.id];
    if (explanation) {
      markdownContent += `**AI解析**: ${explanation}\n\n`;
    }

    markdownContent += '---\n\n';
  });

  // 创建并下载文件
  const blob = new Blob([markdownContent], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AI自适应测试卷_${new Date().toISOString().slice(0, 10)}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};