<template>
  <section class="composer" :class="{ 'is-busy': loading }">
    <label class="sr-only" :for="inputId">{{ label }}</label>
    <textarea
      :id="inputId"
      ref="field"
      class="composer-field"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows"
      :disabled="loading || disabled"
      :aria-describedby="hint ? `${inputId}-hint` : undefined"
      @input="onInput"
      @keydown="onKeydown"
    ></textarea>

    <div v-if="quickPrompts.length" class="composer-prompts">
      <button
        v-for="prompt in quickPrompts"
        :key="prompt"
        type="button"
        class="prompt-chip"
        :disabled="loading || disabled"
        @click="pickPrompt(prompt)"
      >
        <el-icon aria-hidden="true"><MagicStick /></el-icon>
        <span>{{ prompt }}</span>
      </button>
    </div>

    <div class="composer-foot">
      <p v-if="hint" :id="`${inputId}-hint`" class="composer-hint">{{ hint }}</p>
      <div class="composer-actions">
        <slot name="extra-actions" />
        <el-button
          type="primary"
          :loading="loading"
          :disabled="!modelValue.trim() || disabled"
          @click="$emit('submit')"
        >
          {{ loading ? loadingLabel : submitLabel }}
        </el-button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { MagicStick } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '输入内容' },
  placeholder: { type: String, default: '' },
  rows: { type: Number, default: 2 },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  submitLabel: { type: String, default: '发送' },
  loadingLabel: { type: String, default: '处理中...' },
  hint: { type: String, default: '' },
  quickPrompts: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'submit'])

let composerSeq = 0
const uid = ++composerSeq
const inputId = `composer-${uid}`
const field = ref(null)

function onInput(event) {
  emit('update:modelValue', event.target.value)
}

function onKeydown(event) {
  if (event.key !== 'Enter') return
  if (event.shiftKey) return
  if (event.isComposing) return
  event.preventDefault()
  if (!props.modelValue.trim() || props.loading || props.disabled) return
  emit('submit')
}

function pickPrompt(prompt) {
  emit('update:modelValue', prompt)
  field.value?.focus()
  field.value?.setSelectionRange(prompt.length, prompt.length)
}

defineExpose({ focus: () => field.value?.focus() })
</script>

<style scoped>
.composer {
  padding: 10px;
  border: 1px solid rgba(205, 196, 184, 0.9);
  border-radius: var(--radius-lg);
  background: var(--color-surface-strong);
  box-shadow: var(--shadow-card);
  transition: box-shadow 200ms ease, border-color 200ms ease;
}

.composer:focus-within {
  border-color: rgba(242, 106, 75, 0.55);
  box-shadow: 0 0 0 4px rgba(242, 106, 75, 0.12), var(--shadow-card);
}

.composer-field {
  display: block;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  background: transparent;
  color: var(--color-ink);
  font: inherit;
  line-height: 1.65;
  resize: vertical;
  min-height: 52px;
}

.composer-field:focus {
  outline: none;
}

.composer-field::placeholder {
  color: var(--color-faint);
}

.composer-field:disabled {
  color: var(--color-muted);
  cursor: not-allowed;
}

.composer-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 4px 8px 8px;
}

.prompt-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 34px;
  padding: 6px 12px;
  border: 1px solid rgba(46, 110, 104, 0.22);
  border-radius: 999px;
  background: var(--color-teal-soft);
  color: var(--color-teal);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 180ms ease, border-color 180ms ease, transform 180ms ease;
}

.prompt-chip:hover:not(:disabled) {
  border-color: rgba(46, 110, 104, 0.42);
  background: #dcebe7;
  transform: translateY(-1px);
}

.prompt-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.composer-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 8px 2px;
}

.composer-hint {
  margin: 0;
  color: var(--color-faint);
  font-size: 12px;
}

.composer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}

@media (max-width: 560px) {
  .composer-hint {
    display: none;
  }

  .composer-actions {
    width: 100%;
  }

  .composer-actions :deep(.el-button) {
    flex: 1;
  }
}
</style>
