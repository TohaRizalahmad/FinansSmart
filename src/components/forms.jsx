import { useState } from "react";
import { Modal, Field, MoneyInput, Segmented, ColorPicker, EmojiPicker } from "./ui";
import { todayISO } from "../lib/utils";

const CAT_EMOJIS = ["💼", "💻", "📈", "🎁", "💰", "🍜", "☕", "🚗", "⛽", "🏥", "🎮", "🎬", "🛍️", "👕", "⚡", "💧", "📱", "🏠", "📚", "✈️", "🐾", "👶", "💳", "🎓", "🧾", "📦"];
const GOAL_EMOJIS = ["🛡️", "🏝️", "💻", "🏠", "🚗", "💍", "🎓", "📱", "✈️", "🏍️", "👶", "🎯"];

function Footer({ onClose, onSave, disabled, label = "Simpan" }) {
  return (
    <>
      <button className="btn btn-ghost" onClick={onClose}>Batal</button>
      <button className="btn btn-primary" onClick={onSave} disabled={disabled}>{label}</button>
    </>
  );
}

// ── Transaksi ────────────────────────────────────────────
export function TransactionForm({ initial, cats, accounts, onSave, onClose }) {
  const editing = !!initial?.id;
  const [f, setF] = useState(() => ({
    type: "expense",
    amount: 0,
    categoryId: "",
    accountId: accounts[0]?.id || "",
    toAccountId: accounts[1]?.id || "",
    date: todayISO(),
    note: "",
    ...initial,
  }));
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const typeCats = cats.filter((c) => c.type === f.type);
  const catId = typeCats.some((c) => c.id === f.categoryId) ? f.categoryId : typeCats[0]?.id || "";

  const isTransfer = f.type === "transfer";
  const valid = f.amount > 0 && f.accountId && f.date && (isTransfer ? f.toAccountId && f.toAccountId !== f.accountId : catId);

  const save = () => {
    if (!valid) return;
    const out = { ...f, categoryId: isTransfer ? null : catId, toAccountId: isTransfer ? f.toAccountId : null, note: f.note.trim() };
    onSave(out);
  };

  return (
    <Modal title={editing ? "Edit Transaksi" : "Transaksi Baru"} onClose={onClose} footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      <Segmented
        block typed value={f.type} onChange={(v) => set("type", v)}
        options={[{ value: "expense", label: "Pengeluaran" }, { value: "income", label: "Pemasukan" }, { value: "transfer", label: "Transfer" }]}
      />
      <Field label="Jumlah">
        <MoneyInput value={f.amount} onChange={(v) => set("amount", v)} autoFocus />
      </Field>

      {!isTransfer && (
        <Field label="Kategori">
          {typeCats.length ? (
            <div className="emoji-grid" style={{ gap: 8 }}>
              {typeCats.map((c) => (
                <button
                  key={c.id} type="button" onClick={() => set("categoryId", c.id)}
                  className={catId === c.id ? "active" : ""}
                  style={{ width: "auto", padding: "0 12px", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, height: 36 }}
                >
                  <span style={{ fontSize: 16 }}>{c.icon}</span> {c.name}
                </button>
              ))}
            </div>
          ) : (
            <span className="hint">Belum ada kategori untuk tipe ini. Tambahkan di menu Kategori.</span>
          )}
        </Field>
      )}

      <div className="form-grid">
        <Field label={isTransfer ? "Dari akun" : "Akun"}>
          <select className="select" value={f.accountId} onChange={(e) => set("accountId", e.target.value)}>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Field>
        {isTransfer ? (
          <Field label="Ke akun" hint={f.toAccountId === f.accountId ? "Akun tujuan harus berbeda" : null}>
            <select className="select" value={f.toAccountId} onChange={(e) => set("toAccountId", e.target.value)}>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </Field>
        ) : (
          <Field label="Tanggal">
            <input type="date" className="input" value={f.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
        )}
        {isTransfer && (
          <Field label="Tanggal" className="full">
            <input type="date" className="input" value={f.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
        )}
        <Field label="Catatan" className="full">
          <input className="input" placeholder="Contoh: Makan siang bareng tim" value={f.note} onChange={(e) => set("note", e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} />
        </Field>
      </div>
    </Modal>
  );
}

// ── Kategori ─────────────────────────────────────────────
export function CategoryForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ name: "", type: "expense", color: "#6366f1", icon: "📦", ...initial });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim();
  const save = () => valid && onSave({ ...f, name: f.name.trim() });
  return (
    <Modal title={initial?.id ? "Edit Kategori" : "Kategori Baru"} onClose={onClose} footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      <Segmented block typed value={f.type} onChange={(v) => set("type", v)} options={[{ value: "expense", label: "Pengeluaran" }, { value: "income", label: "Pemasukan" }]} />
      <Field label="Nama kategori">
        <input className="input" autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: Kopi" onKeyDown={(e) => e.key === "Enter" && save()} />
      </Field>
      <Field label="Ikon"><EmojiPicker value={f.icon} onChange={(v) => set("icon", v)} options={CAT_EMOJIS} /></Field>
      <Field label="Warna"><ColorPicker value={f.color} onChange={(v) => set("color", v)} /></Field>
    </Modal>
  );
}

// ── Akun / Dompet ────────────────────────────────────────
export const ACCOUNT_TYPES = { cash: "Tunai", bank: "Bank", ewallet: "E-Wallet", savings: "Tabungan", credit: "Kartu Kredit", investment: "Investasi" };

export function AccountForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ name: "", type: "bank", color: "#3b82f6", initial: 0, ...initial });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim();
  const save = () => valid && onSave({ ...f, name: f.name.trim() });
  return (
    <Modal title={initial?.id ? "Edit Akun" : "Akun Baru"} onClose={onClose} footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      <div className="form-grid">
        <Field label="Nama akun" className="full">
          <input className="input" autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: Rekening Gaji" />
        </Field>
        <Field label="Jenis">
          <select className="select" value={f.type} onChange={(e) => set("type", e.target.value)}>
            {Object.entries(ACCOUNT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Saldo awal">
          <MoneyInput value={f.initial} onChange={(v) => set("initial", v)} />
        </Field>
      </div>
      <Field label="Warna kartu"><ColorPicker value={f.color} onChange={(v) => set("color", v)} /></Field>
    </Modal>
  );
}

// ── Anggaran ─────────────────────────────────────────────
export function BudgetForm({ initial, cats, usedCatIds, onSave, onClose }) {
  const options = cats.filter((c) => c.type === "expense" && (c.id === initial?.categoryId || !usedCatIds.includes(c.id)));
  const [f, setF] = useState({ categoryId: options[0]?.id || "", amount: 0, ...initial });
  const valid = f.categoryId && f.amount > 0;
  const save = () => valid && onSave(f);
  return (
    <Modal title={initial?.id ? "Edit Anggaran" : "Anggaran Baru"} onClose={onClose} size="sm" footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      {options.length ? (
        <>
          <Field label="Kategori pengeluaran">
            <select className="select" value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })} disabled={!!initial?.id}>
              {options.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </Field>
          <Field label="Batas per bulan">
            <MoneyInput value={f.amount} onChange={(v) => setF({ ...f, amount: v })} autoFocus />
          </Field>
        </>
      ) : (
        <p className="muted" style={{ margin: 0 }}>Semua kategori pengeluaran sudah punya anggaran.</p>
      )}
    </Modal>
  );
}

// ── Target tabungan ─────────────────────────────────────
export function GoalForm({ initial, onSave, onClose }) {
  const [f, setF] = useState({ name: "", icon: "🎯", color: "#10b981", target: 0, saved: 0, deadline: "", ...initial });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.target > 0;
  const save = () => valid && onSave({ ...f, name: f.name.trim() });
  return (
    <Modal title={initial?.id ? "Edit Target" : "Target Tabungan Baru"} onClose={onClose} footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      <div className="form-grid">
        <Field label="Nama target" className="full">
          <input className="input" autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: DP Rumah" />
        </Field>
        <Field label="Target dana"><MoneyInput value={f.target} onChange={(v) => set("target", v)} /></Field>
        <Field label="Sudah terkumpul"><MoneyInput value={f.saved} onChange={(v) => set("saved", v)} /></Field>
        <Field label="Tenggat (opsional)" className="full">
          <input type="date" className="input" value={f.deadline} onChange={(e) => set("deadline", e.target.value)} />
        </Field>
      </div>
      <Field label="Ikon"><EmojiPicker value={f.icon} onChange={(v) => set("icon", v)} options={GOAL_EMOJIS} /></Field>
      <Field label="Warna"><ColorPicker value={f.color} onChange={(v) => set("color", v)} /></Field>
    </Modal>
  );
}

export function GoalFundForm({ goal, onSave, onClose }) {
  const [mode, setMode] = useState("add");
  const [amount, setAmount] = useState(0);
  const save = () => amount > 0 && onSave(mode === "add" ? amount : -amount);
  return (
    <Modal title={`${goal.icon} ${goal.name}`} onClose={onClose} size="sm" footer={<Footer onClose={onClose} onSave={save} disabled={!amount} label={mode === "add" ? "Tambah Dana" : "Tarik Dana"} />}>
      <Segmented block value={mode} onChange={setMode} options={[{ value: "add", label: "Tambah" }, { value: "withdraw", label: "Tarik" }]} />
      <Field label="Jumlah"><MoneyInput value={amount} onChange={setAmount} autoFocus /></Field>
    </Modal>
  );
}

// ── Transaksi berulang ──────────────────────────────────
export function RecurringForm({ initial, cats, accounts, onSave, onClose }) {
  const [f, setF] = useState({ name: "", type: "expense", amount: 0, categoryId: "", accountId: accounts[0]?.id || "", freq: "monthly", nextDate: todayISO(), ...initial });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const typeCats = cats.filter((c) => c.type === f.type);
  const catId = typeCats.some((c) => c.id === f.categoryId) ? f.categoryId : typeCats[0]?.id || "";
  const valid = f.name.trim() && f.amount > 0 && catId && f.accountId && f.nextDate;
  const save = () => valid && onSave({ ...f, categoryId: catId, name: f.name.trim() });
  return (
    <Modal title={initial?.id ? "Edit Jadwal" : "Transaksi Berulang Baru"} onClose={onClose} footer={<Footer onClose={onClose} onSave={save} disabled={!valid} />}>
      <Segmented block typed value={f.type} onChange={(v) => set("type", v)} options={[{ value: "expense", label: "Pengeluaran" }, { value: "income", label: "Pemasukan" }]} />
      <div className="form-grid">
        <Field label="Nama" className="full">
          <input className="input" autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Contoh: Cicilan motor" />
        </Field>
        <Field label="Jumlah" className="full"><MoneyInput value={f.amount} onChange={(v) => set("amount", v)} /></Field>
        <Field label="Kategori">
          <select className="select" value={catId} onChange={(e) => set("categoryId", e.target.value)}>
            {typeCats.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </Field>
        <Field label="Akun">
          <select className="select" value={f.accountId} onChange={(e) => set("accountId", e.target.value)}>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Field>
        <Field label="Frekuensi">
          <select className="select" value={f.freq} onChange={(e) => set("freq", e.target.value)}>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>
        </Field>
        <Field label="Jatuh tempo berikutnya">
          <input type="date" className="input" value={f.nextDate} onChange={(e) => set("nextDate", e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
