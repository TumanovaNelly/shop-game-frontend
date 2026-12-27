<script setup>
import Compare from "./Compare.vue";

const props = defineProps({ log: Array, config: Object });
const names = props.config.products.names;
const list = (values, names) => names.map((n, i) => `${n} ${values[i]}`).join(", ");
</script>

<template>
  <section v-if="log.length" class="card space-y-3 text-sm">
    <h2 class="text-lg font-semibold">Разбор недель</h2>
    <article v-for="e in log" :key="e.week" class="border-t border-slate-700 pt-2 space-y-1">
      <h3 class="font-semibold">Неделя {{ e.week }}</h3>
      <p>Спрос: {{ list(e.demand, names) }}</p>
      <p>Продано: {{ list(e.sold, names) }}. Выручка {{ e.revenue }}</p>
      <p v-if="e.missed.some((m) => m > 0)" class="text-amber-300">Не хватило товара: {{ list(e.missed, names) }}</p>
      <p>Ваш план ({{ e.plan.join("; ") }}): ожидаемый капитал {{ e.mine.toFixed(1) }}</p>
      <p>План алгоритма ({{ e.best.manage.join("; ") }}): {{ e.best.value.toFixed(1) }}</p>
      <p :class="e.best.value - e.mine < 0.05 ? 'text-emerald-300' : 'text-red-300'">
        {{ e.best.value - e.mine < 0.05 ? "Лучшее решение." : `Потеряно в среднем ${(e.best.value - e.mine).toFixed(1)}.` }}
      </p>
      <Compare :e="e" :config="config" />
    </article>
  </section>
</template>