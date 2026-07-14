<template>
  <div class="page-container quiz-page">
    <!-- No quiz selected: show selector -->
    <template v-if="!selectedQuiz">
      <div class="section-title">选择题库</div>
      <div v-if="quizzes.length === 0" class="glass-card empty-card">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>暂无题库，请先前往首页生成题目</span>
      </div>
      <div v-else class="quiz-list">
        <div
          v-for="quiz in quizzes"
          :key="quiz.id"
          class="glass-card quiz-card"
          @click="startQuiz(quiz.id)"
        >
          <div class="quiz-card-header">
            <div class="quiz-card-name">{{ quiz.name }}</div>
            <div class="quiz-card-meta">{{ quiz.questions.length }} 题</div>
          </div>
          <div class="quiz-card-tags">
            <span v-for="tag in quiz.tags" :key="tag" class="tag-chip">{{ tag }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- Quiz session active -->
    <template v-else>
      <div class="quiz-layout">
        <!-- Left: Question Area -->
        <div class="quiz-main">
          <!-- Header -->
          <div class="glass-card quiz-header">
            <div class="quiz-header-top">
              <div class="quiz-header-info">
                <span class="quiz-title">{{ selectedQuiz.name }}</span>
                <span class="quiz-counter">第 {{ currentIndex + 1 }} / {{ questions.length }} 题</span>
              </div>
              <div class="progress-bar">
                <div class="progress-bar-fill" :style="{ width: progressPercent + '%' }"></div>
              </div>
            </div>
            <div v-if="currentQuestion.tag" class="quiz-tag-row">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              <span>{{ currentQuestion.tag }}</span>
            </div>
          </div>

          <!-- Question Card -->
          <div class="glass-card question-card">
            <div class="question-type-badge">
              <template v-if="currentQuestion.type === 'choice'">选择题</template>
              <template v-else>判断题</template>
            </div>
            <div class="question-text">{{ currentQuestion.question }}</div>

            <!-- Choice Options -->
            <div v-if="currentQuestion.type === 'choice'" class="options-list">
              <button
                v-for="(opt, idx) in currentQuestion.options"
                :key="idx"
                :class="['option-btn', { selected: userAnswerMap[currentQuestion.id] === idx }]"
                @click="selectAnswer(idx)"
              >
                <span class="option-letter">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
                <span class="option-text">{{ opt }}</span>
                <svg v-if="userAnswerMap[currentQuestion.id] === idx" class="option-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </button>
            </div>

            <!-- Judgment Options -->
            <div v-else class="options-list judgment-list">
              <button
                :class="['option-btn', { selected: userAnswerMap[currentQuestion.id] === 0 }]"
                @click="selectAnswer(0)"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>正确</span>
              </button>
              <button
                :class="['option-btn', { selected: userAnswerMap[currentQuestion.id] === 1 }]"
                @click="selectAnswer(1)"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
                <span>错误</span>
              </button>
            </div>
          </div>

          <!-- Navigation Buttons -->
          <div class="quiz-actions">
            <button class="btn btn-outline" :disabled="currentIndex === 0" @click="prevQuestion">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              上一题
            </button>
            <button class="btn btn-outline" :disabled="currentIndex === questions.length - 1" @click="nextQuestion">
              下一题
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
            <button
              class="btn btn-success"
              :disabled="answeredCount === 0"
              @click="handleSubmit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              提交全部
            </button>
          </div>
        </div>

        <!-- Right: Answer Sheet -->
        <div class="quiz-sidebar">
          <div class="glass-card answer-sheet-card">
            <div class="sheet-title">答题卡</div>
            <div class="answer-grid" :class="{ 'answer-grid-sm': questions.length <= 40, 'answer-grid-xs': questions.length > 40 }">
              <div
                v-for="(q, idx) in questions"
                :key="q.id"
                :class="[
                  'answer-cell',
                  { 'cell-current': idx === currentIndex },
                  { 'cell-answered': userAnswerMap[q.id] !== undefined },
                ]"
                @click="jumpTo(idx)"
              >
                {{ idx + 1 }}
              </div>
            </div>
            <div class="sheet-stats">
              <div class="sheet-stat">
                <span class="sheet-stat-dot dot-answered"></span>
                <span>{{ answeredCount }} 已答</span>
              </div>
              <div class="sheet-stat">
                <span class="sheet-stat-dot dot-empty"></span>
                <span>{{ unansweredCount }} 未答</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { inject, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const store = inject('quizStore')
const router = useRouter()
const route = useRoute()

// ── State ──────────────────────────────────────────────────────────────────
const quizzes = computed(() => store.getQuizzes())

const selectedQuiz = ref(null)
const questions = ref([])
const currentIndex = ref(0)
const userAnswerMap = ref({})

const SESSION_PREFIX = 'quiz-session-'

// ── Computed ───────────────────────────────────────────────────────────────
const currentQuestion = computed(() => questions.value[currentIndex.value] ?? null)

const progressPercent = computed(() => {
  if (questions.value.length === 0) return 0
  return (answeredCount.value / questions.value.length) * 100
})

const answeredCount = computed(() => {
  return questions.value.filter(q => userAnswerMap.value[q.id] !== undefined).length
})

const correctCount = computed(() => {
  return questions.value.filter(q => {
    const ua = userAnswerMap.value[q.id]
    return ua !== undefined && ua === q.answer
  }).length
})

const wrongCount = computed(() => {
  return questions.value.filter(q => {
    const ua = userAnswerMap.value[q.id]
    return ua !== undefined && ua !== q.answer
  }).length
})

const unansweredCount = computed(() => {
  return questions.value.filter(q => userAnswerMap.value[q.id] === undefined).length
})

// ── Helpers ────────────────────────────────────────────────────────────────
function isAnsweredCorrectly (q) {
  const ua = userAnswerMap.value[q.id]
  return ua !== undefined && ua === q.answer
}

function isAnsweredWrong (q) {
  const ua = userAnswerMap.value[q.id]
  return ua !== undefined && ua !== q.answer
}

function shuffle (arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function getSessionKey (quizId) {
  return SESSION_PREFIX + quizId
}

function saveSession () {
  if (!selectedQuiz.value) return
  const key = getSessionKey(selectedQuiz.value.id)
  const data = {
    questionIds: questions.value.map(q => q.id),
    userAnswers: { ...userAnswerMap.value },
    currentIndex: currentIndex.value
  }
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (_) { /* quota */ }
}

function loadSession (quizId) {
  const key = getSessionKey(quizId)
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch (_) {
    return null
  }
}

function clearSession (quizId) {
  try {
    localStorage.removeItem(getSessionKey(quizId))
  } catch (_) { /* ignore */ }
}

// ── Init / Restore ─────────────────────────────────────────────────────────
function initQuiz (quizId) {
  const quiz = store.getQuizById(quizId)
  if (!quiz) {
    selectedQuiz.value = null
    return
  }

  selectedQuiz.value = quiz
  const saved = loadSession(quizId)

  if (saved) {
    // Restore previous session: preserve shuffled order and answers
    const allQuestions = quiz.questions.slice()
    const idMap = {}
    for (const q of allQuestions) idMap[q.id] = q

    const ordered = saved.questionIds
      .map(id => idMap[id])
      .filter(Boolean)
    const missing = allQuestions.filter(q => !saved.questionIds.includes(q.id))

    questions.value = [...ordered, ...missing]
    userAnswerMap.value = { ...saved.userAnswers }
    currentIndex.value = saved.currentIndex ?? 0

    if (currentIndex.value >= questions.value.length) {
      currentIndex.value = 0
    }
  } else {
    // New session: shuffle
    questions.value = shuffle(quiz.questions)
    userAnswerMap.value = {}
    currentIndex.value = 0
  }

  saveSession()
}

// ── Auto-select quizId from route ──────────────────────────────────────────
watch(() => route.query.id, (id) => {
  if (id) {
    initQuiz(id)
  } else {
    selectedQuiz.value = null
    questions.value = []
    userAnswerMap.value = {}
    currentIndex.value = 0
  }
}, { immediate: true })

// ── Starting a quiz from selector ──────────────────────────────────────────
function startQuiz (id) {
  router.push({ name: 'Quiz', query: { id } })
}

// ── Answer selection ───────────────────────────────────────────────────────
function selectAnswer (idx) {
  if (!currentQuestion.value) return
  const qid = currentQuestion.value.id
  userAnswerMap.value = { ...userAnswerMap.value, [qid]: idx }
  saveSession()

  // Auto-advance if not on last question
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    saveSession()
  }
}

// ── Navigation ─────────────────────────────────────────────────────────────
function prevQuestion () {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

function nextQuestion () {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
  }
}

function jumpTo (idx) {
  if (idx >= 0 && idx < questions.value.length) {
    currentIndex.value = idx
  }
}

// ── Submit ─────────────────────────────────────────────────────────────────
function handleSubmit () {
  if (answeredCount.value === 0) return

  const total = questions.value.length
  const answered = answeredCount.value

  const msg = '共 ' + total + ' 题，已答 ' + answered + ' 题，' + (total - answered) + ' 题未答。\n确定要提交全部答案吗？'
  if (!confirm(msg)) return

  const quizId = selectedQuiz.value.id

  // Save all userAnswers back to store
  for (const q of questions.value) {
    const ua = userAnswerMap.value[q.id]
    if (ua !== undefined) {
      store.updateQuestion(quizId, q.id, { userAnswer: ua })

      // Record wrong answers
      if (ua !== q.answer) {
        store.addWrongAnswer({
          questionId: q.id,
          quizId,
          userAnswer: ua,
          tag: q.tag
        })
      }
    }
  }

  // Clear session cache
  clearSession(quizId)

  // Navigate to result page
  router.push({ name: 'Result', query: { quizId } })
}

// ── Auto-save on navigation changes ────────────────────────────────────────
watch(currentIndex, () => {
  if (selectedQuiz.value) saveSession()
})
</script>

<style scoped>
.quiz-page {
  padding-top: 80px;
}

/* ── Selector ───────────────────────────────────────────────────── */
.quiz-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quiz-card {
  padding: 16px 20px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.quiz-card:hover {
  opacity: 0.8;
}

.quiz-card-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.quiz-card-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--text);
}

.quiz-card-meta {
  font-size: 13px;
  color: var(--text-secondary);
}

.quiz-card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-chip {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 6px;
  background: rgba(61, 106, 156, 0.08);
  color: var(--primary);
}

.empty-card {
  padding: 64px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 14px;
}

/* ── Layout ─────────────────────────────────────────────────────── */
.quiz-layout {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 20px;
  align-items: start;
}

/* ── Header ─────────────────────────────────────────────────────── */
.quiz-header {
  padding: 16px 20px;
  margin-bottom: 16px;
}

.quiz-header-top {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.quiz-header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quiz-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.quiz-counter {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.quiz-header-top .progress-bar {
  flex: 1;
  min-width: 100px;
  height: 12px;
  border-radius: 6px;
}

.quiz-tag-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
  font-size: 13px;
  color: var(--primary);
}

/* ── Question Card ───────────────────────────────────────────────── */
.question-card {
  padding: 28px;
  min-height: 240px;
}

.question-type-badge {
  display: inline-flex;
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 6px;
  background: rgba(61, 106, 156, 0.08);
  color: var(--primary);
  margin-bottom: 16px;
}

.question-text {
  font-size: 16px;
  line-height: 1.7;
  color: var(--text);
  margin-bottom: 22px;
}

/* Options - Choice */
.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 14px 18px;
  border: 1.5px solid rgba(148, 163, 184, 0.25);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.3);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text);
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
}

.option-btn:hover {
  border-color: var(--primary);
  background: rgba(61, 106, 156, 0.04);
}

.option-btn.selected {
  border-color: var(--primary);
  background: rgba(61, 106, 156, 0.08);
}

.option-letter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  background: rgba(61, 106, 156, 0.08);
  color: var(--primary);
  flex-shrink: 0;
}

.option-btn.selected .option-letter {
  background: var(--primary);
  color: #fff;
}

.option-text {
  flex: 1;
}

.option-check {
  flex-shrink: 0;
  color: var(--primary);
}

/* Judgment */
.judgment-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.judgment-list .option-btn {
  justify-content: center;
  padding: 16px;
  font-size: 15px;
}

/* ── Navigation Buttons ──────────────────────────────────────────── */
.quiz-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.quiz-actions .btn-success {
  margin-left: auto;
}

/* ── Answer Sheet ────────────────────────────────────────────────── */
.answer-sheet-card {
  padding: 16px;
  position: sticky;
  top: 80px;
}

.sheet-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
  margin-bottom: 12px;
}

.answer-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.answer-grid-sm {
  grid-template-columns: repeat(6, 1fr);
}

.answer-grid-xs {
  grid-template-columns: repeat(7, 1fr);
}

.answer-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.03);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.15s;
  border: 1.5px solid transparent;
}

.answer-cell:hover {
  background: rgba(61, 106, 156, 0.08);
}

.answer-cell.cell-answered {
  background: rgba(61, 106, 156, 0.15);
  color: var(--primary);
  font-weight: 500;
}

.answer-cell.cell-current {
  border-color: var(--primary);
  color: var(--primary);
  font-weight: 600;
}



/* Sheet stats */
.sheet-stats {
  display: flex;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.sheet-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}

.sheet-stat-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.dot-answered {
  background: var(--success);
}

/* . { background: var(--danger); } */

.dot-empty {
  background: rgba(0, 0, 0, 0.06);
}
</style>

