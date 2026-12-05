import { useState } from "react";
import { Plus, Pencil, Trash2, Wallet, ArrowLeftRight } from "lucide-react";
import { AccountForm, ACCOUNT_TYPES } from "../components/forms";
import { Empty } from "../components/ui";
import TxRow from "../components/TxRow";
import { fmt, uid } from "../lib/utils";

export default function Accounts({ ctx }) {
  const { accounts, balances, txns, cats, hidden } = ctx;
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(accounts[0]?.id || null);
  const total = Object.values(balances).reduce((a, b) => a + b, 0);

  const save = (a) => {
    if (a.id) ctx.update("accounts", (l) => l.map((x) => (x.id === a.id ? a : x)));
    else {
      const id = uid();
      ctx.update("accounts", (l) => [...l, { ...a, id }]);
      setSelected(id);
    }
    ctx.notify(a.id ? "Akun diperbarui" : "Akun ditambahkan");
    setModal(null);
  };

  const remove = (a) => {
    const used = txns.some((t) => t.accountId === a.id || t.toAccountId === a.id);
    if (used) return ctx.notify("Akun masih memiliki transaksi. Hapus/pindahkan transaksinya dulu.", "error");
    ctx.confirm({
      title: "Hapus akun?",
      message: `Akun "${a.name}" akan dihapus.`,
      onConfirm: () => {
        ctx.update("accounts", (l) => l.filter((x) => x.id !== a.id));
        ctx.notify("Akun dihapus");
      },
    });
  };

  const sel = accounts.find((a) => a.id === selected);
  const selTx = sel ? txns.filter((t) => t.accountId === sel.id || t.toAccountId === sel.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12) : [];

  return (
    <div className="stack">
      <div className="row between wrap">
        <div>
          <div className="muted" style={{ fontSize: 13 }}>Total kekayaan bersih</div>
          <div className="tabular" style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.8 }}>{hidden ? "Rp ••••••" : fmt(total)}</div>
        </div>
        <div className="row">
          <button className="btn btn-ghost" onClick={() => ctx.openTx({ type: "transfer" })} disabled={accounts.length < 2}><ArrowLeftRight size={16} /> Transfer</button>
          <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={17} /> Akun baru</button>
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className="card"><Empty icon={Wallet} title="Belum ada akun" text="Tambahkan akun seperti tunai, rekening bank, atau e-wallet." action={<button className="btn btn-primary" onClick={() => setModal({})}>Tambah akun</button>} /></div>
      ) : (
        <div className="grid g-3">
          {accounts.map((a) => (
            <div
              key={a.id}
              className="account-card"
              onClick={() => setSelected(a.id)}
              style={{ cursor: "pointer", background: `linear-gradient(135deg, ${a.color}, color-mix(in srgb, ${a.color} 55%, #0f172a))`, outline: selected === a.id ? "3px solid var(--primary)" : "none", outlineOffset: 3 }}
            >
              <div className="row between">
                <span className="chip" style={{ background: "rgba(255,255,255,.2)", color: "#fff" }}>{ACCOUNT_TYPES[a.type] || a.type}</span>
                <div className="acc-actions" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setModal(a)} aria-label="Edit"><Pencil size={14} /></button>
                  <button onClick={() => remove(a)} aria-label="Hapus"><Trash2 size={14} /></button>
                </div>
              </div>
              <div>
                <div style={{ opacity: 0.85, fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                <div className="tabular" style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>{hidden ? "Rp ••••••" : fmt(balances[a.id])}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {sel && (
        <div className="card">
          <div className="card-head">
            <div><h3 className="card-title">Riwayat — {sel.name}</h3><p className="card-sub">Saldo awal {fmt(sel.initial)}</p></div>
          </div>
          {selTx.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>Belum ada transaksi di akun ini.</p>
          ) : (
            <div className="tx-list">{selTx.map((t) => <TxRow key={t.id} t={t} cats={cats} accounts={accounts} onEdit={ctx.editTx} onDelete={ctx.deleteTx} hidden={hidden} />)}</div>
          )}
        </div>
      )}

      {modal && <AccountForm initial={modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
