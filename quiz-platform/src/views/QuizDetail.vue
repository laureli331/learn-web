<template>
  <div class="page-container quiz-detail-page">
    <!-- Back button -->
    <button class="btn btn-text back-btn" @click="$router.push('/')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="15 18 9 12 15 6" />
      </svg>
      返回
    </button>

    <!-- Quiz not found -->
    <div v-if="!quiz" class="glass-card empty-card">
      <span>题库不存在或已被删除</span>
    </div>

    <template v-else>
      <!-- ── Header ────────────────────────────── -->
      <div class="glass-card detail-header">
        <div class="detail-header-top">
          <div class="detail-header-left">
            <div class="detail-name">{{ quiz.name }}</div>
            <div class="detail-meta">
              <span>{{ quiz.questions.length }} 题</span>
              <span v-if="quiz.sourceName"> | {{ quiz.sourceName }}</span>
              <span> | 创建于 {{ quiz.createdAt }}</span>
            </div>
          </div>
          <div class="detail-header-actions">
            <button class="btn btn-outline btn-sm" @click="openEditModal">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              编辑
            </button>
            <button class="btn btn-success btn-sm" @click="openAddQuestion">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              添加题目
            </button>
            <button class="btn btn-outline btn-sm" @click="handleClearAll">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              清空
            </button>
          </div>
        </div>
        <div v-if="quiz.tags && quiz.tags.length" class="detail-tags">
          <span v-for="tag in quiz.tags" :key="tag" class="tag-chip">{{ tag }}</span>
        </div>
      </div>

      <!-- ── Batch actions bar ──────────────────── -->
      <div v-if="selectedIds.size > 0" class="glass-card batch-bar">
        <span class="batch-count">已选 {{ selectedIds.size }} 题</span>
        <button class="btn btn-danger btn-sm" @click="batchDelete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          删除选中
        </button>
        <button class="btn btn-text btn-sm" @click="clearSelection">取消选择</button>
      </div>

      <!-- ── Question list ──────────────────────── -->
      <div class="question-list">
        <div
          v-for="(q, idx) in quiz.questions"
          :key="q.id"
          :class="['glass-card question-item', { expanded: expandedId === q.id }]"
        >
          <!-- Collapsed header -->
          <div class="question-item-header" @click="toggleExpand(q.id)">
            <label class="question-check" @click.stop>
              <input type="checkbox" :checked="selectedIds.has(q.id)" @change="toggleSelect(q.id)" />
            </label>
            <span class="question-index">{{ idx + 1 }}</span>
            <span class="question-preview">{{ truncate(q.question, 60) }}</span>
            <span :class="['q-badge', q.type === 'choice' ? 'badge-choice' : 'badge-judgment']">
              {{ q.type === 'choice' ? '选择' : '判断' }}
            </span>
            <span v-if="q.tag" class="q-tag-sm">{{ q.tag }}</span>
            <div class="q-row-actions" @click.stop>
              <button class="btn-icon-sm" title="编辑" @click="startEditQuestion(q)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button class="btn-icon-sm btn-icon-danger" title="删除" @click="confirmDeleteOne(q)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Expanded: full content (view or edit) -->
          <div v-if="expandedId === q.id" class="question-detail-body">
            <div class="qd-divider"></div>

            <!-- View mode -->
            <div v-if="editingQId !== q.id" class="qd-view">
              <div class="qd-question-text">{{ q.question }}</div>
              <div v-if="q.type === 'choice'" class="qd-options">
                <div v-for="(opt, oi) in q.options" :key="oi" :class="['qd-opt', { 'qd-opt-correct': oi === q.answer }]">
                  <span class="qd-opt-letter">{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                  <span class="qd-opt-text">{{ opt }}</span>
                  <svg v-if="oi === q.answer" class="qd-opt-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </div>
              <div v-else class="qd-judgment">
                <span :class="['qd-judge-item', { 'qd-judge-correct': q.answer === 0 }]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  正确
                </span>
                <span :class="['qd-judge-item', { 'qd-judge-correct': q.answer === 1 }]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                  错误
                </span>
              </div>
              <div v-if="q.explanation" class="qd-explanation">
                <span class="qd-expl-label">解析</span>
                <p class="qd-expl-text">{{ q.explanation }}</p>
              </div>
              <div class="qd-tag-row">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
                <span>{{ q.tag || '未分类' }}</span>
              </div>
              <button class="btn btn-text btn-sm qd-edit-btn" @click.stop="startEditQuestion(q)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                编辑本题
              </button>
            </div>

            <!-- Edit mode -->
            <div v-else class="qd-edit">
              <div class="ef-field">
                <label class="ef-label">题目类型</label>
                <div class="ef-type-group">
                  <label class="ef-type-radio">
                    <input type="radio" v-model="editForm.type" value="choice" />
                    <span>选择题</span>
                  </label>
                  <label class="ef-type-radio">
                    <input type="radio" v-model="editForm.type" value="judgment" />
                    <span>判断题</span>
                  </label>
                </div>
              </div>
              <div class="ef-field">
                <label class="ef-label">题目文本</label>
                <textarea v-model="editForm.question" class="ef-input ef-textarea" rows="3"></textarea>
              </div>
              <div v-if="editForm.type === 'choice'" class="ef-field">
                <label class="ef-label">选项</label>
                <div v-for="(_, oi) in 4" :key="oi" class="ef-option-row">
                  <span class="ef-opt-letter">{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                  <input v-model="editForm.options[oi]" class="ef-input" :placeholder="'选项 ' + ['A','B','C','D'][oi]" />
                  <label class="ef-answer-radio" title="设为正确答案">
                    <input type="radio" name="edit-answer" :value="oi" v-model="editForm.answer" />
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </label>
                </div>
              </div>
              <div v-if="editForm.type === 'judgment'" class="ef-field">
                <label class="ef-label">正确答案</label>
                <div class="ef-judge-group">
                  <label :class="['ef-judge-btn', { active: editForm.answer === 0 }]">
                    <input type="radio" name="edit-judge" :value="0" v-model="editForm.answer" />
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    正确
                  </label>
                  <label :class="['ef-judge-btn', { active: editForm.answer === 1 }]">
                    <input type="radio" name="edit-judge" :value="1" v-model="editForm.answer" />
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                    错误
                  </label>
                </div>
              </div>
              <div class="ef-field">
                <label class="ef-label">解析</label>
                <textarea v-model="editForm.explanation" class="ef-input ef-textarea" rows="2"></textarea>
              </div>
              <div class="ef-field">
                <label class="ef-label">知识点标签</label>
                <input v-model="editForm.tag" class="ef-input" placeholder="如：变量、函数..." />
              </div>
              <div class="ef-actions">
                <button class="btn btn-primary btn-sm" @click="saveEditQuestion">保存</button>
                <button class="btn btn-text btn-sm" @click="cancelEditQuestion">取消</button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="quiz.questions.length === 0" class="glass-card empty-card">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
          <span>题库暂无题目，点击上方"添加题目"开始创建</span>
        </div>
      </div>

      <!-- ══════════ Edit Quiz Modal ══════════════ -->
      <div v-if="editModalOpen" class="modal-overlay" @click.self="editModalOpen = false">
        <div class="glass-card modal-card">
          <div class="modal-header">
            <span class="modal-title">编辑题库</span>
            <button class="btn-icon-sm" @click="editModalOpen = false">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="ef-field">
              <label class="ef-label">题库名称</label>
              <input v-model="editQuizForm.name" class="ef-input" />
            </div>
            <div class="ef-field">
              <label class="ef-label">知识点标签</label>
              <div class="tag-editor">
                <span v-for="(t, ti) in editQuizForm.tags" :key="ti" class="tag-chip tag-chip-removable">
                  {{ t }}
                  <button class="tag-remove" @click="removeTag(ti)">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </span>
                <input
                  v-model="newTagText"
                  class="tag-input"
                  placeholder="输入标签后按回车添加"
                  @keydown.enter.prevent="addTag"
                  @keydown.="handleTagKeydown"
                />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" @click="saveEditQuiz">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              保存
            </button>
            <button class="btn btn-text" @click="editModalOpen = false">取消</button>
          </div>
        </div>
      </div>

      <!-- ══════════ Add Question Modal ═══════════ -->
      <div v-if="addModalOpen" class="modal-overlay" @click.self="addModalOpen = false">
        <div class="glass-card modal-card">
          <div class="modal-header">
            <span class="modal-title">添加题目</span>
            <button class="btn-icon-sm" @click="addModalOpen = false">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="ef-field">
              <label class="ef-label">题目类型</label>
              <div class="ef-type-group">
                <label class="ef-type-radio">
                  <input type="radio" v-model="addForm.type" value="choice" />
                  <span>选择题</span>
                </label>
                <label class="ef-type-radio">
                  <input type="radio" v-model="addForm.type" value="judgment" />
                  <span>判断题</span>
                </label>
              </div>
            </div>
            <div class="ef-field">
              <label class="ef-label">题目文本</label>
              <textarea v-model="addForm.question" class="ef-input ef-textarea" rows="3" placeholder="输入题目内容..."></textarea>
            </div>
            <div v-if="addForm.type === 'choice'" class="ef-field">
              <label class="ef-label">选项</label>
              <div v-for="(_, oi) in 4" :key="oi" class="ef-option-row">
                <span class="ef-opt-letter">{{ ['A', 'B', 'C', 'D'][oi] }}</span>
                <input v-model="addForm.options[oi]" class="ef-input" :placeholder="'选项 ' + ['A','B','C','D'][oi]" />
                <label class="ef-answer-radio" title="设为正确答案">
                  <input type="radio" name="add-answer" :value="oi" v-model="addForm.answer" />
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </label>
              </div>
            </div>
            <div v-if="addForm.type === 'judgment'" class="ef-field">
              <label class="ef-label">正确答案</label>
              <div class="ef-judge-group">
                <label :class="['ef-judge-btn', { active: addForm.answer === 0 }]">
                  <input type="radio" name="add-judge" :value="0" v-model="addForm.answer" />
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  正确
                </label>
                <label :class="['ef-judge-btn', { active: addForm.answer === 1 }]">
                  <input type="radio" name="add-judge" :value="1" v-model="addForm.answer" />
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                  错误
                </label>
              </div>
            </div>
            <div class="ef-field">
              <label class="ef-label">解析</label>
              <textarea v-model="addForm.explanation" class="ef-input ef-textarea" rows="2" placeholder="可选：输入题目解析..."></textarea>
            </div>
            <div class="ef-field">
              <label class="ef-label">知识点标签</label>
              <input v-model="addForm.tag" class="ef-input" placeholder="如：变量、函数..." />
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" :disabled="!addForm.question.trim()" @click="saveAddQuestion">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              添加
            </button>
            <button class="btn btn-text" @click="addModalOpen = false">取消</button>
          </div>
        </div>
      </div>

      <!-- ══════════ Delete Confirm Modal ═════════ -->
      <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
        <div class="glass-card modal-card modal-card-sm">
          <div class="modal-header">
            <span class="modal-title">确认删除</span>
          </div>
          <div class="modal-body">
            <p class="confirm-text">{{ deleteTarget.message }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-danger" @click="executeDelete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              删除
            </button>
            <button class="btn btn-text" @click="deleteTarget = null">取消</button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { inject, ref, computed, watch, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const store = inject('quizStore')
const route = useRoute()
const router = useRouter()

const quizId = computed(() => route.params.id)
const quiz = computed(() => store.getQuizById(quizId.value))

// ── Expand / collapse ────────────────────────────────────
const expandedId = ref(null)
function toggleExpand (id) {
  expandedId.value = expandedId.value === id ? null : id
  if (editingQId.value && editingQId.value !== id) editingQId.value = null
}

// ── Batch selection ──────────────────────────────────────
const selectedIds = ref(new Set())
function toggleSelect (id) {
  const s = new Set(selectedIds.value)
  if (s.has(id)) s.delete(id); else s.add(id)
  selectedIds.value = s
}
function clearSelection () { selectedIds.value = new Set() }

// ── Edit Quiz Modal ─────────────────────────────────────
const editModalOpen = ref(false)
const editQuizForm = reactive({ name: '', tags: [] })
const newTagText = ref('')

function openEditModal () {
  if (!quiz.value) return
  editQuizForm.name = quiz.value.name
  editQuizForm.tags = [...quiz.value.tags]
  newTagText.value = ''
  editModalOpen.value = true
}

function addTag () {
  const t = newTagText.value.trim()
  if (t && !editQuizForm.tags.includes(t)) {
    editQuizForm.tags.push(t)
  }
  newTagText.value = ''
}

function handleTagKeydown (e) {
  if (e.key === 'Enter') {
    e.preventDefault()
    addTag()
  }
}

function removeTag (idx) {
  editQuizForm.tags.splice(idx, 1)
}

function saveEditQuiz () {
  if (!quiz.value) return
  store.updateQuiz(quiz.value.id, {
    name: editQuizForm.name,
    tags: editQuizForm.tags
  })
  editModalOpen.value = false
}

// ── Delete confirmation ──────────────────────────────────
const deleteTarget = ref(null)

function confirmDeleteOne (q) {
  deleteTarget.value = {
    type: 'one',
    questionId: q.id,
    message: '确定要删除该题吗？此操作不可撤销。'
  }
}

function batchDelete () {
  const count = selectedIds.value.size
  deleteTarget.value = {
    type: 'batch',
    count,
    message: '确定要删除选中的 ' + count + ' 道题目吗？此操作不可撤销。'
  }
}

function handleClearAll () {
  if (!quiz.value) return
  deleteTarget.value = {
    type: 'clearAll',
    message: '确定要清空题库"' + quiz.value.name + '"中的所有 ' + quiz.value.questions.length + ' 道题目吗？此操作不可撤销。'
  }
}

function executeDelete () {
  if (!deleteTarget.value) return
  const t = deleteTarget.value

  if (!quiz.value) { deleteTarget.value = null; return }

  if (t.type === 'one') {
    store.deleteQuestion(quiz.value.id, t.questionId)
    if (expandedId.value === t.questionId) expandedId.value = null
  } else if (t.type === 'batch') {
    const ids = [...selectedIds.value]
    for (const id of ids) {
      store.deleteQuestion(quiz.value.id, id)
    }
    clearSelection()
  } else if (t.type === 'clearAll') {
    const ids = quiz.value.questions.map(q => q.id)
    for (const id of ids) {
      store.deleteQuestion(quiz.value.id, id)
    }
  }

  deleteTarget.value = null
}

// ── Edit question inline ────────────────────────────────
const editingQId = ref(null)
const editForm = reactive({
  type: 'choice',
  question: '',
  options: ['', '', '', ''],
  answer: 0,
  explanation: '',
  tag: ''
})

function startEditQuestion (q) {
  editingQId.value = q.id
  expandedId.value = q.id
  editForm.type = q.type
  editForm.question = q.question
  editForm.options = [...(q.options || ['', '', '', ''])]
  editForm.answer = q.answer
  editForm.explanation = q.explanation || ''
  editForm.tag = q.tag || ''
}

function saveEditQuestion () {
  if (!quiz.value || !editingQId.value) return
  const data = {
    type: editForm.type,
    question: editForm.question,
    options: editForm.type === 'choice' ? [...editForm.options] : ['正确', '错误'],
    answer: editForm.answer,
    explanation: editForm.explanation,
    tag: editForm.tag
  }
  store.updateQuestion(quiz.value.id, editingQId.value, data)
  editingQId.value = null
}

function cancelEditQuestion () {
  editingQId.value = null
}

// ── Add question modal ──────────────────────────────────
const addModalOpen = ref(false)
const addForm = reactive({
  type: 'choice',
  question: '',
  options: ['', '', '', ''],
  answer: 0,
  explanation: '',
  tag: ''
})

function resetAddForm () {
  addForm.type = 'choice'
  addForm.question = ''
  addForm.options = ['', '', '', '']
  addForm.answer = 0
  addForm.explanation = ''
  addForm.tag = ''
}

function openAddQuestion () {
  resetAddForm()
  addModalOpen.value = true
}

function saveAddQuestion () {
  if (!quiz.value || !addForm.question.trim()) return
  store.addQuestion(quiz.value.id, {
    type: addForm.type,
    question: addForm.question,
    options: addForm.type === 'choice' ? [...addForm.options] : ['正确', '错误'],
    answer: addForm.answer,
    explanation: addForm.explanation,
    tag: addForm.tag
  })
  addModalOpen.value = false
}

// ── Helpers ──────────────────────────────────────────────
function truncate (text, max) {
  if (!text) return ''
  return text.length > max ? text.slice(0, max) + '...' : text
}
</script>

<style scoped>
.quiz-detail-page { padding-top: 80px; }
.back-btn { margin-bottom: 16px; color: var(--primary); padding: 0; font-size: 14px; }
.back-btn:hover { opacity: 0.7; }

.empty-card { padding: 48px 32px; display: flex; flex-direction: column; align-items: center; gap: 12px; color: var(--text-secondary); font-size: 14px; }

/* ── Header ────────────────────────── */
.detail-header { padding: 20px 24px; margin-bottom: 16px; }
.detail-header-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.detail-header-left { min-width: 0; }
.detail-name { font-size: 20px; font-weight: 600; color: var(--text); margin-bottom: 6px; }
.detail-meta { font-size: 13px; color: var(--text-secondary); }
.detail-header-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.detail-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 14px; }
.tag-chip { font-size: 12px; padding: 4px 12px; border-radius: 6px; background: rgba(61, 106, 156, 0.08); color: var(--primary); }

.btn-sm { padding: 6px 14px; font-size: 13px; }
.btn-text { background: transparent; border: none; color: var(--primary); cursor: pointer; font-family: inherit; }

/* ── Batch bar ─────────────────────── */
.batch-bar { padding: 12px 20px; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; }
.batch-count { font-size: 13px; color: var(--text); font-weight: 500; }

/* ── Question list ─────────────────── */
.question-list { display: flex; flex-direction: column; gap: 10px; }
.question-item { overflow: hidden; transition: all 0.15s; }
.question-item.expanded { background: rgba(255,255,255,0.65); }

.question-item-header { display: flex; align-items: center; gap: 10px; padding: 14px 18px; cursor: pointer; user-select: none; }
.question-check { display: flex; align-items: center; }
.question-check input { width: 15px; height: 15px; accent-color: var(--primary); cursor: pointer; }
.question-index { font-size: 12px; font-weight: 600; color: var(--text-secondary); min-width: 24px; }
.question-preview { flex: 1; font-size: 14px; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }

.q-badge { flex-shrink: 0; font-size: 11px; padding: 2px 8px; border-radius: 5px; font-weight: 500; }
.badge-choice { background: rgba(61,106,156,0.08); color: var(--primary); }
.badge-judgment { background: rgba(74,150,110,0.08); color: var(--success); }
.q-tag-sm { flex-shrink: 0; font-size: 11px; padding: 2px 8px; border-radius: 5px; background: rgba(0,0,0,0.04); color: var(--text-secondary); }

.q-row-actions { display: flex; gap: 4px; flex-shrink: 0; }
.btn-icon-sm { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: none; border-radius: 6px; background: transparent; color: var(--text-secondary); cursor: pointer; transition: all 0.15s; }
.btn-icon-sm:hover { background: rgba(0,0,0,0.04); color: var(--text); }
.btn-icon-danger:hover { background: rgba(190,90,90,0.08); color: var(--danger); }

/* ── Question detail body ──────────── */
.question-detail-body { padding: 0 18px 18px 18px; }
.qd-divider { height: 1px; background: rgba(0,0,0,0.06); margin-bottom: 16px; }

.qd-view { }
.qd-question-text { font-size: 15px; line-height: 1.7; color: var(--text); margin-bottom: 14px; }
.qd-options { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.qd-opt { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 8px; border: 1.5px solid rgba(0,0,0,0.05); background: rgba(255,255,255,0.3); font-size: 14px; }
.qd-opt-correct { border-color: rgba(74,150,110,0.25); background: rgba(74,150,110,0.04); }
.qd-opt-letter { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 5px; font-size: 12px; font-weight: 600; background: rgba(0,0,0,0.04); flex-shrink: 0; }
.qd-opt-correct .qd-opt-letter { background: rgba(74,150,110,0.12); color: var(--success); }
.qd-opt-text { flex: 1; }
.qd-opt-check { flex-shrink: 0; }
.qd-judgment { display: flex; gap: 10px; margin-bottom: 14px; }
.qd-judge-item { display: flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 8px; font-size: 14px; border: 1.5px solid rgba(0,0,0,0.05); background: rgba(255,255,255,0.3); }
.qd-judge-correct { border-color: rgba(74,150,110,0.25); background: rgba(74,150,110,0.04); color: var(--success); }
.qd-explanation { background: rgba(0,0,0,0.02); border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; }
.qd-expl-label { font-size: 12px; font-weight: 500; color: var(--text-secondary); display: block; margin-bottom: 4px; }
.qd-expl-text { font-size: 14px; line-height: 1.6; color: var(--text); }
.qd-tag-row { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--text-secondary); }
.qd-edit-btn { margin-top: 10px; font-size: 13px; padding: 4px 10px; }

/* ── Edit form ─────────────────────── */
.ef-field { margin-bottom: 14px; }
.ef-label { display: block; font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px; }
.ef-input { width: 100%; padding: 8px 12px; border: 1.5px solid rgba(148,163,184,0.3); border-radius: 8px; background: rgba(255,255,255,0.5); font-family: inherit; font-size: 14px; color: var(--text); outline: none; transition: border-color 0.2s; }
.ef-input:focus { border-color: var(--primary); }
.ef-textarea { resize: vertical; min-height: 60px; line-height: 1.5; }
.ef-type-group { display: flex; gap: 16px; }
.ef-type-radio { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--text); cursor: pointer; }
.ef-type-radio input { accent-color: var(--primary); }
.ef-option-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.ef-opt-letter { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 5px; font-size: 12px; font-weight: 600; background: rgba(61,106,156,0.08); color: var(--primary); flex-shrink: 0; }
.ef-answer-radio { display: flex; align-items: center; cursor: pointer; color: var(--text-secondary); }
.ef-answer-radio input { display: none; }
.ef-answer-radio:has(input:checked) { color: var(--success); }
.ef-judge-group { display: flex; gap: 10px; }
.ef-judge-btn { display: flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 8px; border: 1.5px solid rgba(148,163,184,0.3); background: rgba(255,255,255,0.3); font-size: 14px; cursor: pointer; transition: all 0.15s; }
.ef-judge-btn.active { border-color: var(--success); background: rgba(74,150,110,0.06); color: var(--success); }
.ef-judge-btn input { display: none; }
.ef-actions { display: flex; gap: 8px; margin-top: 6px; }

/* ── Tag editor ────────────────────── */
.tag-editor { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; border: 1.5px solid rgba(148,163,184,0.3); border-radius: 8px; background: rgba(255,255,255,0.5); min-height: 40px; align-items: center; }
.tag-chip-removable { display: inline-flex; align-items: center; gap: 4px; }
.tag-remove { display: flex; align-items: center; background: none; border: none; cursor: pointer; color: inherit; opacity: 0.6; padding: 0; }
.tag-remove:hover { opacity: 1; }
.tag-input { border: none; outline: none; background: transparent; font-family: inherit; font-size: 13px; color: var(--text); min-width: 120px; flex: 1; padding: 4px 0; }

/* ── Modal overlay ──────────────────── */
.modal-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; padding: 20px; }
.modal-card { width: 540px; max-width: 100%; max-height: 85vh; display: flex; flex-direction: column; }
.modal-card-sm { width: 420px; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px 0; }
.modal-title { font-size: 16px; font-weight: 600; color: var(--text); }
.modal-body { padding: 16px 22px 10px; overflow-y: auto; flex: 1; }
.modal-footer { display: flex; gap: 10px; padding: 12px 22px 18px; justify-content: flex-end; }

.confirm-text { font-size: 14px; color: var(--text); line-height: 1.6; }
</style>
*** End of File
