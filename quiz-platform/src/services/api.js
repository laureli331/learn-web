/**
 * DeepSeek API 客户端
 *
 * 封装调用 DeepSeek API 生成题目的功能
 */

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'
const STORAGE_KEY = 'deepseek-api-key'

export function getApiKey() {
  return localStorage.getItem(STORAGE_KEY) || ''
}

export function saveApiKey(key) {
  localStorage.setItem(STORAGE_KEY, key)
}

function buildPrompt(text, count, includeChoice, includeJudgment) {
  const types = []
  if (includeChoice) types.push('选择题（4个选项）')
  if (includeJudgment) types.push('判断题')

  const typeLines = types.map(t => `- 生成 ${t}`)
  if (includeChoice) typeLines.push('- 选择题必须有 4 个选项（A/B/C/D）')

  return `你是一个专业的试题生成助手。请根据以下内容生成${count}道题目。

内容：
${text}

要求：
${typeLines.join('\n')}
- 每道题必须包含正确的答案索引和详细的解析
- 为每道题指定一个知识点标签（如"变量"、"函数"等）

请严格按照以下 JSON 格式返回，不要包含任何其他文字：
{
  "name": "题库名称（根据内容自动生成）",
  "tags": ["标签1", "标签2"],
  "questions": [
    {
      "type": "choice",
      "question": "题目文本",
      "options": ["A选项", "B选项", "C选项", "D选项"],
      "answer": 0,
      "explanation": "解析文本",
      "tag": "知识点标签"
    }
  ]
}`
}

function parseResponse(raw) {
  const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || raw.match(/\{[\s\S]*\}/)
  const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : raw
  try {
    return JSON.parse(jsonStr.trim())
  } catch (e) {
    throw new Error('无法解析 AI 返回的题目数据，请重试')
  }
}

/**
 * 调用 DeepSeek API 生成题目
 */
export async function generateQuestions(text, options = {}) {
  const {
    count = 10,
    includeChoice = true,
    includeJudgment = true,
    onProgress = () => {}
  } = options

  const apiKey = getApiKey()
  if (!apiKey) {
    throw new Error('请先配置 DeepSeek API Key')
  }

  if (!text?.trim()) {
    throw new Error('内容为空，无法生成题目')
  }

  onProgress('正在连接 AI 服务...')

  const prompt = buildPrompt(text, count, includeChoice, includeJudgment)

  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是一个专业的试题生成助手，严格按照用户要求的格式返回 JSON 数据。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4096
    })
  })

  if (!response.ok) {
    const err = await response.text().catch(() => '')
    throw new Error(`API 请求失败 (${response.status}): ${err}`)
  }

  onProgress('正在解析 AI 返回的题目...')

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('AI 返回内容为空')
  }

  const parsed = parseResponse(content)

  const questions = (parsed.questions || [])
    .filter(q => q && q.question && q.question.trim())
    .map((q, i) => ({
    id: crypto.randomUUID?.() ?? `q-${Date.now()}-${i}`,
    type: q.type === 'judgment' ? 'judgment' : 'choice',
    question: q.question || '',
    options: q.options || (q.type === 'judgment' ? ['正确', '错误'] : []),
    answer: typeof q.answer === 'number' ? q.answer : (parseInt(q.answer, 10) || 0),
    explanation: q.explanation || '',
    tag: q.tag || '未分类',
    userAnswer: null
  }))

  return {
    name: parsed.name || '未命名题库',
    tags: parsed.tags || [],
    questions
  }
}
 
 // ──────────────────────────────────────────────
 // Search Proxy 客户端
 // ──────────────────────────────────────────────
 
 export function getSearchProxyUrl () {
   return localStorage.getItem('search-proxy-url') || 'https://search-proxy.your-domain.workers.dev'
 }
 
 export function saveSearchProxyUrl (url) {
   localStorage.setItem('search-proxy-url', url)
 }
 
 export async function fetchUrlContent (url, { onProgress = () => {} } = {}) {
   onProgress('正在连接搜索代理...')
   const proxyUrl = getSearchProxyUrl()
   if (!proxyUrl || proxyUrl.startsWith('https://search-proxy.your-domain')) {
     onProgress('搜索代理未部署，使用模拟内容...')
     await new Promise(r => setTimeout(r, 800))
     return simulateUrlFetch(url)
   }
   const response = await fetch(`${proxyUrl}/fetch?url=${encodeURIComponent(url)}`)
   if (!response.ok) {
     const err = await response.json().catch(() => ({ error: '代理请求失败' }))
     throw new Error(err.error || `代理请求失败 (HTTP ${response.status})`)
   }
   onProgress('正在解析页面内容...')
   const data = await response.json()
   if (!data.content) throw new Error('未能从页面提取到有效内容')
   onProgress('内容获取完成')
   return data.content
 }
 
 export async function searchContent (keyword, { onProgress = () => {} } = {}) {
   onProgress('正在搜索...')
   const proxyUrl = getSearchProxyUrl()
   if (!proxyUrl || proxyUrl.startsWith('https://search-proxy.your-domain')) {
     onProgress('搜索代理未部署，使用模拟结果...')
     await new Promise(r => setTimeout(r, 800))
     return simulateSearch(keyword)
   }
   const response = await fetch(`${proxyUrl}/search?q=${encodeURIComponent(keyword)}`)
   if (!response.ok) {
     const err = await response.json().catch(() => ({ error: '搜索请求失败' }))
     throw new Error(err.error || `搜索请求失败 (HTTP ${response.status})`)
   }
   const data = await response.json()
   onProgress('搜索完成')
   return data.results || []
 }
 
 function simulateUrlFetch (url) {
   return `[模拟内容] 从 ${url} 抓取的页面内容。
 
 这是搜索代理尚未部署时的模拟数据。部署 Cloudflare Worker 后，
 将自动抓取真实网页内容并提取纯文本用于题目生成。
 
 JavaScript 是一种高级编程语言，广泛用于 Web 开发。
 它支持面向对象、函数式和事件驱动的编程范式。
 现代 JavaScript（ES6+）引入了箭头函数、模板字符串、
 解构赋值、模块系统等特性，使得代码更加简洁高效。
 
 Python 是一种解释型、高级、通用编程语言。
 它的设计哲学强调代码可读性，使用显著的缩进。
 Python 支持多种编程范式，包括面向对象、命令式、
 函数式和过程式编程。它在数据科学、人工智能、
 Web 开发和自动化领域有广泛应用。`
 }
 
 function simulateSearch (keyword) {
   return [
     { title: keyword + ' - 入门教程', url: `https://example.com/${encodeURIComponent(keyword)}/intro`, snippet: '学习 ' + keyword + ' 的基础知识，包括核心概念、语法和使用场景。' },
     { title: keyword + ' 进阶指南', url: `https://example.com/${encodeURIComponent(keyword)}/advanced`, snippet: '深入了解 ' + keyword + ' 的高级特性，包括性能优化、最佳实践和常见陷阱。' },
     { title: keyword + ' 实战项目', url: `https://example.com/${encodeURIComponent(keyword)}/projects`, snippet: '通过实际项目学习 ' + keyword + '，从零构建真实应用。' },
     { title: keyword + ' 面试题汇总', url: `https://example.com/${encodeURIComponent(keyword)}/interview`, snippet: '最常见的 ' + keyword + ' 面试题及答案解析。' },
     { title: keyword + ' 官方文档', url: `https://example.com/${encodeURIComponent(keyword)}/docs`, snippet: keyword + ' 的官方文档和 API 参考。' }
   ]
 }
