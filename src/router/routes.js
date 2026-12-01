export default [
  // Entrada da aplicação
  {
    path: '/',
    name: 'launch',
    component: () => import('@/pages/LaunchPage.vue'),
    meta: {
      title: 'KeshFlow'
    }
  },

  // Autenticação
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('@/pages/LoginPage.vue'),
        meta: {
          guestOnly: true,
          title: 'Bem-vindo'
        }
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('@/pages/RegisterPage.vue'),
        meta: {
          guestOnly: true,
          title: 'Criar Conta'
        }
      },
      {
        path: 'forgot-password',
        name: 'forgot-password',
        component: () => import('@/pages/ForgotPasswordPage.vue'),
        meta: {
          guestOnly: true,
          title: 'Recuperar Palavra-passe'
        }
      }
    ]
  },

  // Área autenticada com navegação principal
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/pages/DashboardPage.vue'),
        meta: {
          title: 'KeshFlow'
        }
      },
      {
        path: 'transactions',
        name: 'transactions',
        component: () => import('@/pages/TransactionsPage.vue'),
        meta: {
          title: 'Transacções'
        }
      },
      {
        path: 'budget',
        name: 'budget',
        component: () => import('@/pages/BudgetPage.vue'),
        meta: {
          title: 'Orçamento'
        }
      },
      {
        path: 'savings',
        name: 'savings',
        component: () => import('@/pages/SavingsPage.vue'),
        meta: {
          title: 'Metas de Poupança'
        }
      },
      {
        path: 'statistics',
        name: 'statistics',
        component: () => import('@/pages/StatisticsPage.vue'),
        meta: {
          title: 'Estatísticas'
        }
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/pages/ProfilePage.vue'),
        meta: {
          title: 'Perfil'
        }
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/pages/SettingsPage.vue'),
        meta: {
          title: 'Definições'
        }
      }
    ]
  },

  // Página não encontrada
  {
    path: '/:catchAll(.*)*',
    name: 'not-found',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]
