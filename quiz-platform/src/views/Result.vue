<template>
  <div class="page-container result-page">
    <template v-if="!quiz">
      <div class="glass-card empty-card" style="margin-top: 80px;">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7a7a7a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>未找到答题记录</span>
      </div>
    </template>

    <template v-else>
      <div class="glass-card result-stats">
        <div class="result-stat-item">
          <span class="result-stat-num" style="color: #4a966e;">{{ correctCount }}</span>
          <span class="result-stat-label">正确</span>
        </div>
        <div class="result-stat-divider"></div>
        <div class="result-stat-item">
          <span class="result-stat-num" style="color: #be5a5a;">{{ wrongCount }}</span>
          <span class="result-stat-label">错误</span>
        </div>
        <div class="result-stat-divider"></div>
        <div class="result-stat-item">
          <span class="result-stat-num">{{ total }}</span>
          <span class="result-stat-label">总题数</span>
        </div>
        <div class="result-stat-divider"></div>
        <div class="result-stat-item">
          <span class="result-stat-num" style="color: #3d6a9c;">{{ accuracy }}%</span>
          <span class="result-stat-label">正确率</span>
        </div>
      </div>

      <div class="result-layout">
        <div class="result-main">
          <div class="section-title">答题回顾</div>

          <div class="result-list">
            <div
              v-for="(q, idx) in questionsWithAnswer"
              :key="q.id"
              :id="'rq-' + q.id"
              class="glass-card result-item"
              :class="{ 'ri-correct': q._correct, 'ri-wrong': !q._correct }"
            >
              <div class="ri-header">
                <span class="ri-num">第 {{ idx + 1 }} 题</span>
                <span v-if="q.tag" class="ri-tag">{{ q.tag }}</span>
                <span class="ri-badge" :class="q._correct ? 'badge-correct' : 'badge-wrong'">
                  <svg v-if="q._correct" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                  {{ q._correct ? '正确' : '错误' }}
                </span>
              </div>

              <div class="ri-question">{{ q.question }}</div>

              <div v-if="q._correct" class="ri-correct-info">
                <span class="ri-answer-label">正确答案：</span>
                <span class="ri-answer-value">{{ formatAnswer(q) }}</span>
              </div>

              <template v-if="!q._correct">
                <div v-if="q.type === 'choice'" class="ri-options">
                  <div
                    v-for="(opt, oi) in q.options"
                    :key="oi"
                    :class="['ri-opt', { 'opt-wrong': q.userAnswer === oi && oi !== q.answer }, { 'opt-right': oi === q.answer }]"
                  >
                    <span class="ri-opt-letter">{{ ['A','B','C','D'][oi] }}</span>
                    <span class="ri-opt-text">{{ opt }}</span>
                    <svg v-if="oi === q.answer" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <svg v-if="q.userAnswer === oi && oi !== q.answer" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#be5a5a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </div>
                </div>

                <div v-else class="ri-judgment">
                  <div :class="['ri-judge-opt', { 'opt-wrong': q.userAnswer === 0 && q.answer !== 0 }, { 'opt-right': q.answer === 0 }]">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>正确</span>
                    <svg v-if="q.answer === 0" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <svg v-if="q.userAnswer === 0 && q.answer !== 0" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#be5a5a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </div>
                  <div :class="['ri-judge-opt', { 'opt-wrong': q.userAnswer === 1 && q.answer !== 1 }, { 'opt-right': q.answer === 1 }]">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                    <span>错误</span>
                    <svg v-if="q.answer === 1" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <svg v-if="q.userAnswer === 1 && q.answer !== 1" class="ri-opt-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#be5a5a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </div>
                </div>

                <div class="ri-sep"></div>

                <div class="ri-explanation">
                  <div class="ri-expl-label">解析</div>
                  <div class="ri-expl-text">{{ q.explanation }}</div>
                </div>
              </template>
            </div>
          </div>
        </div>

        <div class="result-sidebar">
          <div class="glass-card result-sidebar-card">
            <div class="sheet-title">答题卡</div>
            <div class="answer-grid" :class="{ 'ag-sm': questionsWithAnswer.length <= 40, 'ag-xs': questionsWithAnswer.length > 40 }">
              <div
                v-for="(q, idx) in questionsWithAnswer"
                :key="q.id"
                :class="['answer-cell', { 'cell-correct': q._correct }, { 'cell-wrong': !q._correct }]"
                @click="scrollTo(q.id)"
              >
                {{ idx + 1 }}
              </div>
            </div>
            <div class="sheet-legend">
              <span class="legend-item"><span class="legend-dot dot-correct"></span>正确</span>
              <span class="legend-item"><span class="legend-dot dot-wrong"></span>错误</span>
            </div>
          </div>

          <div class="glass-card result-actions">
            <button class="btn btn-primary" style="width:100%;" @click="retryAll">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              </svg>
              重做全部
            </button>
            <button class="btn btn-outline" style="width:100%;" :disabled="wrongCount === 0" @click="retryWrong">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
              只做错题
            </button>
            <div class="result-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              <span>错题已自动收录到错题本</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { inject, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const store = inject('quizStore')
const router = useRouter()
const route = useRoute()

const quizId = computed(() => route.query.quizId)
const quiz = computed(() => store.getQuizById(quizId.value))

const questionsWithAnswer = computed(() => {
  const q = quiz.value
  if (!q) return []
  return q.questions
    .filter(qq => qq.userAnswer !== null)
    .map(qq => ({
      ...qq,
      _correct: qq.userAnswer === qq.answer
    }))
})

const total = computed(() => questionsWithAnswer.value.length)
const correctCount = computed(() => questionsWithAnswer.value.filter(q => q._correct).length)
const wrongCount = computed(() => total.value - correctCount.value)
const accuracy = computed(() => total.value === 0 ? 0 : Math.round((correctCount.value / total.value) * 100))

function formatAnswer (q) {
  if (q.type === 'choice') return ['A', 'B', 'C', 'D'][q.answer] ?? q.answer
  return q.answer === 0 ? '正确' : '错误'
}

function scrollTo (qid) {
  const el = document.getElementById('rq-' + qid)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function retryAll () {
  router.push({ name: 'Quiz', query: { id: quizId.value } })
}

function retryWrong () {
  if (!quiz.value) return
  const wrongQs = quiz.value.questions.filter(q =>
    q.userAnswer !== null && q.userAnswer !== q.answer
  )
  if (wrongQs.length === 0) return

  const tempQuiz = store.addQuiz({
    name: '[只做错题] ' + quiz.value.name,
    source: quiz.value.source,
    sourceName: '错题重做',
    tags: [...new Set(wrongQs.map(q => q.tag))].filter(Boolean),
    questions: wrongQs.map(q => ({ ...q, userAnswer: null }))
  })
  router.push({ name: 'Quiz', query: { id: tempQuiz.id } })
}
</script>

<style scoped>
.result-page { padding-top: 80px; }
.result-stats { display: flex; align-items: center; justify-content: center; padding: 24px 32px; margin-bottom: 24px; gap: 0; }
.result-stat-item { display: flex; flex-direction: column; align-items: center; padding: 0 32px; }
.result-stat-num { font-size: 28px; font-weight: 700; line-height: 1.2; }
.result-stat-label { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }
.result-stat-divider { width: 1px; height: 40px; background: rgba(0,0,0,0.08); }
.result-layout { display: grid; grid-template-columns: 1fr 220px; gap: 20px; align-items: start; }
.empty-card { padding: 48px 32px; display: flex; flex-direction: column; align-items: center; gap: 10px; color: var(--text-secondary); font-size: 14px; }
.result-list { display: flex; flex-direction: column; gap: 14px; }
.result-item { padding: 20px 24px; }
.ri-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.ri-num { font-size: 13px; font-weight: 500; color: var(--text); }
.ri-tag { font-size: 12px; padding: 2px 8px; border-radius: 5px; background: rgba(61,106,156,0.08); color: var(--primary); }
.ri-badge { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; font-size: 12px; font-weight: 500; padding: 3px 10px; border-radius: 6px; }
.badge-correct { background: rgba(74,150,110,0.10); color: #4a966e; }
.badge-wrong { background: rgba(190,90,90,0.10); color: #be5a5a; }
.ri-question { font-size: 15px; line-height: 1.65; color: var(--text); margin-bottom: 14px; }
.ri-correct-info { font-size: 13px; color: var(--text-secondary); }
.ri-answer-label { margin-right: 4px; }
.ri-answer-value { font-weight: 500; color: var(--text); }
.ri-options { display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px; }
.ri-opt { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 8px; font-size: 14px; border: 1.5px solid transparent; background: rgba(0,0,0,0.02); }
.ri-opt.opt-right { border-color: rgba(74,150,110,0.3); background: rgba(74,150,110,0.06); }
.ri-opt.opt-wrong { border-color: rgba(190,90,90,0.3); background: rgba(190,90,90,0.06); }
.ri-opt-letter { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 5px; font-size: 12px; font-weight: 600; flex-shrink: 0; background: rgba(0,0,0,0.06); }
.opt-right .ri-opt-letter { background: rgba(74,150,110,0.15); color: #4a966e; }
.opt-wrong .ri-opt-letter { background: rgba(190,90,90,0.15); color: #be5a5a; }
.ri-opt-text { flex: 1; }
.ri-opt-icon { flex-shrink: 0; }
.ri-judgment { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.ri-judge-opt { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: 8px; font-size: 14px; border: 1.5px solid transparent; background: rgba(0,0,0,0.02); }
.ri-judge-opt.opt-right { border-color: rgba(74,150,110,0.3); background: rgba(74,150,110,0.06); color: #4a966e; }
.ri-judge-opt.opt-wrong { border-color: rgba(190,90,90,0.3); background: rgba(190,90,90,0.06); color: #be5a5a; }
.ri-sep { height: 1px; background: rgba(0,0,0,0.06); margin-bottom: 14px; }
.ri-explanation { background: rgba(0,0,0,0.02); border-radius: 8px; padding: 14px; }
.ri-expl-label { font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; }
.ri-expl-text { font-size: 14px; line-height: 1.6; color: var(--text); }
.result-sidebar-card { padding: 16px; margin-bottom: 12px; }
.result-actions { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.sheet-title { font-size: 14px; font-weight: 500; color: var(--text); margin-bottom: 12px; }
.answer-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 6px; }
.ag-sm { grid-template-columns: repeat(6,1fr); }
.ag-xs { grid-template-columns: repeat(7,1fr); }
.answer-cell { width: 100%; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; font-size: 12px; border-radius: 6px; background: rgba(0,0,0,0.03); color: var(--text-secondary); cursor: pointer; transition: all 0.15s; border: 1.5px solid transparent; }
.answer-cell:hover { opacity: 0.8; }
.cell-correct { background: rgba(74,150,110,0.15); color: #4a966e; font-weight: 500; }
.cell-wrong { background: rgba(190,90,90,0.15); color: #be5a5a; font-weight: 500; }
.sheet-legend { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(0,0,0,0.06); }
.legend-item { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--text-secondary); }
.legend-dot { width: 8px; height: 8px; border-radius: 3px; }
.dot-correct { background: #4a966e; }
.dot-wrong { background: #be5a5a; }
.result-note { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #94a3b8; justify-content: center; margin-top: 2px; }
</style>