<template>
  <main class="settings-page kf-page">
    <header class="settings-header">
      <q-btn
        round
        flat
        icon="arrow_back"
        :aria-label="t('common.back')"
        @click="goBack"
      />

      <h1>{{ t('settings.title') }}</h1>
    </header>

    <section class="page-intro">
      <p class="eyebrow">KESHFLOW · {{ t('settings.preferences') }}</p>
      <h2>{{ t('settings.personalize') }}</h2>
      <p>{{ t('settings.description') }}</p>
    </section>

    <section class="settings-card">
      <h3>{{ t('settings.preferences') }}</h3>

      <form @submit.prevent="save">
        <label class="field">
          <span>{{ t('settings.currency') }}</span>

          <q-select
            v-model="settings.currency"
            :options="currencyOptions"
            emit-value
            map-options
            outlined
            dense
          />
        </label>

        <label class="field">
          <span>{{ t('settings.language') }}</span>

          <q-select
            v-model="settings.language"
            :options="languageOptions"
            emit-value
            map-options
            outlined
            dense
          />
        </label>

        <label class="field">
          <span>{{ t('settings.theme') }}</span>

          <q-select
            v-model="settings.theme"
            :options="themeOptions"
            emit-value
            map-options
            outlined
            dense
          />
        </label>

        <q-toggle
          v-model="settings.notifications"
          :label="t('settings.notifications')"
          color="primary"
        />

        <q-btn
          class="save-button"
          type="submit"
          unelevated
          :loading="settings.loading"
          icon="save"
          :label="t('settings.save')"
        />
      </form>

      <div v-if="message" class="feedback success">
        <q-icon name="check_circle" />
        {{ message }}
      </div>

      <div v-if="error" class="feedback error">
        <q-icon name="error" />
        {{ error }}
      </div>
    </section>

    <section class="settings-card">
      <h3>{{ t('settings.about') }}</h3>

      <div class="about-row">
        <q-icon name="account_balance_wallet" size="30px" />

        <div>
          <strong>KeshFlow</strong>
          <small>{{ t('settings.personalFinance') }}</small>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Dark } from 'quasar'

import { supportedLocales, setAppLanguage } from '@/i18n'
import { useSettingsStore } from '@/stores/settingsStore'

const router = useRouter()
const settings = useSettingsStore()

const { t } = useI18n({ useScope: 'global' })

const message = ref('')
const error = ref('')

const languageOptions = supportedLocales

const currencyOptions = [
  { label: 'Metical (MZN)', value: 'MZN' },
  { label: 'US Dollar (USD)', value: 'USD' },
  { label: 'Euro (EUR)', value: 'EUR' },
  { label: 'South African Rand (ZAR)', value: 'ZAR' }
]

const themeOptions = computed(() => [
  { label: t('settings.light'), value: 'light' },
  { label: t('settings.dark'), value: 'dark' }
])

// Aplicar o idioma imediatamente quando for alterado.
watch(
  () => settings.language,
  newLanguage => {
    setAppLanguage(newLanguage)
    message.value = ''
  },
  { immediate: true }
)

// Aplicar o tema imediatamente quando for alterado.
watch(
  () => settings.theme,
  newTheme => {
    Dark.set(newTheme === 'dark')
    window.localStorage.setItem('keshflow_theme', newTheme)
    message.value = ''
  },
  { immediate: true }
)

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.replace({ name: 'dashboard' })
  }
}

async function save() {
  message.value = ''
  error.value = ''

  try {
    // Aplicar localmente antes de guardar no Supabase.
    settings.applySettings()

    await settings.saveSettings()

    message.value = t('settings.saved')
  } catch (err) {
    error.value = err?.message || t('settings.saveError')
  }
}

onMounted(async () => {
  try {
    await settings.loadSettings()

    // Reaplicar as preferências carregadas da conta.
    settings.applySettings()
  } catch (err) {
    error.value = err?.message || t('settings.loadError')
  }
})
</script>

<style scoped>
.settings-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 18px 18px 110px;
  color: var(--kf-text);
}

.settings-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.settings-header h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
}

.settings-header .q-btn {
  background: var(--kf-surface-soft);
  color: var(--kf-primary);
}

.page-intro {
  margin: 30px 0 22px;
}

.eyebrow {
  color: var(--kf-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.page-intro h2 {
  margin: 12px 0;
  font-size: 27px;
  font-weight: 800;
}

.page-intro p:last-child {
  color: var(--kf-text-muted);
  font-size: 14px;
}

.settings-card {
  margin-bottom: 20px;
  padding: 22px;
  border: 1px solid var(--kf-border);
  border-radius: 24px;
  background: var(--kf-surface);
  color: var(--kf-text);
}

.settings-card h3 {
  margin: 0 0 22px;
  font-size: 17px;
  font-weight: 800;
}

form {
  display: grid;
  gap: 20px;
}

.field {
  display: grid;
  gap: 9px;
}

.field span {
  color: var(--kf-text-muted);
  font-size: 13px;
}

.save-button {
  min-height: 48px;
  border-radius: 14px;
  background: var(--kf-primary);
  color: white;
  font-weight: 800;
}

.feedback {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px;
  border-radius: 12px;
  font-size: 13px;
}

.success {
  background: var(--kf-surface-soft);
  color: var(--kf-primary);
}

.error {
  background: #fbe8e6;
  color: #a33a45;
}

.about-row {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--kf-primary);
}

.about-row div {
  display: grid;
  gap: 5px;
}

.about-row small {
  color: var(--kf-text-muted);
}

@media (max-width: 600px) {
  .settings-page {
    padding: 16px 14px 110px;
  }

  .settings-card {
    padding: 18px;
  }

  .page-intro h2 {
    font-size: 24px;
  }
}
</style>
