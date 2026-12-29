/**
 * 轻量文本渲染：先转义服务端文本，再做极简 markdown 处理。
 * 服务端内容不可信，必须先转义再拼接标签，避免 XSS。
 */

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderInline(line) {
  return escapeHtml(line)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

/**
 * 把一段文本渲染成 HTML 块数组，便于 v-for 输出。
 * 支持标题、无序列表、粗体、行内代码和换行分段。
 */
export function renderRich(text) {
  if (!text) return []

  const blocks = []
  let list = null

  const flushList = () => {
    if (list) {
      blocks.push(`<ul>${list.join('')}</ul>`)
      list = null
    }
  }

  for (const raw of String(text).split('\n')) {
    const line = raw.trimEnd()

    if (!line.trim()) {
      flushList()
      continue
    }

    if (/^###\s+/.test(line)) {
      flushList()
      blocks.push(`<h5>${renderInline(line.replace(/^###\s+/, ''))}</h5>`)
    } else if (/^#{1,2}\s+/.test(line)) {
      flushList()
      blocks.push(`<h4>${renderInline(line.replace(/^#{1,2}\s+/, ''))}</h4>`)
    } else if (/^[-*]\s+/.test(line)) {
      if (!list) list = []
      list.push(`<li>${renderInline(line.replace(/^[-*]\s+/, ''))}</li>`)
    } else {
      flushList()
      blocks.push(`<p>${renderInline(line)}</p>`)
    }
  }

  flushList()
  return blocks
}

/** 单段文本转 HTML（用于标题、摘要等不需要分块的位置） */
export function renderInlineText(text) {
  if (!text) return ''
  return String(text)
    .split('\n')
    .map(renderInline)
    .join('<br>')
}
