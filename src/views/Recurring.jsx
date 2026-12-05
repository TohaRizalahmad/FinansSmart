import { useState } from "react";
import { Plus, Pencil, Trash2, Repeat, Check, SkipForward } from "lucide-react";
import { RecurringForm } from "../components/forms";
import { Empty } from "../components/ui";
import { payRecurring } from "../lib/actions";
import { fmt, fmtDate, uid, todayISO, daysBetween, addPeriod, FREQ_LABEL } from "../lib/utils";

const monthlyEq = (r) => (r.freq === "weekly" ? r.amount * 52 / 12 : r.freq === "yearly" ? r.amount / 12 : r.amount);

export default function Recurring({ ctx }) {
  const { data, cats, accounts } = ctx;
  const [modal, setModal] = useState(null);
  const today = todayISO();
  const list = data.recurring.slice().sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const monthlyOut = list.filter((r) => r.type === "expense").reduce((s, r) => s + monthlyEq(r), 0);
  const monthlyIn = list.filter((r) => r.type === "income").reduce((s, r) => s + monthlyEq(r), 0);

  const save = (r) => {
    if (r.id) ctx.update("recurring", (l) => l.map((x) => (x.id === r.id ? r : x)));
    else ctx.update("recurring", (l) => [...l, { ...r, id: uid() }]);
    ctx.notify(r.id ? "Jadwal diperbarui" : "Jadwal dibuat");
    setModal(null);
  };
  const skip = (r) => {
    ctx.update("recurring", (l) => l.map((x) => (x.id === r.id ? { ...x, nextDate: addPeriod(x.nextDate, x.freq) } : x)));
    ctx.notify(`${r.name} dilewati ke periode berikutnya`);
  };
  const remove = (r) =>
    ctx.confirm({
      title: "Hapus jadwal?",
      message: `Transaksi berulang "${r.name}" akan dihapus. Transaksi yang sudah tercatat tidak ikut terhapus.`,
      onConfirm: () => { ctx.update("recurring", (l) => l.filter((x) => x.id !== r.id)); ctx.notify("Jadwal dihapus"); },
    });

  return (
    <div className="stack">
      <div className="grid g-3">
        <div className="card"><div className="stat-label">Pemasukan rutin / bulan</div><div className="stat-value income tabular">{fmt(monthlyIn)}</div></div>
        <div className="card"><div className="stat-label">Tagihan rutin / bulan</div><div className="stat-value expense tabular">{fmt(monthlyOut)}</div></div>
        <div className="card row between">
          <div><div className="stat-label">Jadwal aktif</div><div className="stat-value">{list.length}</div></div>
          <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={17} /> Baru</button>
        </div>
      </div>

      <div className="card">
        {list.length === 0 ? (
          <Empty icon={Repeat} title="Belum ada transaksi berulang" text="Atur gaji, cicilan, langganan, atau tagihan bulanan agar tidak terlewat." action={<button className="btn btn-primary" onClick={() => setModal({})}>Tambah jadwal</button>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Nama</th><th className="hide-sm">Frekuensi</th><th>Jatuh tempo</th><th className="r">Jumlah</th><th className="r"></th></tr>
              </thead>
              <tbody>
                {list.map((r) => {
                  const d = daysBetween(today, r.nextDate);
                  const cat = cats.find((c) => c.id === r.categoryId);
                  const acc = accounts.find((a) => a.id === r.accountId);
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="row">
                          <span className="tx-icon" style={{ width: 36, height: 36, background: `color-mix(in srgb, ${cat?.color || "#94a3b8"} 15%, transparent)` }}>{cat?.icon || "📦"}</span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600 }}>{r.name}</div>
                            <div className="muted" style={{ fontSize: 12 }}>{cat?.name} • {acc?.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hide-sm"><span className="chip">{FREQ_LABEL[r.freq]}</span></td>
                      <td className="nowrap">
                        <div>{fmtDate(r.nextDate)}</div>
                        <div style={{ fontSize: 12, fontWeight: 600 }} className={d < 0 ? "expense" : d <= 3 ? "" : "muted"}>
                          {d < 0 ? `Terlewat ${-d} hari` : d === 0 ? "Hari ini" : `${d} hari lagi`}
                        </div>
                      </td>
                      <td className={`r tabular nowrap ${r.type}`} style={{ fontWeight: 700 }}>{r.type === "income" ? "+" : "−"}{fmt(r.amount)}</td>
                      <td className="r nowrap">
                        <div className="row" style={{ gap: 2, justifyContent: "flex-end" }}>
                        <button className="btn btn-sm btn-primary" style={{ marginRight: 4 }} onClick={() => payRecurring(ctx, r)} title="Catat sebagai transaksi"><Check size={14} /> Catat</button>
                        <button className="icon-btn sm" onClick={() => skip(r)} title="Lewati periode ini" aria-label="Lewati"><SkipForward size={15} /></button>
                        <button className="icon-btn sm" onClick={() => setModal(r)} aria-label="Edit"><Pencil size={15} /></button>
                        <button className="icon-btn sm danger" onClick={() => remove(r)} aria-label="Hapus"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && <RecurringForm initial={modal} cats={cats} accounts={accounts} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
