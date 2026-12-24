<script setup>
import { onMounted, ref } from "vue";
import { applyManage, createGame } from "./api";
import ShopPanel from "./components/ShopPanel.vue";
import ManageForm from "./components/ManageForm.vue";
import EventLog from "./components/EventLog.vue";

const sessionKey = ref(null);
const config = ref(null);
const state = ref(null);
const period = ref(0);
const bestWealth = ref(null);
const isFinished = ref(false);
const log = ref([]);
const error = ref(null);
const loading = ref(false);

const start = async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await createGame();
    sessionKey.value = data.session_key;
    config.value = data.config;
    state.value = data.state;
    period.value = data.period;
    bestWealth.value = data.best_expected_wealth;
    isFinished.value = data.is_finished;
    log.value = [];
  } catch (e) {
    error.value = e.response?.data?.error ?? e.message;
  } finally {
    loading.value = false;
  }
};

const submitManage = async (manage) => {
  loading.value = true;
  error.value = null;
  try {
    const data = await applyManage(sessionKey.value, manage);
    state.value = data.state;
    period.value = data.period;
    bestWealth.value = data.best_expected_wealth;
    isFinished.value = data.is_finished;
    log.value.unshift({ period: data.period, event: data.event });
  } catch (e) {
    error.value = e.response?.data?.error ?? e.message;
  } finally {
    loading.value = false;
  }
};

onMounted(start);
</script>

<template>
  <div class="min-h-screen p-6 max-w-5xl mx-auto space-y-6">
    <header class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Папа Карло: бизнес</h1>
      <button class="btn-primary" :disabled="loading" @click="start">
        Новая игра
      </button>
    </header>

    <p v-if="error" class="p-3 rounded-lg bg-red-900/50 text-red-200">
      {{ error }}
    </p>

    <template v-if="state && config">
      <ShopPanel
          :config="config"
          :state="state"
          :period="period"
          :best-wealth="bestWealth"
      />

      <ManageForm
          v-if="!isFinished"
          :config="config"
          :state="state"
          :loading="loading"
          @submit="submitManage"
      />

      <p v-else class="p-4 rounded-lg bg-emerald-900/50 text-emerald-200">
        Игра окончена. Итоговый капитал: {{ state.money }}
      </p>

      <EventLog :log="log" :config="config" />
    </template>
  </div>
</template>