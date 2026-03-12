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

  // 重试逻辑
  let lastError: any;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const client = axios.create({
        baseURL: configStore.baseUrl,
        headers: {
          'Authorization': `Bearer ${configStore.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 增加超时时间到60秒
      });

      // 构建生成试卷的提示词
      const prompt = generateQuizPrompt(material, configStore.language, configStore.choiceCount, configStore.shortAnswerCount);

      const response = await client.post('/chat/completions', {
        model: configStore.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 2500, // 增加最大token数
        temperature: 0.7
      });

      // 解析AI返回的试卷数据
      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AI未返回有效内容');
      }

      const quizData = parseQuizResponse(content);

      if (quizData.length === 0) {
        throw new Error('AI返回的试卷数据为空');
      }

      return {
        questions: quizData,
        originalMaterial: material
      };
    } catch (error: any) {
      lastError = error;

      if (attempt === 3) {
        // 最后一次尝试失败，抛出错误
        break;
      }

      // 等待一段时间后重试
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  console.error('生成试卷失败:', lastError);

  // 处理特定的错误类型
  if (lastError?.code === 'ECONNABORTED' || lastError?.message.includes('timeout')) {
    throw new Error('请求超时，请检查网络连接或API服务状态');
  } else if (lastError?.response) {
    const status = lastError.response.status;
    const errorMessage = lastError.response.data?.error?.message || lastError.response.data?.message || '服务器错误';

    if (status === 401) {
      throw new Error('API密钥无效，请检查API Key是否正确');
    } else if (status === 403) {
      throw new Error('API访问被拒绝，请检查API Key权限');
    } else if (status === 429) {
      throw new Error('API请求频率超限，请稍后再试');
    } else if (status >= 500) {
      throw new Error(`AI服务暂时不可用 (${status})，请稍后再试`);
    } else {
      throw new Error(`API请求失败 (${status}): ${errorMessage}`);
    }
  } else if (lastError?.request) {
    throw new Error('无法连接到API服务器，请检查网络连接或Base URL设置');
  } else {
    throw new Error(`生成试卷失败: ${lastError?.message || '未知错误'}`);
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

  // 重试逻辑
  let lastError: any;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const client = axios.create({
        baseURL: configStore.baseUrl,
        headers: {
          'Authorization': `Bearer ${configStore.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 增加超时时间到60秒
      });

      // 构建批改答案的提示词
      const prompt = generateGradingPrompt(question, userAnswer, originalMaterial, configStore.language);

      const response = await client.post('/chat/completions', {
        model: configStore.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1200, // 增加token数以允许更完整的回答
        temperature: 0.3
      });

      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AI未返回有效解析');
      }

      return content;
    } catch (error: any) {
      lastError = error;

      if (attempt === 3) {
        // 最后一次尝试失败，抛出错误
        break;
      }

      // 等待一段时间后重试
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  console.error('获取AI解析失败:', lastError);

  // 处理特定的错误类型
  if (lastError?.code === 'ECONNABORTED' || lastError?.message.includes('timeout')) {
    throw new Error('解析超时，请稍后再试');
  } else if (lastError?.response) {
    const status = lastError.response.status;
    const errorMessage = lastError.response.data?.error?.message || lastError.response.data?.message || '服务器错误';

    if (status === 401) {
      throw new Error('API密钥无效，请检查API Key是否正确');
    } else if (status === 403) {
      throw new Error('API访问被拒绝，请检查API Key权限');
    } else if (status === 429) {
      throw new Error('API请求频率超限，请稍后再试');
    } else if (status >= 500) {
      throw new Error(`AI服务暂时不可用 (${status})，请稍后再试`);
    } else {
      throw new Error(`API请求失败 (${status}): ${errorMessage}`);
    }
  } else if (lastError?.request) {
    throw new Error('无法连接到API服务器，请检查网络连接或Base URL设置');
  } else {
    throw new Error(`获取AI解析失败: ${lastError?.message || '未知错误'}`);
  }
};

// 生成试卷的提示词
const generateQuizPrompt = (material: string, language: 'zh' | 'en', choiceCount: number, shortAnswerCount: number): string => {
  const langInstruction = language === 'zh' ? '中文' : 'English';
  return `请基于以下学习材料生成一份测试卷，严格按照JSON格式返回，不要添加任何其他内容（如解释、评论或markdown格式）：

学习材料：
"""
${material}
"""

要求：
1. 生成 ${choiceCount} 道选择题和 ${shortAnswerCount} 道简答题
2. 题目必须基于学习材料中的知识点
3. 选择题需提供4个选项(A/B/C/D)，并明确指定哪个是正确答案
4. 简答题需要给出参考答案
5. 每道题都要抽取对应的知识点原理
6. 必须严格按照以下JSON格式返回，不能有任何偏离：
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
      "correctAnswer": "A",  // 选择题的正确答案
      "knowledgePoint": "涉及的知识点"
    },
    {
      "id": "unique-id",
      "type": "short_answer",
      "content": "题目内容",
      "referenceAnswer": "参考答案",
      "knowledgePoint": "涉及的知识点原理"
    }
  ]
}
\`\`\`

注意：只需返回JSON数据，不要包含其他内容。使用${langInstruction}。`;
};

// 生成批改答案的提示词
const generateGradingPrompt = (question: Question, userAnswer: string, originalMaterial: string, language: 'zh' | 'en'): string => {
  const langInstruction = language === 'zh' ? '中文' : 'English';

  if (question.type === 'choice') {
    return `您是一位专业的教师，正在批改学生的答案。

题目：
${question.content}

学生选择的答案：${userAnswer}

正确答案：${question.correctAnswer}

相关知识点原理：${question.knowledgePoint}

请对学生的答案进行分析，按照以下顺序用${langInstruction}回答：
1. 直接说明学生答案是“正确”或“错误”
2. 如果错误，请解释正确的答案及原因
3. 解释问题的考察知识点原理
注意：请分段回答，每段之间用换行分开，不要使用markdown格式（如列表、粗体等），只需要简单换行分点即可，控制总长度不超过300字。`;
  } else {
    return `您是一位专业的教师，正在批改学生的简答题。

题目：
${question.content}

学生的答案：${userAnswer}

参考答案：${question.referenceAnswer}

相关知识点原理：${question.knowledgePoint}

请对学生的答案进行语义评分，按照以下顺序用${langInstruction}回答：
1. 学生答案的优点，表扬正确点
2. 学生答案中存在的不足或遗漏点
3. 指出用户可能的理解偏差问题
4. 给出改进建议
注意：请分段回答，每段之间用换行分开，不要使用markdown格式（如列表、粗体等），只需要简单换行分点即可，控制总长度不超过300字。`;
  }
};

// 解析AI返回的试卷响应
const parseQuizResponse = (response: string): Question[] => {
  try {
    // 尝试提取代码块中的JSON
    const jsonBlockRegex = /```(?:json)?\s*([\s\S]*?)\s*```/gi;
    let jsonString = '';
    let match = jsonBlockRegex.exec(response);

    if (match) {
      // 找到第一个JSON代码块
      jsonString = match[1].trim();
    } else {
      // 如果没有找到代码块，则尝试解析整个响应
      try {
        // 检查是否已经是有效的JSON
        JSON.parse(response.trim());
        jsonString = response.trim();
      } catch {
        // 尝试查找大括号包围的内容
        const objMatch = response.match(/\{[\s\S]*\}/);
        if (objMatch) {
          jsonString = objMatch[0];
        } else {
          throw new Error('未找到JSON数据');
        }
      }
    }

    // 尝试解析JSON
    const parsed = JSON.parse(jsonString);

    if (parsed.questions && Array.isArray(parsed.questions)) {
      // 验证并清理问题对象
      const validatedQuestions: Question[] = parsed.questions
        .filter((q: any) => q && q.type && q.content) // 基本验证
        .map((q: any) => {
          // 为每个问题生成唯一ID（如果尚未存在）
          const questionId = q.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

          // 根据问题类型构造最终对象
          if (q.type === 'choice' && q.options) {
            return {
              id: questionId,
              type: 'choice' as const,
              content: q.content,
              options: Array.isArray(q.options) ? q.options.map((opt: any, idx: number) => ({
                key: opt.key || String.fromCharCode(65 + idx), // A, B, C, D...
                value: opt.value || opt.text || ''
              })) : [],
              correctAnswer: q.correctAnswer || q.correct_answer || '', // 选择题的正确答案
              knowledgePoint: q.knowledgePoint || q.knowledge_point || ''
            };
          } else if (q.type === 'short_answer') {
            return {
              id: questionId,
              type: 'short_answer' as const,
              content: q.content,
              referenceAnswer: q.referenceAnswer || q.reference_answer || q.answer || '',
              knowledgePoint: q.knowledgePoint || q.knowledge_point || ''
            };
          } else {
            // 如果类型不匹配，跳过此问题
            return null;
          }
        })
        .filter(Boolean); // 移除无效问题

      if (validatedQuestions.length === 0) {
        throw new Error('解析出的有效问题数量为0');
      }

      return validatedQuestions;
    } else {
      throw new Error('AI返回的数据格式缺少questions字段');
    }
  } catch (error) {
    console.error('解析AI返回的试卷数据失败:', error);

    // 在实际应用中，我们应该向用户显示错误而不是返回模拟数据
    // 这里的模拟数据仅用于演示目的
    throw new Error('AI未能生成有效的试卷数据，可能是由于AI返回格式不符合要求或内容过滤导致，请检查API设置或更换材料后重试');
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