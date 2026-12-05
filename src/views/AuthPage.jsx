import { useState } from "react";
import { Sparkles, Moon, Sun, Mail, Lock, User, PieChart, Target, Wallet, ShieldCheck, Play } from "lucide-react";
import { Segmented, Field } from "../components/ui";
import { findUser, loadUsers, saveUsers, loadData, saveData, hashPassword } from "../lib/storage";
import { emptyData, demoData } from "../lib/seed";

const DEMO_EMAIL = "demo@finanssmart.id";

export default function AuthPage({ onAuth, theme, toggleTheme }) {
  const [tab, setTab] = useState("login");
  const [f, setF] = useState({ name: "", email: "", pass: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErr(""); };

  const demo = () => {
    let d = loadData(DEMO_EMAIL);
    if (!d) {
      d = demoData({ name: "Pengguna Demo", email: DEMO_EMAIL });
      saveData(DEMO_EMAIL, d);
    }
    onAuth(DEMO_EMAIL, d);
  };

  const submit = async (e) => {
    e.preventDefault();
    const email = f.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Format email tidak valid.");
    if (f.pass.length < 6) return setErr("Password minimal 6 karakter.");
    setBusy(true);
    try {
      const hash = await hashPassword(f.pass);
      if (tab === "login") {
        const u = findUser(email);
        if (!u || u.hash !== hash) return setErr("Email atau password salah.");
        const d = loadData(email) || emptyData({ name: u.name, email });
        onAuth(email, d);
      } else {
        if (!f.name.trim()) return setErr("Nama wajib diisi.");
        if (findUser(email)) return setErr("Email sudah terdaftar. Silakan masuk.");
        saveUsers([...loadUsers(), { email, name: f.name.trim(), hash, createdAt: new Date().toISOString() }]);
        const d = emptyData({ name: f.name.trim(), email });
        saveData(email, d);
        onAuth(email, d);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth-art">
        <div className="brand" style={{ padding: 0 }}>
          <div className="brand-logo" style={{ background: "rgba(255,255,255,.16)", boxShadow: "none" }}><Sparkles size={20} /></div>
          <div className="brand-name" style={{ color: "#fff" }}>FinansSmart</div>
        </div>
        <div>
          <h2>Atur uangmu, wujudkan tujuanmu.</h2>
          <p>Catat pemasukan & pengeluaran, pantau anggaran, dan capai target tabungan — semuanya dalam satu dashboard yang rapi.</p>
        </div>
        <div className="auth-features">
          {[
            [PieChart, "Analitik visual", "Grafik arus kas & kategori"],
            [Wallet, "Multi-akun", "Tunai, bank & e-wallet"],
            [Target, "Target tabungan", "Lacak progres impianmu"],
            [ShieldCheck, "Privat", "Data tersimpan di perangkatmu"],
          ].map(([Icon, t, s]) => (
            <div className="auth-feature" key={t}><Icon size={20} /><b>{t}</b><span>{s}</span></div>
          ))}
        </div>
      </section>

      <section className="auth-form">
        <button className="icon-btn" style={{ position: "absolute", top: 20, right: 20 }} onClick={toggleTheme} aria-label="Ganti tema">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <form className="auth-box stack" style={{ gap: 16 }} onSubmit={submit}>
          <div>
            <h3>{tab === "login" ? "Selamat datang kembali" : "Buat akun baru"}</h3>
            <p className="muted" style={{ margin: 0 }}>{tab === "login" ? "Masuk untuk melanjutkan ke dashboard." : "Gratis, tanpa kartu kredit."}</p>
          </div>
          <Segmented block value={tab} onChange={(v) => { setTab(v); setErr(""); }} options={[{ value: "login", label: "Masuk" }, { value: "register", label: "Daftar" }]} />
          {err && <div className="alert danger">{err}</div>}
          {tab === "register" && (
            <Field label="Nama lengkap">
              <div className="input-icon"><User size={17} /><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Nama kamu" autoComplete="name" /></div>
            </Field>
          )}
          <Field label="Email">
            <div className="input-icon"><Mail size={17} /><input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="email@kamu.com" autoComplete="email" /></div>
          </Field>
          <Field label="Password">
            <div className="input-icon"><Lock size={17} /><input className="input" type="password" value={f.pass} onChange={(e) => set("pass", e.target.value)} placeholder="Minimal 6 karakter" autoComplete={tab === "login" ? "current-password" : "new-password"} /></div>
          </Field>
          <button className="btn btn-primary btn-block" style={{ padding: 13 }} disabled={busy}>
            {tab === "login" ? "Masuk" : "Buat Akun"}
          </button>
          <div className="divider">atau</div>
          <button type="button" className="btn btn-ghost btn-block" style={{ padding: 13 }} onClick={demo}>
            <Play size={16} /> Coba Mode Demo
          </button>
          <p className="muted" style={{ fontSize: 12, textAlign: "center", margin: 0 }}>
            Data disimpan secara lokal di browser ini (localStorage).
          </p>
        </form>
      </section>
    </div>
  );
}
