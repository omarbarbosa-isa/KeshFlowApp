<template>
  <main class="settings-page">
    <header class="settings-header">
      <q-btn
        round
        flat
        icon="arrow_back"
        :aria-label="t('back')"
        @click="goBack"
      />

      <h1>{{ t('settings') }}</h1>
    </header>

    <section class="page-intro">
      <p class="eyebrow">KESHFLOW · {{ t('preferences') }}</p>
      <h2>{{ t('personalize') }}</h2>
      <p>{{ t('configure') }}</p>
    </section>

    <section class="settings-card">
      <h3>{{ t('preferences') }}</h3>

      <form @submit.prevent="save">
        <label class="field">
          <span>{{ t('currency') }}</span>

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
          <span>{{ t('language') }}</span>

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
          <span>{{ t('theme') }}</span>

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
          :label="t('notifications')"
          color="primary"
        />

        <q-btn
          class="save-button"
          type="submit"
          unelevated
          :loading="settings.loading"
          icon="save"
          :label="t('save')"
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
      <h3>{{ t('about') }}</h3>

      <div class="about-row">
        <q-icon name="account_balance_wallet" />

        <div>
          <strong>KeshFlow</strong>
          <small>{{ t('personalFinance') }}</small>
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

import { useSettingsStore } from '@/stores/settingsStore'

const router = useRouter()
const settings = useSettingsStore()

const { locale } = useI18n({ useScope: 'global' })

const message = ref('')
const error = ref('')

// Traduções desta página
const translations = {
  pt: {
    back: 'Voltar',
    settings: 'Definições',
    preferences: 'Preferências',
    personalize: 'Personalize a sua experiência',
    configure: 'Configure a aplicação de acordo com as suas preferências.',
    currency: 'Moeda',
    language: 'Idioma',
    theme: 'Tema',
    notifications: 'Notificações activadas',
    save: 'Guardar definições',
    saved: 'Definições guardadas com sucesso.',
    saveError: 'Não foi possível guardar as definições.',
    loadError: 'Erro ao carregar as definições.',
    about: 'Sobre a aplicação',
    personalFinance: 'Gestão financeira pessoal',
    light: 'Claro',
    dark: 'Escuro'
  },

  en: {
    back: 'Back',
    settings: 'Settings',
    preferences: 'Preferences',
    personalize: 'Personalize your experience',
    configure: 'Configure the app according to your preferences.',
    currency: 'Currency',
    language: 'Language',
    theme: 'Theme',
    notifications: 'Notifications enabled',
    save: 'Save settings',
    saved: 'Settings saved successfully.',
    saveError: 'Could not save settings.',
    loadError: 'Error loading settings.',
    about: 'About the app',
    personalFinance: 'Personal finance management',
    light: 'Light',
    dark: 'Dark'
  },

  ts: {
    back: 'Ku tlhelela',
    settings: 'Sw 설정',
    preferences: 'Swihlawulekisi',
    personalize: 'Lulamisa ntokoto wa wena',
    configure: 'Lulamisa app hi ku ya hi leswi u swi lavaka.',
    currency: 'Mali',
    language: 'Ririmi',
    theme: 'Xivumbeko',
    notifications: 'Switiviso swi pfuriwile',
    save: 'Hlayisa swihlawulekisi',
    saved: 'Swihlawulekisi swi hlayisiwile.',
    saveError: 'A swi kotekanga ku hlayisa.',
    loadError: 'Ku hoxe xihoxo loko ku hlayiwa.',
    about: 'Hi app',
    personalFinance: 'Vulawuri bya mali ya munhu',
    light: 'Ku vonakala',
    dark: 'Munyama'
  },

  zu: {
    back: 'Emuva',
    settings: 'Izilungiselelo',
    preferences: 'Okuncamelayo',
    personalize: 'Yenza uhlelo luhambisane nawe',
    configure: 'Lungisa uhlelo ngokwezintandokazi zakho.',
    currency: 'Imali',
    language: 'Ulimi',
    theme: 'Itimu',
    notifications: 'Izaziso zivuliwe',
    save: 'Londoloza izilungiselelo',
    saved: 'Izilungiselelo zilondoloziwe.',
    saveError: 'Izilungiselelo azikwazanga ukulondolozwa.',
    loadError: 'Kube nephutha ekulayisheni.',
    about: 'Mayelana nohlelo',
    personalFinance: 'Ukuphathwa kwezimali zakho',
    light: 'Ukukhanya',
    dark: 'Ubumnyama'
  },

  es: {
    back: 'Volver',
    settings: 'Configuración',
    preferences: 'Preferencias',
    personalize: 'Personaliza tu experiencia',
    configure: 'Configura la aplicación según tus preferencias.',
    currency: 'Moneda',
    language: 'Idioma',
    theme: 'Tema',
    notifications: 'Notificaciones activadas',
    save: 'Guardar configuración',
    saved: 'Configuración guardada correctamente.',
    saveError: 'No se pudo guardar la configuración.',
    loadError: 'Error al cargar la configuración.',
    about: 'Acerca de la aplicación',
    personalFinance: 'Gestión de finanzas personales',
    light: 'Claro',
    dark: 'Oscuro'
  },

  'zh-CN': {
    back: '返回',
    settings: '设置',
    preferences: '偏好设置',
    personalize: '个性化您的体验',
    configure: '根据您的偏好配置应用程序。',
    currency: '货币',
    language: '语言',
    theme: '主题',
    notifications: '启用通知',
    save: '保存设置',
    saved: '设置已成功保存。',
    saveError: '无法保存设置。',
    loadError: '加载设置时出错。',
    about: '关于应用',
    personalFinance: '个人财务管理',
    light: '浅色',
    dark: '深色'
  },

  fr: {
    back: 'Retour',
    settings: 'Paramètres',
    preferences: 'Préférences',
    personalize: 'Personnalisez votre expérience',
    configure: 'Configurez l’application selon vos préférences.',
    currency: 'Devise',
    language: 'Langue',
    theme: 'Thème',
    notifications: 'Notifications activées',
    save: 'Enregistrer les paramètres',
    saved: 'Paramètres enregistrés avec succès.',
    saveError: 'Impossible d’enregistrer les paramètres.',
    loadError: 'Erreur lors du chargement des paramètres.',
    about: 'À propos de l’application',
    personalFinance: 'Gestion des finances personnelles',
    light: 'Clair',
    dark: 'Sombre'
  }
}

const currentLanguage = computed(() => {
  return translations[settings.language] || translations.pt
})

function t(key) {
  return currentLanguage.value[key] || translations.pt[key] || key
}

const currencyOptions = [
  { label: 'Metical (MZN)', value: 'MZN' },
  { label: 'US Dollar (USD)', value: 'USD' },
  { label: 'Euro (EUR)', value: 'EUR' },
  { label: 'South African Rand (ZAR)', value: 'ZAR' }
]

const languageOptions = [
  { label: 'Português', value: 'pt' },
  { label: 'English', value: 'en' },
  { label: 'Changana', value: 'ts' },
  { label: 'Zulu (isiZulu)', value: 'zu' },
  { label: 'Español', value: 'es' },
  { label: '中文（简体）', value: 'zh-CN' },
  { label: 'Français', value: 'fr' }
]

const themeOptions = computed(() => [
  { label: t('light'), value: 'light' },
  { label: t('dark'), value: 'dark' }
])

// Sincronizar o idioma com vue-i18n
watch(
  () => settings.language,
  newLanguage => {
    locale.value = newLanguage
    document.documentElement.lang = newLanguage
  },
  { immediate: true }
)

// Aplicar tema imediatamente
watch(
  () => settings.theme,
  newTheme => {
    Dark.set(newTheme === 'dark')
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
    await settings.saveSettings()
    message.value = t('saved')
  } catch (err) {
    error.value = err.message || t('saveError')
  }
}

onMounted(async () => {
  try {
    await settings.loadSettings()

    // Sincronizar o idioma depois de carregar as preferências
    locale.value = settings.language

    // Aplicar tema depois de carregar as preferências
    Dark.set(settings.theme === 'dark')
  } catch (err) {
    error.value = err.message || t('loadError')
  }
})
</script>

<style scoped>
.settings-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 18px 18px 110px;
  color: var(--kf-text, #35191d);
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
  background: var(--kf-surface-soft, #f4e5df);
  color: var(--kf-primary, #701d2d);
}

.page-intro {
  margin: 30px 0 22px;
}

.eyebrow {
  color: var(--kf-primary, #701d2d);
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
  color: var(--kf-text-muted, #8c7773);
  font-size: 14px;
}

.settings-card {
  margin-bottom: 20px;
  padding: 22px;
  border: 1px solid var(--kf-border, #eadbd5);
  border-radius: 24px;
  background: var(--kf-surface, #fffaf6);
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
  color: var(--kf-text-muted, #8c7773);
  font-size: 13px;
}

.save-button {
  min-height: 48px;
  border-radius: 14px;
  background: var(--kf-primary, #701d2d);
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
  background: #f0e5df;
  color: #701d2d;
}

.error {
  background: #fbe8e6;
  color: #a33a45;
}

.about-row {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--kf-primary, #701d2d);
}

.about-row div {
  display: grid;
  gap: 5px;
}

.about-row small {
  color: var(--kf-text-muted, #8c7773);
}

/* Ajustes para tema escuro */
:global(body.body--dark) .settings-page {
  color: #f5e9e6;
}

:global(body.body--dark) .settings-card {
  background: #25191c;
  border-color: #493238;
}

:global(body.body--dark) .settings-header .q-btn {
  background: #3b252b;
  color: #f4dce2;
}

:global(body.body--dark) .field span,
:global(body.body--dark) .page-intro p:last-child,
:global(body.body--dark) .about-row small {
  color: #c5adb2;
}

:global(body.body--dark) .success {
  background: #3b252b;
  color: #f4dce2;
}

:global(body.body--dark) .error {
  background: #49272c;
  color: #ffc7cc;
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
