import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 跨页面共享状态（仅 conversationId 需要跨 ChatView ↔ ReportView 传递）
 * 打字机文本、loading 等一律放组件私有 ref，不进 store。
 */
export const useTravelStore = defineStore('travel', () => {
  const conversationId = ref(localStorage.getItem('conversationId') || '')

  function setConversationId(id) {
    conversationId.value = id
    if (id) {
      localStorage.setItem('conversationId', id)
    } else {
      localStorage.removeItem('conversationId')
    }
  }

  return { conversationId, setConversationId }
})
