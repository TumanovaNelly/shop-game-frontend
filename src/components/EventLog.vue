<script setup>
defineProps({
  log: Array,
  config: Object,
});

const describe = (event, config) => {
  const counts = config.products.names.map((name, i) => {
    const n = event.filter((e) => e === i).length;
    return n > 0 ? `${name} × ${n}` : null;
  });
  return counts.filter(Boolean).join(", ") || "никого не купили";
};
</script>

<template>
  <section class="card">
    <h2 class="text-lg font-semibold mb-2">События</h2>
    <p v-if="log.length === 0" class="text-slate-400 text-sm">
      Пока ничего не произошло.
    </p>
    <ul v-else class="space-y-1 text-sm">
      <li v-for="entry in log" :key="entry.period" class="text-slate-300">
        Неделя {{ entry.period }}: {{ describe(entry.event, config) }}
      </li>
    </ul>
  </section>
</template>