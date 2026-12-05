import { useState } from "react";
import { Plus, Pencil, Trash2, Target, PartyPopper } from "lucide-react";
import { GoalForm, GoalFundForm } from "../components/forms";
import { Empty, Ring } from "../components/ui";
import { fmt, fmtDate, uid, todayISO, daysBetween } from "../lib/utils";

export default function Goals({ ctx }) {
  const { data } = ctx;
  const [modal, setModal] = useState(null);
  const [fund, setFund] = useState(null);
  const totalTarget = data.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = data.goals.reduce((s, g) => s + g.saved, 0);

  const save = (g) => {
    if (g.id) ctx.update("goals", (l) => l.map((x) => (x.id === g.id ? g : x)));
    else ctx.update("goals", (l) => [...l, { ...g, id: uid() }]);
    ctx.notify(g.id ? "Target diperbarui" : "Target dibuat");
    setModal(null);
  };
  const addFund = (delta) => {
    ctx.update("goals", (l) => l.map((x) => (x.id === fund.id ? { ...x, saved: Math.max(0, x.saved + delta) } : x)));
    const reached = delta > 0 && fund.saved + delta >= fund.target;
    ctx.notify(reached ? `🎉 Target "${fund.name}" tercapai!` : delta > 0 ? "Dana ditambahkan" : "Dana ditarik");
    setFund(null);
  };
  const remove = (g) =>
    ctx.confirm({
      title: "Hapus target?",
      message: `Target "${g.name}" akan dihapus.`,
      onConfirm: () => { ctx.update("goals", (l) => l.filter((x) => x.id !== g.id)); ctx.notify("Target dihapus"); },
    });

  return (
    <div className="stack">
      <div className="row between wrap">
        <div>
          <div className="muted" style={{ fontSize: 13 }}>Total terkumpul</div>
          <div className="tabular" style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.8 }}>{fmt(totalSaved)} <span className="muted" style={{ fontSize: 15, fontWeight: 600 }}>/ {fmt(totalTarget)}</span></div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={17} /> Target baru</button>
      </div>

      {data.goals.length === 0 ? (
        <div className="card"><Empty icon={Target} title="Belum ada target" text="Buat target seperti dana darurat, liburan, atau gadget impian." action={<button className="btn btn-primary" onClick={() => setModal({})}>Buat target</button>} /></div>
      ) : (
        <div className="grid g-3">
          {data.goals.map((g) => {
            const ratio = g.target ? g.saved / g.target : 0;
            const done = ratio >= 1;
            const remaining = Math.max(0, g.target - g.saved);
            const days = g.deadline ? daysBetween(todayISO(), g.deadline) : null;
            const months = days != null ? Math.max(1, Math.ceil(days / 30)) : null;
            return (
              <div key={g.id} className="card stack" style={{ gap: 14 }}>
                <div className="row between">
                  <div className="row" style={{ minWidth: 0 }}>
                    <span className="tx-icon" style={{ background: `color-mix(in srgb, ${g.color} 15%, transparent)`, fontSize: 22 }}>{g.icon}</span>
                    <div style={{ minWidth: 0 }}>
                      <div className="ellipsis" style={{ fontWeight: 700 }}>{g.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{g.deadline ? `Tenggat ${fmtDate(g.deadline)}` : "Tanpa tenggat"}</div>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 2 }}>
                    <button className="icon-btn sm" onClick={() => setModal(g)} aria-label="Edit"><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" onClick={() => remove(g)} aria-label="Hapus"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="row" style={{ gap: 16 }}>
                  <Ring value={ratio} color={g.color} />
                  <div style={{ fontSize: 13 }}>
                    <div className="muted">Terkumpul</div>
                    <b className="tabular" style={{ fontSize: 17 }}>{fmt(g.saved)}</b>
                    <div className="muted">dari {fmt(g.target)}</div>
                  </div>
                </div>
                {done ? (
                  <div className="alert info" style={{ background: "var(--income-soft)", color: "var(--income)" }}><PartyPopper size={18} /> Target tercapai!</div>
                ) : (
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    Kurang <b className="text-2">{fmt(remaining)}</b>
                    {months != null && (days < 0 ? <span className="expense"> • tenggat terlewat</span> : <> • nabung <b className="text-2">{fmt(remaining / months)}</b>/bulan</>)}
                  </div>
                )}
                <button className="btn btn-ghost btn-sm" onClick={() => setFund(g)}>Tambah / tarik dana</button>
              </div>
            );
          })}
        </div>
      )}

      {modal && <GoalForm initial={modal} onSave={save} onClose={() => setModal(null)} />}
      {fund && <GoalFundForm goal={fund} onSave={addFund} onClose={() => setFund(null)} />}
    </div>
  );
}
