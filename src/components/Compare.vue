<script setup>
const props = defineProps({ e: Object, config: Object });
const { products, production, demand } = props.config;

const choose = (n, k) => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
const prob = (i, k) =>
  demand.quantity_probs.reduce((sum, q, j) => {
    const n = demand.minimum + j, p = demand.product_purchase_probs[i];
    return k > n ? sum : sum + q * choose(n, k) * p ** k * (1 - p) ** (n - k);
  }, 0);
const atLeast = (i, k) => {
  let s = 0;
  for (let d = k; d <= demand.maximum; d++) s += prob(i, d);
  return s;
};

const calc = (plan, total) => {
  const stock = plan.map((x, i) => props.e.stock[i] + x);
  const cost = plan.reduce((s, x, i) => s + x * production.production_costs[i], 0);
  const sales = stock.map((q, i) => Array.from({ length: q }, (_, k) => atLeast(i, k + 1)).reduce((a, b) => a + b, 0));
  const revenue = sales.reduce((s, v, i) => s + v * products.prices[i], 0);
  const money = props.e.money - cost;
  const left = stock.reduce((s, q, i) => s + q - sales[i], 0);
  return { cost, money, stock: stock.join("; "), sales: sales.map((v) => v.toFixed(2)).join("; "), revenue, left, later: total - money - revenue, total };
};

const mine = calc(props.e.plan, props.e.mine);
const best = calc(props.e.best.manage, props.e.best.value);
const rows = [
  ["Затраты на ресурсы", "cost"], ["Деньги после производства", "money"], ["Товар на витрине", "stock"],
  ["Ожидаемые продажи, шт.", "sales"], ["Ожидаемая выручка недели", "revenue"], ["Ожидаемый остаток, шт.", "left"],
  ["Прирост за следующие недели", "later"], ["Ожидаемый капитал в конце", "total"],
];
const fmt = (v) => (typeof v === "number" ? v.toFixed(2) : v);
const now = best.money + best.revenue - mine.money - mine.revenue;
const later = best.later - mine.later;
const word = (v) => `${v >= 0 ? "больше" : "меньше"} на ${Math.abs(v).toFixed(2)}`;

const units = products.names.flatMap((name, i) => {
  const a = props.e.stock[i] + props.e.plan[i], b = props.e.stock[i] + props.e.best.manage[i];
  return Array.from({ length: Math.abs(b - a) }, (_, n) => {
    const k = Math.min(a, b) + n + 1, p = atLeast(i, k), cost = production.production_costs[i];
    return { name, k, p, cost, gain: p * products.prices[i], action: b > a ? "добавить" : "убрать" };
  });
});
</script>

<template>
  <details class="overflow-x-auto">
    <summary class="cursor-pointer">Расчет и объяснение</summary>
    <table class="w-full my-2 text-left">
      <thead><tr><th>Показатель</th><th>Ваш план</th><th>Эталонный план</th></tr></thead>
      <tbody>
        <tr v-for="[label, key] in rows" :key="key" class="border-t border-slate-700">
          <td>{{ label }}</td><td>{{ fmt(mine[key]) }}</td><td>{{ fmt(best[key]) }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="best.total - mine.total >= 0.05">
      План алгоритма лучше в среднем на {{ (best.total - mine.total).toFixed(2) }}.
      По деньгам и выручке этой недели у него {{ word(now) }}, по приросту следующих недель {{ word(later) }}.
    </p>
    <p v-else>По ожидаемому капиталу ваш план не хуже.</p>
    <template v-if="units.length">
      <p class="mt-2">Чем отличаются планы:</p>
      <table class="w-full text-left">
        <thead><tr><th>Что сделать</th><th>Шанс продать за неделю</th><th>Выручка в среднем</th><th>Затраты</th></tr></thead>
        <tbody>
          <tr v-for="u in units" :key="u.name + u.k" class="border-t border-slate-700">
            <td>{{ u.action }} {{ u.name }} {{ u.k }}</td><td>{{ (100 * u.p).toFixed(0) }}%</td>
            <td>{{ u.gain.toFixed(2) }}</td><td>{{ u.cost }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-slate-400">Штука окупается за неделю, если средняя выручка больше затрат. Непроданное остается на следующую неделю.</p>
    </template>
  </details>
</template>