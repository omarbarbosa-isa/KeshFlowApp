<template>
  <main class="profile-page">
    <!-- Cabeçalho -->
    <header class="page-header">
      <button
        class="back-button"
        type="button"
        :aria-label="t('pages.back')"
        @click="goBack"
      >
        <q-icon name="arrow_back" size="22px" />
      </button>

      <div class="header-text">
        <p class="eyebrow">KESHFLOW · CONTA</p>
        <h1>{{ t('pages.profile') }}</h1>
        <p class="subtitle">{{ t('pages.profileSubtitle') }}</p>
      </div>
    </header>

    <!-- Cartão de identificação -->
    <section class="profile-card">
      <div class="profile-avatar">
        <q-icon name="person" size="42px" />
      </div>

      <div class="profile-info">
        <h2>{{ form.full_name || 'Utilizador KeshFlow' }}</h2>
        <p>{{ userEmail || 'Conta pessoal' }}</p>
      </div>
    </section>

    <!-- Dados pessoais -->
    <section class="form-card">
      <div class="section-heading">
        <div>
          <p class="section-label">{{ t('pages.personalInfo') }}</p>
          <h2>{{ t('pages.personalData') }}</h2>
        </div>

        <q-icon name="manage_accounts" size="25px" class="heading-icon" />
      </div>

      <form @submit.prevent="save">
        <label class="form-field">
          <span>{{ t('pages.fullName') }}</span>

          <input
            v-model.trim="form.full_name"
            type="text"
            :placeholder="t('pages.yourFullName')"
            maxlength="100"
            autocomplete="name"
            required
          />
        </label>

        <label class="form-field">
          <span>Email</span>

          <input
            :value="userEmail"
            type="email"
            disabled
            autocomplete="email"
          />

          <small>
            {{ t('pages.emailLocked') }}
          </small>
        </label>

        <label class="form-field">
          <span>{{ t('pages.phone') }}</span>

          <input
            v-model.trim="form.phone"
            type="tel"
            placeholder="+258 84 000 0000"
            maxlength="20"
            autocomplete="tel"
          />
        </label>

        <button class="save-button" type="submit" :disabled="saving">
          <q-icon :name="saving ? 'hourglass_empty' : 'save'" size="20px" />

          {{ saving ? 'A guardar...' : 'Guardar perfil' }}
        </button>
      </form>

      <div v-if="message" class="feedback success" role="status">
        <q-icon name="check_circle" size="19px" />
        <span>{{ message }}</span>
      </div>

      <div v-if="error" class="feedback error" role="alert">
        <q-icon name="error" size="19px" />
        <span>{{ error }}</span>
      </div>
    </section>

    <!-- Conta -->
    <section class="account-card">
      <div class="section-heading">
        <div>
          <p class="section-label">{{ t('pages.security') }}</p>
          <h2>{{ t('pages.account') }}</h2>
        </div>

        <q-icon name="shield" size="25px" class="heading-icon" />
      </div>

      <button class="account-action" type="button" @click="goToSettings">
        <span class="action-icon">
          <q-icon name="settings" size="22px" />
        </span>

        <span class="action-text">
          <strong>{{ t('pages.settings') }}</strong>
          <small>{{ t('pages.appPreferences') }}</small>
        </span>

        <q-icon name="chevron_right" size="22px" />
      </button>

      <button
        class="account-action logout-action"
        type="button"
        :disabled="loggingOut"
        @click="logout"
      >
        <span class="action-icon logout-icon">
          <q-icon name="logout" size="22px" />
        </span>

        <span class="action-text">
          <strong>
            {{ loggingOut ? 'A terminar sessão...' : 'Terminar sessão' }}
          </strong>
          <small>{{ t('pages.logoutSubtitle') }}</small>
        </span>

        <q-icon name="chevron_right" size="22px" />
      </button>
    </section>

    <p class="app-version"> {{ t('pages.appDescription') }} </p>
  </main>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import useSupabase from '@/boot/supabase'
import { useAuthStore } from '@/stores/authStore'
import { useFinanceStore } from '@/stores/financeStore'

const { t } = useI18n()

const router = useRouter()
const authStore = useAuthStore()
const finance = useFinanceStore()

const { supabase } = useSupabase()

const form = reactive({
  full_name: '',
  phone: ''
})

const message = ref('')
const error = ref('')
const saving = ref(false)
const loggingOut = ref(false)

const userEmail = computed(() => {
  return finance.profile?.email || authStore.user?.email || ''
})

async function save() {
  message.value = ''
  error.value = ''

  const fullName = form.full_name.trim()
  const phone = form.phone.trim()

  if (!fullName) {
    error.value = 'Introduza o seu nome completo.'
    return
  }

  saving.value = true

  try {
    // Actualizar os dados pessoais na tabela profiles.
    await finance.updateProfile({
      full_name: fullName,
      phone
    })

    // Actualizar também os metadados do utilizador Supabase.
    const { data, error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: fullName
      }
    })

    if (updateError) {
      throw updateError
    }

    // Sincronizar o utilizador no estado local.
    if (data?.user) {
      authStore.user = data.user
    }

    // Actualizar o formulário com os dados guardados.
    form.full_name = fullName
    form.phone = phone

    message.value = 'Perfil actualizado com sucesso.'
  } catch (err) {
    console.error('Erro ao actualizar perfil:', err)

    error.value = err.message || 'Não foi possível actualizar o perfil.'
  } finally {
    saving.value = false
  }
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.replace({ name: 'dashboard' })
  }
}

function goToSettings() {
  router.push({ name: 'settings' })
}

async function logout() {
  error.value = ''
  message.value = ''

  loggingOut.value = true

  try {
    await authStore.logout()

    await router.replace({ name: 'login' })
  } catch (err) {
    console.error('Erro ao terminar sessão:', err)

    error.value = err.message || 'Não foi possível terminar sessão.'
  } finally {
    loggingOut.value = false
  }
}

onMounted(async () => {
  error.value = ''

  try {
    await finance.fetchProfile()

    form.full_name =
      finance.profile?.full_name ||
      authStore.user?.user_metadata?.full_name ||
      ''

    form.phone = finance.profile?.phone || ''
  } catch (err) {
    console.error('Erro ao carregar perfil:', err)

    error.value = err.message || 'Erro ao carregar perfil.'
  }
})
</script>

<style scoped>
.profile-page {
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
  padding: 24px 18px 125px;
  color: #321b20;
}

/* Cabeçalho */

.page-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 24px;
}

.back-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  margin-top: 2px;
  border: 1px solid #eadbd5;
  border-radius: 15px;
  background: #f5e8e1;
  color: #70202f;
  cursor: pointer;
  transition: background 180ms ease;
}

.back-button:hover {
  background: #ead5cc;
}

.header-text {
  min-width: 0;
}

.eyebrow {
  margin: 0 0 7px;
  color: #7b2636;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.page-header h1 {
  margin: 0;
  color: #321b20;
  font-size: 30px;
  font-weight: 850;
  line-height: 1.2;
}

.subtitle {
  margin: 8px 0 0;
  color: #927d76;
  font-size: 13px;
  line-height: 1.5;
}

/* Cartão do utilizador */

.profile-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 22px;
  border: 1px solid #812d3d;
  border-radius: 25px;
  background: linear-gradient(135deg, #792334, #5f1929);
  color: #fffaf6;
  box-shadow: 0 8px 20px rgba(94, 25, 41, 0.12);
}

.profile-avatar {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #fffaf6;
  color: #70202f;
}

.profile-info {
  min-width: 0;
}

.profile-info h2 {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: 17px;
  font-weight: 800;
}

.profile-info p {
  margin: 7px 0 0;
  overflow-wrap: anywhere;
  color: #f0d9d4;
  font-size: 12px;
}

/* Cartões */

.form-card,
.account-card {
  margin-bottom: 20px;
  padding: 22px;
  border: 1px solid #eadbd5;
  border-radius: 25px;
  background: #fffaf6;
  box-shadow: 0 5px 16px rgba(72, 35, 39, 0.035);
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.section-label {
  margin: 0 0 5px;
  color: #a18479;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.section-heading h2 {
  margin: 0;
  color: #321b20;
  font-size: 19px;
  font-weight: 850;
}

.heading-icon {
  color: #7b2636;
}

/* Formulário */

form {
  display: grid;
  gap: 18px;
}

.form-field {
  display: grid;
  gap: 8px;
}

.form-field span {
  color: #50363a;
  font-size: 12px;
  font-weight: 750;
}

.form-field input {
  box-sizing: border-box;
  width: 100%;
  min-height: 49px;
  padding: 13px 14px;
  border: 1px solid #e8d9d2;
  border-radius: 15px;
  outline: none;
  background: #f8eee8;
  color: #321b20;
  font-family: inherit;
  font-size: 14px;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease;
}

.form-field input:focus {
  border-color: #7b2636;
  box-shadow: 0 0 0 3px rgba(123, 38, 54, 0.09);
}

.form-field input:disabled {
  background: #f2e7e1;
  color: #a9958d;
  cursor: not-allowed;
}

.form-field small {
  color: #a18b83;
  font-size: 10px;
  line-height: 1.5;
}

/* Botão guardar */

.save-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 51px;
  margin-top: 2px;
  padding: 13px 20px;
  border: 0;
  border-radius: 16px;
  background: #70202f;
  color: #fffaf6;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition:
    background 180ms ease,
    transform 180ms ease;
}

.save-button:hover {
  background: #5c1727;
}

.save-button:active {
  transform: scale(0.985);
}

.save-button:disabled {
  opacity: 0.65;
  cursor: wait;
}

/* Mensagens */

.feedback {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 16px;
  padding: 13px;
  border-radius: 13px;
  font-size: 12px;
  line-height: 1.5;
}

.success {
  background: #f0e5dc;
  color: #70202f;
}

.error {
  background: #fbe8e5;
  color: #a33a45;
}

/* Acções da conta */

.account-action {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 15px 0;
  border: 0;
  border-bottom: 1px solid #eadbd5;
  background: transparent;
  color: #321b20;
  text-align: left;
  cursor: pointer;
}

.account-action:last-child {
  border-bottom: 0;
}

.action-icon {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  border-radius: 15px;
  background: #f3e5dd;
  color: #70202f;
}

.logout-icon {
  background: #f8e6e3;
  color: #a33a45;
}

.action-text {
  display: grid;
  flex: 1;
  gap: 5px;
  min-width: 0;
}

.action-text strong {
  font-size: 13px;
  font-weight: 800;
}

.action-text small {
  color: #a18b83;
  font-size: 11px;
}

.account-action > q-icon:last-child {
  color: #a18b83;
}

.logout-action:disabled {
  opacity: 0.6;
  cursor: wait;
}

/* Rodapé */

.app-version {
  margin: 25px 0 0;
  color: #b09a91;
  font-size: 10px;
  text-align: center;
}

/* Ecrãs maiores */

@media (min-width: 600px) {
  .profile-page {
    padding-top: 32px;
  }

  .form-card,
  .account-card {
    padding: 26px;
  }
}
</style>
