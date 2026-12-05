import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, ArrowLeftRight, Wallet, PiggyBank, Target, Repeat, Tags, BarChart3, Settings,
  Plus, Moon, Sun, LogOut, Menu, Bell, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, CalendarClock, Sparkles,
} from "lucide-react";

import AuthPage from "./views/AuthPage";
import Dashboard from "./views/Dashboard";
import Transactions from "./views/Transactions";
import Accounts from "./views/Accounts";
import Budgets from "./views/Budgets";
import Goals from "./views/Goals";
import Recurring from "./views/Recurring";
import Categories from "./views/Categories";
import Reports from "./views/Reports";
import SettingsView from "./views/Settings";
import { TransactionForm } from "./components/forms";
import { ConfirmDialog } from "./components/ui";

import { getSession, setSession, clearSession, loadData, saveData, loadTheme, saveTheme } from "./lib/storage";
import { accountBalances, budgetProgress } from "./lib/finance";
import { currentMonth, shiftMonth, monthLabel, todayISO, daysBetween, uid, fmt, greeting, fmtDate } from "./lib/utils";

const NAV = [
  { group: "Menu", items: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "transactions", label: "Transaksi", icon: ArrowLeftRight },
    { id: "accounts", label: "Akun & Dompet", icon: Wallet },
  ] },
  { group: "Perencanaan", items: [
    { id: "budgets", label: "Anggaran", icon: PiggyBank },
    { id: "goals", label: "Target Tabungan", icon: Target },
    { id: "recurring", label: "Tagihan Rutin", icon: Repeat },
  ] },
  { group: "Lainnya", items: [
    { id: "reports", label: "Laporan", icon: BarChart3 },
    { id: "categories", label: "Kategori", icon: Tags },
    { id: "settings", label: "Pengaturan", icon: Settings },
  ] },
];
const TITLES = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i.id, i.label])));
const MONTH_VIEWS = ["dashboard", "budgets"];

export default function App() {
  const [theme, setTheme] = useState(() => loadTheme() || (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const [email, setEmail] = useState(() => getSession());
  const [data, setData] = useState(() => (email ? loadData(email) : null));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (email && data) saveData(email, data);
  }, [email, data]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const login = (mail, d) => {
    setSession(mail);
    setEmail(mail);
    setData(d);
  };
  const logout = () => {
    clearSession();
    setEmail(null);
    setData(null);
  };

  if (!email || !data) return <AuthPage onAuth={login} theme={theme} toggleTheme={toggleTheme} />;
  return <Shell key={email} email={email} data={data} setData={setData} theme={theme} toggleTheme={toggleTheme} onLogout={logout} />;
}

function Shell({ email, data, setData, theme, toggleTheme, onLogout }) {
  const [view, setView] = useState("dashboard");
  const [month, setMonth] = useState(currentMonth());
  const [navOpen, setNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [txModal, setTxModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const notifRef = useRef(null);

  const { accounts, categories: cats, transactions: txns } = data;
  const balances = useMemo(() => accountBalances(accounts, txns), [accounts, txns]);

  // ── helpers ────────────────────────────────────────────
  const notify = useCallback((msg, type = "success") => {
    const id = uid();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const update = useCallback((key, fn) => setData((d) => ({ ...d, [key]: fn(d[key]) })), [setData]);

  const saveTx = (tx) => {
    if (tx.id) {
      update("transactions", (list) => list.map((t) => (t.id === tx.id ? tx : t)));
      notify("Transaksi diperbarui");
    } else {
      update("transactions", (list) => [{ ...tx, id: uid() }, ...list]);
      notify("Transaksi ditambahkan");
    }
    setTxModal(null);
  };
  const askDeleteTx = (t) =>
    setConfirm({
      title: "Hapus transaksi?",
      message: `"${t.note || "Transaksi"}" sebesar ${fmt(t.amount)} akan dihapus permanen.`,
      onConfirm: () => {
        update("transactions", (list) => list.filter((x) => x.id !== t.id));
        notify("Transaksi dihapus");
      },
    });

  const ctx = {
    data, setData, update, cats, accounts, txns, balances, month, setMonth, notify,
    openTx: (preset) => setTxModal(preset || {}),
    editTx: (t) => setTxModal(t),
    deleteTx: askDeleteTx,
    confirm: setConfirm,
    go: setView,
    hidden, setHidden, theme, toggleTheme, email, onLogout,
  };

  // ── notifikasi ─────────────────────────────────────────
  const notifications = useMemo(() => {
    const list = [];
    const today = todayISO();
    budgetProgress(data.budgets, cats, txns, currentMonth()).forEach((b) => {
      if (b.ratio >= 1) list.push({ id: "b" + b.id, kind: "danger", icon: AlertTriangle, title: `Anggaran ${b.cat.name} terlampaui`, text: `Terpakai ${fmt(b.spent)} dari ${fmt(b.amount)}`, go: "budgets" });
      else if (b.ratio >= 0.8) list.push({ id: "b" + b.id, kind: "warn", icon: AlertTriangle, title: `Anggaran ${b.cat.name} hampir habis`, text: `${Math.round(b.ratio * 100)}% terpakai bulan ini`, go: "budgets" });
    });
    data.recurring.forEach((r) => {
      const d = daysBetween(today, r.nextDate);
      if (d <= 3) list.push({ id: "r" + r.id, kind: d < 0 ? "danger" : "info", icon: CalendarClock, title: `${r.name} ${d < 0 ? "terlewat" : d === 0 ? "jatuh tempo hari ini" : `jatuh tempo ${d} hari lagi`}`, text: `${fmt(r.amount)} • ${fmtDate(r.nextDate)}`, go: "recurring" });
    });
    return list;
  }, [data.budgets, data.recurring, cats, txns]);

  // ── efek UI ────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "n" && !txModal && !confirm) {
        e.preventDefault();
        setTxModal({});
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [txModal, confirm]);

  useEffect(() => {
    if (!notifOpen) return;
    const close = (e) => notifRef.current && !notifRef.current.contains(e.target) && setNotifOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [notifOpen]);

  const go = (v) => {
    setView(v);
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  };

  const name = data.profile?.name || "Pengguna";
  const initials = name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  const views = {
    dashboard: Dashboard, transactions: Transactions, accounts: Accounts, budgets: Budgets, goals: Goals,
    recurring: Recurring, categories: Categories, reports: Reports, settings: SettingsView,
  };
  const View = views[view];

  return (
    <div className="app">
      {navOpen && <div className="backdrop" onClick={() => setNavOpen(false)} />}
      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-logo"><Sparkles size={20} /></div>
          <div className="brand-name">Finans<span>Smart</span></div>
        </div>
        <nav className="nav">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="nav-label">{g.group}</div>
              {g.items.map(({ id, label, icon: Icon }) => (
                <button key={id} className={`nav-item ${view === id ? "active" : ""}`} onClick={() => go(id)}>
                  <Icon size={19} /> {label}
                  {id === "recurring" && notifications.some((n) => n.go === "recurring") && <span className="badge">{notifications.filter((n) => n.go === "recurring").length}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="ellipsis" style={{ fontWeight: 700, fontSize: 13.5 }}>{name}</div>
              <div className="ellipsis muted" style={{ fontSize: 12 }}>{email}</div>
            </div>
            <button className="icon-btn sm danger" title="Keluar" onClick={onLogout} aria-label="Keluar"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className={`topbar ${scrolled ? "scrolled" : ""}`}>
          <button className="icon-btn menu-btn" onClick={() => setNavOpen(true)} aria-label="Menu"><Menu size={19} /></button>
          <div style={{ minWidth: 0 }}>
            <h1 className="ellipsis">{view === "dashboard" ? `${greeting()}, ${name.split(" ")[0]} 👋` : TITLES[view]}</h1>
            <p className="sub">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <div className="topbar-actions">
            {MONTH_VIEWS.includes(view) && (
              <div className="month-picker">
                <button className="icon-btn sm" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
                <span>{monthLabel(month)}</span>
                <button className="icon-btn sm" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= currentMonth()} aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
              </div>
            )}
            <button className="icon-btn hide-sm" onClick={toggleTheme} aria-label="Ganti tema">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            <div style={{ position: "relative" }} ref={notifRef}>
              <button className="icon-btn" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifikasi">
                <Bell size={18} />
                {notifications.length > 0 && <span className="dot" />}
              </button>
              {notifOpen && (
                <div className="popover">
                  <div className="popover-head">Notifikasi {notifications.length > 0 && <span className="badge soft">{notifications.length}</span>}</div>
                  {notifications.length === 0 ? (
                    <div className="notif"><div className="notif-icon" style={{ background: "var(--income-soft)", color: "var(--income)" }}><CheckCircle2 size={18} /></div><div><b>Semua aman!</b><div className="muted">Tidak ada peringatan saat ini.</div></div></div>
                  ) : (
                    notifications.map((n) => (
                      <button key={n.id} className="notif" style={{ border: 0, background: "none", width: "100%", textAlign: "left" }} onClick={() => { go(n.go); setNotifOpen(false); }}>
                        <div className="notif-icon" style={{ background: `var(--${n.kind === "info" ? "primary" : n.kind === "warn" ? "warn" : "expense"}-soft)`, color: `var(--${n.kind === "info" ? "primary" : n.kind === "warn" ? "warn" : "expense"})` }}><n.icon size={17} /></div>
                        <div><b style={{ fontSize: 13 }}>{n.title}</b><div className="muted" style={{ fontSize: 12 }}>{n.text}</div></div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <button className="btn btn-primary hide-sm" onClick={() => setTxModal({})} title="Tekan N untuk tambah cepat"><Plus size={18} /> Transaksi</button>
          </div>
        </header>

        <main className="content">
          <View ctx={ctx} />
        </main>
      </div>

      <button className="fab" onClick={() => setTxModal({})} aria-label="Tambah transaksi"><Plus size={26} /></button>

      {txModal && <TransactionForm initial={txModal} cats={cats} accounts={accounts} onSave={saveTx} onClose={() => setTxModal(null)} />}
      {confirm && <ConfirmDialog {...confirm} onClose={() => setConfirm(null)} />}

      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === "error" ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />} {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
