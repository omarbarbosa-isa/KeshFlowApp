<template>
  <q-page class="flex flex-center">
    <div class="column items-center">
      <div class="column items-center">
        <div class="col self-center text-h2 text-center"
          >{{ t('pages.welcomeApp') }}
        </div>
      </div>

      <q-btn
        class="q-mt-xl q-mb-xl"
        color="primary"
        to="/second"
        :label="t('pages.goSecond')"
        no-caps
      />
    </div>
  </q-page>
</template>

<script setup>
const { t } = useI18n()

import { useI18n } from 'vue-i18n'

//
</script>
