<template>
  <div class="bubble" :class="role">
    <div class="bubble-avatar" aria-hidden="true">
      <el-icon>
        <component :is="role === 'user' ? 'UserFilled' : 'Service'" />
      </el-icon>
    </div>

    <div class="bubble-body">
      <div class="bubble-meta">
        <span class="bubble-role">{{ role === 'user' ? '你' : 'AI 旅行助手' }}</span>
        <span v-if="streaming" class="bubble-streaming">
          <span class="pulse-dot" aria-hidden="true"></span>
          正在输出
        </span>
      </div>

      <div v-if="role === 'user'" class="bubble-text">{{ text }}</div>
      <div v-else class="bubble-rich">
        <template v-for="(block, i) in blocks" :key="i">
          <div v-html="block"></div>
        </template>
        <span v-if="streaming" class="caret" aria-hidden="true"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { renderRich } from '../utils/richText'

const props = defineProps({
  role: { type: String, required: true },
  text: { type: String, default: '' },
  streaming: { type: Boolean, default: false }
})

const blocks = computed(() => renderRich(props.text))
</script>

<style scoped>
.bubble {
  display: flex;
  gap: 12px;
  max-width: min(80%, 680px);
  margin-bottom: 18px;
}

.bubble.user {
  flex-direction: row-reverse;
  margin-left: auto;
}

.bubble-avatar {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 50%;
  background: var(--color-teal-soft);
  color: var(--color-teal);
  font-size: 17px;
}

.bubble.user .bubble-avatar {
  background: var(--color-coral-soft);
  color: var(--color-coral-dark);
}

.bubble-body {
  min-width: 0;
  padding: 12px 16px 14px;
  border: 1px solid rgba(214, 206, 194, 0.75);
  border-radius: 4px var(--radius-md) var(--radius-md) var(--radius-md);
  background: var(--color-surface-strong);
  box-shadow: 0 4px 14px rgba(31, 53, 67, 0.05);
}

.bubble.user .bubble-body {
  border-color: transparent;
  border-radius: var(--radius-md) 4px var(--radius-md) var(--radius-md);
  background: linear-gradient(135deg, #1b3d58, var(--color-ink));
  color: #f7f4ef;
}

.bubble-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.bubble-role {
  color: var(--color-faint);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.bubble.user .bubble-role {
  color: rgba(247, 244, 239, 0.6);
}

.bubble-streaming {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-coral-dark);
  font-size: 11px;
  font-weight: 700;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-coral);
  animation: pulse 1.1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.15); }
}

.bubble-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.7;
}

.bubble-rich {
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.caret {
  display: inline-block;
  width: 7px;
  height: 15px;
  margin-left: 3px;
  vertical-align: text-bottom;
  border-radius: 1px;
  background: var(--color-coral);
  animation: blink 1s steps(2, start) infinite;
}

@keyframes blink {
  50% { opacity: 0; }
}

.bubble-rich :deep(p) {
  margin: 0 0 8px;
}

.bubble-rich :deep(p:last-child) {
  margin-bottom: 0;
}

.bubble-rich :deep(h4),
.bubble-rich :deep(h5) {
  margin: 12px 0 6px;
  color: var(--color-ink-strong);
  font-family: var(--font-display);
  font-size: 15px;
  line-height: 1.4;
}

.bubble-rich :deep(h4:first-child),
.bubble-rich :deep(h5:first-child) {
  margin-top: 0;
}

.bubble-rich :deep(ul) {
  margin: 4px 0 8px;
  padding-left: 18px;
}

.bubble-rich :deep(li) {
  margin: 2px 0;
}

.bubble-rich :deep(code) {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--color-sand-deep);
  font-size: 0.9em;
}

.bubble-rich :deep(strong) {
  font-weight: 700;
  color: var(--color-ink-strong);
}

@media (max-width: 560px) {
  .bubble {
    max-width: 100%;
  }

  .bubble-avatar {
    width: 30px;
    height: 30px;
    flex-basis: 30px;
    font-size: 15px;
  }
}
</style>
