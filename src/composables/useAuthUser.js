import useSupabase from '@/boot/supabase'

export default function useAuthUser() {
  const { supabase } = useSupabase()

  // REGISTAR UTILIZADOR
  const register = async ({ email, password, full_name }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name
        },
        emailRedirectTo: `${window.location.origin}/#/login`
      }
    })

    if (error) throw error

    return data
  }

  // INICIAR SESSÃO
  const login = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error

    return data
  }

  // LOGIN COM REDES SOCIAIS
  const loginWithSocial = async provider => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider
    })

    if (error) throw error

    return data
  }

  // TERMINAR SESSÃO
  const logout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) throw error
  }

  // ACTUALIZAR DADOS DO UTILIZADOR
  const updated = async data => {
    const { data: result, error } = await supabase.auth.updateUser(data)

    if (error) throw error

    return result
  }

  // RECUPERAR PALAVRA-PASSE
  const sendPassResetEmail = async email => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email)

    if (error) throw error

    return data
  }

  // OBTER SESSÃO ACTUAL
  const getSession = async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error) throw error

    return data.session
  }

  // OBSERVAR ALTERAÇÕES DE AUTENTICAÇÃO
  const onAuthStateChange = callback => {
    return supabase.auth.onAuthStateChange(callback)
  }

  return {
    register,
    login,
    loginWithSocial,
    logout,
    updated,
    sendPassResetEmail,
    getSession,
    onAuthStateChange
  }
}
