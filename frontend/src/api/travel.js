import request from './request'

/**
 * 多轮对话（POST /travel/chat）
 * @param {string} message - 用户消息
 * @param {string} [conversationId] - 会话ID，续聊时传入
 * @returns {Promise<{conversationId: string, reply: string}>}
 */
export const chat = (message, conversationId) =>
  request.post('/travel/chat', { message, conversationId })

/**
 * 结构化旅行报告（POST /travel/report）
 * @param {string} message - 用户需求描述
 * @param {string} [conversationId] - 会话ID
 * @returns {Promise<{conversationId: string, title: string, suggestions: string[]}>}
 */
export const travelReport = (message, conversationId) =>
  request.post('/travel/report', { message, conversationId })

/**
 * RAG 知识库问答（POST /travel/rag-chat）
 * @param {string} question - 提问内容
 * @param {string} [conversationId] - 会话ID
 * @returns {Promise<{answer: string, matched: boolean, conversationId: string}>}
 */
export const ragChat = (question, conversationId) =>
  request.post('/travel/rag-chat', { question, conversationId })
