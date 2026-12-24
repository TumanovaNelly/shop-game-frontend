import { defineConfig } from "unocss";

export default defineConfig({
    shortcuts: {
        "card": "p-4 rounded-xl bg-slate-800",
        "btn-primary": "px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50",
        "btn-success": "w-full px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50",
        "input-dark": "w-24 px-2 py-1 rounded bg-slate-900 text-right",
    },
});