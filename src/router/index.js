import { defineRouter } from '#q-app'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory
} from 'vue-router'

import routes from '@/router/routes.js'

export default defineRouter(() => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const router = createRouter({
    routes: routes,
    scrollBehavior: () => ({
      left: 0,
      top: 0
    }),
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE)
  })

  return router
})
