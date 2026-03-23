# AI自适应学习测试系统

这是一个基于 TypeScript 和大模型技术的智能学习测试平台，能够将用户提供的学习材料转化为交互式测试卷，并通过AI实现实时批改和解析。适用于学习面试八股、复习学习笔记等场景。

## 功能特性

- **智能出题**：根据用户提供的学习材料自动生成选择题和简答题
- **AI实时解析**：用户提交答案后，AI即时生成针对性解析
- **灵活配置**：支持自定义大模型API配置（Key/URL/Model）
- **多语言支持**：支持中文和英文界面
- **出题策略**：可自定义选择题和简答题数量
- **数据导出**：支持将试卷和解析导出为Markdown格式
- **重新生成**：可基于同一材料重新生成题目

## 技术栈

- **前端框架**: Vue3 + TypeScript
- **状态管理**: Pinia
- **构建工具**: Vite
- **HTTP客户端**: Axios
- **样式**: CSS

## 安装与使用

1. 克隆项目
   ```bash
   git clone <your-repo-url>
   cd flashquiz
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动开发服务器
   ```bash
   npm run dev
   ```

4. 打包构建
   ```bash
   npm run build
   ```

5. 需要注意的是，前端直接调用 AI 接口，会存在跨域问题，所以要在浏览器安装 `Allow CORS` 插件，Chrome 或者 Edge 等常用浏览器都可使用。

## 使用步骤

1. 安装 Allow CORS 插件并开启
2. 点击右上角⚙️按钮配置大模型API信息，以及题目数量
   ![AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194436.667](./assets/AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194436.667.jpg)
3. 在输入框中粘贴学习材料，目前支持文本类型
   ![AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194611.218](./../../../../../Softwares/DAUM/PotPlayer/Capture/AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194611.218.jpg)
   ![AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194622.949](./assets/AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194622.949.jpg)
4. 点击"生成试卷"按钮
5. 开始答题，系统将实时提供AI解析
   ![AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194740.317](./assets/AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194740.317.jpg)
   ![AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194759.286](./assets/AI自适应学习测试系统 2026-03-12 18-48-08.mp4_20260323_194759.286.jpg)
6. 使用底部控制栏进行试卷管理，包括下载试卷、再来一套和重置资料

## 项目结构

```
FlashQuiz/
├── index.html                    # 主页面入口
├── package.json                  # 项目依赖配置
├── vite.config.ts               # Vite构建配置
├── tsconfig.json                # TypeScript配置
├── src/
│   ├── main.ts                  # 应用入口文件
│   ├── App.vue                  # 根组件
│   ├── assets/                  # 静态资源
│   │   └── styles/              # CSS样式文件
│   ├── components/              # Vue组件
│   │   ├── ConfigModal.vue      # 配置模态框组件
│   │   ├── QuizGenerator.vue    # 试卷生成组件
│   │   ├── QuestionItem.vue     # 单个题目组件
│   │   ├── ChoiceQuestion.vue   # 选择题组件
│   │   ├── ShortAnswerQuestion.vue # 简答题组件
│   │   └── BottomControlBar.vue # 底部控制栏组件
│   ├── stores/                  # Pinia状态管理
│   │   ├── index.ts             # Store入口
│   │   ├── config.ts            # 配置相关状态
│   │   └── quiz.ts              # 试卷相关状态
│   ├── utils/                   # 工具函数
│   │   ├── api.ts               # API请求封装
│   │   ├── storage.ts           # 本地存储工具
│   │   └── validators.ts        # 表单验证工具
│   ├── types/                   # TypeScript类型定义
│   │   ├── config.ts            # 配置相关类型
│   │   └── quiz.ts              # 试卷相关类型
│   └── views/                   # 页面视图组件
│       └── MainView.vue         # 主视图组件
└── public/                      # 静态资源目录
```

## 配置要求

使用本系统前需要配置以下信息：
- **Base URL**：大模型API接口地址（如 `https://api.openai.com/v1`）
- **API Key**：大模型服务的认证密钥
- **LLM Model**：指定使用的模型名称（如 `gpt-3.5-turbo`）

## API接口兼容性

本系统设计为兼容多种大模型API接口，只要API遵循OpenAI格式即可使用。

## 许可证

MIT