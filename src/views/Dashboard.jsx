import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Eye, EyeOff, ArrowDownLeft, ArrowUpRight, TrendingUp, TrendingDown, PiggyBank, ChevronRight, Receipt, Wallet, CalendarClock } from "lucide-react";
import { Progress, Trend, Empty } from "../components/ui";
import TxRow from "../components/TxRow";
import { totals, inMonth, monthlySeries, categoryBreakdown, budgetProgress } from "../lib/finance";
import { payRecurring } from "../lib/actions";
import { fmt, fmtShort, shiftMonth, monthLabel, todayISO, daysBetween, fmtDate } from "../lib/utils";

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: "10px 14px", boxShadow: "var(--shadow)", fontSize: 12.5 }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{label || payload[0].name}</div>
      {payload.map((p) => (
        <div key={p.dataKey || p.name} className="row" style={{ gap: 8 }}>
          <span className="legend-dot" style={{ background: p.color || p.payload?.color }} />
          <span className="muted">{p.dataKey === "income" ? "Pemasukan" : p.dataKey === "expense" ? "Pengeluaran" : p.name}</span>
          <b className="tabular" style={{ marginLeft: "auto" }}>{fmt(p.value)}</b>
        </div>
      ))}
    </div>
  );
}

export const chartColors = (theme) => ({
  grid: theme === "dark" ? "#232b3e" : "#e9edf4",
  text: theme === "dark" ? "#6b7690" : "#8a96a8",
  income: theme === "dark" ? "#34d399" : "#10b981",
  expense: theme === "dark" ? "#fb7185" : "#f43f5e",
});

export default function Dashboard({ ctx }) {
  const { data, txns, cats, accounts, balances, month, hidden, setHidden, theme, go } = ctx;
  const c = chartColors(theme);
  const mask = (v) => (hidden ? "Rp ••••••" : v);

  const monthTx = useMemo(() => inMonth(txns, month), [txns, month]);
  const cur = totals(monthTx);
  const prev = totals(inMonth(txns, shiftMonth(month, -1)));
  const totalBalance = Object.values(balances).reduce((a, b) => a + b, 0);
  const series = useMemo(() => monthlySeries(txns, month, 6), [txns, month]);
  const breakdown = useMemo(() => categoryBreakdown(monthTx, cats), [monthTx, cats]);
  const budgets = useMemo(() => budgetProgress(data.budgets, cats, txns, month), [data.budgets, cats, txns, month]);
  const savingsRate = cur.income ? Math.round((cur.net / cur.income) * 100) : 0;
  const recent = txns.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const upcoming = data.recurring.slice().sort((a, b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 4);
  const today = todayISO();

  const stats = [
    { label: "Pemasukan", value: cur.income, prev: prev.income, icon: ArrowDownLeft, color: "income" },
    { label: "Pengeluaran", value: cur.expense, prev: prev.expense, icon: ArrowUpRight, color: "expense", invert: true },
    { label: "Selisih bersih", value: cur.net, prev: prev.net, icon: cur.net >= 0 ? TrendingUp : TrendingDown, color: cur.net >= 0 ? "income" : "expense" },
    { label: "Rasio tabungan", text: `${savingsRate}%`, icon: PiggyBank, color: "primary", note: savingsRate >= 20 ? "Sehat 👍" : savingsRate > 0 ? "Bisa ditingkatkan" : "Perlu perhatian" },
  ];

  return (
    <div className="stack">
      <div className="grid g-main">
        <div className="card hero">
          <div className="hero-label">
            Total saldo semua akun
            <button className="eye-btn" onClick={() => setHidden(!hidden)} aria-label="Sembunyikan saldo">{hidden ? <EyeOff size={15} /> : <Eye size={15} />}</button>
          </div>
          <div className="hero-value tabular">{mask(fmt(totalBalance))}</div>
          <div className="hero-pills">
            <div className="hero-pill"><small><ArrowDownLeft size={14} /> Masuk {monthLabel(month)}</small><b className="tabular">{mask(fmt(cur.income))}</b></div>
            <div className="hero-pill"><small><ArrowUpRight size={14} /> Keluar {monthLabel(month)}</small><b className="tabular">{mask(fmt(cur.expense))}</b></div>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <div><h3 className="card-title">Akun saya</h3><p className="card-sub">{accounts.length} akun aktif</p></div>
            <button className="link-btn" onClick={() => go("accounts")}>Kelola <ChevronRight size={15} /></button>
          </div>
          {accounts.length === 0 ? (
            <Empty icon={Wallet} title="Belum ada akun" />
          ) : (
            accounts.slice(0, 4).map((a) => (
              <div key={a.id} className="row between" style={{ padding: "8px 0" }}>
                <div className="row" style={{ minWidth: 0 }}>
                  <span className="tx-icon" style={{ width: 36, height: 36, borderRadius: 11, background: `color-mix(in srgb, ${a.color} 16%, transparent)`, color: a.color }}><Wallet size={17} /></span>
                  <span className="ellipsis" style={{ fontWeight: 600 }}>{a.name}</span>
                </div>
                <b className="tabular nowrap">{mask(fmt(balances[a.id]))}</b>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid g-4 keep-2">
        {stats.map((s) => (
          <div key={s.label} className="card stat">
            <div className="stat-top">
              <div className="stat-icon" style={{ background: `var(--${s.color}-soft)`, color: `var(--${s.color})` }}><s.icon size={19} /></div>
              {s.text ? <span className="trend flat">{s.note}</span> : <Trend current={s.value} previous={s.prev} invert={s.invert} />}
            </div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value tabular">{s.text || mask(fmtShort(s.value))}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <div><h3 className="card-title">Arus kas</h3><p className="card-sub">6 bulan terakhir</p></div>
            <div className="row" style={{ gap: 14, fontSize: 12.5 }}>
              <span className="row" style={{ gap: 6 }}><span className="legend-dot" style={{ background: c.income }} /> Pemasukan</span>
              <span className="row" style={{ gap: 6 }}><span className="legend-dot" style={{ background: c.expense }} /> Pengeluaran</span>
            </div>
          </div>
          <div style={{ height: 270 }}>
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c.income} stopOpacity={0.35} /><stop offset="100%" stopColor={c.income} stopOpacity={0} /></linearGradient>
                  <linearGradient id="gEx" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c.expense} stopOpacity={0.3} /><stop offset="100%" stopColor={c.expense} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke={c.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: c.text, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmtShort} tick={{ fill: c.text, fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="income" stroke={c.income} strokeWidth={2.5} fill="url(#gIn)" />
                <Area type="monotone" dataKey="expense" stroke={c.expense} strokeWidth={2.5} fill="url(#gEx)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><div><h3 className="card-title">Pengeluaran per kategori</h3><p className="card-sub">{monthLabel(month)}</p></div></div>
          {breakdown.length === 0 ? (
            <Empty icon={Receipt} title="Belum ada pengeluaran" text="Pengeluaran bulan ini akan tampil di sini." />
          ) : (
            <>
              <div style={{ height: 170, position: "relative" }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={breakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
                      {breakdown.map((b) => <Cell key={b.id} fill={b.color} />)}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none", textAlign: "center" }}>
                  <div><div className="muted" style={{ fontSize: 11 }}>Total</div><b className="tabular" style={{ fontSize: 15 }}>{mask(fmtShort(cur.expense))}</b></div>
                </div>
              </div>
              {breakdown.slice(0, 5).map((b) => (
                <div key={b.id} className="legend-row">
                  <span className="legend-dot" style={{ background: b.color }} />
                  <span className="ellipsis" style={{ flex: 1 }}>{b.icon} {b.name}</span>
                  <span className="muted">{Math.round(b.share * 100)}%</span>
                  <b className="tabular" style={{ minWidth: 70, textAlign: "right" }}>{mask(fmtShort(b.value))}</b>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <div><h3 className="card-title">Transaksi terbaru</h3></div>
            <button className="link-btn" onClick={() => go("transactions")}>Lihat semua <ChevronRight size={15} /></button>
          </div>
          {recent.length === 0 ? (
            <Empty icon={Receipt} title="Belum ada transaksi" text="Mulai catat transaksi pertamamu." action={<button className="btn btn-primary" onClick={() => ctx.openTx()}>Tambah transaksi</button>} />
          ) : (
            <div className="tx-list">
              {recent.map((t) => <TxRow key={t.id} t={t} cats={cats} accounts={accounts} onEdit={ctx.editTx} onDelete={ctx.deleteTx} hidden={hidden} />)}
            </div>
          )}
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-head">
              <h3 className="card-title">Anggaran</h3>
              <button className="link-btn" onClick={() => go("budgets")}>Detail <ChevronRight size={15} /></button>
            </div>
            {budgets.length === 0 ? (
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Belum ada anggaran. <button className="link-btn" onClick={() => go("budgets")}>Buat sekarang</button></p>
            ) : (
              <div className="stack" style={{ gap: 14 }}>
                {budgets.slice(0, 4).map((b) => (
                  <div key={b.id}>
                    <div className="row between" style={{ fontSize: 13, marginBottom: 6 }}>
                      <span style={{ fontWeight: 600 }}>{b.cat.icon} {b.cat.name}</span>
                      <span className={b.ratio >= 1 ? "expense" : "muted"} style={{ fontWeight: 600 }}>{Math.round(b.ratio * 100)}%</span>
                    </div>
                    <Progress value={b.ratio} color={b.ratio >= 1 ? "var(--expense)" : b.ratio >= 0.8 ? "var(--warn)" : b.cat.color} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <h3 className="card-title">Tagihan mendatang</h3>
              <button className="link-btn" onClick={() => go("recurring")}>Semua <ChevronRight size={15} /></button>
            </div>
            {upcoming.length === 0 ? (
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Tidak ada tagihan rutin.</p>
            ) : (
              upcoming.map((r) => {
                const d = daysBetween(today, r.nextDate);
                const cat = cats.find((x) => x.id === r.categoryId);
                return (
                  <div key={r.id} className="row" style={{ padding: "8px 0" }}>
                    <span className="tx-icon" style={{ width: 38, height: 38, background: "var(--surface-2)" }}>{cat?.icon || <CalendarClock size={16} />}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="ellipsis" style={{ fontWeight: 600, fontSize: 13.5 }}>{r.name}</div>
                      <div style={{ fontSize: 12 }} className={d < 0 ? "expense" : d <= 3 ? "" : "muted"}>{d < 0 ? `Terlewat ${-d} hari` : d === 0 ? "Hari ini" : `${fmtDate(r.nextDate, { day: "numeric", month: "short" })} • ${d} hari lagi`}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className={`tabular ${r.type}`} style={{ fontWeight: 700, fontSize: 13 }}>{mask(fmtShort(r.amount))}</div>
                      {d <= 3 && <button className="link-btn" style={{ fontSize: 12, padding: "2px 4px" }} onClick={() => payRecurring(ctx, r)}>Catat</button>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {data.goals.length > 0 && (
        <div className="card">
          <div className="card-head">
            <h3 className="card-title">Target tabungan</h3>
            <button className="link-btn" onClick={() => go("goals")}>Kelola <ChevronRight size={15} /></button>
          </div>
          <div className="grid g-3">
            {data.goals.slice(0, 3).map((g) => (
              <div key={g.id} style={{ padding: 14, borderRadius: 14, background: "var(--surface-2)" }}>
                <div className="row between" style={{ marginBottom: 10 }}>
                  <span style={{ fontWeight: 700 }}>{g.icon} {g.name}</span>
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{Math.round((g.saved / g.target) * 100)}%</span>
                </div>
                <Progress value={g.saved / g.target} color={g.color} />
                <div className="row between muted" style={{ fontSize: 12, marginTop: 8 }}>
                  <span className="tabular">{mask(fmtShort(g.saved))}</span>
                  <span className="tabular">{mask(fmtShort(g.target))}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
