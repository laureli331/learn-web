# 刷题网站项目信息

## 项目概况

个人学习工具。用户上传文件或搜索内容，AI 自动提取知识点生成选择题/判断题题库，在浏览器端完成模拟考试式刷题。

- **项目根目录**：`D:\laureli\Documents\learn web`
- **前端代码**：`quiz-platform/`（Vue 3 + Vite）
- **设计文档**：`docs/superpowers/specs/2026-07-11-coding-quiz-platform-design.md`

---

## 技术栈

| 层面 | 技术 | 备注 |
|------|------|------|
| 前端框架 | Vue 3 | Vite 构建 |
| 路由 | vue-router | hash 模式 |
| AI 接口 | DeepSeek API | 文本模型，用于题目生成 |
| OCR | Tesseract.js | 浏览器端 OCR，图片文字提取 |
| 搜索代理 | Cloudflare Worker | 极小后端，用于跨域搜索/抓取 |
| 数据存储 | localStorage | 纯前端本地存储 |
| UI 风格 | 玻璃态（Glassmorphism） | 白灰蓝低饱和配色 |
| 字体 | 微软雅黑 | Microsoft YaHei |

---

## 页面结构（4 页）

| 页面 | 路由 | 说明 |
|------|------|------|
| 题库概览 | `/` | 统计卡片、题库列表、生成入口、最近练习 |
| 刷题 | `/quiz` | 单题显示、选项选择、进度条、答题卡 |
| 答题结果 | `/result` | 正确率统计、每题回顾、错题解析 |
| 错题本 | `/wrongbook` | 错题列表、按知识点分组、重做 |

---

## 设计规范

### 配色

- 背景：`#eef1f8`
- 主色（蓝）：`#3d6a9c`，加深：`#2c5282`
- 成功（绿）：`#4a966e`
- 错误（红）：`#be5a5a`
- 文字主色：`#1e293b`
- 文字次要：`#64748b` / `#94a3b8`

### 玻璃卡片

```
background: rgba(255,255,255,0.5);
backdrop-filter: blur(32px);
border: 1px solid rgba(203,213,225,0.12);
border-radius: 14px;
box-shadow: 0 2px 16px rgba(0,0,0,0.015);
```

### 规则

- 无 emoji，使用 SVG 图标
- 无渐变（除进度条和生成题库卡片背景有细微渐变外）
- 低饱和度配色，避免鲜艳的红绿色
- 卡片圆角 14px，按钮圆角 10px
- 进度条 12px 高，带渐变

---

## 功能流程

### 题库生成

1. 用户上传文件（PDF/DOCX/TXT/MD/图片）或输入主题/URL
2. 图片 → Tesseract.js OCR 提取文字；URL → Worker 代理抓取内容
3. 文本传给 DeepSeek API，生成选择题 + 判断题
4. 用户选择：传入已有题库 或 新建题库
5. 可配题数（5/10/20/50/Max）和题型

### 刷题

1. 从题库选择开始刷题
2. 题库题目随机排序，逐题作答
3. 全部提交前不显示答案
4. 提交后显示结果页
5. 错题自动录入错题本
6. 题库不足 100 题则有多少出多少

### 错题本

- 自动收集所有错题，按 AI 生成的知识点标签分组
- 支持组卷重做（每知识点抽题）或全部重做
- 用户可编辑知识点标签

---

## 数据模型

```json
{
  "quizzes": [
    {
      "id": "uuid",
      "name": "JavaScript 基础",
      "source": "upload | search",
      "sourceName": "笔记.pdf",
      "createdAt": "2026-07-10",
      "tags": ["算法", "CSS"],
      "questions": [
        {
          "id": "uuid",
          "type": "choice | judgment",
          "question": "题目文本",
          "options": ["A", "B", "C", "D"],
          "answer": 0,
          "explanation": "解析文本",
          "tag": "算法",
          "userAnswer": null
        }
      ]
    }
  ],
  "wrongAnswers": [
    { "questionId": "uuid", "quizId": "uuid", "userAnswer": 2, "tag": "算法", "wrongAt": "2026-07-10" }
  ],
  "uploadHistory": [
    { "id": "uuid", "fileName": "笔记.pdf", "type": "file | search", "createdAt": "2026-07-10", "quizId": "uuid" }
  ]
}
```

---

## 当前项目状态（2026-07-11）

### 已完成

- [x] 需求调研与设计确认
- [x] 设计文档编写
- [x] 项目初始化（Vue 3 + Vite + vue-router）
- [x] 导航栏组件（NavBar.vue）- 玻璃态毛玻璃效果
- [x] SVG 图标组件（IconBase.vue）
- [x] 全局样式（main.css）- CSS 变量 + 通用组件类
- [x] 路由配置（4 个页面路由）

### 进行中

- [ ] 任务 1：页面框架（4 个页面组件 + 路由接入 + 布局）
  - router/index.js 已配置，但 App.vue/main.js 尚未接入路由
  - views/ 目录为空，4 个页面组件尚未创建
  - src/main.js 尚未引入 router

### 待办任务（计划顺序）

| # | 任务 | 说明 |
|---|------|------|
| 1 | 项目搭建 + 页面框架 | 初始化项目、路由、4 页面组件、UI 样式（进行中） |
| 2 | 数据层（localStorage CRUD） | 实现题库/题目/错题本的增删改查与持久化 |
| 3 | 题库生成（DeepSeek API） | 对接 AI 接口 + 上传/搜索界面 + OCR |
| 4 | 刷题引擎 | 模拟考试模式、答题卡交互、状态管理 |
| 5 | 结果页 + 错题本 | 结果展示、解析、错题分组与重做 |
| 6 | 搜索代理 + 边界处理 | Cloudflare Worker、空状态/错误/加载处理 |

---

## 如何开发

```bash
cd D:\laureli\Documents\learn web\quiz-platform
npm run dev
```

开发服务器默认在 `http://localhost:5173` 启动。
