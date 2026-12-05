import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { CategoryForm } from "../components/forms";
import { Segmented } from "../components/ui";
import { fmt, uid } from "../lib/utils";

export default function Categories({ ctx }) {
  const { cats, txns } = ctx;
  const [type, setType] = useState("expense");
  const [modal, setModal] = useState(null);

  const stats = (id) => {
    const list = txns.filter((t) => t.categoryId === id);
    return { count: list.length, total: list.reduce((s, t) => s + t.amount, 0) };
  };

  const save = (c) => {
    if (c.id) ctx.update("categories", (l) => l.map((x) => (x.id === c.id ? c : x)));
    else ctx.update("categories", (l) => [...l, { ...c, id: uid() }]);
    ctx.notify(c.id ? "Kategori diperbarui" : "Kategori ditambahkan");
    setModal(null);
  };
  const remove = (c) => {
    const { count } = stats(c.id);
    if (count) return ctx.notify(`Kategori dipakai di ${count} transaksi, tidak bisa dihapus.`, "error");
    ctx.confirm({
      title: "Hapus kategori?",
      message: `Kategori "${c.name}" beserta anggarannya akan dihapus.`,
      onConfirm: () => {
        ctx.update("categories", (l) => l.filter((x) => x.id !== c.id));
        ctx.update("budgets", (l) => l.filter((b) => b.categoryId !== c.id));
        ctx.notify("Kategori dihapus");
      },
    });
  };

  const list = cats.filter((c) => c.type === type);

  return (
    <div className="stack">
      <div className="row between wrap">
        <Segmented typed value={type} onChange={setType} options={[{ value: "expense", label: `Pengeluaran (${cats.filter((c) => c.type === "expense").length})` }, { value: "income", label: `Pemasukan (${cats.filter((c) => c.type === "income").length})` }]} />
        <button className="btn btn-primary" onClick={() => setModal({ type })}><Plus size={17} /> Kategori baru</button>
      </div>
      <div className="grid g-4">
        {list.map((c) => {
          const s = stats(c.id);
          return (
            <div key={c.id} className="card row" style={{ gap: 12 }}>
              <span className="tx-icon" style={{ width: 48, height: 48, fontSize: 22, background: `color-mix(in srgb, ${c.color} 16%, transparent)`, borderRadius: 15 }}>{c.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="ellipsis" style={{ fontWeight: 700 }}>{c.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>{s.count} transaksi • {fmt(s.total)}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <button className="icon-btn sm" onClick={() => setModal(c)} aria-label="Edit"><Pencil size={15} /></button>
                <button className="icon-btn sm danger" onClick={() => remove(c)} aria-label="Hapus"><Trash2 size={15} /></button>
              </div>
            </div>
          );
        })}
      </div>
      {modal && <CategoryForm initial={modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
