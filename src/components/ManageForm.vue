<script setup>
import { computed, ref } from "vue";

const props = defineProps({ config: Object, state: Object, loading: Boolean });
const emit = defineEmits(["submit"]);
const raw = ref(props.config.products.names.map(() => "0"));

const valid = computed(() => raw.value.every((v) => /^\d+$/.test(v.trim())));
const plan = computed(() => raw.value.map((v) => (/^\d+$/.test(v.trim()) ? Number(v) : 0)));
const dot = (weights) => weights.reduce((s, w, i) => s + w * plan.value[i], 0);

const limits = computed(() => {
  const { resources: r, production: p } = props.config;
  const stored = props.state.storage.reduce((s, q, i) => s + q * p.space_consumption[i], 0);
  return [
    { name: "Деньги", used: dot(p.production_costs), max: props.state.money },
    ...r.names.map((name, j) => ({
      name, used: dot(p.resources_consumption.map((row) => row[j])), max: r.limits[j],
    })),
    { name: "Время, ч", used: dot(p.time_consumption), max: p.time_limit },
    { name: "Витрина", used: stored + dot(p.space_consumption), max: p.space_limit },
  ];
});
const broken = computed(() => limits.value.filter((l) => l.used > l.max));

const step = (i, d) => (raw.value[i] = String(Math.max(0, plan.value[i] + d)));
const submit = () => { if (valid.value && !broken.value.length) emit("submit", [...plan.value]); };
</script>

<template>
  <form class="card space-y-4" @submit.prevent="submit">
    <h2 class="text-lg font-semibold">План на неделю</h2>
    <div v-for="(name, i) in config.products.names" :key="name" class="flex items-center gap-2 p-3 rounded-lg bg-slate-700">
      <span class="flex-1">
        {{ name }}: цена {{ config.products.prices[i] }}, затраты {{ config.production.production_costs[i] }}
      </span>
      <button type="button" class="btn-primary" :aria-label="`Меньше: ${name}`" @click="step(i, -1)">−</button>
      <input v-model="raw[i]" inputmode="numeric" class="input-light w-16 text-center" :aria-label="name" />
      <button type="button" class="btn-primary" :aria-label="`Больше: ${name}`" @click="step(i, 1)">+</button>
    </div>

    <div v-for="l in limits" :key="l.name" class="text-sm">
      <div class="flex justify-between" :class="l.used > l.max ? 'text-red-300' : 'text-slate-400'">
        <span>{{ l.name }}</span><span>{{ l.used }} из {{ l.max }}</span>
      </div>
      <div class="h-2 rounded bg-slate-700 overflow-hidden">
        <div class="h-full" :class="l.used > l.max ? 'bg-red-500' : l.used === l.max ? 'bg-amber-400' : 'bg-emerald-500'"
             :style="{ width: Math.min(100, l.max ? (100 * l.used) / l.max : 0) + '%' }"></div>
      </div>
    </div>

    <p v-if="!valid" class="text-red-300 text-sm">Введите целые числа от 0.</p>
    <p v-else-if="broken.length" class="text-red-300 text-sm">
      Не хватает: {{ broken.map((l) => l.name).join(", ") }}. Уменьшите план.
    </p>
    <button class="btn-success" :disabled="loading || !valid || broken.length > 0">Произвести</button>
  </form>
</template>