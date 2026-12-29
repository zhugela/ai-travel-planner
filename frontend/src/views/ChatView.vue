<template>
  <div class="chat-view">
    <PageHeader
      eyebrow="旅行对话"
      title="把想法聊成一段行程"
      description="告诉 AI 你想去哪里、玩几天、和谁一起。预算和偏好可以边聊边补充，不用一次想清楚。"
    />

    <div class="chat-layout">
      <section class="chat-panel surface-card" aria-label="旅行对话">
        <div class="chat-stream" ref="msgBox" role="log" aria-live="polite" aria-relevant="additions text">
          <div v-if="messages.length === 0" class="chat-empty">
            <div class="empty-orb" aria-hidden="true">
              <el-icon><Compass /></el-icon>
            </div>
            <h2 class="empty-title">从一个目的地开始</h2>
            <p class="empty-desc">
              试试下面的灵感，或者直接输入你的想法。AI 会追问细节，把模糊的愿望整理成可执行的计划。
            </p>
            <div class="empty-prompts">
              <button
                v-for="prompt in starters"
                :key="prompt"
                type="button"
                class="starter"
                @click="useStarter(prompt)"
              >
                <span class="starter-text">{{ prompt }}</span>
                <el-icon aria-hidden="true"><ArrowRight /></el-icon>
              </button>
            </div>
          </div>

          <ChatBubble
            v-for="(msg, i) in messages"
            :key="i"
            :role="msg.role"
            :text="msg.text"
            :streaming="msg.streaming"
          />

          <div v-if="loading && !hasStreamingText" class="chat-thinking" role="status">
            <el-icon class="is-loading" aria-hidden="true"><Loading /></el-icon>
            <span>AI 正在整理你的旅行信息...</span>
          </div>
        </div>

        <div class="chat-composer">
          <Composer
            ref="composer"
            v-model="input"
            label="旅行需求"
            placeholder="例如：11月和爸妈去杭州玩 4 天，想轻松一点，预算 5000 左右"
            hint="Enter 发送，Shift + Enter 换行"
            :rows="2"
            :loading="loading"
            submit-label="发送"
            loading-label="生成中..."
            @submit="sendSSE"
          >
            <template #extra-actions>
              <el-button :disabled="loading || !input.trim()" @click="sendChat">
                普通发送
              </el-button>
              <el-button :disabled="loading || messages.length === 0" @click="clearChat">
                清空
              </el-button>
            </template>
          </Composer>
        </div>
      </section>

      <aside class="chat-aside" aria-label="本次对话摘要">
        <div class="aside-card surface-card">
          <p class="aside-kicker">本次对话</p>
          <dl class="aside-stats">
            <div>
              <dt>消息</dt>
              <dd>{{ messages.length }} 条</dd>
            </div>
            <div>
              <dt>会话编号</dt>
              <dd class="mono">{{ store.conversationId ? store.conversationId.slice(0, 8) : '新会话' }}</dd>
            </div>
            <div>
              <dt>回复方式</dt>
              <dd>流式输出</dd>
            </div>
          </dl>
          <p class="aside-note">
            对话会记住你的偏好。想得到更工整的计划，聊完可以去「智能行程」生成结构化版本。
          </p>
          <RouterLink class="aside-link" to="/report">
            去生成行程
            <el-icon aria-hidden="true"><ArrowRight /></el-icon>
          </RouterLink>
        </div>

        <div class="aside-card surface-card">
          <p class="aside-kicker">可以聊聊</p>
          <ul class="aside-list">
            <li>几月出行、天气和穿衣</li>
            <li>预算怎么分配到吃住行</li>
            <li>带老人小孩的节奏安排</li>
            <li>必去景点和排队时间</li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { ArrowRight, Compass, Loading } from '@element-plus/icons-vue'
import { RouterLink } from 'vue-router'
import { chat } from '../api/travel'
import { connectChatSSE } from '../utils/sse'
import { useTravelStore } from '../stores/travel'
import ChatBubble from '../components/ChatBubble.vue'
import Composer from '../components/Composer.vue'
import PageHeader from '../components/PageHeader.vue'

const store = useTravelStore()
const input = ref('')
const loading = ref(false)
const streamText = ref('')
const messages = ref([])
const msgBox = ref(null)
const composer = ref(null)
const pendingES = ref(null)

const starters = [
  '11 月去杭州玩 4 天，节奏慢一点，预算 5000',
  '第一次去北京，3 天怎么安排经典路线？',
  '带爸妈去成都，想避开人多的地方'
]

const hasStreamingText = computed(() => {
  const last = messages.value[messages.value.length - 1]
  return last?.streaming && Boolean(last.text)
})

function scrollToBottom() {
  nextTick(() => {
    msgBox.value?.scrollTo({ top: msgBox.value.scrollHeight, behavior: 'smooth' })
  })
}

function useStarter(prompt) {
  input.value = prompt
  composer.value?.focus()
}

function append(chunk) {
  streamText.value += chunk
  const last = messages.value[messages.value.length - 1]
  if (last && last.streaming) {
    last.text = streamText.value
  }
  scrollToBottom()
}

function sendSSE() {
  const text = input.value.trim()
  if (!text || loading.value) return

  loading.value = true
  streamText.value = ''
  messages.value.push({ role: 'user', text })
  messages.value.push({ role: 'ai', text: '', streaming: true })
  input.value = ''
  scrollToBottom()

  pendingES.value = connectChatSSE({
    message: text,
    chatId: store.conversationId,
    onData: append,
    onDone: finishStream,
    onError: finishStream
  })
}

function finishStream() {
  const last = messages.value[messages.value.length - 1]
  if (last && last.streaming) {
    last.streaming = false
    if (!last.text) last.text = '（AI 未返回内容，请换个说法再试一次）'
  }
  streamText.value = ''
  loading.value = false
  scrollToBottom()
}

async function sendChat() {
  const text = input.value.trim()
  if (!text || loading.value) return

  loading.value = true
  messages.value.push({ role: 'user', text })
  input.value = ''
  scrollToBottom()

  try {
    const data = await chat(text, store.conversationId)
    store.setConversationId(data.conversationId)
    messages.value.push({ role: 'ai', text: data.reply })
  } catch {
    messages.value.push({ role: 'ai', text: '这次没有连上服务，你的输入还在，可以稍后再试。' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

function clearChat() {
  messages.value = []
  store.setConversationId('')
}

onUnmounted(() => {
  pendingES.value?.close()
})
</script>

<style scoped>
.chat-view {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 220px);
}

.chat-layout {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr) 288px;
  gap: 24px;
  align-items: start;
}

.chat-panel {
  display: flex;
  min-width: 0;
  height: clamp(440px, calc(100vh - 250px), 780px);
  flex-direction: column;
  overflow: hidden;
}

.chat-stream {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 24px 8px;
  scroll-behavior: smooth;
}

.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 26px 12px 18px;
  text-align: center;
}

.empty-orb {
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 50%;
  background: var(--color-coral-soft);
  color: var(--color-coral-dark);
  font-size: 26px;
}

.empty-title {
  margin: 16px 0 0;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: 22px;
}

.empty-desc {
  max-width: 460px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
}

.empty-prompts {
  display: grid;
  width: 100%;
  max-width: 520px;
  gap: 8px;
  margin-top: 20px;
}

.starter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 46px;
  padding: 10px 14px;
  border: 1px solid rgba(205, 196, 184, 0.9);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-ink);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: border-color 180ms ease, background 180ms ease, transform 180ms ease;
}

.starter:hover {
  border-color: rgba(242, 106, 75, 0.45);
  background: var(--color-coral-soft);
  transform: translateY(-1px);
}

.starter .el-icon {
  flex: 0 0 auto;
  color: var(--color-coral-dark);
}

.chat-thinking {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0 18px;
  color: var(--color-muted);
  font-size: 13px;
}

.chat-thinking .el-icon {
  color: var(--color-coral);
}

.chat-composer {
  padding: 12px 16px 16px;
  border-top: 1px solid rgba(222, 216, 206, 0.7);
  background: rgba(245, 241, 233, 0.45);
}

.chat-aside {
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: sticky;
  top: 96px;
}

.aside-card {
  padding: 20px;
}

.aside-kicker {
  margin: 0 0 12px;
  color: var(--color-coral-dark);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.aside-stats {
  display: grid;
  gap: 10px;
  margin: 0;
}

.aside-stats div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.aside-stats dt {
  color: var(--color-faint);
  font-size: 12px;
}

.aside-stats dd {
  margin: 0;
  color: var(--color-ink);
  font-size: 13px;
  font-weight: 700;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.02em;
}

.aside-note {
  margin: 16px 0 12px;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.7;
}

.aside-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-coral-dark);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.aside-link:hover {
  text-decoration: underline;
}

.aside-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.aside-list li {
  position: relative;
  padding-left: 16px;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.6;
}

.aside-list li::before {
  content: '';
  position: absolute;
  top: 9px;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-teal);
}

@media (max-width: 1080px) {
  .chat-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .chat-panel {
    height: auto;
    min-height: 460px;
  }

  .chat-aside {
    position: static;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .chat-view {
    min-height: 0;
  }

  .chat-stream {
    max-height: 62vh;
    padding: 18px 14px 6px;
  }

  .chat-composer {
    padding: 10px 10px 12px;
  }

  .chat-aside {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
