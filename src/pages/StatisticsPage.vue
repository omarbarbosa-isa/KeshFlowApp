<template>
  <main class="page">
    <header>
      <p class="eyebrow">{{ t('pages.financialAnalysis') }}</p>
      <h1>Estatísticas</h1>
    </header>

    <section class="panel">
      <label>
        {{ t('pages.period') }}
        <select v-model="period">
          <option value="month">{{ t('pages.thisMonth') }}</option>
          <option value="week">{{ t('pages.thisWeek') }}</option>
          <option value="all">{{ t('pages.allHistory') }}</option>
        </select>
      </label>

      <div class="stats-grid">
        <article>
          <span>{{ t('pages.income') }}</span>
          <strong class="income">{{ money(income) }}</strong>
        </article>

        <article>
          <span>{{ t('pages.expenses') }}</span>
          <strong class="expense">{{ money(expenses) }}</strong>
        </article>

        <article>
          <span>{{ t('pages.periodBalance') }}</span>
          <strong>{{ money(income - expenses) }}</strong>
        </article>
      </div>
    </section>

    <section class="panel">
      <h2>{{ t('pages.expensesByCategory') }}</h2>

      <p v-if="categoryTotals.length === 0" class="muted">
        {{ t('pages.noPeriodExpenses') }}
      </p>

      <div
        v-for="item in categoryTotals"
        :key="item.category"
        class="category-row"
      >
        <div class="category-heading">
          <span>{{ item.category }}</span>
          <strong>{{ money(item.amount) }}</strong>
        </div>

        <div class="track">
          <div class="fill" :style="{ width: item.percentage + '%' }"></div>
        </div>

        <small>{{ item.percentage.toFixed(1) }}%</small>
      </div>
    </section>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { computed, onMounted, ref } from 'vue'
import { useFinanceStore } from '@/stores/financeStore'

const { t } = useI18n()

const finance = useFinanceStore()
const period = ref('month')

const selectedTransactions = computed(() => {
  const now = new Date()

  return finance.transactions.filter(transaction => {
    const date = new Date(transaction.created_at)

    if (period.value === 'all') return true

    if (period.value === 'month') {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      )
    }

    const startOfWeek = new Date(now)
    const day = startOfWeek.getDay()
    startOfWeek.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
    startOfWeek.setHours(0, 0, 0, 0)

    return date >= startOfWeek
  })
})

const income = computed(() =>
  selectedTransactions.value
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)
)

const expenses = computed(() =>
  selectedTransactions.value
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)
)

const categoryTotals = computed(() => {
  const totals = {}

  selectedTransactions.value
    .filter(item => item.type === 'expense')
    .forEach(item => {
      const category = item.category || 'Outros'
      totals[category] = (totals[category] || 0) + Number(item.amount)
    })

  const total = Object.values(totals).reduce((sum, value) => sum + value, 0)

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total ? (amount / total) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount)
})

function money(value) {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency: 'MZN'
  }).format(Number(value || 0))
}

onMounted(async () => {
  if (finance.transactions.length === 0) {
    await finance.fetchTransactions()
  }
})
</script>

<style scoped>
.page {
  max-width: 900px;
  margin: auto;
  padding: 28px 20px 60px;
  color: #183b36;
}

.eyebrow {
  color: #079b84;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
}

h1 {
  font-size: 34px;
}

.panel {
  padding: 24px;
  margin-bottom: 20px;
  border: 1px solid #e2ebe7;
  border-radius: 20px;
  background: white;
}

label {
  display: grid;
  gap: 10px;
  color: #71817d;
}

select {
  padding: 12px;
  border: 1px solid #dce6e2;
  border-radius: 12px;
  font: inherit;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-top: 22px;
}

.stats-grid article {
  display: grid;
  gap: 10px;
  padding: 16px;
  border-radius: 14px;
  background: #f5f9f7;
}

.stats-grid span,
.muted {
  color: #71817d;
}

.income {
  color: #168653;
}

.expense {
  color: #d34b57;
}

.category-row {
  padding: 15px 0;
  border-bottom: 1px solid #edf1ef;
}

.category-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.track {
  height: 10px;
  margin: 10px 0 5px;
  overflow: hidden;
  border-radius: 20px;
  background: #eaf1ee;
}

.fill {
  height: 100%;
  background: #0aa58c;
  border-radius: inherit;
}

small {
  color: #71817d;
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
