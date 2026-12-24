<script setup>
defineProps({
  config: Object,
  state: Object,
  period: Number,
  bestWealth: Number,
});
</script>

<template>
  <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div class="card">
      <div class="text-slate-400 text-sm">Капитал</div>
      <div class="text-3xl font-bold">{{ state.money }}</div>
    </div>
    <div class="card">
      <div class="text-slate-400 text-sm">Неделя</div>
      <div class="text-3xl font-bold">{{ period }}</div>
    </div>
    <div class="card">
      <div class="text-slate-400 text-sm">Ожидаемый капитал</div>
      <div class="text-3xl font-bold">
        {{ bestWealth === null ? "—" : bestWealth.toFixed(1) }}
      </div>
    </div>

    <div class="card md:col-span-3">
      <div class="text-slate-400 text-sm mb-2">Витрина</div>
      <div class="flex gap-4 flex-wrap">
        <div
            v-for="(name, i) in config.products.names"
            :key="i"
            class="px-3 py-2 rounded-lg bg-slate-700"
        >
          {{ name }}: <span class="font-bold">{{ state.storage[i] }}</span>
        </div>
      </div>
    </div>
  </section>
</template>