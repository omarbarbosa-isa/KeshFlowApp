import { defineBoot } from '#q-app'
import { Dark } from 'quasar'
import { i18n, setAppLanguage } from '@/i18n'

export default defineBoot(({ app }) => {
  const savedLanguage = window.localStorage.getItem('keshflow_language') || 'pt'
  const savedTheme = window.localStorage.getItem('keshflow_theme') || 'light'

  setAppLanguage(savedLanguage)
  Dark.set(savedTheme === 'dark')

  app.use(i18n)
})
