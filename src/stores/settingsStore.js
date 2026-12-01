import { defineStore } from 'pinia'
import { ref } from 'vue'
import { Dark, LocalStorage } from 'quasar'
import useSupabase from '@/boot/supabase'
import { setAppLanguage } from '@/i18n'

export const useSettingsStore = defineStore('settings', () => {
  const { supabase } = useSupabase()

  const currency = ref('MZN')
  const language = ref('pt')
  const theme = ref('light')
  const notifications = ref(true)

  const loading = ref(false)
  const error = ref('')

  // Aplicar tema global
  function applyTheme() {
    Dark.set(theme.value === 'dark')
    window.localStorage.setItem('keshflow_theme', theme.value)
  }

  // Guardar moeda localmente
  function applyCurrency() {
    window.localStorage.setItem('keshflow_currency', currency.value)
  }

  // Guardar idioma localmente
  function applyLanguage() {
    LocalStorage.set('keshflow_language', language.value)

    setAppLanguage(language.value)

    if (typeof document !== 'undefined') {
      document.documentElement.lang = language.value
    }
  }

  // Guardar as preferências no armazenamento local
  function saveLocalSettings() {
    LocalStorage.set('keshflow_currency', currency.value)
    LocalStorage.set('keshflow_language', language.value)
    LocalStorage.set('keshflow_theme', theme.value)
    LocalStorage.set('keshflow_notifications', notifications.value)
  }

  // Carregar preferências locais
  function loadLocalSettings() {
    currency.value = LocalStorage.getItem('keshflow_currency') || 'MZN'

    language.value = LocalStorage.getItem('keshflow_language') || 'pt'

    theme.value = LocalStorage.getItem('keshflow_theme') || 'light'

    notifications.value = LocalStorage.getItem('keshflow_notifications') ?? true
  }

  // Aplicar todas as definições
  function applySettings() {
    applyTheme()
    applyCurrency()
    applyLanguage()
  }

  // Carregar definições
  async function loadSettings() {
    loading.value = true
    error.value = ''

    try {
      // Primeiro carregar as preferências locais
      loadLocalSettings()
      applySettings()

      // Verificar sessão sem provocar AuthSessionMissingError
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) {
        throw sessionError
      }

      const user = sessionData.session?.user

      // Sem sessão: manter as preferências locais
      if (!user) {
        return
      }

      // Com sessão: procurar definições na base de dados
      const { data, error: queryError } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (queryError) {
        throw queryError
      }

      // Actualizar apenas se existir registo
      if (data) {
        currency.value = data.currency || currency.value
        language.value = data.language || language.value
        theme.value = data.theme || theme.value

        notifications.value = data.notifications_enabled ?? notifications.value
      }

      // Aplicar e sincronizar preferências
      applySettings()
      saveLocalSettings()
    } catch (err) {
      error.value = err.message || 'Erro ao carregar definições.'

      console.error('Erro ao carregar definições:', err)
    } finally {
      loading.value = false
    }
  }

  // Guardar definições
  async function saveSettings() {
    loading.value = true
    error.value = ''

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) {
        throw sessionError
      }

      const user = sessionData.session?.user

      if (!user) {
        throw new Error('Inicie sessão para guardar as definições.')
      }

      const payload = {
        user_id: user.id,
        currency: currency.value,
        language: language.value,
        theme: theme.value,
        notifications_enabled: notifications.value
      }

      const { error: saveError } = await supabase
        .from('user_settings')
        .upsert(payload, {
          onConflict: 'user_id'
        })

      if (saveError) {
        throw saveError
      }

      // Aplicar e guardar localmente após sucesso
      applySettings()
      saveLocalSettings()
    } catch (err) {
      error.value = err.message || 'Erro ao guardar definições.'

      console.error('Erro ao guardar definições:', err)

      throw err
    } finally {
      loading.value = false
    }
  }

  // Formatar valores monetários

  function formatMoney(value) {
    const locales = {
      pt: 'pt-MZ',
      en: 'en-US',
      ts: 'pt-MZ',
      zu: 'zu-ZA',
      es: 'es-ES',
      'zh-CN': 'zh-CN',
      fr: 'fr-FR'
    }

    return new Intl.NumberFormat(locales[language.value] || 'pt-MZ', {
      style: 'currency',
      currency: currency.value,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(value || 0))
  }

  return {
    currency,
    language,
    theme,
    notifications,
    loading,
    error,

    loadSettings,
    saveSettings,
    applySettings,
    formatMoney
  }
})
