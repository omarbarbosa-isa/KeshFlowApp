<template>
  <main class="transactions-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">KESHFLOW</p>
        <h1>{{ t('pages.transactionsTitle') }}</h1>
        <p>{{ t('pages.transactionsIntro') }}</p>
      </div>
    </header>

    <section class="summary-grid">
      <article class="summary-card income-card">
        <span>{{ t('pages.income') }}</span>
        <strong>{{ money(finance.monthlyIncome) }}</strong>
      </article>

      <article class="summary-card expense-card">
        <span>{{ t('pages.expenses') }}</span>
        <strong>{{ money(finance.monthlyExpenses) }}</strong>
      </article>
    </section>

    <section class="transaction-form card">
      <h2>{{ editingId ? 'Editar movimento' : 'Novo movimento' }}</h2>

      <form @submit.prevent="submitTransaction">
        <label>
          {{ t('pages.transactionType') }}
          <select v-model="form.type" required>
            <option value="income">{{ t('pages.incomeType') }}</option>
            <option value="expense">{{ t('pages.expenseType') }}</option>
          </select>
        </label>

        <label>
          {{ t('pages.amount') }}
          <input
            v-model="form.amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            :placeholder="t('pages.amountExample')"
          />
        </label>

        <label>
          {{ t('pages.category') }}
          <select v-model="form.category" required>
            <option disabled value="">{{ t('pages.select') }}</option>
            <option
              v-for="category in categories"
              :key="category"
              :value="category"
            >
              {{ category }}
            </option>
          </select>
        </label>

        <label>
          {{ t('pages.description') }}
          <input
            v-model="form.description"
            type="text"
            maxlength="200"
            :placeholder="t('pages.transactionPlaceholder')"
          />
        </label>

        <div class="form-actions">
          <button type="submit" :disabled="finance.saving">
            {{
              finance.saving
                ? 'A guardar...'
                : editingId
                  ? 'Actualizar'
                  : 'Registar'
            }}
          </button>

          <button
            v-if="editingId"
            type="button"
            class="secondary-button"
            @click="cancelEdit"
          >
            {{ t('pages.cancel') }}
          </button>
        </div>
      </form>

      <p v-if="message" class="success-message">{{ message }}</p>
      <p v-if="pageError" class="error-message">{{ pageError }}</p>
    </section>

    <section class="history-section">
      <div class="history-heading">
        <h2>{{ t('pages.history') }}</h2>

        <button type="button" class="refresh-button" @click="refresh">
          {{ t('pages.update') }}
        </button>
      </div>

      <div class="filters">
        <input
          v-model="search"
          type="search"
          :placeholder="t('pages.searchTransaction')"
        />

        <select v-model="typeFilter">
          <option value="all">{{ t('pages.all') }}</option>
          <option value="income">{{ t('pages.income') }}</option>
          <option value="expense">{{ t('pages.expenses') }}</option>
        </select>
      </div>

      <p v-if="finance.loading" class="empty-state">
        {{ t('pages.loadingTransactions') }}
      </p>

      <p v-else-if="filteredTransactions.length === 0" class="empty-state">
        {{ t('pages.noTransactions') }}
      </p>

      <article
        v-for="transaction in filteredTransactions"
        :key="transaction.id"
        class="transaction-item"
      >
        <div class="transaction-icon" :class="transaction.type">
          {{ transaction.type === 'income' ? '+' : '−' }}
        </div>

        <div class="transaction-details">
          <strong>{{ transaction.description || transaction.category }}</strong>
          <span
            >{{ transaction.category }} ·
            {{ dateFormat(transaction.created_at) }}</span
          >
        </div>

        <div class="transaction-value" :class="transaction.type">
          <strong>
            {{ transaction.type === 'income' ? '+' : '-' }}
            {{ money(transaction.amount) }}
          </strong>

          <div class="item-actions">
            <button type="button" @click="startEdit(transaction)">
              {{ t('pages.edit') }}
            </button>

            <button
              type="button"
              class="delete-button"
              @click="removeTransaction(transaction)"
            >
              {{ t('pages.delete') }}
            </button>
          </div>
        </div>
      </article>
    </section>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { computed, onMounted, reactive, ref } from 'vue'
import { useFinanceStore } from '@/stores/financeStore'

const { t } = useI18n()

const finance = useFinanceStore()

const editingId = ref(null)
const search = ref('')
const typeFilter = ref('all')
const message = ref('')
const pageError = ref('')

const categories = [
  'Salário',
  'Negócio',
  'Freelance',
  'Alimentação',
  'Transporte',
  'Habitação',
  'Saúde',
  'Educação',
  'Lazer',
  'Compras',
  'Contas',
  'Poupança',
  'Outros'
]

const form = reactive({
  type: 'expense',
  amount: '',
  category: '',
  description: ''
})

const filteredTransactions = computed(() => {
  const term = search.value.trim().toLowerCase()

  return finance.transactions.filter(transaction => {
    const matchesType =
      typeFilter.value === 'all' || transaction.type === typeFilter.value

    const matchesSearch =
      !term ||
      String(transaction.description || '')
        .toLowerCase()
        .includes(term) ||
      String(transaction.category || '')
        .toLowerCase()
        .includes(term)

    return matchesType && matchesSearch
  })
})

function money(value) {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency: 'MZN',
    minimumFractionDigits: 2
  }).format(Number(value || 0))
}

function dateFormat(value) {
  return new Intl.DateTimeFormat('pt-MZ', {
    dateStyle: 'medium'
  }).format(new Date(value))
}

function resetForm() {
  editingId.value = null
  form.type = 'expense'
  form.amount = ''
  form.category = ''
  form.description = ''
}

function cancelEdit() {
  resetForm()
  pageError.value = ''
  message.value = ''
}

function startEdit(transaction) {
  editingId.value = transaction.id
  form.type = transaction.type
  form.amount = String(transaction.amount)
  form.category = transaction.category
  form.description = transaction.description || ''

  message.value = ''
  pageError.value = ''

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

async function submitTransaction() {
  message.value = ''
  pageError.value = ''

  try {
    if (editingId.value) {
      await finance.updateTransaction(editingId.value, form)
      message.value = t('pages.transactionUpdated')
    } else {
      await finance.addTransaction(form)
      message.value = t('pages.transactionCreated')
    }

    resetForm()
  } catch (error) {
    pageError.value = error.message || t('pages.transactionSaveError')
  }
}

async function removeTransaction(transaction) {
  const confirmed = window.confirm(
    `Deseja eliminar o movimento "${transaction.description || transaction.category}"?`
  )

  if (!confirmed) return

  pageError.value = ''
  message.value = ''

  try {
    await finance.deleteTransaction(transaction.id)
    message.value = t('pages.transactionDeleted')
  } catch (error) {
    pageError.value = error.message || t('pages.deleteError')
  }
}

async function refresh() {
  pageError.value = ''

  try {
    await finance.fetchTransactions()
  } catch (error) {
    pageError.value = error.message || t('pages.refreshError')
  }
}

onMounted(refresh)
</script>

<style scoped>
.transactions-page {
  max-width: 1050px;
  margin: 0 auto;
  padding: 28px 20px 60px;
  color: #183b36;
}

.page-header {
  margin-bottom: 24px;
}

.eyebrow {
  color: #0b9d86;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
}

h1 {
  margin: 6px 0;
  font-size: clamp(28px, 4vw, 38px);
}

.page-header p:last-child {
  color: #72817d;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.summary-card,
.card {
  background: white;
  border: 1px solid #e3ebe8;
  border-radius: 20px;
  padding: 22px;
  box-shadow: 0 8px 24px rgba(20, 70, 60, 0.04);
}

.summary-card {
  display: grid;
  gap: 10px;
}

.summary-card span {
  color: #71817d;
}

.summary-card strong {
  font-size: 23px;
}

.income-card strong,
.income {
  color: #168653;
}

.expense-card strong,
.expense {
  color: #d34b57;
}

.transaction-form {
  margin-bottom: 30px;
}

h2 {
  margin: 0 0 18px;
  font-size: 21px;
}

form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

label {
  display: grid;
  gap: 8px;
  color: #64736f;
  font-size: 14px;
}

input,
select {
  width: 100%;
  min-width: 0;
  padding: 13px;
  border: 1px solid #dce6e2;
  border-radius: 12px;
  background: #fff;
  color: #183b36;
  font: inherit;
}

input:focus,
select:focus {
  outline: 2px solid #16a68f;
  outline-offset: 1px;
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

button {
  border: 0;
  border-radius: 12px;
  padding: 12px 18px;
  background: #079b84;
  color: white;
  font-weight: 700;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.secondary-button,
.refresh-button {
  background: #eaf5f1;
  color: #087c6b;
}

.success-message {
  color: #168653;
}

.error-message {
  color: #c43d4b;
}

.history-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.filters {
  display: grid;
  grid-template-columns: 1fr 180px;
  gap: 12px;
  margin-bottom: 16px;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid #edf1ef;
}

.transaction-icon {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #edf6f1;
  font-size: 22px;
}

.transaction-icon.expense {
  background: #fff0f1;
}

.transaction-details {
  display: grid;
  gap: 5px;
  flex: 1;
  min-width: 0;
}

.transaction-details span {
  color: #84918d;
  font-size: 12px;
}

.transaction-value {
  text-align: right;
}

.item-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 8px;
}

.item-actions button {
  padding: 6px 9px;
  font-size: 11px;
  background: #edf5f2;
  color: #087c6b;
}

.item-actions .delete-button {
  background: #fff0f1;
  color: #c43d4b;
}

.empty-state {
  padding: 25px;
  text-align: center;
  color: #82908c;
}

@media (max-width: 600px) {
  .transactions-page {
    padding: 20px 14px 45px;
  }

  form,
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .filters {
    grid-template-columns: 1fr;
  }

  .transaction-item {
    align-items: flex-start;
  }

  .transaction-value strong {
    font-size: 13px;
  }
}
</style>
