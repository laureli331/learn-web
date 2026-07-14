
/**
 * 文件解析工具
 *
 * 支持解析 PDF/DOCX/TXT/MD/图片文件中的文字
 */

import { getApiKey } from './api.js'

// PDF 解析
async function parsePDF(file) {
  const pdfjsLib = await import('pdfjs-dist')
  const workerUrl = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).href
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  let text = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    text += content.items.map(item => item.str).join(' ') + '\n'
  }
  return text.trim()
}

// DOCX 解析
async function parseDOCX(file) {
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value.trim()
}

// TXT/MD 解析
function parseText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file)
  })
}

// 图片 OCR 解析
async function parseImage(file) {
  const Tesseract = await import('tesseract.js')
  const { data } = await Tesseract.recognize(file, 'chi_sim+eng', {
    logger: () => {}
  })
  return data.text.trim()
}

/**
 * 根据文件类型解析文件内容
 * @param {File} file - 用户选择的文件
 * @param {function} onProgress - 进度回调
 * @returns {Promise<string>} 提取的文本内容
 */
export async function parseFile(file, onProgress = () => {}) {
  const ext = file.name.split('.').pop()?.toLowerCase()

  onProgress(`正在读取文件: ${file.name}`)

  switch (ext) {
    case 'pdf':
      return await parsePDF(file)
    case 'docx':
      return await parseDOCX(file)
    case 'txt':
    case 'md':
      return await parseText(file)
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
    case 'webp':
      return await parseImage(file)
    default:
      throw new Error(`不支持的文件格式: .${ext}（支持 PDF/DOCX/TXT/MD 及常见图片格式）`)
  }
}

/**
 * 获取文件大小的可读表示
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

/**
 * 支持的格式列表（用于 accept 属性）
 */
export const ACCEPTED_EXTENSIONS = '.pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.gif,.bmp,.webp'
