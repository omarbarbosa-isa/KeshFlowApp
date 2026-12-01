<template>
  <header class="kf-page-header">
    <button
      class="kf-back-button"
      type="button"
      aria-label="Voltar"
      @click="goBack"
    >
      <q-icon name="arrow_back" size="24px" />
    </button>

    <div class="kf-header-title">
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>

    <div class="kf-header-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router'

defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  }
})

const router = useRouter()

function goBack() {
  const previousRoute = router.options.history.state?.back

  if (previousRoute) {
    router.back()
    return
  }

  router.replace({ name: 'dashboard' })
}
</script>

<style scoped>
.kf-page-header {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 76px;
  padding: 12px 18px;
  background: var(--kf-background);
  color: var(--kf-text);
}

.kf-back-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border: 0;
  border-radius: 50%;
  background: var(--kf-surface-soft);
  color: var(--kf-primary);
  cursor: pointer;
}

.kf-header-title {
  flex: 1;
  min-width: 0;
}

.kf-header-title h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
}

.kf-header-title p {
  margin: 4px 0 0;
  color: var(--kf-text-muted);
  font-size: 13px;
}

.kf-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
