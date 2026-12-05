import { useMemo, useState } from "react";
import { Search, Download, Receipt, Plus } from "lucide-react";
import { Segmented, Empty } from "../components/ui";
import TxRow from "../components/TxRow";
import { totals } from "../lib/finance";
import { fmt, fmtDate, monthLabel, monthOf, currentMonth, toCSV, download, todayISO } from "../lib/utils";

const PAGE = 40;

export default function Transactions({ ctx }) {
  const { txns, cats, accounts, hidden } = ctx;
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [cat, setCat] = useState("all");
  const [acc, setAcc] = useState("all");
  const [period, setPeriod] = useState(currentMonth());
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(PAGE);

  const months = useMemo(() => {
    const set = new Set(txns.map((t) => monthOf(t.date)));
    set.add(currentMonth());
    return [...set].sort().reverse();
  }, [txns]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let list = txns.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (cat !== "all" && t.categoryId !== cat) return false;
      if (acc !== "all" && t.accountId !== acc && t.toAccountId !== acc) return false;
      if (period !== "all" && monthOf(t.date) !== period) return false;
      if (s) {
        const c = cats.find((x) => x.id === t.categoryId);
        const hay = `${t.note} ${c?.name || ""} ${t.amount}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
    const cmp = {
      newest: (a, b) => b.date.localeCompare(a.date),
      oldest: (a, b) => a.date.localeCompare(b.date),
      high: (a, b) => b.amount - a.amount,
      low: (a, b) => a.amount - b.amount,
    }[sort];
    return list.sort(cmp);
  }, [txns, cats, q, type, cat, acc, period, sort]);

  const sum = totals(filtered);
  const shown = filtered.slice(0, limit);
  const byDate = sort === "newest" || sort === "oldest";

  const groups = useMemo(() => {
    if (!byDate) return [{ key: "all", items: shown }];
    const out = [];
    for (const t of shown) {
      const last = out[out.length - 1];
      if (last && last.key === t.date) last.items.push(t);
      else out.push({ key: t.date, items: [t] });
    }
    return out;
  }, [shown, byDate]);

  const exportCSV = () => {
    const rows = [["Tanggal", "Tipe", "Kategori", "Akun", "Akun Tujuan", "Catatan", "Jumlah"]];
    filtered.forEach((t) => {
      rows.push([
        t.date,
        { income: "Pemasukan", expense: "Pengeluaran", transfer: "Transfer" }[t.type],
        cats.find((c) => c.id === t.categoryId)?.name || "",
        accounts.find((a) => a.id === t.accountId)?.name || "",
        accounts.find((a) => a.id === t.toAccountId)?.name || "",
        t.note,
        t.type === "expense" ? -t.amount : t.amount,
      ]);
    });
    download(`transaksi-${period === "all" ? "semua" : period}-${todayISO()}.csv`, "﻿" + toCSV(rows), "text/csv");
    ctx.notify(`${filtered.length} transaksi diekspor`);
  };

  const dayLabel = (iso) => {
    const today = todayISO();
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yIso = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
    if (iso === today) return "Hari ini";
    if (iso === yIso) return "Kemarin";
    return fmtDate(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };
  const dayNet = (items) => items.reduce((s, t) => s + (t.type === "income" ? t.amount : t.type === "expense" ? -t.amount : 0), 0);

  const visibleCats = cats.filter((c) => type === "all" || type === "transfer" || c.type === type);

  return (
    <div>
      <div className="toolbar">
        <div className="input-icon grow">
          <Search size={17} />
          <input className="input" placeholder="Cari catatan, kategori, atau nominal…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} />
        </div>
        <Segmented value={type} onChange={(v) => { setType(v); setCat("all"); }} options={[{ value: "all", label: "Semua" }, { value: "income", label: "Masuk" }, { value: "expense", label: "Keluar" }, { value: "transfer", label: "Transfer" }]} />
      </div>
      <div className="toolbar">
        <select className="select" value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="all">Semua periode</option>
          {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
        </select>
        <select className="select" value={cat} onChange={(e) => setCat(e.target.value)} disabled={type === "transfer"}>
          <option value="all">Semua kategori</option>
          {visibleCats.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
        <select className="select" value={acc} onChange={(e) => setAcc(e.target.value)}>
          <option value="all">Semua akun</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          <option value="high">Nominal terbesar</option>
          <option value="low">Nominal terkecil</option>
        </select>
        <button className="btn btn-ghost" onClick={exportCSV} disabled={!filtered.length} style={{ marginLeft: "auto" }}><Download size={16} /> Ekspor CSV</button>
      </div>

      <div className="summary-strip">
        <div><small>Pemasukan</small><b className="income tabular">{hidden ? "••••" : fmt(sum.income)}</b></div>
        <div><small>Pengeluaran</small><b className="expense tabular">{hidden ? "••••" : fmt(sum.expense)}</b></div>
        <div><small>Selisih</small><b className={`tabular ${sum.net >= 0 ? "income" : "expense"}`}>{hidden ? "••••" : fmt(sum.net)}</b></div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <Empty icon={Receipt} title="Tidak ada transaksi" text="Coba ubah filter atau tambahkan transaksi baru." action={<button className="btn btn-primary" onClick={() => ctx.openTx()}><Plus size={16} /> Tambah transaksi</button>} />
        ) : (
          <>
            <div className="row between muted" style={{ fontSize: 12.5, padding: "0 8px 4px" }}>
              <span>{filtered.length} transaksi</span>
            </div>
            {groups.map((g) => (
              <div key={g.key}>
                {byDate && (
                  <div className="day-head">
                    <span>{dayLabel(g.key)}</span>
                    <span className={`tabular ${dayNet(g.items) >= 0 ? "income" : "expense"}`}>{hidden ? "" : fmt(dayNet(g.items))}</span>
                  </div>
                )}
                <div className="tx-list">
                  {g.items.map((t) => <TxRow key={t.id} t={t} cats={cats} accounts={accounts} onEdit={ctx.editTx} onDelete={ctx.deleteTx} showDate={!byDate} hidden={hidden} />)}
                </div>
              </div>
            ))}
            {filtered.length > limit && (
              <div style={{ textAlign: "center", paddingTop: 14 }}>
                <button className="btn btn-ghost" onClick={() => setLimit(limit + PAGE)}>Muat lebih banyak ({filtered.length - limit} lagi)</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
