<template>
  <div class="agent-view">
    <PageHeader
      eyebrow="旅行工具"
      title="让 AI 替你执行任务"
      description="把需要查、算、整理的事情交给 AI。每一步思考、每次工具调用和最终结果都会显示在时间线里。"
    >
      <template #aside>
        <div class="head-note">
          <el-icon aria-hidden="true"><InfoFilled /></el-icon>
          每次任务独立执行，不延续上一轮的上下文
        </div>
      </template>
    </PageHeader>

    <div class="agent-layout">
      <section class="agent-config surface-card" aria-label="任务输入">
        <Composer
          v-model="input"
          label="任务描述"
          placeholder="例如：查一下杭州未来三天的天气，并整理成出行建议"
          hint="Enter 启动，Shift + Enter 换行"
          :rows="3"
          :loading="loading"
          :quick-prompts="quickPrompts"
          submit-label="启动任务"
          loading-label="执行中..."
          @submit="runAgent"
        >
          <template #extra-actions>
            <el-button :disabled="steps.length === 0 && !loading" @click="clearSteps">
              清空记录
            </el-button>
          </template>
        </Composer>

        <div class="agent-legend" aria-label="事件图例">
          <span class="legend-item"><i class="dot is-tool"></i>工具调用</span>
          <span class="legend-item"><i class="dot is-done"></i>完成</span>
          <span class="legend-item"><i class="dot is-warning"></i>提醒</span>
          <span class="legend-item"><i class="dot is-error"></i>错误</span>
        </div>
      </section>

      <section class="agent-output surface-card" aria-label="执行过程" aria-live="polite">
        <div class="output-head">
          <h2 class="output-title">执行过程</h2>
          <span v-if="loading" class="output-status" role="status">
            <el-icon class="is-loading" aria-hidden="true"><Loading /></el-icon>
            进行中
          </span>
          <span v-else-if="steps.length" class="output-status is-done">
            已结束 · {{ steps.length }} 条记录
          </span>
        </div>

        <AgentSteps :steps="steps" :loading="loading" />

        <div v-if="steps.length" class="output-foot">
          <p class="foot-note">任务结果仅供出行参考，预订前请再核对一次实时信息。</p>
          <el-button text type="primary" :disabled="loading" @click="clearSteps">
            清空记录
          </el-button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { onUnmounted, ref } from 'vue'
import { InfoFilled, Loading } from '@element-plus/icons-vue'
import { connectAgentSSE } from '../utils/sse'
import AgentSteps from '../components/AgentSteps.vue'
import Composer from '../components/Composer.vue'
import PageHeader from '../components/PageHeader.vue'

const input = ref('')
const loading = ref(false)
const steps = ref([])
const pendingES = ref(null)

const quickPrompts = [
  '查杭州未来三天天气，整理成出行建议',
  '帮我对比北京和西安 11 月的机票均价',
  '规划一条杭州 3 天行程并整理成清单'
]

function addStep(entry) {
  steps.value.push({
    ...entry,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  })
}

/**
 * 后端把一步的输出用多行 data: 推送:
 *   event:step
 *   data:Step 1:
 *   data:【工具执行】getWeather => "..."
 *
 * 按 SSE 规范,每行 data: 会触发一次 message 回调,且行与行之间没有分隔符,
 * 所以这里必须按 "Step N:" 重新分块聚合,不能逐条处理。
 */
let stepBuffer = []

function flushStepBuffer() {
  const raw = stepBuffer.join('\n').trim()
  stepBuffer = []
  if (!raw) return

  const toolLine = raw.split('\n').find((l) => l.includes('【工具执行】'))
  if (toolLine) {
    const m = toolLine.match(/【工具执行】\s*(.+?)\s*=>\s*([\s\S]*)/)
    addStep({
      event: 'tool',
      toolName: m ? m[1].trim() : toolLine.trim(),
      toolArgs: '',
      toolResult: m ? m[2].trim() : ''
    })
    return
  }

  // 不含工具行 = 模型的最终文本回答
  const body = raw
    .split('\n')
    .filter((l) => !/^Step\s*\d+\s*:/.test(l.trim()))
    .join('\n')
    .trim()
  if (body) addStep({ event: 'done', content: body })
}

function handleStep(data) {
  const chunk = String(data || '')
  // 出现新的 "Step N:" 说明上一步已结束
  if (stepBuffer.length && /^\s*Step\s*\d+\s*:/.test(chunk)) {
    flushStepBuffer()
  }
  stepBuffer.push(chunk)
}

function runAgent() {
  const text = input.value.trim()
  if (!text || loading.value) return

  loading.value = true
  steps.value = []
  input.value = ''

  const es = connectAgentSSE({
    message: text,
    handlers: {
      step: handleStep,
      tool: (data) => {
        const match = data.match(/^(.+?)\((.+?)\)\s*→\s*(.+)$/s)
        if (match) {
          addStep({ event: 'tool', toolName: match[1], toolArgs: match[2], toolResult: match[3] })
        } else {
          addStep({ event: 'tool', toolName: data, toolArgs: '', toolResult: '' })
        }
      },
      loop: (data) => addStep({ event: 'loop', content: data }),
      error: (data) => addStep({ event: 'error', content: data }),
      done: () => {
        // 先收尾最后一步(后端 done 帧内容固定是 "finished",没有展示价值)
        flushStepBuffer()
        loading.value = false
        es.close()
      }
    },
    onDone: () => {
      loading.value = false
    }
  })

  pendingES.value = es
}

function clearSteps() {
  steps.value = []
}

onUnmounted(() => {
  pendingES.value?.close()
})
</script>

<style scoped>
.head-note {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid rgba(205, 196, 184, 0.9);
  border-radius: 999px;
  background: rgba(255, 252, 247, 0.7);
  color: var(--color-muted);
  font-size: 12px;
}

.agent-layout {
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.agent-config {
  padding: 18px;
  position: sticky;
  top: 96px;
}

.agent-config :deep(.composer) {
  box-shadow: none;
  border-color: rgba(222, 216, 206, 0.9);
}

.agent-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
  padding: 0 4px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-faint);
  font-size: 12px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-sand-deep);
}

.dot.is-tool { background: var(--color-teal); }
.dot.is-done { background: #45a077; }
.dot.is-warning { background: var(--color-warning); }
.dot.is-error { background: var(--color-error); }

.agent-output {
  min-width: 0;
  padding: 22px 24px 16px;
}

.output-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid rgba(222, 216, 206, 0.8);
}

.output-title {
  margin: 0;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: 18px;
}

.output-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-coral-dark);
  font-size: 12px;
  font-weight: 700;
}

.output-status.is-done {
  color: var(--color-teal);
}

.output-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  margin-top: 6px;
  border-top: 1px solid rgba(222, 216, 206, 0.7);
}

.foot-note {
  margin: 0;
  color: var(--color-faint);
  font-size: 12px;
}

@media (max-width: 1080px) {
  .agent-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .agent-config {
    position: static;
  }
}

@media (max-width: 560px) {
  .agent-output {
    padding: 18px 16px 12px;
  }
}
</style>
