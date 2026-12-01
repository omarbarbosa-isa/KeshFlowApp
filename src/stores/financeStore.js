import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import useSupabase from '@/boot/supabase'

export const useFinanceStore = defineStore('finance', () => {
  const { supabase } = useSupabase()

  // Estado
  const userId = ref(null)
  const transactions = ref([])
  const budget = ref(null)
  const savingsGoals = ref([])
  const profile = ref(null)
  const settings = ref(null)

  const loading = ref(false)
  const saving = ref(false)
  const error = ref(null)

  // Datas
  const now = new Date()

  const currentMonth = computed(() => {
    const date = new Date()
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
  })

  // Transacções do mês actual
  const monthlyTransactions = computed(() => {
    const date = new Date()
    const year = date.getFullYear()
    const month = date.getMonth()

    return transactions.value.filter(transaction => {
      const createdAt = new Date(transaction.created_at)

      return createdAt.getFullYear() === year && createdAt.getMonth() === month
    })
  })

  // Receitas
  const totalIncome = computed(() =>
    transactions.value
      .filter(transaction => transaction.type === 'income')
      .reduce((total, transaction) => total + Number(transaction.amount), 0)
  )

  // Despesas
  const totalExpenses = computed(() =>
    transactions.value
      .filter(transaction => transaction.type === 'expense')
      .reduce((total, transaction) => total + Number(transaction.amount), 0)
  )

  // Saldo total
  const balance = computed(() => totalIncome.value - totalExpenses.value)

  // Receitas do mês
  const monthlyIncome = computed(() =>
    monthlyTransactions.value
      .filter(transaction => transaction.type === 'income')
      .reduce((total, transaction) => total + Number(transaction.amount), 0)
  )

  // Despesas do mês
  const monthlyExpenses = computed(() =>
    monthlyTransactions.value
      .filter(transaction => transaction.type === 'expense')
      .reduce((total, transaction) => total + Number(transaction.amount), 0)
  )

  // Percentagem utilizada do orçamento
  const budgetPercentage = computed(() => {
    if (!budget.value || Number(budget.value.amount) <= 0) {
      return 0
    }

    return Math.min(
      100,
      (monthlyExpenses.value / Number(budget.value.amount)) * 100
    )
  })

  const budgetExceeded = computed(() => {
    return budget.value && monthlyExpenses.value > Number(budget.value.amount)
  })

  // Total das metas
  const totalSavingsTarget = computed(() =>
    savingsGoals.value
      .filter(goal => goal.status === 'active')
      .reduce((total, goal) => total + Number(goal.target_amount), 0)
  )

  const totalSavings = computed(() =>
    savingsGoals.value
      .filter(goal => goal.status === 'active')
      .reduce((total, goal) => total + Number(goal.current_amount), 0)
  )

  const savingsPercentage = computed(() => {
    if (totalSavingsTarget.value <= 0) {
      return 0
    }

    return Math.min(100, (totalSavings.value / totalSavingsTarget.value) * 100)
  })

  // Movimentos recentes
  const recentTransactions = computed(() =>
    [...transactions.value]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 5)
  )

  // Obter utilizador autenticado
  async function getCurrentUser() {
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('Utilizador não autenticado.')

    userId.value = user.id
    return user
  }

  // Carregar transacções
  async function fetchTransactions() {
    const user = await getCurrentUser()

    const { data, error: queryError } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (queryError) throw queryError

    transactions.value = data || []
  }

  // Criar transacção
  async function addTransaction(form) {
    const user = await getCurrentUser()

    const amount = Number(form.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Introduza um valor válido.')
    }

    if (!form.category) {
      throw new Error('Seleccione uma categoria.')
    }

    saving.value = true

    try {
      const payload = {
        user_id: user.id,
        type: form.type,
        amount,
        category: form.category,
        description: form.description?.trim() || null
      }

      const { data, error: insertError } = await supabase
        .from('transactions')
        .insert(payload)
        .select()
        .single()

      if (insertError) throw insertError

      transactions.value.unshift(data)
      return data
    } finally {
      saving.value = false
    }
  }

  // Actualizar transacção
  async function updateTransaction(id, form) {
    const amount = Number(form.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Introduza um valor válido.')
    }

    saving.value = true

    try {
      const payload = {
        type: form.type,
        amount,
        category: form.category,
        description: form.description?.trim() || null
      }

      const { data, error: updateError } = await supabase
        .from('transactions')
        .update(payload)
        .eq('id', id)
        .select()
        .single()

      if (updateError) throw updateError

      const index = transactions.value.findIndex(item => item.id === id)

      if (index !== -1) {
        transactions.value[index] = data
      }

      return data
    } finally {
      saving.value = false
    }
  }

  // Eliminar transacção
  async function deleteTransaction(id) {
    const { error: deleteError } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    transactions.value = transactions.value.filter(item => item.id !== id)
  }

  // Carregar orçamento do mês
  async function fetchBudget() {
    const user = await getCurrentUser()

    const { data, error: queryError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('month_start', currentMonth.value)
      .maybeSingle()

    if (queryError) throw queryError

    budget.value = data
  }

  // Guardar orçamento
  async function saveBudget(amount) {
    const user = await getCurrentUser()
    const value = Number(amount)

    if (!Number.isFinite(value) || value <= 0) {
      throw new Error('O orçamento deve ser superior a zero.')
    }

    saving.value = true

    try {
      const { data, error: saveError } = await supabase
        .from('budgets')
        .upsert(
          {
            user_id: user.id,
            month_start: currentMonth.value,
            amount: value,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: 'user_id,month_start'
          }
        )
        .select()
        .single()

      if (saveError) throw saveError

      budget.value = data
      return data
    } finally {
      saving.value = false
    }
  }

  // Carregar metas de poupança
  async function fetchSavingsGoals() {
    const user = await getCurrentUser()

    const { data, error: queryError } = await supabase
      .from('savings_goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (queryError) throw queryError

    savingsGoals.value = data || []
  }

  // Criar meta
  async function addSavingsGoal(form) {
    const user = await getCurrentUser()
    const target = Number(form.target_amount)

    if (!form.title?.trim()) {
      throw new Error('Introduza o nome da meta.')
    }

    if (!Number.isFinite(target) || target <= 0) {
      throw new Error('Introduza um valor de meta válido.')
    }

    const payload = {
      user_id: user.id,
      title: form.title.trim(),
      target_amount: target,
      current_amount: Number(form.current_amount || 0),
      target_date: form.target_date || null,
      status: 'active'
    }

    const { data, error: insertError } = await supabase
      .from('savings_goals')
      .insert(payload)
      .select()
      .single()

    if (insertError) throw insertError

    savingsGoals.value.unshift(data)
    return data
  }

  // Actualizar valor poupado
  async function updateSavingsGoal(id, currentAmount) {
    const value = Number(currentAmount)

    if (!Number.isFinite(value) || value < 0) {
      throw new Error('Introduza um valor de poupança válido.')
    }

    const goal = savingsGoals.value.find(item => item.id === id)

    if (!goal) {
      throw new Error('Meta não encontrada.')
    }

    const status = value >= Number(goal.target_amount) ? 'completed' : 'active'

    const { data, error: updateError } = await supabase
      .from('savings_goals')
      .update({
        current_amount: value,
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    const index = savingsGoals.value.findIndex(item => item.id === id)

    if (index !== -1) {
      savingsGoals.value[index] = data
    }

    return data
  }

  // Eliminar meta
  async function deleteSavingsGoal(id) {
    const { error: deleteError } = await supabase
      .from('savings_goals')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    savingsGoals.value = savingsGoals.value.filter(item => item.id !== id)
  }

  // Carregar perfil
  async function fetchProfile() {
    const user = await getCurrentUser()

    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (queryError) throw queryError

    profile.value = data
  }

  // Actualizar perfil
  async function updateProfile(form) {
    const user = await getCurrentUser()

    const payload = {
      user_id: user.id,
      full_name: form.full_name?.trim() || null,
      email: user.email,
      phone: form.phone?.trim() || null,
      avatar_url: form.avatar_url || null,
      updated_at: new Date().toISOString()
    }

    const { data, error: updateError } = await supabase
      .from('profiles')
      .upsert(payload, {
        onConflict: 'user_id'
      })
      .select()
      .single()

    if (updateError) throw updateError

    profile.value = data
    return data
  }

  // Carregar definições
  async function fetchSettings() {
    const user = await getCurrentUser()

    const { data, error: queryError } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (queryError) throw queryError

    settings.value = data
  }

  // Guardar definições
  async function saveSettings(form) {
    const user = await getCurrentUser()

    const payload = {
      user_id: user.id,
      currency: form.currency || 'MZN',
      language: form.language || 'pt',
      theme: form.theme || 'light',
      notifications_enabled: Boolean(form.notifications_enabled),
      updated_at: new Date().toISOString()
    }

    const { data, error: saveError } = await supabase
      .from('user_settings')
      .upsert(payload, {
        onConflict: 'user_id'
      })
      .select()
      .single()

    if (saveError) throw saveError

    settings.value = data
    return data
  }

  // Carregar todos os dados financeiros
  async function loadAll() {
    loading.value = true
    error.value = null

    try {
      await getCurrentUser()

      await Promise.all([
        fetchTransactions(),
        fetchBudget(),
        fetchSavingsGoals(),
        fetchProfile(),
        fetchSettings()
      ])
    } catch (err) {
      error.value = err.message || 'Não foi possível carregar os dados.'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Limpar dados quando a sessão terminar
  function clearData() {
    userId.value = null
    transactions.value = []
    budget.value = null
    savingsGoals.value = []
    profile.value = null
    settings.value = null
    error.value = null
  }

  return {
    userId,
    transactions,
    budget,
    savingsGoals,
    profile,
    settings,
    loading,
    saving,
    error,

    currentMonth,
    monthlyTransactions,
    totalIncome,
    totalExpenses,
    balance,
    monthlyIncome,
    monthlyExpenses,
    budgetPercentage,
    budgetExceeded,
    totalSavingsTarget,
    totalSavings,
    savingsPercentage,
    recentTransactions,

    getCurrentUser,
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    fetchBudget,
    saveBudget,
    fetchSavingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    fetchProfile,
    updateProfile,
    fetchSettings,
    saveSettings,
    loadAll,
    clearData
  }
})
