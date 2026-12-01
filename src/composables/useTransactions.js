import { ref } from 'vue'
import useSupabase from '@/boot/supabase'

export default function useTransactions() {
  const { supabase } = useSupabase()

  const transactions = ref([])
  const loading = ref(false)
  const error = ref(null)

  // CONSULTAR MOVIMENTOS DO UTILIZADOR
  async function fetchTransactions() {
    loading.value = true
    error.value = null

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        transactions.value = []
        return
      }

      const { data, error: queryError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (queryError) throw queryError

      transactions.value = data || []
    } catch (err) {
      error.value = err.message || 'Erro ao carregar transacções.'
      throw err
    } finally {
      loading.value = false
    }
  }

  // REGISTAR MOVIMENTO
  async function addTransaction(transaction) {
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
      throw new Error('É necessário iniciar sessão.')
    }

    const payload = {
      user_id: user.id,
      type: transaction.type,
      amount: Number(transaction.amount),
      category: transaction.category,
      description: transaction.description || null
    }

    const { data, error: insertError } = await supabase
      .from('transactions')
      .insert(payload)
      .select()
      .single()

    if (insertError) throw insertError

    transactions.value.unshift(data)

    return data
  }

  // ELIMINAR MOVIMENTO
  async function deleteTransaction(id) {
    const { error: deleteError } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    transactions.value = transactions.value.filter(
      transaction => transaction.id !== id
    )
  }

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    addTransaction,
    deleteTransaction
  }
}
