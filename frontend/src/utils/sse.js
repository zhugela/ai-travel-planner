/**
 * SSE 连接工具 — 打字机效果（对接 /api/travel/chat/sse）
 *
 * @param {object} opts
 * @param {string} opts.message - 用户消息（必填）
 * @param {string} [opts.chatId] - 会话ID（续聊时传入）
 * @param {(chunk: string) => void} opts.onData - 每收到一个文本块
 * @param {() => void} [opts.onDone] - 流结束回调
 * @param {(err: Event) => void} [opts.onError] - 错误回调
 * @returns {EventSource}
 */
export function connectChatSSE({ message, chatId, onData, onDone, onError }) {
  // URLSearchParams 自带 URL 编码,不要再套 encodeURIComponent(会导致双重编码,后端收到 %2520 乱码)
  const params = new URLSearchParams({ message })
  if (chatId) params.set('chatId', chatId)

  const es = new EventSource(`/api/travel/chat/sse?${params}`)

  es.onmessage = (e) => {
    if (e.data) onData(e.data)
  }

  es.onerror = (err) => {
    es.close()
    if (onError) onError(err)
    else onDone?.()
  }

  return es
}

/**
 * Agent SSE 事件流（对接 /api/agent/sse）
 *
 * 事件协议：
 *   step  — 思考步骤
 *   tool  — 工具调用
 *   loop  — 死循环警告
 *   error — 错误
 *   done  — 完成 + 最终回复
 *
 * @param {object} opts
 * @param {string} opts.message - 用户消息
 * @param {object} opts.handlers - { step, tool, loop, error, done } 各事件回调
 * @param {() => void} [opts.onDone] - 连接关闭回调
 * @returns {EventSource}
 */
export function connectAgentSSE({ message, handlers = {}, onDone }) {
  const es = new EventSource(`/api/agent/sse?message=${encodeURIComponent(message)}`)

  const events = ['step', 'tool', 'loop', 'error', 'done']
  events.forEach((name) => {
    es.addEventListener(name, (e) => {
      if (handlers[name]) handlers[name](e.data)
    })
  })

  es.onerror = () => {
    es.close()
    onDone?.()
  }

  return es
}
