import { currentMonth, shiftMonth, todayISO, addPeriod } from "./utils";

export const DEFAULT_CATEGORIES = [
  { id: "c-gaji", name: "Gaji", type: "income", color: "#10b981", icon: "💼" },
  { id: "c-freelance", name: "Freelance", type: "income", color: "#3b82f6", icon: "💻" },
  { id: "c-investasi", name: "Investasi", type: "income", color: "#8b5cf6", icon: "📈" },
  { id: "c-bonus", name: "Bonus", type: "income", color: "#06b6d4", icon: "🎁" },
  { id: "c-makan", name: "Makanan", type: "expense", color: "#f59e0b", icon: "🍜" },
  { id: "c-transport", name: "Transportasi", type: "expense", color: "#0ea5e9", icon: "🚗" },
  { id: "c-kesehatan", name: "Kesehatan", type: "expense", color: "#ef4444", icon: "🏥" },
  { id: "c-hiburan", name: "Hiburan", type: "expense", color: "#ec4899", icon: "🎮" },
  { id: "c-belanja", name: "Belanja", type: "expense", color: "#f97316", icon: "🛍️" },
  { id: "c-tagihan", name: "Tagihan", type: "expense", color: "#64748b", icon: "⚡" },
  { id: "c-pendidikan", name: "Pendidikan", type: "expense", color: "#a855f7", icon: "📚" },
  { id: "c-lainnya", name: "Lainnya", type: "expense", color: "#94a3b8", icon: "📦" },
];

export const DEFAULT_ACCOUNTS = [
  { id: "a-tunai", name: "Dompet Tunai", type: "cash", color: "#f59e0b", initial: 0 },
  { id: "a-bank", name: "Rekening Bank", type: "bank", color: "#3b82f6", initial: 0 },
  { id: "a-ewallet", name: "E-Wallet", type: "ewallet", color: "#8b5cf6", initial: 0 },
];

export function emptyData(profile) {
  return {
    version: 2,
    profile,
    accounts: DEFAULT_ACCOUNTS.map((a) => ({ ...a })),
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    transactions: [],
    budgets: [],
    goals: [],
    recurring: [],
  };
}

// Pseudo-random deterministik agar data demo stabil
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

export function demoData(profile) {
  const r = rng(42);
  const d = emptyData(profile);
  d.accounts[0].initial = 750000;
  d.accounts[1].initial = 6500000;
  d.accounts[2].initial = 250000;

  const today = todayISO();
  const tx = [];
  let n = 0;
  const add = (ym, day, o) => {
    const date = `${ym}-${String(day).padStart(2, "0")}`;
    if (date > today) return;
    tx.push({ id: `t-demo-${n++}`, date, note: "", ...o });
  };
  const rand = (min, max) => Math.round((r() * (max - min) + min) / 1000) * 1000;

  for (let m = 5; m >= 0; m--) {
    const ym = shiftMonth(currentMonth(), -m);
    add(ym, 1, { type: "income", amount: 8500000, categoryId: "c-gaji", accountId: "a-bank", note: "Gaji bulanan" });
    if (m % 2 === 0) add(ym, 14, { type: "income", amount: rand(800000, 2500000), categoryId: "c-freelance", accountId: "a-bank", note: "Proyek desain website" });
    if (m === 2) add(ym, 20, { type: "income", amount: 1500000, categoryId: "c-bonus", accountId: "a-bank", note: "Bonus kinerja" });
    if (m === 0) add(ym, 3, { type: "income", amount: 350000, categoryId: "c-investasi", accountId: "a-bank", note: "Dividen saham" });

    add(ym, 2, { type: "transfer", amount: 1000000, accountId: "a-bank", toAccountId: "a-tunai", note: "Tarik tunai" });
    add(ym, 2, { type: "transfer", amount: 900000, accountId: "a-bank", toAccountId: "a-ewallet", note: "Top up e-wallet" });
    add(ym, 3, { type: "expense", amount: rand(380000, 520000), categoryId: "c-tagihan", accountId: "a-bank", note: "Listrik & internet" });
    add(ym, 5, { type: "expense", amount: 54000, categoryId: "c-hiburan", accountId: "a-ewallet", note: "Langganan streaming" });

    for (let w = 0; w < 4; w++) {
      add(ym, 4 + w * 7, { type: "expense", amount: rand(180000, 380000), categoryId: "c-makan", accountId: w % 2 ? "a-tunai" : "a-ewallet", note: w % 2 ? "Belanja dapur" : "Makan siang kantor" });
      add(ym, 6 + w * 7, { type: "expense", amount: rand(40000, 120000), categoryId: "c-transport", accountId: w % 2 ? "a-ewallet" : "a-tunai", note: w % 2 ? "Ojek online" : "Bensin" });
    }
    add(ym, 12, { type: "expense", amount: rand(150000, 650000), categoryId: "c-belanja", accountId: "a-bank", note: "Belanja online" });
    if (m % 2 === 1) add(ym, 22, { type: "expense", amount: rand(80000, 250000), categoryId: "c-hiburan", accountId: "a-tunai", note: "Nonton bioskop" });
    if (m % 3 === 0) add(ym, 16, { type: "expense", amount: rand(120000, 350000), categoryId: "c-kesehatan", accountId: "a-bank", note: "Vitamin & dokter" });
    if (m === 3) add(ym, 9, { type: "expense", amount: 750000, categoryId: "c-pendidikan", accountId: "a-bank", note: "Kursus online" });
  }
  d.transactions = tx.sort((a, b) => b.date.localeCompare(a.date));

  d.budgets = [
    { id: "b-1", categoryId: "c-makan", amount: 1300000 },
    { id: "b-2", categoryId: "c-transport", amount: 400000 },
    { id: "b-3", categoryId: "c-hiburan", amount: 300000 },
    { id: "b-4", categoryId: "c-belanja", amount: 500000 },
    { id: "b-5", categoryId: "c-tagihan", amount: 550000 },
  ];

  const deadline = (months) => `${shiftMonth(currentMonth(), months)}-28`;
  d.goals = [
    { id: "g-1", name: "Dana Darurat", icon: "🛡️", color: "#10b981", target: 30000000, saved: 12500000, deadline: deadline(12) },
    { id: "g-2", name: "Liburan ke Bali", icon: "🏝️", color: "#0ea5e9", target: 8000000, saved: 3200000, deadline: deadline(6) },
    { id: "g-3", name: "Laptop Baru", icon: "💻", color: "#8b5cf6", target: 15000000, saved: 9800000, deadline: deadline(4) },
  ];

  const nextMonthDay = (day) => {
    const thisMonth = `${currentMonth()}-${String(day).padStart(2, "0")}`;
    return thisMonth >= today ? thisMonth : addPeriod(thisMonth, "monthly");
  };
  d.recurring = [
    { id: "r-1", name: "Gaji bulanan", type: "income", amount: 8500000, categoryId: "c-gaji", accountId: "a-bank", freq: "monthly", nextDate: nextMonthDay(1) },
    { id: "r-2", name: "Listrik & internet", type: "expense", amount: 450000, categoryId: "c-tagihan", accountId: "a-bank", freq: "monthly", nextDate: nextMonthDay(3) },
    { id: "r-3", name: "Langganan streaming", type: "expense", amount: 54000, categoryId: "c-hiburan", accountId: "a-ewallet", freq: "monthly", nextDate: nextMonthDay(5) },
    { id: "r-4", name: "Asuransi kesehatan", type: "expense", amount: 325000, categoryId: "c-kesehatan", accountId: "a-bank", freq: "monthly", nextDate: nextMonthDay(25) },
  ];
  return d;
}
