<script setup>
import { reactive, watch } from "vue";

const props = defineProps({
  config: Object,
  state: Object,
  loading: Boolean,
});
const emit = defineEmits(["submit"]);

const manage = reactive(props.config.products.names.map(() => 0));

watch(
    () => props.state,
    () => {
      props.config.products.names.forEach((_, i) => (manage[i] = 0));
    }
);

const totalCost = () =>
    manage.reduce(
        (sum, qty, i) => sum + qty * props.config.production.production_costs[i],
        0
    );

const submit = () => {
  emit("submit", manage.map((n) => Number(n)));
};
</script>

<template>
  <section class="card space-y-4">
    <h2 class="text-lg font-semibold">Производство на неделю</h2>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <label
          v-for="(name, i) in config.products.names"
          :key="i"
          class="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-700"
      >
        <span>{{ name }}</span>
        <input v-model.number="manage[i]" type="number" min="0" class="input-dark" />
      </label>
    </div>

    <div class="flex items-center justify-between text-sm text-slate-400">
      <span>Затраты: {{ totalCost() }}</span>
      <span>Бюджет: {{ state.money }}</span>
    </div>

    <button
        class="btn-success"
        :disabled="loading || totalCost() > state.money"
        @click="submit"
    >
      Произвести
    </button>
  </section>
</template>