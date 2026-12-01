<template>
  <div class="kf-main-layout">
    <AppPageHeader v-if="showHeader" :title="pageTitle" />

    <main class="kf-main-content">
      <router-view />
    </main>

    <nav class="kf-bottom-navigation">
      <button
        class="kf-nav-item"
        :class="{ active: isActive('dashboard') }"
        @click="navigate('dashboard')"
      >
        <q-icon name="home" size="25px" />
        <span>Início</span>
      </button>

      <button
        class="kf-nav-item"
        :class="{ active: isActive('statistics') }"
        @click="navigate('statistics')"
      >
        <q-icon name="bar_chart" size="25px" />
        <span>Estatísticas</span>
      </button>

      <button
        class="kf-nav-add"
        aria-label="Adicionar movimento"
        @click="navigate('transactions')"
      >
        <q-icon name="add" size="30px" />
      </button>

      <button
        class="kf-nav-item"
        :class="{ active: isActive('transactions') }"
        @click="navigate('transactions')"
      >
        <q-icon name="layers" size="25px" />
        <span>Movimentos</span>
      </button>

      <button
        class="kf-nav-item"
        :class="{ active: isActive('profile') }"
        @click="navigate('profile')"
      >
        <q-icon name="person" size="25px" />
        <span>Perfil</span>
      </button>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppPageHeader from '@/components/AppPageHeader.vue'

const route = useRoute()
const router = useRouter()

const pageTitle = computed(() => {
  return route.meta.title || 'KeshFlow'
})

const showHeader = computed(() => {
  return route.name !== 'dashboard'
})

function isActive(name) {
  return route.name === name
}

function navigate(name) {
  if (route.name !== name) {
    router.push({ name })
  }
}
</script>

<style scoped>
.kf-main-layout {
  min-height: 100vh;
  background: var(--kf-background);
  color: var(--kf-text);
}

.kf-main-content {
  min-height: calc(100vh - 80px);
  padding-bottom: 105px;
}

.kf-bottom-navigation {
  position: fixed;
  z-index: 1000;
  right: 0;
  bottom: 0;
  left: 0;

  display: grid;
  grid-template-columns: 1fr 1fr 1.1fr 1fr 1fr;
  align-items: center;
  gap: 4px;

  min-height: 82px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));

  background: rgba(255, 250, 247, 0.97);
  border-top: 1px solid var(--kf-border);
  box-shadow: 0 -5px 20px rgba(79, 21, 32, 0.07);
}

.kf-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;

  min-width: 0;
  padding: 8px 2px;

  border: 0;
  border-radius: 16px;
  background: transparent;

  color: var(--kf-text-muted);
  cursor: pointer;
}

.kf-nav-item span {
  font-size: 10px;
  font-weight: 700;
}

.kf-nav-item.active {
  color: var(--kf-primary);
}

.kf-nav-add {
  display: grid;
  place-items: center;

  width: 58px;
  height: 58px;
  justify-self: center;

  border: 0;
  border-radius: 50%;
  background: var(--kf-primary);
  color: var(--kf-surface);

  box-shadow: 0 5px 14px rgba(112, 31, 43, 0.25);
  cursor: pointer;
}

@media (min-width: 700px) {
  .kf-bottom-navigation {
    right: auto;
    left: 50%;
    width: min(100%, 700px);
    transform: translateX(-50%);
    border-radius: 22px 22px 0 0;
  }
}
</style>
