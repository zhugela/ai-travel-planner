<template>
  <div class="steps">
    <div v-if="steps.length === 0 && !loading" class="steps-empty">
      <div class="empty-orb" aria-hidden="true">
        <el-icon><MagicStick /></el-icon>
      </div>
      <p class="empty-title">还没有任务记录</p>
      <p class="empty-desc">描述一个具体任务，AI 会拆解步骤、调用工具并把结果整理给你。</p>
    </div>

    <div v-if="loading && steps.length === 0" class="steps-thinking" role="status">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>AI 正在思考并准备调用工具...</span>
    </div>

    <ol v-if="steps.length" class="step-list">
      <li v-for="(item, i) in steps" :key="i" class="step" :class="item.event">
        <div class="step-rail" aria-hidden="true">
          <span class="step-dot" :class="dotClass(item)"></span>
        </div>

        <div class="step-body">
          <div class="step-meta">
            <span class="step-label">{{ labelOf(item) }}</span>
            <time class="step-time">{{ item.timestamp }}</time>
          </div>

          <p v-if="item.event === 'step'" class="step-thought">
            <el-icon class="is-loading" aria-hidden="true"><Loading /></el-icon>
            <span>{{ item.content }}</span>
          </p>

          <div v-else-if="item.event === 'tool'" class="tool-card">
            <div class="tool-head">
              <el-tag type="success" size="small" effect="plain">工具</el-tag>
              <strong class="tool-name">{{ item.toolName }}</strong>
            </div>
            <dl class="tool-detail">
              <template v-if="item.toolArgs">
                <dt>入参</dt>
                <dd><code>{{ item.toolArgs }}</code></dd>
              </template>
              <template v-if="item.toolResult">
                <dt>结果</dt>
                <dd>
                  <span class="tool-result-text" :class="{ 'is-collapsed': !isExpanded(i) }">{{ item.toolResult }}</span>
                  <button
                    v-if="item.toolResult.length > PREVIEW_LEN"
                    type="button"
                    class="tool-toggle"
                    :aria-expanded="isExpanded(i)"
                    @click="toggle(i)"
                  >
                    {{ isExpanded(i) ? '收起' : `展开全部（${item.toolResult.length} 字）` }}
                  </button>
                </dd>
              </template>
            </dl>
          </div>

          <div v-else-if="item.event === 'loop'" class="step-alert warning" role="status">
            <el-icon aria-hidden="true"><WarningFilled /></el-icon>
            <span>{{ item.content }}</span>
          </div>

          <div v-else-if="item.event === 'error'" class="step-alert error" role="alert">
            <el-icon aria-hidden="true"><CircleCloseFilled /></el-icon>
            <span>{{ item.content }}</span>
          </div>

          <div v-else-if="item.event === 'done'" class="done-card">
            <p class="done-kicker">任务完成</p>
            <div class="done-rich" v-html="doneHtml"></div>
          </div>
        </div>
      </li>
    </ol>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { CircleCloseFilled, Loading, MagicStick, WarningFilled } from '@element-plus/icons-vue'
import { renderRich } from '../utils/richText'

const props = defineProps({
  steps: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

const labels = {
  step: '思考',
  tool: '调用工具',
  loop: '循环提醒',
  error: '出错了',
  done: '完成'
}

/** 工具结果折叠预览长度 */
const PREVIEW_LEN = 200
const expanded = ref(new Set())

function isExpanded(i) {
  return expanded.value.has(i)
}

function toggle(i) {
  const next = new Set(expanded.value)
  if (next.has(i)) next.delete(i)
  else next.add(i)
  expanded.value = next
}

function labelOf(item) {
  return labels[item.event] || '进度'
}

function dotClass(item) {
  if (item.event === 'error') return 'is-error'
  if (item.event === 'loop') return 'is-warning'
  if (item.event === 'done') return 'is-done'
  if (item.event === 'tool') return 'is-tool'
  return ''
}

const doneHtml = computed(() => {
  const done = props.steps.filter((s) => s.event === 'done').pop()
  if (!done) return ''
  return renderRich(done.content).join('')
})
</script>

<style scoped>
.steps-empty,
.steps-thinking {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 42px 20px;
  text-align: center;
}

.steps-thinking {
  flex-direction: row;
  color: var(--color-muted);
  font-size: 14px;
}

.empty-orb {
  display: grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border-radius: 50%;
  background: var(--color-coral-soft);
  color: var(--color-coral-dark);
  font-size: 24px;
}

.empty-title {
  margin: 0;
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: 17px;
}

.empty-desc {
  max-width: 320px;
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
}

.step-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  display: flex;
  gap: 14px;
}

.step-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 12px;
  flex: 0 0 12px;
}

.step-dot {
  width: 10px;
  height: 10px;
  margin-top: 7px;
  border-radius: 50%;
  background: var(--color-sand-deep);
  box-shadow: 0 0 0 3px rgba(222, 216, 206, 0.4);
}

.step-dot.is-tool {
  background: var(--color-teal);
  box-shadow: 0 0 0 3px rgba(46, 110, 104, 0.14);
}

.step-dot.is-done {
  background: #45a077;
  box-shadow: 0 0 0 3px rgba(69, 160, 119, 0.16);
}

.step-dot.is-warning {
  background: var(--color-warning);
  box-shadow: 0 0 0 3px rgba(154, 104, 27, 0.14);
}

.step-dot.is-error {
  background: var(--color-error);
  box-shadow: 0 0 0 3px rgba(184, 59, 59, 0.14);
}

.step:not(:last-child) .step-rail::after {
  content: '';
  flex: 1;
  width: 1px;
  margin: 6px 0;
  background: linear-gradient(180deg, var(--color-line), transparent);
}

.step-body {
  min-width: 0;
  flex: 1;
  padding-bottom: 20px;
}

.step-meta {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 7px;
}

.step-label {
  color: var(--color-ink);
  font-size: 12px;
  font-weight: 750;
  letter-spacing: 0.06em;
}

.step-time {
  color: var(--color-faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.step-thought {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.step-thought .el-icon {
  margin-top: 4px;
  color: var(--color-coral);
}

.tool-card {
  padding: 12px 14px;
  border: 1px solid rgba(46, 110, 104, 0.2);
  border-radius: var(--radius-md);
  background: var(--color-teal-soft);
}

.tool-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tool-name {
  color: var(--color-teal);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.tool-detail {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  gap: 6px 10px;
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.6;
}

.tool-detail dt {
  color: var(--color-faint);
}

.tool-detail dd {
  margin: 0;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.tool-detail code {
  padding: 1px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

/* 工具结果默认折叠,只显示前 200 字 + 渐隐,避免长篇网页原文撑爆界面 */
.tool-result-text {
  display: block;
  white-space: pre-wrap;
  word-break: break-word;
}

.tool-result-text.is-collapsed {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-height: 6.4em;
  mask-image: linear-gradient(to bottom, #000 70%, transparent);
}

.tool-toggle {
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-teal);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.tool-toggle:hover {
  opacity: 0.75;
}

.step-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  font-size: 13px;
  line-height: 1.6;
}

.step-alert .el-icon {
  margin-top: 3px;
  flex: 0 0 auto;
}

.step-alert.warning {
  background: #fdf3e2;
  color: var(--color-warning);
}

.step-alert.error {
  background: #fbeaea;
  color: var(--color-error);
}

.done-card {
  padding: 14px 16px;
  border: 1px solid rgba(205, 196, 184, 0.8);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.done-kicker {
  margin: 0 0 8px;
  color: #45a077;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.done-rich {
  line-height: 1.75;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.done-rich :deep(p) {
  margin: 0 0 8px;
}

.done-rich :deep(p:last-child) {
  margin-bottom: 0;
}

.done-rich :deep(ul) {
  margin: 4px 0 8px;
  padding-left: 18px;
}

.done-rich :deep(h4),
.done-rich :deep(h5) {
  margin: 10px 0 5px;
  font-family: var(--font-display);
  font-size: 15px;
}

.done-rich :deep(code) {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--color-sand-deep);
  font-size: 0.9em;
}
</style>
