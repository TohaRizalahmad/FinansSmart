import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, PiggyBank, AlertTriangle } from "lucide-react";
import { BudgetForm } from "../components/forms";
import { Empty, Progress, Ring } from "../components/ui";
import { budgetProgress } from "../lib/finance";
import { fmt, monthLabel, uid, currentMonth, todayISO } from "../lib/utils";

export default function Budgets({ ctx }) {
  const { data, cats, txns, month } = ctx;
  const [modal, setModal] = useState(null);
  const items = useMemo(() => budgetProgress(data.budgets, cats, txns, month), [data.budgets, cats, txns, month]);

  const totalBudget = items.reduce((s, b) => s + b.amount, 0);
  const totalSpent = items.reduce((s, b) => s + b.spent, 0);
  const over = items.filter((b) => b.ratio >= 1);

  // Sisa hari dalam bulan (hanya relevan untuk bulan berjalan)
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const isCurrent = month === currentMonth();
  const daysLeft = isCurrent ? daysInMonth - Number(todayISO().slice(8)) + 1 : 0;
  const dailyAllowance = isCurrent && daysLeft > 0 ? Math.max(0, totalBudget - totalSpent) / daysLeft : 0;

  const save = (b) => {
    if (b.id) ctx.update("budgets", (l) => l.map((x) => (x.id === b.id ? b : x)));
    else ctx.update("budgets", (l) => [...l, { ...b, id: uid() }]);
    ctx.notify(b.id ? "Anggaran diperbarui" : "Anggaran dibuat");
    setModal(null);
  };
  const remove = (b) =>
    ctx.confirm({
      title: "Hapus anggaran?",
      message: `Anggaran untuk ${b.cat.name} akan dihapus.`,
      onConfirm: () => { ctx.update("budgets", (l) => l.filter((x) => x.id !== b.id)); ctx.notify("Anggaran dihapus"); },
    });

  return (
    <div className="stack">
      <div className="grid g-main">
        <div className="card row" style={{ gap: 22, flexWrap: "wrap" }}>
          <Ring value={totalBudget ? totalSpent / totalBudget : 0} color={totalSpent > totalBudget ? "var(--expense)" : "var(--primary)"} size={110} stroke={12} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <div className="muted" style={{ fontSize: 13 }}>Total anggaran {monthLabel(month)}</div>
            <div className="tabular" style={{ fontSize: 26, fontWeight: 800 }}>{fmt(totalSpent)} <span className="muted" style={{ fontSize: 15, fontWeight: 600 }}>/ {fmt(totalBudget)}</span></div>
            <div className="row wrap" style={{ marginTop: 8, gap: 8 }}>
              <span className="chip">Sisa {fmt(Math.max(0, totalBudget - totalSpent))}</span>
              {isCurrent && <span className="chip">≈ {fmt(dailyAllowance)}/hari • {daysLeft} hari lagi</span>}
            </div>
          </div>
        </div>
        <div className="card stack" style={{ gap: 10, justifyContent: "center" }}>
          {over.length ? (
            <div className="alert danger"><AlertTriangle size={18} /><div><b>{over.length} anggaran terlampaui</b><div>{over.map((b) => b.cat.name).join(", ")}</div></div></div>
          ) : (
            <div className="alert info"><PiggyBank size={18} /><div><b>Pengeluaran terkendali</b><div>Semua anggaran masih dalam batas.</div></div></div>
          )}
          <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={17} /> Anggaran baru</button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card"><Empty icon={PiggyBank} title="Belum ada anggaran" text="Tetapkan batas pengeluaran bulanan per kategori agar keuangan tetap terkendali." action={<button className="btn btn-primary" onClick={() => setModal({})}>Buat anggaran</button>} /></div>
      ) : (
        <div className="grid g-3">
          {items.map((b) => {
            const color = b.ratio >= 1 ? "var(--expense)" : b.ratio >= 0.8 ? "var(--warn)" : b.cat.color;
            return (
              <div key={b.id} className="card">
                <div className="row between" style={{ marginBottom: 14 }}>
                  <div className="row">
                    <span className="tx-icon" style={{ background: `color-mix(in srgb, ${b.cat.color} 15%, transparent)` }}>{b.cat.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700 }}>{b.cat.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>Batas {fmt(b.amount)}</div>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 2 }}>
                    <button className="icon-btn sm" onClick={() => setModal({ id: b.id, categoryId: b.categoryId, amount: b.amount })} aria-label="Edit"><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" onClick={() => remove(b)} aria-label="Hapus"><Trash2 size={15} /></button>
                  </div>
                </div>
                <Progress value={b.ratio} color={color} />
                <div className="row between" style={{ marginTop: 10, fontSize: 13 }}>
                  <span><b className="tabular">{fmt(b.spent)}</b> <span className="muted">terpakai</span></span>
                  <span className="tabular" style={{ fontWeight: 700, color }}>{Math.round(b.ratio * 100)}%</span>
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  {b.remaining >= 0 ? `Sisa ${fmt(b.remaining)}` : <span className="expense">Lebih {fmt(-b.remaining)}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && <BudgetForm initial={modal} cats={cats} usedCatIds={data.budgets.map((b) => b.categoryId)} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
