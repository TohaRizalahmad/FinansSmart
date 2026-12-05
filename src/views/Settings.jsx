import { useRef, useState } from "react";
import { Download, Upload, Moon, Sun, Trash2, RotateCcw, LogOut, Save, Database } from "lucide-react";
import { Field } from "../components/ui";
import { emptyData, demoData } from "../lib/seed";
import { loadUsers, saveUsers, removeData } from "../lib/storage";
import { download, todayISO } from "../lib/utils";

export default function Settings({ ctx }) {
  const { data, setData, theme, toggleTheme, email, onLogout } = ctx;
  const [name, setName] = useState(data.profile?.name || "");
  const fileRef = useRef(null);

  const saveProfile = () => {
    if (!name.trim()) return;
    setData((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }));
    const users = loadUsers().map((u) => (u.email === email ? { ...u, name: name.trim() } : u));
    saveUsers(users);
    ctx.notify("Profil disimpan");
  };

  const exportJSON = () => {
    download(`finanssmart-backup-${todayISO()}.json`, JSON.stringify(data, null, 2), "application/json");
    ctx.notify("Backup diunduh");
  };

  const importJSON = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        const keys = ["accounts", "categories", "transactions", "budgets", "goals", "recurring"];
        if (!keys.every((k) => Array.isArray(d[k]))) throw new Error("format");
        ctx.confirm({
          title: "Pulihkan dari backup?",
          message: `Data saat ini akan diganti dengan ${d.transactions.length} transaksi dari file backup.`,
          confirmLabel: "Pulihkan",
          danger: false,
          onConfirm: () => {
            setData({ ...emptyData(data.profile), ...d, profile: data.profile });
            ctx.notify("Data berhasil dipulihkan");
          },
        });
      } catch {
        ctx.notify("File backup tidak valid", "error");
      }
    };
    reader.readAsText(file);
  };

  const reset = (withDemo) =>
    ctx.confirm({
      title: withDemo ? "Isi dengan data contoh?" : "Kosongkan semua data?",
      message: withDemo ? "Data saat ini akan diganti dengan data contoh 6 bulan." : "Semua transaksi, akun, anggaran, target, dan jadwal akan dihapus dan tidak bisa dikembalikan.",
      confirmLabel: withDemo ? "Ganti" : "Kosongkan",
      onConfirm: () => {
        setData(withDemo ? demoData(data.profile) : emptyData(data.profile));
        ctx.notify(withDemo ? "Data contoh dimuat" : "Semua data dikosongkan");
      },
    });

  const deleteAccount = () =>
    ctx.confirm({
      title: "Hapus akun pengguna?",
      message: `Akun ${email} dan seluruh datanya akan dihapus permanen dari browser ini.`,
      confirmLabel: "Hapus akun",
      onConfirm: () => {
        saveUsers(loadUsers().filter((u) => u.email !== email));
        removeData(email);
        onLogout();
      },
    });

  const stats = [
    ["Transaksi", data.transactions.length],
    ["Akun", data.accounts.length],
    ["Kategori", data.categories.length],
    ["Anggaran", data.budgets.length],
    ["Target", data.goals.length],
    ["Jadwal rutin", data.recurring.length],
  ];

  return (
    <div className="grid g-2" style={{ alignItems: "start" }}>
      <div className="stack">
        <div className="card stack" style={{ gap: 14 }}>
          <h3 className="card-title">Profil</h3>
          <Field label="Nama tampilan"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><input className="input" value={email} disabled /></Field>
          <div className="row"><button className="btn btn-primary" onClick={saveProfile} disabled={!name.trim() || name.trim() === data.profile?.name}><Save size={16} /> Simpan</button></div>
        </div>

        <div className="card">
          <div className="row between">
            <div><h3 className="card-title">Tampilan</h3><p className="card-sub">Mode {theme === "dark" ? "gelap" : "terang"} aktif</p></div>
            <button className="btn btn-ghost" onClick={toggleTheme}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} Ganti ke {theme === "dark" ? "terang" : "gelap"}</button>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Ringkasan data</h3>
          <div className="grid g-3 keep-2" style={{ gap: 10 }}>
            {stats.map(([k, v]) => (
              <div key={k} style={{ background: "var(--surface-2)", borderRadius: 12, padding: "10px 12px" }}>
                <div className="muted" style={{ fontSize: 12 }}>{k}</div><b style={{ fontSize: 18 }}>{v}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stack">
        <div className="card stack" style={{ gap: 12 }}>
          <div><h3 className="card-title">Backup & pemulihan</h3><p className="card-sub">Data tersimpan di browser ini. Unduh backup secara berkala agar aman.</p></div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={exportJSON}><Download size={16} /> Unduh backup (JSON)</button>
            <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}><Upload size={16} /> Pulihkan dari file</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importJSON} />
          </div>
        </div>

        <div className="card stack" style={{ gap: 12 }}>
          <div><h3 className="card-title">Kelola data</h3><p className="card-sub">Muat data contoh untuk mencoba fitur, atau mulai dari nol.</p></div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={() => reset(true)}><Database size={16} /> Muat data contoh</button>
            <button className="btn btn-soft-danger" onClick={() => reset(false)}><RotateCcw size={16} /> Kosongkan data</button>
          </div>
        </div>

        <div className="card stack" style={{ gap: 12, borderColor: "color-mix(in srgb, var(--expense) 35%, var(--border))" }}>
          <div><h3 className="card-title expense">Zona berbahaya</h3><p className="card-sub">Tindakan berikut tidak bisa dibatalkan.</p></div>
          <div className="row wrap">
            <button className="btn btn-ghost" onClick={onLogout}><LogOut size={16} /> Keluar</button>
            <button className="btn btn-danger" onClick={deleteAccount}><Trash2 size={16} /> Hapus akun</button>
          </div>
        </div>

        <p className="muted" style={{ fontSize: 12, textAlign: "center" }}>Tips: tekan <kbd>N</kbd> di mana saja untuk menambah transaksi.</p>
      </div>
    </div>
  );
}
