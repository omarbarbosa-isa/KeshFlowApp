<template>
  <q-form ref="formRef" greedy class="column" @submit.prevent="handleRegister">
    <!-- MENSAGEM DE ERRO -->
    <q-banner
      v-if="errorMessage"
      rounded
      dense
      class="bg-red-1 text-red-9 q-mb-md q-pa-sm"
    >
      <template #avatar>
        <q-icon name="error_outline" color="red-8" />
      </template>

      {{ errorMessage }}
    </q-banner>

    <!-- MENSAGEM DE SUCESSO -->
    <q-banner
      v-if="successMessage"
      rounded
      dense
      class="bg-green-1 text-teal-10 q-mb-md q-pa-sm"
    >
      <template #avatar>
        <q-icon name="check_circle_outline" color="teal-8" />
      </template>

      {{ successMessage }}
    </q-banner>

    <!-- NOME COMPLETO -->
    <AuthInput
      v-model="fullName"
      :label="t('pages.fullName')"
      placeholder="Ex.: Omar Barbosa"
      autocomplete="name"
      :rules="nameRules"
      :disable="authStore.loading"
    />

    <!-- E-MAIL -->
    <AuthInput
      v-model="email"
      label="E-mail"
      type="email"
      placeholder="exemplo@dominio.com"
      autocomplete="email"
      :rules="emailRules"
      :disable="authStore.loading"
    />

    <!-- PALAVRA-PASSE -->
    <AuthInput
      v-model="password"
      label="Palavra-passe"
      placeholder="••••••••"
      autocomplete="new-password"
      is-password
      :rules="passwordRules"
      :disable="authStore.loading"
    />

    <!-- CONFIRMAR PALAVRA-PASSE -->
    <AuthInput
      v-model="confirmPassword"
      label="Confirmar Palavra-passe"
      placeholder="••••••••"
      autocomplete="new-password"
      is-password
      reactive-rules
      :rules="confirmPasswordRules"
      :disable="authStore.loading"
    />

    <!-- TERMOS E PRIVACIDADE -->
    <p class="text-center text-caption text-teal-9 q-mt-sm q-mb-md">
      Ao continuar, concorda com os
      <span class="text-weight-bold"> Termos de Utilização </span>
      e
      <span class="text-weight-bold"> Política de Privacidade </span>.
    </p>

    <!-- BOTÃO CRIAR CONTA -->
    <div class="column items-center">
      <AuthButton
        type="submit"
        :label="t('pages.createAccount')"
        variant="primary"
        :loading="authStore.loading"
        :disable="authStore.loading"
      />
    </div>

    <!-- LINK PARA LOGIN -->
    <div class="text-center q-mt-lg text-caption text-teal-10">
      Já tem uma conta?

      <router-link
        :to="{ name: 'login' }"
        class="text-weight-bold text-teal-8"
        style="text-decoration: none"
      >
        Iniciar sessão
      </router-link>
    </div>
  </q-form>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { ref } from 'vue'
import { useRouter } from 'vue-router'

import AuthButton from '@/components/AuthButton.vue'
import AuthInput from '@/components/AuthInput.vue'

import { useAuthStore } from '@/stores/authStore'
import { mapAuthError } from '@/utils/authErrors'
const { t } = useI18n()

const authStore = useAuthStore()
const router = useRouter()

// REFERÊNCIA DO FORMULÁRIO
const formRef = ref(null)

// CAMPOS DO FORMULÁRIO
const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

// MENSAGENS
const errorMessage = ref('')
const successMessage = ref('')

// VALIDAÇÃO DO NOME
const nameRules = [
  val => !!val?.trim() || 'Introduza o seu nome completo.',

  val => val.trim().length >= 3 || 'O nome deve ter pelo menos 3 caracteres.'
]

// VALIDAÇÃO DO E-MAIL
const emailRules = [
  val => !!val?.trim() || t('pages.enterEmail'),

  val =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ||
    t('pages.validEmail')
]

// VALIDAÇÃO DA PALAVRA-PASSE
const passwordRules = [
  val => !!val || 'Introduza uma palavra-passe.',

  val => val.length >= 6 || t('pages.passwordLength')
]

// VALIDAÇÃO DA CONFIRMAÇÃO
const confirmPasswordRules = [
  val => !!val || 'Confirme a sua palavra-passe.',

  val => val === password.value || t('pages.passwordMismatch')
]

// REGISTAR UTILIZADOR
async function handleRegister() {
  errorMessage.value = ''
  successMessage.value = ''

  const valid = await formRef.value?.validate()

  if (!valid || authStore.loading) return

  try {
    const data = await authStore.register({
      full_name: fullName.value.trim(),
      email: email.value.trim(),
      password: password.value
    })

    // SE A SESSÃO FOR CRIADA AUTOMATICAMENTE
    if (data?.session) {
      await router.replace({
        name: 'dashboard'
      })

      return
    }

    // REGISTO COM CONFIRMAÇÃO DE E-MAIL
    successMessage.value =
      'Conta criada com sucesso! Verifique o seu e-mail para confirmar o registo antes de iniciar sessão.'

    // LIMPAR CAMPOS SENSÍVEIS
    fullName.value = ''
    password.value = ''
    confirmPassword.value = ''
  } catch (error) {
    errorMessage.value = mapAuthError(error)
  }
}
</script>