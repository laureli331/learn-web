<template>
  <div class="page-container wrongbook-page">
    <div class="wb-header">
      <div class="section-title" style="margin-bottom:0;">错题本</div>
      <div class="wb-actions">
        <button class="btn btn-outline" :disabled="wrongList.length === 0" @click="retryCompose">组卷重做</button>
        <button class="btn btn-primary" :disabled="wrongList.length === 0" @click="retryAll">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          </svg>
          全部重做
        </button>
      </div>
    </div>

    <div v-if="wrongList.length === 0" class="glass-card empty-card">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7a7a7a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
      <span>暂无错题，继续加油！</span>
    </div>

    <div v-else class="wb-layout">
      <div class="wb-main">
        <div class="wb-list">
          <div
            v-for="item in wrongList"
            :key="item.questionId"
            class="glass-card wb-item"
          >
            <div class="wbi-header">
              <div class="wbi-badge">错题</div>
              <div class="wbi-quiz-name">{{ item.quizName }}</div>
              <button class="wbi-delete" @click="deleteItem(item.questionId)" title="删除">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
            <div class="wbi-question">{{ item.question }}</div>
            <div class="wbi-answers">
              <span class="wbi-answer wbi-answer-wrong">
                <span class="wbi-answer-label">你的答案：</span>
                <span class="wbi-answer-val">{{ item.userAnswerText }}</span>
              </span>
              <span class="wbi-answer wbi-answer-correct">
                <span class="wbi-answer-label">正确答案：</span>
                <span class="wbi-answer-val">{{ item.correctAnswerText }}</span>
              </span>
            </div>
            <div class="wbi-footer">
              <span class="wbi-tag" v-if="item.tag">{{ item.tag }}</span>
              <span class="wbi-date">{{ item.wrongAt }}</span>
              <button class="wbi-explain-btn" @click="toggleExplain(item.questionId)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
                {{ expandedMap[item.questionId] ? '收起解析' : '解析' }}
              </button>
            </div>
            <div v-if="expandedMap[item.questionId]" class="wbi-explanation">
              <div class="wbi-expl-label">解析</div>
              <div class="wbi-expl-text">{{ item.explanation }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="wb-sidebar">
        <div class="glass-card wb-groups-card">
          <div class="sheet-title">知识点分组</div>
          <div v-if="groups.length === 0" class="empty-tag">暂无分组</div>
          <div v-else class="group-list">
            <div v-for="g in groups" :key="g.tag" class="group-item">
              <div class="group-header">
                <span class="group-tag">{{ g.tag }}</span>
                <span class="group-count">{{ g.count }} 题</span>
              </div>
              <div class="group-accuracy" v-if="g.accuracy !== null">
                <span class="group-acc-label">正确率</span>
                <span class="group-acc-val" :style="{ color: g.accuracy >= 50 ? '#4a966e' : '#be5a5a' }">{{ g.accuracy }}%</span>
              </div>
              <button class="btn btn-outline group-retry" @click="retryGroup(g.tag)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="17 1 21 5 17 9" />
                  <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                </svg>
                重做
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject, ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const store = inject('quizStore')
const router = useRouter()

const expandedMap = ref({})

function toggleExplain (qid) {
  expandedMap.value = { ...expandedMap.value, [qid]: !expandedMap.value[qid] }
}

function findQuestion (qid) {
  return store.findQuestionGlobal(qid)
}

function formatChoice (type, answer) {
  if (answer === null || answer === undefined) return '未作答'
  if (type === 'choice') return ['A', 'B', 'C', 'D'][answer] ?? answer
  return answer === 0 ? '正确' : '错误'
}

function getQuizName (quizId) {
  const q = store.getQuizById(quizId)
  return q ? q.name : '未知题库'
}

const wrongList = computed(() => {
  const raw = store.getWrongAnswers()
  return raw.map(w => {
    const q = findQuestion(w.questionId)
    return {
      ...w,
      question: q ? q.question : '(题目已删除)',
      type: q ? q.type : 'choice',
      explanation: q ? (q.explanation || '') : '',
      correctAnswer: q ? q.answer : 0,
      correctAnswerText: q ? formatChoice(q.type, q.answer) : '',
      userAnswerText: q ? formatChoice(q.type, w.userAnswer) : '',
      quizName: getQuizName(w.quizId)
    }
  })
})

const groups = computed(() => {
  const rawGroups = store.getWrongAnswerGroups()
  return Object.entries(rawGroups).map(([tag, items]) => {
    let correctCount = 0
    let answeredCount = 0
    for (const w of items) {
      const q = findQuestion(w.questionId)
      if (q && q.userAnswer !== null) {
        answeredCount++
        if (q.userAnswer === q.answer) correctCount++
      }
    }
    return {
      tag,
      count: items.length,
      accuracy: answeredCount === 0 ? null : Math.round((correctCount / answeredCount) * 100)
    }
  }).sort((a, b) => b.count - a.count)
})

function deleteItem (questionId) {
  store.removeWrongAnswer(questionId)
}

function retryGroup (tag) {
  const targetQuestions = []
  for (const w of store.getWrongAnswers()) {
    if (w.tag !== tag) continue
    const q = findQuestion(w.questionId)
    if (q) targetQuestions.push({ ...q, userAnswer: null })
  }
  if (targetQuestions.length === 0) return
  const tempQuiz = store.addQuiz({
    name: '[错题] ' + tag,
    source: 'wrongbook',
    sourceName: '错题重做',
    tags: [tag],
    questions: targetQuestions
  })
  router.push({ name: 'Quiz', query: { id: tempQuiz.id } })
}

function retryAll () {
  const targetQuestions = []
  for (const w of store.getWrongAnswers()) {
    const q = findQuestion(w.questionId)
    if (q) targetQuestions.push({ ...q, userAnswer: null })
  }
  if (targetQuestions.length === 0) return
  const tempQuiz = store.addQuiz({
    name: '[全部错题] 综合',
    source: 'wrongbook',
    sourceName: '错题重做',
    tags: [...new Set(targetQuestions.map(q => q.tag))].filter(Boolean),
    questions: targetQuestions
  })
  router.push({ name: 'Quiz', query: { id: tempQuiz.id } })
}

function retryCompose () {
  const rawGroups = store.getWrongAnswerGroups()
  const tags = Object.keys(rawGroups)
  if (tags.length === 0) return

  const selected = []
  let remaining = true
  while (remaining) {
    remaining = false
    for (const tag of tags) {
      const pool = rawGroups[tag].filter(w => !selected.some(s => s.questionId === w.questionId))
      if (pool.length > 0) {
        selected.push(pool[0])
        remaining = true
      }
    }
  }

  const targetQuestions = selected.map(w => {
    const q = findQuestion(w.questionId)
    return q ? { ...q, userAnswer: null } : null
  }).filter(Boolean)

  if (targetQuestions.length === 0) return
  const tempQuiz = store.addQuiz({
    name: '[组卷] 综合错题',
    source: 'wrongbook',
    sourceName: '错题组卷',
    tags,
    questions: targetQuestions
  })
  router.push({ name: 'Quiz', query: { id: tempQuiz.id } })
}
</script>

<style scoped>
.wrongbook-page { padding-top: 80px; }
.wb-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.wb-actions { display: flex; gap: 10px; }
.wb-layout { display: grid; grid-template-columns: 1fr 240px; gap: 20px; align-items: start; }
.empty-card { padding: 64px 32px; display: flex; flex-direction: column; align-items: center; gap: 12px; color: var(--text-secondary); font-size: 14px; }

.wb-list { display: flex; flex-direction: column; gap: 12px; }
.wb-item { padding: 16px 20px; }
.wbi-header { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.wbi-badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 4px; background: rgba(190,90,90,0.12); color: #be5a5a; }
.wbi-quiz-name { font-size: 12px; color: var(--text-secondary); flex: 1; }
.wbi-delete { display: flex; padding: 4px; border: none; background: transparent; color: #94a3b8; cursor: pointer; border-radius: 4px; }
.wbi-delete:hover { background: rgba(190,90,90,0.10); color: #be5a5a; }
.wbi-question { font-size: 15px; line-height: 1.6; color: var(--text); margin-bottom: 12px; }
.wbi-answers { display: flex; gap: 16px; margin-bottom: 10px; }
.wbi-answer { font-size: 13px; }
.wbi-answer-label { color: var(--text-secondary); }
.wbi-answer-val { font-weight: 500; }
.wbi-answer-wrong .wbi-answer-val { color: #be5a5a; }
.wbi-answer-correct .wbi-answer-val { color: #4a966e; }
.wbi-footer { display: flex; align-items: center; gap: 8px; }
.wbi-tag { font-size: 12px; padding: 2px 8px; border-radius: 5px; background: rgba(61,106,156,0.08); color: var(--primary); }
.wbi-date { font-size: 12px; color: #94a3b8; }
.wbi-explain-btn { display: flex; align-items: center; gap: 4px; margin-left: auto; padding: 4px 10px; border: none; border-radius: 6px; font-family: inherit; font-size: 12px; color: var(--primary); background: rgba(61,106,156,0.08); cursor: pointer; }
.wbi-explain-btn:hover { background: rgba(61,106,156,0.15); }
.wbi-explanation { margin-top: 12px; padding: 12px; background: rgba(0,0,0,0.02); border-radius: 8px; }
.wbi-expl-label { font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; }
.wbi-expl-text { font-size: 14px; line-height: 1.6; color: var(--text); }

.wb-groups-card { padding: 16px; position: sticky; top: 80px; }
.sheet-title { font-size: 14px; font-weight: 500; color: var(--text); margin-bottom: 12px; }
.empty-tag { font-size: 13px; color: var(--text-secondary); text-align: center; padding: 24px 0; }
.group-list { display: flex; flex-direction: column; gap: 10px; }
.group-item { padding: 12px; border-radius: 10px; background: rgba(255,255,255,0.3); }
.group-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.group-tag { font-size: 13px; font-weight: 500; color: var(--text); }
.group-count { font-size: 12px; color: var(--text-secondary); }
.group-accuracy { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.group-acc-label { font-size: 12px; color: var(--text-secondary); }
.group-acc-val { font-size: 13px; font-weight: 600; }
.group-retry { width: 100%; justify-content: center; padding: 6px 12px; font-size: 13px; }
</style>