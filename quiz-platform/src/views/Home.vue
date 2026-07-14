<template>
  <div class="page-container home-page">
    <!-- Stats Row -->
    <div class="stats-row">
      <div class="glass-card stat-card">
        <div class="stat-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3d6a9c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ stats.quizCount }}</div>
          <div class="stat-label">题库</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3d6a9c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ stats.totalQuestions }}</div>
          <div class="stat-label">总题数</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-icon" style="background: rgba(190,90,90,0.08);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#be5a5a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ stats.wrongCount }}</div>
          <div class="stat-label">错题</div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-icon" style="background: rgba(74,150,110,0.08);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ stats.accuracy }}%</div>
          <div class="stat-label">正确率</div>
        </div>
      </div>
    </div>
    <!-- Two-column layout -->
    <div class="content-row">
      <!-- LEFT: Quiz List -->
      <div class="col-main">
        <div class="section-title">题库列表</div>
        <div v-if="quizzes.length === 0" class="glass-card empty-card">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span>暂无题库，请在右侧生成新题库</span>
        </div>
        <div v-else class="quiz-list">
          <div v-for="q in quizzes" :key="q.id" class="glass-card quiz-card" @click="gd(q.id)">
            <div class="quiz-card-header">
              <span class="quiz-name">{{ q.name }}</span>
              <span class="quiz-meta">{{ q.questions.length }} 题</span>
            </div>
            <div class="quiz-card-tags">
              <span v-for="t in q.tags" :key="t" class="tag-chip">{{ t }}</span>
            </div>
            <div class="quiz-card-actions" @click.stop>
              <button class="home-btn-icon" title="开始刷题" @click="gq(q.id)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>
              </button>
              <button class="home-btn-icon" title="查看详情" @click="gd(q.id)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
              </button>
            </div>
          </div>
        </div>
        <!-- Recent Practice -->
        <div v-if="recentQuizzes.length > 0" class="recent-section">
          <div class="section-title" style="margin-top:24px;">最近练习</div>
          <div class="recent-list">
            <div v-for="rq in recentQuizzes" :key="rq.id" class="glass-card recent-item" @click="gq(rq.id)">
              <div class="recent-name">{{ rq.name }}</div>
              <div class="recent-meta">{{ rq.questions.length }} 题</div>
            </div>
          </div>
        </div>
      </div>
      <!-- RIGHT: Generate Section -->
      <div class="col-side">
        <div class="glass-card generate-section">
          <div class="generate-heading">生成新题库</div>
          <!-- Mode Tabs -->
          <div class="mode-tabs">
            <button :class="['mode-tab', { active: im === 'file' }]" @click="im = 'file'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
              上传文件
            </button>
            <button :class="['mode-tab', { active: im === 'text' }]" @click="im = 'text'">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              搜索内容
            </button>
          </div>
          <!-- File Upload -->
          <div v-if="im === 'file'" class="upload-area">
            <div :class="['upload-zone', { 'has-file': !!sf, 'drag-over': dv }]" @dragover.prevent="dv = true" @dragleave="dv = false" @drop.prevent="od" @click="f?.click()">
              <svg v-if="!sf" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
              <div v-if="!sf" class="upload-text">拖拽文件到此处，或点击选择文件</div>
              <div v-if="!sf" class="upload-hint">支持 PDF / DOCX / TXT / MD / 图片</div>
              <div v-if="sf" class="upload-text">{{ sf.name }}</div>
              <input ref="f" type="file" accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg,.gif,.bmp,.webp" style="display:none" @change="ofs" />
            </div>
          </div>
          <!-- Text Input -->
          <div v-else class="text-input-area">
            <div class="text-actions">
              <button :class="['mode-tab', { active: st === 'url' }]" @click="st = 'url'" style="padding:6px 14px;border:none;border-radius:8px;font-family:inherit;font-size:13px;background:rgba(255,255,255,0.35);cursor:pointer;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px;"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                粘贴链接
              </button>
              <button :class="['mode-tab', { active: st === 'search' }]" @click="st = 'search'" style="padding:6px 14px;border:none;border-radius:8px;font-family:inherit;font-size:13px;background:rgba(255,255,255,0.35);cursor:pointer;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px;"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                搜索内容
              </button>
            </div>
            <input v-model="stext" class="text-input" :placeholder="st === 'url' ? '输入网页链接...' : '输入搜索关键词...'" @keydown.enter="st === 'url' ? hfu() : hs()" />
            <div v-if="st === 'url' && iu && stext.trim()" class="text-actions">
              <button class="btn btn-outline btn-sm" :disabled="cl" @click="hfu">获取内容</button>
            </div>
            <div v-if="st === 'search' && stext.trim()" class="text-actions">
              <button class="btn btn-outline btn-sm" :disabled="cl" @click="hs">搜索</button>
            </div>
            <div v-if="cl" class="loading-text">{{ cp }}</div>
            <div v-if="fe" class="result-msg result-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
              {{ fe }}
            </div>
            <!-- Search Results -->
            <div v-if="sr.length > 0" class="search-results">
              <div v-for="(r, i) in sr" :key="i" :class="['search-result-item', { active: ssi === i }]" @click="ssr(i)">
                <div class="search-result-title">{{ r.title }}</div>
                <div class="search-result-snippet">{{ r.snippet }}</div>
              </div>
            </div>
            <div v-if="ssi >= 0" class="text-actions">
              <button class="btn btn-primary btn-sm" @click="usr">使用该结果</button>
            </div>
            <div v-if="fc" class="content-preview">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4a966e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><polyline points="20 6 9 17 4 12" /></svg>
              <span style="font-size:13px;color:#3a3a3a;">内容获取成功</span>
            </div>
          </div>
          <!-- Config: Count + types + API Key -->
          <div class="config-row">
            <div class="config-group">
              <span class="config-label">题数</span>
              <div class="count-btn-group">
                <button :class="['count-btn', { active: qc === 5 }]" @click="qc = 5">5</button>
                <button :class="['count-btn', { active: qc === 10 }]" @click="qc = 10">10</button>
                <button :class="['count-btn', { active: qc === 20 }]" @click="qc = 20">20</button>
                <button :class="['count-btn', { active: qc === 50 }]" @click="qc = 50">50</button>
                <button :class="['count-btn', { active: qc === 'custom' }]" @click="cc">自定义</button>
                <button :class="['count-btn', { active: qc === 0 }]" @click="qc = 0">全部</button>
              </div>
              <div v-if="qc === 'custom'" class="custom-count-wrap">
                <input v-model.number="ccv" class="custom-count-input" type="number" min="1" max="200" @change="ccc" />
              </div>
            </div>
            <div class="config-group">
              <label class="config-checkbox"><input type="checkbox" v-model="ic" />选择题</label>
              <label class="config-checkbox"><input type="checkbox" v-model="ij" />判断题</label>
            </div>
          </div>
          <!-- API Key inline row -->
          <div class="config-row" style="justify-content:flex-end;margin-bottom:16px;">
            <div class="api-key-group">
              <input v-model="ak" class="api-key-inline" type="password" placeholder="DeepSeek API Key" />
              <button v-if="!aks" class="btn btn-outline btn-sm" @click="oab" style="margin-left:6px;">保存</button>
              <span v-else style="font-size:12px;color:#4a966e;">已保存</span>
            </div>
          </div>
          <!-- Generate Button -->
          <button class="btn btn-primary generate-btn" :disabled="!cg || g || (!ic && !ij)" @click="hg">
            <svg v-if="g" class="spinner" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" /></svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
            {{ g ? '生成中...' : '生成题库' }}
          </button>
          <!-- Progress -->
          <div v-if="g" class="progress-area">
            <div class="progress-bar"><div class="progress-bar-fill" :style="{ width: pp + '%' }"></div></div>
          </div>
          <!-- Error -->
          <div v-if="er" class="result-msg result-error">{{ er }}</div>
          <!-- Save Options -->
          <div v-if="gr" class="save-actions">
            <div class="result-msg result-success">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              共生成 {{ gr.questions.length }} 道题目
            </div>
            <div class="save-row">
              <label class="config-label">保存到</label>
              <select v-model="sav" class="save-select">
                <option :value="null">新建题库</option>
                <option v-for="q in quizzes" :key="q.id" :value="q.id">{{ q.name }}</option>
              </select>
            </div>
            <div v-if="sav === null" class="save-name-row">
              <input v-model="nqn" class="text-input" placeholder="题库名称（可选）" />
            </div>
            <div class="save-btns">
              <button class="btn btn-success" @click="hsv">保存题库</button>
              <button class="btn btn-text" @click="sr0">取消</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { inject, ref, computed, watch, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { generateQuestions, saveApiKey, getApiKey, fetchUrlContent, searchContent } from '../services/api.js'
import { parseFile } from '../services/fileParser.js'
const store = inject('quizStore')
const router = useRouter()
const stats = store.getQuizStats()
const quizzes = store.getQuizzes()
const recentQuizzes = computed(() => store.getRecentQuizzes(5))
const f = ref(null), sf = ref(null), dv = ref(false)
const im = ref('file'), st = ref('url'), stext = ref('')
const cl = ref(false), cp = ref(''), fc = ref(''), sr = ref([]), ssi = ref(-1), fe = ref('')
const qc = ref(10), ccv = ref(50)
const ic = ref(true), ij = ref(true)
const ak = ref(getApiKey()), aks = ref(!!getApiKey())
const g = ref(false), pp = ref(0), er = ref(''), gr = ref(null), sav = ref(null), nqn = ref(''), sqi = ref(null)
const heq = ref(null), hef = reactive({ name: '', tags: [] }), hnt = ref(''), hdt = ref(null)
function ofs(e) { const file = e.target.files?.[0]; if (file) sf.value = file }
function od(e) { dv.value = false; const file = e.dataTransfer?.files?.[0]; if (file) sf.value = file }
function oab() { if (ak.value) { saveApiKey(ak.value); aks.value = true } }
function cc() { qc.value = 'custom' }
function ccc() { const v = parseInt(ccv.value, 10); if (v > 0) qc.value = v; else ccv.value = 50 }
function gd(id) { router.push({ name: 'QuizDetail', params: { id } }) }
function gq(id) { router.push({ name: 'Quiz', query: { id } }) }
function sr0() { gr.value = null; er.value = '' }
function ohe(q) { hef.name = q.name; hef.tags = [...(q.tags || [])]; hnt.value = ''; heq.value = q }
function aht() { const t = hnt.value.trim(); if (t && !hef.tags.includes(t)) hef.tags.push(t); hnt.value = '' }
function she() { if (!heq.value) return; store.updateQuiz(heq.value.id, { name: hef.name, tags: hef.tags }); heq.value = null }
function odc(q) { hdt.value = { id: q.id, name: q.name, count: q.questions.length } }
function ehd() { if (!hdt.value) return; store.deleteQuiz(hdt.value.id); hdt.value = null }
const iu = computed(() => { try { return ['http:', 'https:'].includes(new URL(stext.value.trim()).protocol) } catch { return false } })
const cg = computed(() => { if (im.value === 'file') return !!sf.value; if (im.value === 'text') return !!(stext.value.trim() || fc.value); return false })
watch(im, () => { er.value = ''; gr.value = null; sqi.value = null; fc.value = ''; sr.value = []; ssi.value = -1; fe.value = ''; cl.value = false; stext.value = '' })
async function hfu() { const u = stext.value.trim(); fe.value = ''; fc.value = ''; cl.value = true; cp.value = '正在连接...'; try { fc.value = await fetchUrlContent(u); cp.value = '完成' } catch (e) { fe.value = e.message || '失败' } finally { cl.value = false } }
async function hs() { const k = stext.value.trim(); fe.value = ''; sr.value = []; ssi.value = -1; cl.value = true; cp.value = '正在搜索...'; try { sr.value = await searchContent(k) } catch (e) { fe.value = e.message || '失败' } finally { cl.value = false } }
function ssr(i) { ssi.value = i }
function usr() { if (ssi.value < 0 || ssi.value >= sr.value.length) return; const r = sr.value[ssi.value]; fc.value = '标题: ' + r.title + '\n\n' + r.snippet + '\n\n来源: ' + r.url; sr.value = [] }
async function hg() { er.value = ''; gr.value = null; sqi.value = null; g.value = true; pp.value = 10; try { let text = ''; if (im.value === 'file' && sf.value) text = await parseFile(sf.value); else if (im.value === 'text') text = fc.value || stext.value.trim(); if (!text) throw new Error('无内容'); pp.value = 50; let n = qc.value; if (n === 'custom') n = parseInt(ccv.value, 10) || 50; if (n === 0) n = 999; const result = await generateQuestions(text, { count: n, includeChoice: ic.value, includeJudgment: ij.value }); pp.value = 100; gr.value = result; sav.value = null; nqn.value = result.name || '题库' } catch (e) { er.value = e.message || '失败' } finally { g.value = false } }
function hsv() { if (!gr.value) return; const result = gr.value; const name = sav.value === null ? (nqn.value || result.name) : null; const sourceName = im.value === 'file' && sf.value ? sf.value.name : stext.value.substring(0, 30); if (sav.value === null) { sqi.value = store.addQuiz({ name, source: im.value, sourceName, tags: result.tags, questions: result.questions }).id } else { const tq = store.getQuizById(sav.value); if (tq) { for (const q of result.questions) store.addQuestion(tq.id, q); sqi.value = tq.id } }; store.addUploadHistory({ fileName: sourceName, type: im.value, quizId: sqi.value }); gr.value = null }
</script>
<style scoped>
.home-page{padding-top:80px}.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px}
.stat-card{padding:20px;display:flex;align-items:center;gap:14px}.stat-icon{width:44px;height:44px;border-radius:10px;background:rgba(61,106,156,0.08);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.stat-num{font-size:22px;font-weight:700;color:#3a3a3a}.stat-label{font-size:13px;color:#7a7a7a;margin-top:2px}
.content-row{display:grid;grid-template-columns:1fr 380px;gap:20px;align-items:start}
.col-main{min-width:0}.col-side{min-width:0}
.section-title{font-size:20px;font-weight:600;margin-bottom:16px;color:var(--text)}
.quiz-list{display:flex;flex-direction:column;gap:10px}.quiz-card{padding:16px 18px;cursor:pointer;display:flex;flex-direction:column;gap:8px}
.quiz-card:hover{background:rgba(255,255,255,0.65)}.quiz-card-header{display:flex;align-items:baseline;justify-content:space-between}
.quiz-name{font-size:15px;font-weight:500;color:var(--text)}.quiz-meta{font-size:13px;color:var(--text-secondary)}
.quiz-card-tags{display:flex;gap:6px;flex-wrap:wrap}.tag-chip{font-size:12px;padding:3px 10px;border-radius:6px;background:rgba(61,106,156,0.08);color:var(--primary)}
.quiz-card-actions{display:flex;gap:6px;margin-top:4px}
.home-btn-icon{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:none;border-radius:7px;background:transparent;color:#94a3b8;cursor:pointer}
.home-btn-icon:hover{background:rgba(61,106,156,0.08);color:var(--primary)}
.empty-card{padding:48px 32px;display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--text-secondary);font-size:14px}
.recent-list{display:flex;flex-direction:column;gap:8px}.recent-item{padding:12px 16px;cursor:pointer;display:flex;align-items:center;justify-content:space-between}
.recent-item:hover{background:rgba(255,255,255,0.65)}.recent-name{font-size:14px;font-weight:500;color:var(--text)}.recent-meta{font-size:12px;color:var(--text-secondary)}
.generate-section{padding:24px}.generate-heading{font-size:16px;font-weight:600;color:var(--text);margin-bottom:16px}
.mode-tabs{display:flex;gap:0;margin-bottom:18px;background:rgba(255,255,255,0.35);border-radius:10px;padding:3px;width:fit-content}
.mode-tab{display:flex;align-items:center;gap:6px;padding:8px 18px;border:none;border-radius:8px;background:transparent;font-family:inherit;font-size:14px;color:#7a7a7a;cursor:pointer}
.mode-tab.active{background:rgba(255,255,255,0.7);color:var(--primary)}
.upload-area{margin-bottom:18px}.upload-zone{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:36px 20px;border:1.5px dashed rgba(148,163,184,0.4);border-radius:12px;background:rgba(255,255,255,0.2);cursor:pointer}
.upload-zone:hover,.upload-zone.drag-over{border-color:var(--primary);background:rgba(61,106,156,0.04)}.upload-zone.has-file{border-style:solid;border-color:rgba(61,106,156,0.3)}
.upload-text{font-size:14px;color:var(--text)}.upload-hint{font-size:12px;color:#94a3b8}
.text-input-area{margin-bottom:18px}.text-input{width:100%;padding:10px 14px;border:1.5px solid rgba(148,163,184,0.3);border-radius:10px;background:rgba(255,255,255,0.5);font-family:inherit;font-size:14px;color:var(--text);outline:none}
.text-input:focus{border-color:var(--primary)}.text-actions{display:flex;gap:8px;margin-top:8px;margin-bottom:8px}
.btn-sm{padding:6px 14px;font-size:13px}
.search-results{margin-bottom:12px;max-height:200px;overflow-y:auto}.search-result-item{padding:8px 12px;border-radius:8px;cursor:pointer}
.search-result-item:hover{background:rgba(61,106,156,0.04)}.search-result-item.active{background:rgba(61,106,156,0.08);border:1px solid var(--primary)}
.search-result-title{font-size:14px;font-weight:500;color:var(--text)}.search-result-snippet{font-size:12px;color:var(--text-secondary)}
.content-preview{padding:8px 12px;background:rgba(255,255,255,0.3);border-radius:8px;border:1px solid rgba(148,163,184,0.15);margin-top:8px}
.config-row{margin-bottom:14px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}.config-group{display:flex;align-items:center;gap:10px}
.config-label{font-size:13px;font-weight:500;color:#64748b;white-space:nowrap}
.config-checkbox{display:flex;align-items:center;gap:5px;font-size:13px;color:#475569;cursor:pointer}
.config-checkbox input[type="checkbox"]{accent-color:#3d6a9c;width:15px;height:15px}
.api-key-group{display:flex;align-items:center}.api-key-inline{width:220px;padding:6px 12px;border:1.5px solid rgba(148,163,184,0.3);border-radius:8px;background:rgba(255,255,255,0.5);font-family:inherit;font-size:13px;color:var(--text);outline:none}
.api-key-inline:focus{border-color:var(--primary)}
.count-btn-group{display:flex;gap:0;border-radius:10px;background:rgba(148,163,184,0.12);padding:3px}
.count-btn{display:inline-flex;align-items:center;gap:4px;padding:6px 14px;border:none;border-radius:6px;background:transparent;font-family:inherit;font-size:13px;color:#64748b;cursor:pointer}
.count-btn.active{background:rgba(255,255,255,0.75);color:var(--primary);font-weight:500}
.count-btn:not(.active):hover{color:var(--text)}
.custom-count-wrap{display:flex}.custom-count-input{width:86px;padding:6px 10px;border:1.5px solid rgba(148,163,184,0.3);border-radius:8px;background:rgba(255,255,255,0.6);font-size:13px;color:var(--text);outline:none}
.generate-btn{margin-top:8px;width:100%;justify-content:center}.generate-btn:disabled{opacity:0.5;cursor:not-allowed}
.progress-area{margin-top:12px}.result-msg{padding:10px 14px;border-radius:8px;font-size:14px;margin-top:12px;display:flex;align-items:center;gap:8px}
.result-error{background:rgba(190,90,90,0.08);color:#be5a5a}.result-success{background:rgba(74,150,110,0.08);color:#4a966e}
.loading-text{font-size:13px;color:var(--primary);margin:8px 0}
.save-actions{margin-top:12px}.save-row{display:flex;align-items:center;gap:10px;margin-top:12px}
.save-select{padding:6px 10px;border:1.5px solid rgba(148,163,184,0.3);border-radius:8px;background:rgba(255,255,255,0.5);font-size:13px;color:var(--text);outline:none;min-width:180px;font-family:inherit}
.save-name-row{margin-top:10px}.save-btns{display:flex;gap:8px;margin-top:10px}
.spinner{animation:spin .6s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.api-key-hint{display:flex;align-items:center;gap:5px;margin-top:12px;font-size:12px;color:#94a3b8}
</style>
