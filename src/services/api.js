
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

  const typeLines = []
  types.forEach(t => typeLines.push(`- 生成 ${t}`))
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
 * @param {string} text - 提取的文本内容
 * @param {object} options
 * @param {number} options.count - 题目数量
 * @param {boolean} options.includeChoice - 是否包含选择题
 * @param {boolean} options.includeJudgment - 是否包含判断题
 * @param {function} options.onProgress - 进度回调
 * @returns {Promise<{name: string, tags: string[], questions: object[]}>}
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

  const questions = (parsed.questions || []).map((q, i) => ({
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
