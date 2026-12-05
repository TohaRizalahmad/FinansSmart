import { Pencil, Trash2, ArrowLeftRight } from "lucide-react";
import { fmt, fmtDate } from "../lib/utils";

export default function TxRow({ t, cats, accounts, onEdit, onDelete, showDate = true, hidden }) {
  const cat = cats.find((c) => c.id === t.categoryId);
  const acc = accounts.find((a) => a.id === t.accountId);
  const to = accounts.find((a) => a.id === t.toAccountId);
  const isTransfer = t.type === "transfer";
  const color = isTransfer ? "var(--transfer)" : cat?.color || "#94a3b8";
  const sign = t.type === "income" ? "+" : t.type === "expense" ? "−" : "";
  const title = t.note || (isTransfer ? "Transfer" : cat?.name || "Transaksi");

  return (
    <div className="tx-item">
      <div className="tx-icon" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
        {isTransfer ? <ArrowLeftRight size={18} /> : cat?.icon || "📦"}
      </div>
      <div className="tx-main">
        <div className="tx-title ellipsis">{title}</div>
        <div className="tx-meta">
          {isTransfer ? (
            <span>{acc?.name || "?"} → {to?.name || "?"}</span>
          ) : (
            <>
              <span>{cat?.name || "Tanpa kategori"}</span>
              <span>•</span>
              <span>{acc?.name || "—"}</span>
            </>
          )}
          {showDate && (<><span>•</span><span>{fmtDate(t.date, { day: "numeric", month: "short" })}</span></>)}
        </div>
      </div>
      <div className={`tx-amount tabular ${t.type}`}>{hidden ? "••••" : `${sign}${fmt(t.amount)}`}</div>
      {(onEdit || onDelete) && (
        <div className="tx-actions">
          {onEdit && <button className="icon-btn sm" onClick={() => onEdit(t)} aria-label="Edit"><Pencil size={15} /></button>}
          {onDelete && <button className="icon-btn sm danger" onClick={() => onDelete(t)} aria-label="Hapus"><Trash2 size={15} /></button>}
        </div>
      )}
    </div>
  );
}
