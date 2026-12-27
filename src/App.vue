<script setup>
import { computed, ref } from "vue";
import { analyze, applyManage, createGame } from "./api";
import ShopPanel from "./components/ShopPanel.vue";
import ManageForm from "./components/ManageForm.vue";
import History from "./components/History.vue";

const levels = [
  { name: "Туториал", weeks: 1, hint: true, task: "Соберите план, который помещается во все ограничения. Алгоритм подсказывает ответ." },
  { name: "Симплекс", weeks: 1, task: "Найдите лучший план одной недели. Жёлтые шкалы показывают ограничения, в которые вы упёрлись." },
  { name: "Динамика", weeks: 4, task: "Четыре недели подряд. Непроданное остаётся на витрине." },
  { name: "Ожидание", weeks: 4, odds: true, task: "Используйте вероятности спроса, чтобы не произвести лишнего." },
  { name: "Против алгоритма", weeks: 4, task: "Наберите капитал не меньше прогноза алгоритма." },
];

const level = ref(null);
const game = ref(null);
const log = ref([]);
const options = ref([]);
const error = ref(null);
const loading = ref(false);

const finished = computed(() => game.value && (game.value.is_finished || log.value.length >= level.value.weeks));
const loss = computed(() => log.value.reduce((s, e) => s + Math.max(0, e.best.value - e.mine), 0));
const odds = computed(() => game.value.config.demand);

const run = async (action) => {
  loading.value = true;
  error.value = null;
  try {
    await action();
  } catch (e) {
    error.value = e.response?.data?.error ?? "Сервер не отвечает. Проверьте, что Django запущен.";
  } finally {
    loading.value = false;
  }
};

const start = (l) => run(async () => {
  game.value = null;
  const data = await createGame();
  options.value = await analyze(data.session_key);
  level.value = l;
  log.value = [];
  game.value = data;
});

const submit = (plan) => run(async () => {
  const g = game.value;
  const mine = options.value.find((o) => o.manage.join() === plan.join());
  if (!mine) throw { response: { data: { error: "Такой план недопустим." } } };
  const best = options.value[0];
  const data = await applyManage(g.session_key, plan);
  const demand = plan.map((_, i) => data.event.filter((e) => e === i).length);
  const sold = demand.map((d, i) => Math.min(d, g.state.storage[i] + plan[i]));
  log.value.unshift({
    week: data.period, plan, stock: [...g.state.storage], money: g.state.money, demand, sold, best, mine: mine.value,
    missed: demand.map((d, i) => d - sold[i]),
    revenue: sold.reduce((s, q, i) => s + q * g.config.products.prices[i], 0),
  });
  game.value = { ...g, ...data };
  options.value = !data.is_finished && data.period < level.value.weeks ? await analyze(g.session_key) : [];
});
</script>

<template>
  <div class="min-h-screen p-6 max-w-5xl mx-auto space-y-6">
    <header>
      <h1 class="text-3xl font-bold">Мастерская папы Карло</h1>
      <nav class="flex flex-wrap gap-2 mt-3">
        <button v-for="(l, i) in levels" :key="l.name" class="btn-primary" :disabled="loading" :aria-current="level === l" :class="{ 'ring-2 ring-amber-400': level === l }" @click="start(l)"> {{ i }}. {{ l.name }}</button>
      </nav>
    </header>

    <p v-if="error" role="alert" class="p-3 rounded-lg bg-red-900/50 text-red-200">{{ error }}</p>
    <p v-if="loading">Считаем…</p>
    <p v-if="!game && !loading">Выберите уровень. Начните с туториала.</p>

    <template v-if="game">
      <p>{{ level.task }}</p>
      <ShopPanel :config="game.config" :state="game.state" :period="game.period" :best-wealth="game.best_expected_wealth" />
      <p v-if="level.odds" class="card text-sm">
        Покупателей от {{ odds.minimum }} до {{ odds.maximum }}, вероятности: {{ odds.quantity_probs.join("; ") }}.
        Каждый выбирает {{ game.config.products.names.map((n, i) => `${n} с вероятностью ${odds.product_purchase_probs[i]}`).join(", ") }}.
      </p>
      <p v-if="level.hint && !finished && options.length" class="text-amber-300">Подсказка: план ({{ options[0].manage.join("; ") }}).</p>
      <ManageForm v-if="!finished" :key="game.session_key + game.period" :config="game.config" :state="game.state" :loading="loading" @submit="submit" />
      <p v-else class="p-4 rounded-lg bg-emerald-900/50 text-emerald-200">
        Уровень пройден. Деньги: {{ game.state.money }}. Суммарные ожидаемые потери от ваших решений: {{ loss.toFixed(1) }}.
      </p>
      <History :log="log" :config="game.config" />
    </template>
  </div>
</template>