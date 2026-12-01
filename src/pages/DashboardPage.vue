<template>
  <main class="dashboard">
    <header class="hero">
      <div class="hero-content">
        <p class="welcome">Bem-vindo à KeshFlow</p>
        <h1>Olá, {{ userName }}</h1>
        <p>Organize o seu dinheiro com inteligência.</p>
      </div>

      <!-- Botão de perfil com fotografia -->
      <button
        class="profile-button"
        @click="go('profile')"
        aria-label="Perfil"
        type="button"
      >
        <img
          v-if="userPhoto"
          :src="userPhoto"
          alt="Fotografia do utilizador"
          class="profile-photo"
        />

        <span v-else class="profile-avatar">
          {{ userInitials }}
        </span>
      </button>
    </header>

    <section v-if="finance.error" class="error-panel">
      <p>{{ finance.error }}</p>
      <button @click="loadDashboard">Tentar novamente</button>
    </section>

    <!-- Saldo principal -->
    <section class="balance-card">
      <div class="balance-heading">
        <span>Saldo total</span>

        <button class="eye-button" @click="hideBalance = !hideBalance">
          {{ hideBalance ? 'Mostrar' : 'Ocultar' }}
        </button>
      </div>

      <strong class="balance-value">
        {{ hideBalance ? '•••••••' : money(finance.balance) }}
      </strong>

      <p>Receitas menos despesas</p>

      <div class="monthly-summary">
        <div>
          <span>Receitas deste mês</span>
          <strong>{{ money(finance.monthlyIncome) }}</strong>
        </div>

        <div>
          <span>Despesas deste mês</span>
          <strong>{{ money(finance.monthlyExpenses) }}</strong>
        </div>
      </div>
    </section>

    <!-- Receitas e despesas -->
    <section class="totals-grid">
      <article class="total-card">
        <div class="total-icon income-icon">↙</div>
        <span>Receitas</span>
        <strong class="income">
          {{ money(finance.totalIncome) }}
        </strong>
      </article>

      <article class="total-card">
        <div class="total-icon expense-icon">↗</div>
        <span>Despesas</span>
        <strong class="expense">
          {{ money(finance.totalExpenses) }}
        </strong>
      </article>
    </section>

    <!-- Orçamento mensal -->
    <section class="panel">
      <div class="panel-heading">
        <h2>Orçamento mensal</h2>
        <button class="icon-button" @click="go('budget')"> ⌂ </button>
      </div>

      <template v-if="finance.budget">
        <div class="metric">
          <span>Limite</span>
          <strong>{{ money(finance.budget.amount) }}</strong>
        </div>

        <div class="metric">
          <span>Gasto este mês</span>
          <strong class="expense">
            {{ money(finance.monthlyExpenses) }}
          </strong>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :class="{ exceeded: finance.budgetExceeded }"
            :style="{ width: finance.budgetPercentage + '%' }"
          ></div>
        </div>

        <p v-if="finance.budgetExceeded" class="warning">
          Ultrapassou o orçamento mensal.
        </p>

        <p v-else class="muted">
          {{ finance.budgetPercentage.toFixed(1) }}% do orçamento utilizado.
        </p>
      </template>

      <p v-else class="muted">
        Defina o seu orçamento para acompanhar as despesas do mês.
      </p>

      <button class="text-button" @click="go('budget')">
        {{ finance.budget ? 'Gerir orçamento' : 'Definir orçamento' }}
      </button>
    </section>

    <!-- Metas de poupança -->
    <section class="panel">
      <div class="panel-heading">
        <h2>Meta de poupança</h2>

        <button class="icon-button" @click="go('savings')"> ◆ </button>
      </div>

      <template v-if="finance.savingsGoals.length">
        <div class="metric">
          <span>Total poupado</span>
          <strong class="income">
            {{ money(finance.totalSavings) }}
          </strong>
        </div>

        <div class="metric">
          <span>Objectivo total</span>
          <strong>
            {{ money(finance.totalSavingsTarget) }}
          </strong>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: finance.savingsPercentage + '%' }"
          ></div>
        </div>

        <p class="muted">
          {{ finance.savingsPercentage.toFixed(1) }}% alcançado.
        </p>
      </template>

      <p v-else class="muted">
        Crie uma meta para acompanhar o seu progresso financeiro.
      </p>

      <button class="text-button" @click="go('savings')">
        {{ finance.savingsGoals.length ? 'Ver metas' : 'Criar meta' }}
      </button>
    </section>

    <!-- Movimentos recentes -->
    <section class="panel">
      <div class="panel-heading">
        <h2>Movimentos recentes</h2>

        <button class="text-button" @click="go('transactions')">
          Ver todos
        </button>
      </div>

      <p v-if="finance.loading" class="muted"> A carregar movimentos... </p>

      <p v-else-if="finance.recentTransactions.length === 0" class="muted">
        Ainda não existem movimentos. Registe a sua primeira receita ou despesa.
      </p>

      <article
        v-for="transaction in finance.recentTransactions"
        :key="transaction.id"
        class="recent-item"
      >
        <div class="recent-icon" :class="transaction.type">
          {{ transaction.type === 'income' ? '+' : '−' }}
        </div>

        <div class="recent-description">
          <strong>
            {{ transaction.description || transaction.category }}
          </strong>

          <span>{{ transaction.category }}</span>
        </div>

        <strong :class="transaction.type">
          {{ transaction.type === 'income' ? '+' : '-' }}
          {{ money(transaction.amount) }}
        </strong>
      </article>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'
import { useSettingsStore } from '@/stores/settingsStore'

const router = useRouter()

const authStore = useAuthStore()
const finance = useFinanceStore()
const settings = useSettingsStore()

const hideBalance = ref(false)

// Fotografia do utilizador
const userPhoto = computed(() => {
  const user = authStore.user

  return (
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    user?.user_metadata?.photo_url ||
    user?.avatar_url ||
    ''
  )
})

// Iniciais caso não exista fotografia
const userInitials = computed(() => {
  const name =
    finance.profile?.full_name ||
    authStore.user?.user_metadata?.full_name ||
    authStore.user?.user_metadata?.name ||
    authStore.user?.email ||
    'U'

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')
})

// Nome do utilizador
const userName = computed(() => {
  return (
    finance.profile?.full_name ||
    authStore.user?.user_metadata?.full_name ||
    'Utilizador'
  )
})

// Formatação da moeda e idioma
function money(value) {
  const locale = settings.language === 'en' ? 'en-US' : 'pt-MZ'

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: settings.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value || 0))
}

// Navegação
function go(name) {
  router.push({ name })
}

// Carregar dados do Dashboard
async function loadDashboard() {
  try {
    await finance.loadAll()
  } catch (error) {
    console.error('Erro ao carregar Dashboard:', error)
  }
}

onMounted(loadDashboard)
</script>

<style scoped>
.dashboard {
  max-width: 1050px;
  margin: auto;
  padding: 0 20px 45px;
  color: #183b36;
}

.hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin: 0 -20px 24px;
  padding: 30px 28px;
  border-radius: 0 0 28px 28px;
  background: linear-gradient(120deg, #079b84, #13b69c);
  color: white;
}

.welcome {
  font-weight: 700;
}

.hero h1 {
  margin: 8px 0;
  font-size: clamp(25px, 4vw, 34px);
}

.hero p:last-child {
  margin-bottom: 0;
}

/* Fotografia do perfil */
.profile-button {
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  padding: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: white;
  color: #078b78;
  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
}

.profile-photo {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  border-radius: 50%;
}

.profile-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

/* Saldo */
.balance-card {
  padding: 25px;
  margin-bottom: 20px;
  border-radius: 25px;
  background: linear-gradient(120deg, #078b78, #13b69c);
  color: white;
}

.balance-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.eye-button {
  border: 0;
  background: transparent;
  color: white;
  cursor: pointer;
}

.balance-value {
  display: block;
  margin: 15px 0;
  font-size: clamp(30px, 5vw, 42px);
}

.balance-card > p {
  margin-bottom: 22px;
}

.monthly-summary {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.25);
}

.monthly-summary div {
  display: grid;
  gap: 8px;
}

.monthly-summary span {
  font-size: 13px;
}

/* Receitas e despesas */
.totals-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  margin-bottom: 20px;
}

.total-card,
.panel {
  padding: 22px;
  border: 1px solid #e2ebe7;
  border-radius: 20px;
  background: white;
}

.total-card {
  display: grid;
  gap: 10px;
}

.total-card span,
.muted {
  color: #788782;
}

.total-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 22px;
}

.income-icon {
  background: #eaf6e9;
  color: #168653;
}

.expense-icon {
  background: #fff0f1;
  color: #d34b57;
}

.income {
  color: #168653;
}

.expense {
  color: #d34b57;
}

/* Painéis */
.panel {
  margin-bottom: 20px;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}

.panel-heading h2 {
  margin: 0;
  font-size: 20px;
}

.icon-button {
  border: 0;
  background: transparent;
  color: #078b78;
  font-size: 22px;
  cursor: pointer;
}

.metric {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #edf1ef;
}

.metric span {
  color: #788782;
}

/* Barras de progresso */
.progress-track {
  height: 12px;
  margin-top: 18px;
  overflow: hidden;
  border-radius: 20px;
  background: #eaf1ee;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #0aa58c;
}

.progress-fill.exceeded {
  background: #d34b57;
}

.warning {
  color: #d34b57;
}

.text-button {
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: #078b78;
  font-weight: 700;
  cursor: pointer;
}

/* Movimentos recentes */
.recent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #edf1ef;
}

.recent-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #eaf6e9;
  color: #168653;
  font-size: 20px;
}

.recent-icon.expense {
  background: #fff0f1;
  color: #d34b57;
}

.recent-description {
  display: grid;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.recent-description span {
  color: #788782;
  font-size: 12px;
}

/* Navegação rápida */
.quick-navigation {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 15px;
  border-radius: 20px;
  background: #eaf5f1;
}

.quick-navigation button {
  display: grid;
  gap: 7px;
  justify-items: center;
  border: 0;
  background: transparent;
  color: #087c6b;
  font-size: 21px;
  cursor: pointer;
}

.quick-navigation span {
  font-size: 11px;
  font-weight: 700;
}

/* Erros */
.error-panel {
  padding: 16px;
  margin-bottom: 18px;
  border-radius: 14px;
  background: #fff0f1;
  color: #c43d4b;
}

.error-panel button {
  border: 0;
  background: transparent;
  color: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* Responsividade */
@media (max-width: 600px) {
  .dashboard {
    padding: 0 14px 35px;
  }

  .hero {
    margin: 0 -14px 18px;
    padding: 22px 18px;
  }

  .totals-grid {
    gap: 12px;
  }

  .total-card,
  .panel {
    padding: 17px;
  }

  .quick-navigation {
    grid-template-columns: repeat(4, 1fr);
  }

  .monthly-summary {
    font-size: 12px;
  }
}
</style>
