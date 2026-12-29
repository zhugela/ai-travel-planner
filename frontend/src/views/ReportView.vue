<template>
  <div class="report-view">
    <PageHeader
      eyebrow="智能行程"
      title="把需求整理成清晰计划"
      description="写下目的地、天数、预算和同行人。AI 会把它们整理成分段的建议卡片，方便你逐条确认和调整。"
    >
      <template #aside>
        <div v-if="store.conversationId" class="context-chip">
          沿用对话上下文
          <span class="mono">{{ store.conversationId.slice(0, 8) }}</span>
        </div>
      </template>
    </PageHeader>

    <div class="report-layout">
      <section class="report-config surface-card" aria-label="行程需求">
        <Composer
          v-model="input"
          label="行程需求"
          placeholder="例如：11 月去杭州 4 天，2 个人，预算 5000，想轻松一点，住西湖附近"
          hint="Enter 生成，Shift + Enter 换行"
          :rows="3"
          :loading="loading"
          :quick-prompts="quickPrompts"
          submit-label="生成行程"
          loading-label="整理中..."
          @submit="fetchReport"
        >
          <template #extra-actions>
            <el-button :disabled="loading || !report" @click="resetReport">
              重新开始
            </el-button>
          </template>
        </Composer>

        <ul class="config-tips">
          <li><strong>目的地</strong>：说清城市和想去的区域</li>
          <li><strong>天数</strong>：按实际游玩时间，不含往返</li>
          <li><strong>同行人</strong>：老人、孩子会影响节奏</li>
          <li><strong>预算</strong>：给出大致区间即可</li>
        </ul>
      </section>

      <section class="report-result" aria-label="行程建议" aria-live="polite">
        <div v-if="loading" class="result-skeleton" role="status">
          <div class="skeleton-line wide" aria-hidden="true"></div>
          <div v-for="n in 3" :key="n" class="skeleton-card" aria-hidden="true">
            <span class="skeleton-index"></span>
            <div class="skeleton-body">
              <div class="skeleton-line"></div>
              <div class="skeleton-line short"></div>
            </div>
          </div>
          <p class="sr-only">正在生成行程建议</p>
        </div>

        <div v-else-if="errorText" class="result-error surface-card">
          <div class="error-head">
            <el-icon aria-hidden="true"><WarningFilled /></el-icon>
            <h2>这次没有生成成功</h2>
          </div>
          <p>{{ errorText }}</p>
          <p class="error-hint">你的输入还保留在左侧，可以直接再次生成。</p>
          <el-button type="primary" :disabled="!input.trim()" @click="fetchReport">
            重新生成
          </el-button>
        </div>

        <div v-else-if="report" class="report-output">
          <div class="report-summary surface-card">
            <p class="summary-kicker">行程总览</p>
            <h2 class="report-title">{{ report.title }}</h2>
            <p v-if="report.summary" class="summary-desc">{{ report.summary }}</p>
            <p class="summary-meta">
              {{ report.days.length }} 天行程
              <template v-if="report.budget"> · 预算约 {{ report.budget.total }} 元</template>
            </p>
            <div class="summary-actions">
              <RouterLink to="/chat" class="summary-link">
                回到对话继续调整
                <el-icon aria-hidden="true"><ArrowRight /></el-icon>
              </RouterLink>
            </div>
          </div>

          <ol class="day-list">
            <li v-for="d in report.days" :key="d.day" class="day-card surface-card">
              <div class="day-head">
                <span class="day-badge">D{{ d.day }}</span>
                <h3 class="day-theme">{{ d.theme || `第 ${d.day} 天` }}</h3>
              </div>
              <dl class="day-slots">
                <template v-if="d.morning">
                  <dt>上午</dt>
                  <dd>{{ d.morning }}</dd>
                </template>
                <template v-if="d.afternoon">
                  <dt>下午</dt>
                  <dd>{{ d.afternoon }}</dd>
                </template>
                <template v-if="d.evening">
                  <dt>晚上</dt>
                  <dd>{{ d.evening }}</dd>
                </template>
              </dl>
            </li>
          </ol>

          <div v-if="report.budget" class="budget-card surface-card">
            <h3 class="block-title">预算拆分</h3>
            <div class="budget-grid">
              <div class="budget-item">
                <span class="budget-label">交通</span>
                <strong class="budget-value">{{ report.budget.transport }} 元</strong>
              </div>
              <div class="budget-item">
                <span class="budget-label">住宿</span>
                <strong class="budget-value">{{ report.budget.hotel }} 元</strong>
              </div>
              <div class="budget-item">
                <span class="budget-label">餐饮</span>
                <strong class="budget-value">{{ report.budget.food }} 元</strong>
              </div>
              <div class="budget-item">
                <span class="budget-label">门票</span>
                <strong class="budget-value">{{ report.budget.tickets }} 元</strong>
              </div>
              <div class="budget-item is-total">
                <span class="budget-label">合计</span>
                <strong class="budget-value">{{ report.budget.total }} 元</strong>
              </div>
            </div>
            <p v-if="report.budget.note" class="budget-note">{{ report.budget.note }}</p>
          </div>

          <div v-if="report.tips.length" class="tips-card surface-card">
            <h3 class="block-title">注意事项</h3>
            <ul class="tips-list">
              <li v-for="(t, i) in report.tips" :key="i">{{ t }}</li>
            </ul>
          </div>

          <div v-if="report.assumptions.length" class="assumptions-card surface-card">
            <h3 class="block-title">生成时采用的默认假设</h3>
            <ul class="tips-list is-muted">
              <li v-for="(a, i) in report.assumptions" :key="i">{{ a }}</li>
            </ul>
          </div>
        </div>

        <div v-else class="result-empty surface-card">
          <div class="empty-orb" aria-hidden="true">
            <el-icon><Calendar /></el-icon>
          </div>
          <h2 class="empty-title">还没有生成行程</h2>
          <p class="empty-desc">
            填好左侧的需求，AI 会在这里给出分段建议。每个部分都能在对话里继续追问细节。
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowRight, Calendar, WarningFilled } from '@element-plus/icons-vue'
import { RouterLink } from 'vue-router'
import { travelReport } from '../api/travel'
import { useTravelStore } from '../stores/travel'
import Composer from '../components/Composer.vue'
import PageHeader from '../components/PageHeader.vue'

const store = useTravelStore()
const input = ref('')
const loading = ref(false)
const report = ref(null)
const errorText = ref('')

const quickPrompts = [
  '11 月杭州 4 天，2 人，预算 5000',
  '北京 3 天经典路线，第一次去',
  '成都 5 天，带爸妈，节奏慢'
]

async function fetchReport() {
  const text = input.value.trim()
  if (!text || loading.value) return

  loading.value = true
  report.value = null
  errorText.value = ''

  try {
    const data = await travelReport(text, store.conversationId)
    store.setConversationId(data.conversationId)
    report.value = {
      title: data.title || '',
      summary: data.summary || '',
      days: Array.isArray(data.days) ? data.days : [],
      budget: data.budget || null,
      assumptions: Array.isArray(data.assumptions) ? data.assumptions : [],
      tips: Array.isArray(data.tips) ? data.tips : []
    }
  } catch (err) {
    errorText.value = err?.message || '服务暂时没有响应，请稍后再试。'
  } finally {
    loading.value = false
  }
}

function resetReport() {
  report.value = null
  errorText.value = ''
}
</script>

<style scoped>
.context-chip {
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

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.report-layout {
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.report-config {
  padding: 18px;
  position: sticky;
  top: 96px;
}

.report-config :deep(.composer) {
  box-shadow: none;
  border-color: rgba(222, 216, 206, 0.9);
}

.config-tips {
  display: grid;
  gap: 7px;
  margin: 18px 4px 2px;
  padding: 0;
  list-style: none;
}

.config-tips li {
  position: relative;
  padding-left: 16px;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.6;
}

.config-tips li::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-coral);
}

.config-tips strong {
  color: var(--color-ink);
}

.report-result {
  min-width: 0;
}

.result-skeleton {
  display: grid;
  gap: 12px;
}

.skeleton-line,
.skeleton-card {
  border-radius: var(--radius-md);
  background: linear-gradient(90deg, #efe8dd 25%, #f7f2e9 50%, #efe8dd 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
}

.skeleton-line {
  height: 18px;
}

.skeleton-line.wide {
  width: 46%;
  height: 26px;
}

.skeleton-line.short {
  width: 62%;
}

.skeleton-card {
  display: flex;
  gap: 14px;
  padding: 18px;
}

.skeleton-index {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border-radius: 50%;
  background: rgba(255, 252, 247, 0.7);
}

.skeleton-body {
  display: grid;
  flex: 1;
  gap: 8px;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.result-error {
  padding: 24px;
}

.error-head {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-error);
}

.error-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 20px;
}

.result-error p {
  margin: 10px 0 0;
  color: var(--color-muted);
  font-size: 14px;
}

.error-hint {
  color: var(--color-faint);
  font-size: 12px;
}

.result-error :deep(.el-button) {
  margin-top: 16px;
}

.result-empty {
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

.report-output {
  display: grid;
  gap: 20px;
}

.report-summary {
  padding: 22px 24px;
  background:
    radial-gradient(circle at 92% 12%, rgba(242, 106, 75, 0.12), transparent 34%),
    rgba(255, 252, 247, 0.96);
}

.summary-kicker {
  margin: 0;
  color: var(--color-coral-dark);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.report-title {
  margin: 8px 0 0;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: clamp(22px, 2.4vw, 30px);
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.summary-meta {
  margin: 8px 0 0;
  color: var(--color-faint);
  font-size: 12px;
}

.summary-actions {
  margin-top: 14px;
}

.summary-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-teal);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.summary-link:hover {
  text-decoration: underline;
}

.suggestion-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.suggestion {
  display: flex;
  gap: 16px;
  padding: 18px 20px;
  transition: box-shadow 200ms ease, transform 200ms ease;
}

.suggestion:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-soft);
}

.suggestion-index {
  flex: 0 0 auto;
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  color: var(--color-coral-dark);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.suggestion-body {
  min-width: 0;
}

.suggestion-kicker {
  margin: 0 0 5px;
  color: var(--color-faint);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.suggestion-text {
  margin: 0;
  color: var(--color-ink);
  font-size: 14px;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

/* ===== 分天行程 ===== */
.summary-desc {
  margin: 6px 0 0;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.7;
}

.day-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.day-card {
  padding: 18px 20px;
  transition: box-shadow 200ms ease, transform 200ms ease;
}

.day-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-soft);
}

.day-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.day-badge {
  display: inline-grid;
  min-width: 38px;
  height: 26px;
  padding: 0 8px;
  place-items: center;
  border-radius: 8px;
  background: var(--color-coral-soft, rgba(242, 106, 75, 0.12));
  color: var(--color-coral-dark);
  font-size: 12px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.day-theme {
  margin: 0;
  color: var(--color-ink);
  font-size: 15px;
  font-weight: 700;
}

.day-slots {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr);
  gap: 7px 10px;
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
}

.day-slots dt {
  color: var(--color-faint);
  font-weight: 600;
}

.day-slots dd {
  margin: 0;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

/* ===== 预算 / 注意事项 / 假设 ===== */
.block-title {
  margin: 0 0 12px;
  color: var(--color-ink);
  font-size: 14px;
  font-weight: 700;
}

.budget-card,
.tips-card,
.assumptions-card {
  padding: 18px 20px;
}

.budget-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
  gap: 10px;
}

.budget-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: var(--radius-md, 12px);
  background: rgba(245, 241, 233, 0.7);
}

.budget-item.is-total {
  background: rgba(242, 106, 75, 0.1);
}

.budget-label {
  color: var(--color-faint);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.budget-value {
  color: var(--color-ink);
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}

.budget-note {
  margin: 12px 0 0;
  color: var(--color-muted);
  font-size: 12.5px;
  line-height: 1.7;
}

.tips-list {
  margin: 0;
  padding-left: 18px;
  color: var(--color-ink);
  font-size: 13.5px;
  line-height: 1.85;
}

.tips-list.is-muted {
  color: var(--color-muted);
}

@media (max-width: 1080px) {
  .report-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .report-config {
    position: static;
  }
}

@media (max-width: 560px) {
  .result-empty {
    padding: 38px 18px;
  }

  .suggestion {
    gap: 12px;
    padding: 16px;
  }

  .suggestion-index {
    font-size: 22px;
  }

  .day-card,
  .budget-card,
  .tips-card,
  .assumptions-card {
    padding: 16px;
  }

  .day-slots {
    grid-template-columns: 40px minmax(0, 1fr);
  }
}
</style>
