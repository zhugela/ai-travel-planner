<template>
  <div class="rag-view">
    <PageHeader
      eyebrow="灵感探索"
      title="查一点实用的旅行知识"
      description="从知识库里找门票、开放时间、交通和注意事项这类具体信息。命中知识库时会给出出处明确的回答。"
    >
      <template #aside>
        <div class="head-note">
          <el-icon aria-hidden="true"><Collection /></el-icon>
          基于知识库检索增强
        </div>
      </template>
    </PageHeader>

    <div class="rag-layout">
      <section class="rag-config surface-card" aria-label="提问">
        <Composer
          v-model="question"
          label="旅行问题"
          placeholder="例如：杭州西湖景区需要门票吗？"
          hint="Enter 提问，Shift + Enter 换行"
          :rows="3"
          :loading="loading"
          :quick-prompts="quickPrompts"
          submit-label="提问"
          loading-label="查找中..."
          @submit="askRag"
        >
          <template #extra-actions>
            <el-button :disabled="loading || qaList.length === 0" @click="clearHistory">
              清空历史
            </el-button>
          </template>
        </Composer>

        <div class="rag-tips">
          <p class="tips-title">这样问更容易命中</p>
          <ul>
            <li>说清城市和景点名称</li>
            <li>一次只问一件事</li>
            <li>时间、票种等信息越具体越好</li>
          </ul>
        </div>
      </section>

      <section class="rag-results" aria-label="问答记录">
        <div v-if="loading" class="rag-skeleton" role="status">
          <div v-for="n in 2" :key="n" class="skeleton-card" aria-hidden="true">
            <div class="skeleton-line short"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line"></div>
          </div>
          <p class="sr-only">正在查找知识库</p>
        </div>

        <template v-else-if="qaList.length">
          <article
            v-for="(item, i) in qaList"
            :key="i"
            class="qa-card surface-card"
            :class="{ unmatched: !item.matched }"
          >
            <header class="qa-head">
              <span class="qa-badge q">问</span>
              <h2 class="qa-question">{{ item.question }}</h2>
            </header>

            <div class="qa-answer">
              <span class="qa-badge a">答</span>
              <div class="answer-body">
                <p v-if="!item.matched" class="no-match">
                  <el-icon aria-hidden="true"><WarningFilled /></el-icon>
                  知识库里暂时没有直接相关的内容，下面是通用回答，建议再核对官方信息。
                </p>
                <div class="answer-rich">
                  <div v-for="(block, bi) in item.blocks" :key="bi" v-html="block"></div>
                </div>
              </div>
            </div>

            <footer class="qa-foot">
              <span class="match-state" :class="item.matched ? 'is-hit' : 'is-miss'">
                <i class="state-dot" aria-hidden="true"></i>
                {{ item.matched ? '已命中知识库' : '未命中知识库' }}
              </span>
              <span v-if="item.conversationId" class="qa-id">
                会话 {{ item.conversationId.slice(0, 8) }}
              </span>
            </footer>
          </article>
        </template>

        <div v-else class="rag-empty surface-card">
          <div class="empty-orb" aria-hidden="true">
            <el-icon><Collection /></el-icon>
          </div>
          <h2 class="empty-title">想问点什么？</h2>
          <p class="empty-desc">
            试试左侧的常见问题，或者直接写下你的疑问。回答会标注是否命中了知识库。
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Collection, WarningFilled } from '@element-plus/icons-vue'
import { ragChat } from '../api/travel'
import { renderRich } from '../utils/richText'
import Composer from '../components/Composer.vue'
import PageHeader from '../components/PageHeader.vue'

const question = ref('')
const loading = ref(false)
const qaList = ref([])

const quickPrompts = [
  '杭州西湖需要门票吗？',
  '故宫周一开放吗？',
  '去杭州 11 月要带什么衣服？'
]

async function askRag() {
  const q = question.value.trim()
  if (!q || loading.value) return

  loading.value = true
  question.value = ''

  try {
    const data = await ragChat(q)
    qaList.value.unshift({
      question: q,
      answer: data.answer,
      matched: data.matched,
      conversationId: data.conversationId,
      blocks: renderRich(data.answer)
    })
  } catch {
    qaList.value.unshift({
      question: q,
      answer: '这次没有查到结果，请稍后再试一次。',
      matched: false,
      conversationId: '',
      blocks: []
    })
  } finally {
    loading.value = false
  }
}

function clearHistory() {
  qaList.value = []
}
</script>

<style scoped>
.head-note {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid rgba(46, 110, 104, 0.22);
  border-radius: 999px;
  background: var(--color-teal-soft);
  color: var(--color-teal);
  font-size: 12px;
  font-weight: 700;
}

.rag-layout {
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.rag-config {
  padding: 18px;
  position: sticky;
  top: 96px;
}

.rag-config :deep(.composer) {
  box-shadow: none;
  border-color: rgba(222, 216, 206, 0.9);
}

.rag-tips {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  background: var(--color-sand);
}

.tips-title {
  margin: 0 0 8px;
  color: var(--color-ink);
  font-size: 12px;
  font-weight: 750;
}

.rag-tips ul {
  display: grid;
  gap: 5px;
  margin: 0;
  padding-left: 16px;
}

.rag-tips li {
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.6;
}

.rag-results {
  display: grid;
  min-width: 0;
  gap: 14px;
}

.qa-card {
  padding: 20px 22px;
}

.qa-card.unmatched {
  border-color: rgba(183, 122, 39, 0.34);
  background: #fffaf1;
}

.qa-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.qa-badge {
  display: grid;
  width: 26px;
  height: 26px;
  flex: 0 0 26px;
  place-items: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 750;
}

.qa-badge.q {
  background: var(--color-ink);
  color: #f7f4ef;
}

.qa-badge.a {
  background: var(--color-teal-soft);
  color: var(--color-teal);
}

.qa-question {
  margin: 2px 0 0;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: 17px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.qa-answer {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 14px;
}

.answer-body {
  min-width: 0;
  flex: 1;
}

.no-match {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: #fdf3e2;
  color: var(--color-warning);
  font-size: 12px;
  line-height: 1.6;
}

.no-match .el-icon {
  margin-top: 2px;
  flex: 0 0 auto;
}

.answer-rich {
  color: var(--color-ink);
  font-size: 14px;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.answer-rich :deep(p) {
  margin: 0 0 8px;
}

.answer-rich :deep(p:last-child) {
  margin-bottom: 0;
}

.answer-rich :deep(ul) {
  margin: 4px 0 8px;
  padding-left: 18px;
}

.answer-rich :deep(h4),
.answer-rich :deep(h5) {
  margin: 10px 0 5px;
  font-family: var(--font-display);
  font-size: 15px;
}

.answer-rich :deep(code) {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--color-sand-deep);
  font-size: 0.9em;
}

.qa-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(222, 216, 206, 0.7);
}

.match-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
}

.match-state.is-hit {
  color: var(--color-teal);
}

.match-state.is-miss {
  color: var(--color-warning);
}

.state-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.qa-id {
  color: var(--color-faint);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}

.rag-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 54px 24px;
  text-align: center;
}

.empty-orb {
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 50%;
  background: var(--color-teal-soft);
  color: var(--color-teal);
  font-size: 26px;
}

.empty-title {
  margin: 16px 0 0;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: 21px;
}

.empty-desc {
  max-width: 380px;
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 14px;
}

.rag-skeleton {
  display: grid;
  gap: 12px;
}

.skeleton-card {
  padding: 20px;
  border-radius: var(--radius-lg);
  background: rgba(255, 252, 247, 0.8);
  box-shadow: var(--shadow-card);
}

.skeleton-line {
  height: 14px;
  margin-bottom: 10px;
  border-radius: 6px;
  background: linear-gradient(90deg, #efe8dd 25%, #f7f2e9 50%, #efe8dd 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}

.skeleton-line.short {
  width: 48%;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (max-width: 1080px) {
  .rag-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .rag-config {
    position: static;
  }
}

@media (max-width: 560px) {
  .qa-card {
    padding: 16px;
  }

  .rag-empty {
    padding: 38px 18px;
  }
}
</style>
