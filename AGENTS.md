# 刷题网站项目信息

## 项目概况

个人学习工具。上传文件或搜索内容，AI 自动提取知识点生成选择题/判断题题库，在浏览器端完成模拟考试式刷题。

- **项目根目录**：`D:\laureli\Documents\learn web`（开发目录）
- **GitHub 仓库**：`D:\laureli\Documents\learn_web`（git 仓库）
- **GitHub 远程**：https://github.com/laureli331/learn_web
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
- 低饱和度配色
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

### 错题本

- 自动收集所有错题，按知识标签分组
- 支持全部重做、组卷重做、按知识点重做

---

## 当前项目状态（2026-07-14）

### 已完成

- [x] 项目搭建 + 页面框架（Vue 3 + Vite + 4 页面组件 + UI）
- [x] 数据层（localStorage CRUD：题库/题目/错题本的增删改查与持久化）
- [x] 题库生成（DeepSeek API + 上传文件/粘贴链接/搜索 + OCR）
- [x] 刷题引擎（随机出题、答题卡、提交后显示解析、错题自动收录）
- [x] 结果页 + 错题本（正确率统计、每题回顾、按知识点分组重做）
- [x] 搜索代理（Cloudflare Worker 已部署：https://search-proxy.laureli.workers.dev）
- [x] GitHub 推送（仓库：https://github.com/laureli331/learn_web）
- [x] README 文档

### 部署状态

| 组件 | 状态 | 地址 |
|------|------|------|
| 前端 | 本地运行 | 双击 start.bat，访问 http://localhost:5173 |
| 搜索代理 | 已部署 | https://search-proxy.laureli.workers.dev |
| AI 接口 | DeepSeek API | 首页右侧输入 Key 保存 |

---

## 如何开发

### 方式一：一键启动（推荐）

双击 quiz-platform\start.bat，浏览器打开 http://localhost:5173

### 方式二：命令行启动

```
cd quiz-platform
npm run dev
```

### Git 工作流

```
cd D:\laureli\Documents\learn_web
git add .
git commit -m "描述你的更改"
git push
```

---

## 数据模型

```json
{
  "quizzes": [ ... ],
  "wrongAnswers": [ ... ],
  "uploadHistory": [ ... ]
}
```

详情见 store.js 中的 useStore() composable。
