import { todayISO, addPeriod, uid } from "./utils";

// Catat transaksi berulang lalu majukan jadwal berikutnya
export function payRecurring(ctx, r) {
  const today = todayISO();
  const date = r.nextDate <= today ? r.nextDate : today;
  ctx.update("transactions", (list) => [
    { id: uid(), type: r.type, amount: r.amount, categoryId: r.categoryId, accountId: r.accountId, toAccountId: null, date, note: r.name },
    ...list,
  ]);
  ctx.update("recurring", (list) => list.map((x) => (x.id === r.id ? { ...x, nextDate: addPeriod(x.nextDate, x.freq) } : x)));
  ctx.notify(`${r.name} dicatat`);
}
