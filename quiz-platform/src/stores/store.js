/**
 * Quiz Platform — Data Store
 *
 * Central data layer with localStorage persistence.
 * Exposes a `useStore()` composable for Vue 3 components.
 * Seeds 3 example quizzes on first visit.
 */

import { reactive, computed } from "vue"

// ── Helpers ──────────────────────────────────────────────────────────────────
function uid () {
  return crypto.randomUUID?.() ??
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0
      return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16)
    })
}

const STORAGE_KEY = "quiz-platform-data"

function loadFromStorage () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (_) { /* corrupt data -> defaults */ }
  return null
}

function saveToStorage (quizzes, wrongAnswers, uploadHistory) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      quizzes, wrongAnswers, uploadHistory
    }))
  } catch (_) { /* quota exceeded */ }
}

// Seed data: 3 quizzes
const SEED_QUIZZES = [
  {
    id: uid(), name: "JavaScript 基础", source: "sample", sourceName: "seed data", createdAt: new Date().toISOString().slice(0, 10), tags: ["变量", "函数", "作用域"],
    questions: [
      { id: uid(), type: "choice", question: "哪个关键字用于声明块级作用域的变量？", options: ["var","let","const","let 和 const"], answer: 3, explanation: "let 和 const 具有块级作用域，var 只有函数作用域。", tag: "变量", userAnswer: null },
      { id: uid(), type: "choice", question: "typeof null 返回什么？", options: ["null","undefined","object","boolean"], answer: 2, explanation: "这是 JS 的历史遗留 bug，typeof null 返回 object。", tag: "变量", userAnswer: null },
      { id: uid(), type: "judgment", question: "箭头函数没有自己的 this 绑定。", options: ["正确","错误"], answer: 0, explanation: "箭头函数从外层上下文捕获 this 值。", tag: "函数", userAnswer: null },
      { id: uid(), type: "choice", question: "以下哪个方法会修改原数组？", options: ["map","filter","splice","slice"], answer: 2, explanation: "splice 直接修改原数组；map/filter/slice 返回新数组。", tag: "函数", userAnswer: null },
      { id: uid(), type: "choice", question: "在严格模式下给未声明的变量赋值会怎样？", options: ["创建全局变量","抛出 ReferenceError","忽略该语句","设为 undefined"], answer: 1, explanation: "严格模式禁止自动创建全局变量，会抛出 ReferenceError。", tag: "变量", userAnswer: null },
      { id: uid(), type: "judgment", question: "null == undefined 返回 true。", options: ["正确","错误"], answer: 0, explanation: "== 比较时 null 和 undefined 相等；=== 则不相等。", tag: "变量", userAnswer: null },
      { id: uid(), type: "choice", question: "什么是闭包？", options: ["一个 IIFE","一个函数及其词法环境","一个匿名函数","一个返回函数的函数"], answer: 1, explanation: "闭包是函数与其词法作用域引用的组合。", tag: "作用域", userAnswer: null },
      { id: uid(), type: "judgment", question: "Promise.all 在任意一个 Promise 失败时立即拒绝。", options: ["正确","错误"], answer: 0, explanation: "Promise.all 采用快速失败策略。", tag: "函数", userAnswer: null }
    ]
  },
  {
    id: uid(), name: "CSS 布局", source: "sample", sourceName: "seed data", createdAt: new Date().toISOString().slice(0, 10), tags: ["Flexbox","Grid","定位"],
    questions: [
      { id: uid(), type: "choice", question: "Flexbox 中哪个属性控制主轴方向？", options: ["flex-wrap","flex-direction","justify-content","align-items"], answer: 1, explanation: "flex-direction 设置主轴方向。", tag: "Flexbox", userAnswer: null },
      { id: uid(), type: "choice", question: "CSS Grid 中的 1fr 2fr 表示什么？", options: ["3 列等宽","两列第二列宽度是第一列的两倍","两列等宽","1px 和 2px"], answer: 1, explanation: "1fr 和 2fr 按 1:2 比例分配剩余空间。", tag: "Grid", userAnswer: null },
      { id: uid(), type: "judgment", question: "position: sticky 始终固定在视口中。", options: ["正确","错误"], answer: 1, explanation: "sticky 结合了相对定位和固定定位的特性。", tag: "定位", userAnswer: null },
      { id: uid(), type: "choice", question: "Flexbox 中 align-items: center 的作用是什么？", options: ["沿主轴居中","沿交叉轴居中","均匀分布项目","设置项目间距"], answer: 1, explanation: "align-items 控制交叉轴方向的对齐方式。", tag: "Flexbox", userAnswer: null },
      { id: uid(), type: "judgment", question: "z-index 只对定位元素有效。", options: ["正确","错误"], answer: 0, explanation: "z-index 仅对非 static 定位的元素生效。", tag: "定位", userAnswer: null },
      { id: uid(), type: "choice", question: "CSS Grid 的 grid-area 属性可以做什么？", options: ["设置间距","命名或放置网格项目","设置行高","启用响应式布局"], answer: 1, explanation: "grid-area 用于命名或指定网格项目的行/列位置。", tag: "Grid", userAnswer: null }
    ]
  },
  {
    id: uid(), name: "Vue.js 入门", source: "sample", sourceName: "seed data", createdAt: new Date().toISOString().slice(0, 10), tags: ["组件","响应式","指令"],
    questions: [
      { id: uid(), type: "choice", question: "Vue 3 使用哪种响应式 API？", options: ["Object.defineProperty","Proxy","观察者模式","两者都用"], answer: 1, explanation: "Vue 3 使用 Proxy 实现响应式系统。", tag: "响应式", userAnswer: null },
      { id: uid(), type: "judgment", question: "v-if 销毁并重建元素，v-show 切换 display 属性。", options: ["正确","错误"], answer: 0, explanation: "v-if 是条件渲染，v-show 切换 CSS 的 display 属性。", tag: "指令", userAnswer: null },
      { id: uid(), type: "choice", question: "Vue 3 中如何访问 props？", options: ["从 setup 返回 props","defineProps()","setup(props) 参数","B 和 C 都可以"], answer: 3, explanation: "可以使用 defineProps 或通过 setup(props) 参数访问。", tag: "组件", userAnswer: null },
      { id: uid(), type: "choice", question: "ref() 和 reactive() 的区别是什么？", options: ["ref 用于基本类型 reactive 用于对象","ref 在模板中需要 .value","ref 用于对象","没有区别"], answer: 0, explanation: "ref 通过 .value 包装基本类型值，reactive 只接受对象。", tag: "响应式", userAnswer: null },
      { id: uid(), type: "judgment", question: "provide/inject 支持响应式数据传递。", options: ["正确","错误"], answer: 0, explanation: "provide 和 inject 支持响应式的依赖注入。", tag: "组件", userAnswer: null },
      { id: uid(), type: "choice", question: "哪个生命周期钩子在组件挂载后执行？", options: ["onBeforeMount","onMounted","onBeforeCreate","onCreated"], answer: 1, explanation: "onMounted 在 DOM 挂载完成后执行。", tag: "组件", userAnswer: null },
      { id: uid(), type: "choice", question: "Vue Router 4 中如何替换历史记录？", options: ["push 加 replace 参数","router.replace()","两种都可以","router.go(0)"], answer: 2, explanation: "push({replace:true}) 和 router.replace() 都可以替换。", tag: "指令", userAnswer: null }
    ]
  }
];
/* eslint-enable max-len */

// Reactive state & persistence
const saved = loadFromStorage()

const state = reactive({
  quizzes: saved?.quizzes ?? [],
  wrongAnswers: saved?.wrongAnswers ?? [],
  uploadHistory: saved?.uploadHistory ?? []
})

function persist () {
  saveToStorage(state.quizzes, state.wrongAnswers, state.uploadHistory)
}

// Auto-seed on first run (no data in storage)
if (!saved) {
  state.quizzes = SEED_QUIZZES.map(q => ({ ...q, questions: q.questions.map(qq => ({ ...qq })) }))
  persist()
}

// Composable
export function useStore () {

  // Helpers
  const totalQuestions = computed(() =>
    state.quizzes.reduce((sum, q) => sum + q.questions.length, 0)
  )
  const totalWrong = computed(() => state.wrongAnswers.length)
  const overallAccuracy = computed(() => {
    let correct = 0
    let total = 0
    for (const quiz of state.quizzes) {
      for (const q of quiz.questions) {
        if (q.userAnswer !== null) {
          total++
          if (q.userAnswer === q.answer) correct++
        }
      }
    }
    return total === 0 ? 100 : Math.round((correct / total) * 100)
  })

  function findQuestionGlobal (questionId) {
    for (const quiz of state.quizzes) {
      const found = quiz.questions.find(q => q.id === questionId)
      if (found) return found
    }
    return null
  }

  // Quiz CRUD
  function getQuizzes () { return state.quizzes }

  function getQuizById (id) { return state.quizzes.find(q => q.id === id) ?? null }

  function addQuiz (quiz) {
    const newQuiz = { id: uid(), createdAt: new Date().toISOString().slice(0, 10), questions: [], tags: [], ...quiz }
    state.quizzes.push(newQuiz)
    persist()
    return newQuiz
  }

  function updateQuiz (id, data) {
    const idx = state.quizzes.findIndex(q => q.id === id)
    if (idx === -1) return false
    Object.assign(state.quizzes[idx], data)
    persist()
    return true
  }

  function deleteQuiz (id) {
    const idx = state.quizzes.findIndex(q => q.id === id)
    if (idx === -1) return false
    const removedIds = state.quizzes[idx].questions.map(q => q.id)
    state.quizzes.splice(idx, 1)
    state.wrongAnswers = state.wrongAnswers.filter(w => !removedIds.includes(w.questionId))
    persist()
    return true
  }

  function getQuizStats () {
    return { quizCount: state.quizzes.length, totalQuestions: totalQuestions.value, wrongCount: totalWrong.value, accuracy: overallAccuracy.value }
  }

  function getRecentQuizzes (limit = 5) {
    return [...state.quizzes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit)
  }

  // Question CRUD
  function getQuestions (quizId) { return getQuizById(quizId)?.questions ?? [] }

  function addQuestion (quizId, question) {
    const quiz = getQuizById(quizId)
    if (!quiz) return null
    const newQ = { id: uid(), type: "choice", options: [], userAnswer: null, ...question }
    quiz.questions.push(newQ)
    if (newQ.tag && !quiz.tags.includes(newQ.tag)) quiz.tags.push(newQ.tag)
    persist()
    return newQ
  }

  function updateQuestion (quizId, questionId, data) {
    const quiz = getQuizById(quizId)
    if (!quiz) return false
    const idx = quiz.questions.findIndex(q => q.id === questionId)
    if (idx === -1) return false
    Object.assign(quiz.questions[idx], data)
    persist()
    return true
  }

  function deleteQuestion (quizId, questionId) {
    const quiz = getQuizById(quizId)
    if (!quiz) return false
    const idx = quiz.questions.findIndex(q => q.id === questionId)
    if (idx === -1) return false
    quiz.questions.splice(idx, 1)
    state.wrongAnswers = state.wrongAnswers.filter(w => w.questionId !== questionId)
    persist()
    return true
  }

  // Wrong Answers
  function getWrongAnswers () { return state.wrongAnswers }

  function addWrongAnswer (entry) {
    const exists = state.wrongAnswers.some(w => w.questionId === entry.questionId && w.quizId === entry.quizId)
    if (!exists) {
      state.wrongAnswers.push({ questionId: entry.questionId, quizId: entry.quizId, userAnswer: entry.userAnswer, tag: entry.tag ?? "", wrongAt: new Date().toISOString().slice(0, 10) })
      persist()
    }
  }

  function removeWrongAnswer (questionId) {
    state.wrongAnswers = state.wrongAnswers.filter(w => w.questionId !== questionId)
    persist()
  }

  function clearWrongAnswers () { state.wrongAnswers = []; persist() }

  function getWrongAnswerGroups () {
    const groups = {}
    for (const w of state.wrongAnswers) {
      const tag = w.tag || "uncategorized"
      if (!groups[tag]) groups[tag] = []
      groups[tag].push(w)
    }
    return groups
  }

  function getWrongAnswersForQuiz (quizId) { return state.wrongAnswers.filter(w => w.quizId === quizId) }

  // Upload History
  function getUploadHistory () { return state.uploadHistory }

  function addUploadHistory (record) {
    state.uploadHistory.push({ id: uid(), createdAt: new Date().toISOString().slice(0, 10), ...record })
    persist()
  }

  function deleteUploadHistory (id) {
    const idx = state.uploadHistory.findIndex(r => r.id === id)
    if (idx === -1) return false
    state.uploadHistory.splice(idx, 1)
    persist()
    return true
  }

  // Provide / Inject
  const STORE_KEY = "quizStore"

  return {
    STORE_KEY,
    quizzes: state.quizzes,
    wrongAnswers: state.wrongAnswers,
    uploadHistory: state.uploadHistory,
    totalQuestions, totalWrong, overallAccuracy,
    getQuizzes, getQuizById, addQuiz, updateQuiz, deleteQuiz, getQuizStats, getRecentQuizzes,
    getQuestions, addQuestion, updateQuestion, deleteQuestion,
    getWrongAnswers, addWrongAnswer, removeWrongAnswer, clearWrongAnswers, getWrongAnswerGroups, getWrongAnswersForQuiz,
    findQuestionGlobal,
    getUploadHistory, addUploadHistory, deleteUploadHistory
  }
}
