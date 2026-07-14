# 刷题平台

自部署的个人刷题工具。上传文件或粘贴链接，AI 自动提取知识点生成选择题/判断题题库，在浏览器端完成模拟考试式刷题。

---

## 功能

- **AI 出题**：上传 PDF/DOCX/TXT/MD/图片，或粘贴网页链接/搜索关键词，AI 自动生成题库
- **刷题模式**：随机出题，逐题作答，右侧答题卡可点击跳转，全部提交后才显示答案和解析
- **答题结果**：正确率统计，每题回顾，错题选项详细解析
- **错题本**：自动收录错题，按知识点分组，支持组卷重做或全部重做
- **离线可用**：纯前端 + localStorage，不依赖后端服务器

---

## 快速开始

### 方式一：双击启动（推荐）

双击项目根目录的 start.bat，浏览器打开 http://localhost:5173

### 方式二：命令行启动

```
cd quiz-platform
npm run dev
```

---

## 目录结构

```
learn_web/
  quiz-platform/          前端项目（Vue 3 + Vite）
    src/views/            4 个页面：Home / Quiz / Result / WrongBook / QuizDetail
    src/stores/           数据层（localStorage 持久化）
    src/services/         DeepSeek API 客户端、文件解析、OCR
    src/components/       NavBar 导航栏
    src/styles/           全局样式
    dist/                 构建产物
    start.bat             一键启动脚本
  workers/search-proxy/   Cloudflare Worker（网页抓取/搜索代理）
  AGENTS.md               项目文档
  README.md
```

---

## 前置依赖

| 依赖 | 说明 |
|------|------|
| Node.js | 运行开发服务器 |
| DeepSeek API Key | AI 出题，在首页右侧输入保存 |
| Cloudflare 账号（可选） | 部署搜索代理，不部署也可用模拟数据 |

---

## 使用流程

### 1. 生成题库

首页右侧"生成新题库"面板：

- 上传文件：拖拽或点击上传 PDF / DOCX / TXT / MD / 图片
- 搜索内容：输入网页链接或搜索关键词，获取内容后生成题目
- 配置题数（5/10/20/50/自定义/全部）和题型（选择题/判断题）
- 点击生成，等待 AI 完成，保存到新题库或追加到已有题库

### 2. 刷题

- 题目随机排序，一次一题
- 点击选项作答，自动跳转下一题
- 右侧答题卡显示已答/未答状态，可点击跳转
- 全部答完点击提交全部
- 提交后显示结果页：正确率、每题回顾、错题解析
- 错题自动收录到错题本

### 3. 错题本

- 按知识点标签分组
- 查看原文、你的答案、正确答案、解析
- 支持全部重做、组卷重做、按知识点重做

---

## 搜索代理（可选）

粘贴链接和搜索功能需要后端代理解决浏览器跨域限制。默认使用模拟数据。

如需真实抓取，部署 Cloudflare Worker：

```
cd workers/search-proxy
npm install -g wrangler
wrangler deploy
```

部署后在浏览器控制台执行：
```
localStorage.setItem('search-proxy-url', 'https://你的域名.workers.dev')
```

---

## 技术栈

| 层面 | 技术 |
|------|------|
| 前端框架 | Vue 3 |
| 构建工具 | Vite |
| 路由 | vue-router（hash 模式） |
| AI 接口 | DeepSeek API |
| OCR | Tesseract.js |
| 搜索代理 | Cloudflare Workers |
| 数据存储 | localStorage |
| UI 风格 | 玻璃态 / 白灰蓝低饱和配色 |

---

## 许可证

MIT
