<template>
  <main class="finance-page">
    <header>
      <p class="eyebrow">{{ t('pages.objectives') }}</p>
      <h1>{{ t('pages.savingsGoals') }}</h1>
      <p>{{ t('pages.savingsIntro') }}</p>
    </header>

    <section class="panel">
      <h2>{{ t('pages.newGoal') }}</h2>

      <form @submit.prevent="createGoal">
        <label>
          {{ t('pages.goalName') }}
          <input
            v-model="form.title"
            required
            :placeholder="t('pages.goalPlaceholder')"
          />
        </label>

        <label>
          {{ t('pages.targetAmount') }}
          <input
            v-model="form.target_amount"
            type="number"
            min="0.01"
            step="0.01"
            required
          />
        </label>

        <label>
          {{ t('pages.currentSaved') }}
          <input
            v-model="form.current_amount"
            type="number"
            min="0"
            step="0.01"
          />
        </label>

        <label>
          {{ t('pages.targetDate') }}
          <input v-model="form.target_date" type="date" />
        </label>

        <button type="submit" :disabled="finance.saving"> {{ t('pages.createGoal') }} </button>
      </form>

      <p v-if="message" class="success">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <section class="panel">
      <h2>{{ t('pages.overallProgress') }}</h2>

      <div class="metric">
        <span>{{ t('pages.totalSaved') }}</span>
        <strong class="income">{{ money(finance.totalSavings) }}</strong>
      </div>

      <div class="metric">
        <span>{{ t('pages.activeGoalsTotal') }}</span>
        <strong>{{ money(finance.totalSavingsTarget) }}</strong>
      </div>

      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: finance.savingsPercentage + '%' }"
        ></div>
      </div>

      <p class="muted">{{ finance.savingsPercentage.toFixed(1) }}% alcançado</p>
    </section>

    <section class="goals-section">
      <h2>{{ t('pages.myGoals') }}</h2>

      <p v-if="finance.loading" class="muted">{{ t('pages.loadingGoals') }}</p>

      <p v-else-if="finance.savingsGoals.length === 0" class="muted">
        {{ t('pages.noGoals') }}
      </p>

      <article
        v-for="goal in finance.savingsGoals"
        :key="goal.id"
        class="goal-card"
      >
        <div class="goal-heading">
          <div>
            <h3>{{ goal.title }}</h3>
            <p v-if="goal.target_date" class="muted">
              Prazo: {{ dateFormat(goal.target_date) }}
            </p>
          </div>

          <span class="status" :class="goal.status">
            {{
              goal.status === 'completed'
                ? 'Concluída'
                : goal.status === 'paused'
                  ? 'Pausada'
                  : 'Activa'
            }}
          </span>
        </div>

        <div class="metric">
          <span>{{ t('pages.saved') }}</span>
          <strong>{{ money(goal.current_amount) }}</strong>
        </div>

        <div class="metric">
          <span>{{ t('pages.target') }}</span>
          <strong>{{ money(goal.target_amount) }}</strong>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: goalPercentage(goal) + '%' }"
          ></div>
        </div>

        <form class="update-form" @submit.prevent="updateGoal(goal)">
          <label>
            {{ t('pages.updateSavedAmount') }}
            <input
              v-model="goalInputs[goal.id]"
              type="number"
              min="0"
              step="0.01"
              required
            />
          </label>

          <button type="submit">{{ t('pages.update') }}</button>

          <button type="button" class="delete-button" @click="removeGoal(goal)">
            {{ t('pages.delete') }}
          </button>
        </form>
      </article>
    </section>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { onMounted, reactive, ref } from 'vue'
import { useFinanceStore } from '@/stores/financeStore'

const { t } = useI18n()

const finance = useFinanceStore()

const form = reactive({
  title: '',
  target_amount: '',
  current_amount: '0',
  target_date: ''
})

const goalInputs = reactive({})
const message = ref('')
const error = ref('')

function money(value) {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency: 'MZN'
  }).format(Number(value || 0))
}

function dateFormat(value) {
  return new Intl.DateTimeFormat('pt-MZ', {
    dateStyle: 'medium'
  }).format(new Date(`${value}T00:00:00`))
}

function goalPercentage(goal) {
  const target = Number(goal.target_amount)

  if (target <= 0) return 0

  return Math.min(100, (Number(goal.current_amount) / target) * 100)
}

async function createGoal() {
  message.value = ''
  error.value = ''

  try {
    const goal = await finance.addSavingsGoal(form)

    goalInputs[goal.id] = String(goal.current_amount)

    form.title = ''
    form.target_amount = ''
    form.current_amount = '0'
    form.target_date = ''

    message.value = t('pages.goalCreated')
  } catch (err) {
    error.value = err.message || t('pages.goalCreateError')
  }
}

async function updateGoal(goal) {
  message.value = ''
  error.value = ''

  try {
    await finance.updateSavingsGoal(goal.id, goalInputs[goal.id])

    message.value = t('pages.goalUpdated')
  } catch (err) {
    error.value = err.message || t('pages.goalUpdateError')
  }
}

async function removeGoal(goal) {
  if (!window.confirm(`Eliminar a meta "${goal.title}"?`)) {
    return
  }

  try {
    await finance.deleteSavingsGoal(goal.id)
    delete goalInputs[goal.id]
    message.value = t('pages.goalDeleted')
  } catch (err) {
    error.value = err.message || t('pages.goalDeleteError')
  }
}

onMounted(async () => {
  try {
    await finance.fetchSavingsGoals()

    finance.savingsGoals.forEach(goal => {
      goalInputs[goal.id] = String(goal.current_amount)
    })
  } catch (err) {
    error.value = err.message || 'Erro ao carregar metas.'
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

.panel,
.goal-card {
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

form {
  margin-bottom: 12px;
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
  padding: 12px 18px;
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
  padding: 12px 0;
  border-bottom: 1px solid #edf1ef;
}

.metric span {
  color: #71817d;
}

.income {
  color: #168653;
}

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

.goal-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.goal-heading h3 {
  margin: 0;
}

.status {
  height: fit-content;
  padding: 6px 10px;
  border-radius: 20px;
  background: #eaf5f1;
  color: #087c6b;
  font-size: 12px;
}

.status.completed {
  background: #eaf6e9;
  color: #168653;
}

.status.paused {
  background: #f2f0e8;
  color: #8a7540;
}

.update-form {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 10px;
  margin-top: 18px;
}

.update-form label {
  flex: 1;
  min-width: 180px;
}

.delete-button {
  background: #fff0f1;
  color: #c43d4b;
}

.success {
  color: #168653;
}

.error {
  color: #c43d4b;
}

@media (max-width: 550px) {
  .finance-page {
    padding: 20px 14px;
  }

  .goal-heading {
    flex-direction: column;
  }
}
</style>
