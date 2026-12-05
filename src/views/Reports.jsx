import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, ComposedChart } from "recharts";
import { Download, Printer, BarChart3 } from "lucide-react";
import { Segmented, Empty, Progress } from "../components/ui";
import { ChartTooltip, chartColors } from "./Dashboard";
import TxRow from "../components/TxRow";
import { totals, categoryBreakdown } from "../lib/finance";
import { fmt, fmtShort, fmtDate, monthLabel, monthOf, shiftMonth, currentMonth, todayISO, toCSV, download, daysBetween } from "../lib/utils";

const PRESETS = [
  { value: "1", label: "Bulan ini" },
  { value: "3", label: "3 bulan" },
  { value: "6", label: "6 bulan" },
  { value: "12", label: "12 bulan" },
  { value: "custom", label: "Kustom" },
];

export default function Reports({ ctx }) {
  const { txns, cats, accounts, theme, hidden } = ctx;
  const c = chartColors(theme);
  const [preset, setPreset] = useState("6");
  const [from, setFrom] = useState(`${shiftMonth(currentMonth(), -5)}-01`);
  const [to, setTo] = useState(todayISO());
  const [kind, setKind] = useState("expense");

  const range = useMemo(() => {
    if (preset === "custom") return { from, to };
    return { from: `${shiftMonth(currentMonth(), -(Number(preset) - 1))}-01`, to: todayISO() };
  }, [preset, from, to]);

  const list = useMemo(() => txns.filter((t) => t.date >= range.from && t.date <= range.to), [txns, range]);
  const sum = totals(list);
  const days = Math.max(1, daysBetween(range.from, range.to) + 1);
  const breakdown = useMemo(() => categoryBreakdown(list, cats, kind), [list, cats, kind]);
  const topExpenses = list.filter((t) => t.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);

  const monthly = useMemo(() => {
    const out = [];
    let ym = monthOf(range.from);
    const end = monthOf(range.to);
    let guard = 0;
    while (ym <= end && guard++ < 60) {
      const t = totals(list.filter((x) => monthOf(x.date) === ym));
      out.push({ label: monthLabel(ym, true), ...t });
      ym = shiftMonth(ym, 1);
    }
    return out;
  }, [list, range]);

  const exportCSV = () => {
    const rows = [["Laporan FinansSmart"], [`Periode`, `${range.from} s/d ${range.to}`], [], ["Ringkasan"], ["Pemasukan", sum.income], ["Pengeluaran", sum.expense], ["Selisih", sum.net], [], ["Per bulan"], ["Bulan", "Pemasukan", "Pengeluaran", "Selisih"]];
    monthly.forEach((m) => rows.push([m.label, m.income, m.expense, m.net]));
    rows.push([], [`Per kategori (${kind === "expense" ? "pengeluaran" : "pemasukan"})`], ["Kategori", "Jumlah", "Persentase"]);
    breakdown.forEach((b) => rows.push([b.name, b.value, `${(b.share * 100).toFixed(1)}%`]));
    download(`laporan-${range.from}_${range.to}.csv`, "﻿" + toCSV(rows), "text/csv");
    ctx.notify("Laporan diekspor");
  };

  const m = (v) => (hidden ? "••••" : v);

  return (
    <div className="stack">
      <div className="toolbar no-print" style={{ marginBottom: 0 }}>
        <Segmented value={preset} onChange={setPreset} options={PRESETS} />
        {preset === "custom" && (
          <div className="row">
            <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} style={{ width: "auto" }} />
            <span className="muted">—</span>
            <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} style={{ width: "auto" }} />
          </div>
        )}
        <div className="row" style={{ marginLeft: "auto" }}>
          <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={16} /> Cetak</button>
          <button className="btn btn-ghost" onClick={exportCSV}><Download size={16} /> CSV</button>
        </div>
      </div>
      <div className="muted" style={{ fontSize: 13 }}>Periode {fmtDate(range.from)} — {fmtDate(range.to)} • {list.length} transaksi</div>

      <div className="grid g-4 keep-2">
        <div className="card"><div className="stat-label">Total pemasukan</div><div className="stat-value income tabular">{m(fmtShort(sum.income))}</div></div>
        <div className="card"><div className="stat-label">Total pengeluaran</div><div className="stat-value expense tabular">{m(fmtShort(sum.expense))}</div></div>
        <div className="card"><div className="stat-label">Selisih bersih</div><div className={`stat-value tabular ${sum.net >= 0 ? "income" : "expense"}`}>{m(fmtShort(sum.net))}</div></div>
        <div className="card"><div className="stat-label">Rata-rata keluar / hari</div><div className="stat-value tabular">{m(fmtShort(sum.expense / days))}</div></div>
      </div>

      <div className="card">
        <div className="card-head"><div><h3 className="card-title">Pemasukan vs pengeluaran</h3><p className="card-sub">Garis menunjukkan selisih bersih tiap bulan</p></div></div>
        {list.length === 0 ? (
          <Empty icon={BarChart3} title="Tidak ada data" text="Tidak ada transaksi pada periode ini." />
        ) : (
          <div style={{ height: 300 }}>
            <ResponsiveContainer>
              <ComposedChart data={monthly} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={c.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: c.text, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmtShort} tick={{ fill: c.text, fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--surface-2)" }} />
                <Bar dataKey="income" fill={c.income} radius={[6, 6, 0, 0]} maxBarSize={34} isAnimationActive={false} />
                <Bar dataKey="expense" fill={c.expense} radius={[6, 6, 0, 0]} maxBarSize={34} isAnimationActive={false} />
                <Line dataKey="net" name="Selisih" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} type="monotone" isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <h3 className="card-title">Rincian per kategori</h3>
            <Segmented typed value={kind} onChange={setKind} options={[{ value: "expense", label: "Pengeluaran" }, { value: "income", label: "Pemasukan" }]} />
          </div>
          {breakdown.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>Tidak ada data.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Kategori</th><th style={{ width: "35%" }} className="hide-sm">Porsi</th><th className="r">Jumlah</th></tr></thead>
                <tbody>
                  {breakdown.map((b) => (
                    <tr key={b.id}>
                      <td><span style={{ marginRight: 8 }}>{b.icon}</span><b>{b.name}</b></td>
                      <td className="hide-sm"><div className="row"><div style={{ flex: 1 }}><Progress value={b.share} color={b.color} /></div><span className="muted" style={{ fontSize: 12, width: 40, textAlign: "right" }}>{(b.share * 100).toFixed(0)}%</span></div></td>
                      <td className="r tabular" style={{ fontWeight: 700 }}>{m(fmt(b.value))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h3 className="card-title">5 pengeluaran terbesar</h3></div>
          {topExpenses.length === 0 ? <p className="muted" style={{ margin: 0 }}>Tidak ada data.</p> : (
            <div className="tx-list">{topExpenses.map((t) => <TxRow key={t.id} t={t} cats={cats} accounts={accounts} hidden={hidden} />)}</div>
          )}
        </div>
      </div>
    </div>
  );
}
