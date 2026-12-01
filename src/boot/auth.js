import { defineBoot } from '#q-app'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const settingsStore = useSettingsStore()
await settingsStore.loadSettings()

export default defineBoot(async ({ store, router }) => {
  const authStore = useAuthStore(store)

  // Inicializar e verificar a sessão existente.
  await authStore.initialize()

  // A aplicação deve começar sem sessão activa.
  if (authStore.isAuthenticated) {
    await authStore.logout()
  }

  // Proteger as páginas privadas.
  router.beforeEach(to => {
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      return {
        name: 'login',
        query: {
          redirect: to.fullPath
        }
      }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      return {
        name: 'dashboard'
      }
    }

    return true
  })
})
