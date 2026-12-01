<template>
  <main class="finance-page">
    <header>
      <p class="eyebrow">{{ t('pages.planning') }}</p>
      <h1>{{ t('pages.monthlyBudget') }}</h1>
      <p>{{ t('pages.budgetIntro') }}</p>
    </header>

    <section class="panel">
      <h2>{{ t('pages.setBudget') }}</h2>

      <form @submit.prevent="save">
        <label>
          {{ t('pages.monthlyLimit') }}
          <input
            v-model="amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            :placeholder="t('pages.budgetExample')"
          />
        </label>

        <button type="submit" :disabled="finance.saving">
          {{ finance.saving ? 'A guardar...' : 'Guardar orçamento' }}
        </button>
      </form>

      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <section class="panel">
      <h2>{{ t('pages.monthSummary') }}</h2>

      <div class="metric">
        <span>{{ t('pages.budgetSet') }}</span>
        <strong>{{ money(finance.budget?.amount || 0) }}</strong>
      </div>

      <div class="metric">
        <span>{{ t('pages.spent') }}</span>
        <strong class="expense">{{ money(finance.monthlyExpenses) }}</strong>
      </div>

      <div class="metric">
        <span>{{ t('pages.available') }}</span>
        <strong :class="remaining < 0 ? 'expense' : 'income'">
          {{ money(remaining) }}
        </strong>
      </div>

      <div class="progress-track">
        <div
          class="progress-fill"
          :class="{ exceeded: finance.budgetExceeded }"
          :style="{ width: finance.budgetPercentage + '%' }"
        ></div>
      </div>

      <p class="progress-label">
        {{ finance.budgetPercentage.toFixed(1) }}% utilizado
      </p>

      <p v-if="finance.budgetExceeded" class="warning">
        {{ t('pages.budgetExceeded') }}
      </p>

      <p v-else-if="finance.budget" class="success">
        {{ t('pages.withinBudget') }}
      </p>

      <p v-else class="muted">
        {{ t('pages.noBudget') }}
      </p>
    </section>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { computed, onMounted, ref } from 'vue'
import { useFinanceStore } from '@/stores/financeStore'

const { t } = useI18n()

const finance = useFinanceStore()

const amount = ref('')
const message = ref('')
const error = ref('')

const remaining = computed(
  () => Number(finance.budget?.amount || 0) - finance.monthlyExpenses
)

function money(value) {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency: 'MZN'
  }).format(Number(value || 0))
}

async function save() {
  message.value = ''
  error.value = ''

  try {
    await finance.saveBudget(amount.value)
    message.value = 'Orçamento guardado com sucesso.'
  } catch (err) {
    error.value = err.message || 'Não foi possível guardar o orçamento.'
  }
}

onMounted(async () => {
  try {
    await Promise.all([finance.fetchBudget(), finance.fetchTransactions()])

    if (finance.budget) {
      amount.value = String(finance.budget.amount)
    }
  } catch (err) {
    error.value = err.message || 'Erro ao carregar o orçamento.'
  }
})
</script>

<style scoped>
.finance-page {
  max-width: 850px;
  margin: auto;
  padding: 28px 20px 60px;
  color: #183b36;
}

header {
  margin-bottom: 24px;
}

.eyebrow {
  color: #079b84;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
}

h1 {
  margin: 6px 0;
  font-size: 34px;
}

header p:last-child,
.muted {
  color: #788782;
}

.panel {
  padding: 24px;
  margin-bottom: 20px;
  border: 1px solid #e2ebe7;
  border-radius: 20px;
  background: white;
}

h2 {
  margin: 0 0 20px;
  font-size: 21px;
}

form,
label {
  display: grid;
  gap: 12px;
}

label {
  color: #71817d;
}

input {
  padding: 13px;
  border: 1px solid #dce6e2;
  border-radius: 12px;
  font: inherit;
}

button {
  justify-self: start;
  padding: 13px 20px;
  border: 0;
  border-radius: 12px;
  background: #079b84;
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.metric {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid #edf1ef;
}

.metric span {
  color: #71817d;
}

.income {
  color: #168653;
}

.expense {
  color: #d34b57;
}

.progress-track {
  height: 13px;
  margin-top: 22px;
  overflow: hidden;
  border-radius: 20px;
  background: #eaf1ee;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #0aa58c;
  transition: width 0.3s ease;
}

.progress-fill.exceeded {
  background: #d34b57;
}

.progress-label {
  color: #71817d;
  font-size: 13px;
}

.warning,
.error {
  color: #c43d4b;
}

.success {
  color: #168653;
}

@media (max-width: 550px) {
  .finance-page {
    padding: 20px 14px;
  }

  .metric {
    font-size: 14px;
  }
}
</style>
