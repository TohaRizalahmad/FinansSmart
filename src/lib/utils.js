export const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];

export const fmt = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Math.round(n || 0));

export const fmtShort = (n) => {
  const a = Math.abs(n || 0);
  const s = n < 0 ? "-" : "";
  if (a >= 1e9) return `${s}Rp${(a / 1e9).toFixed(1).replace(".", ",")}M`;
  if (a >= 1e6) return `${s}Rp${(a / 1e6).toFixed(1).replace(".", ",")}jt`;
  if (a >= 1e3) return `${s}Rp${Math.round(a / 1e3)}rb`;
  return `${s}Rp${a}`;
};

export const fmtNum = (n) => new Intl.NumberFormat("id-ID").format(n || 0);
export const parseNum = (s) => Number(String(s ?? "").replace(/\D/g, "")) || 0;
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const currentMonth = () => todayISO().slice(0, 7);
export const monthOf = (iso) => iso.slice(0, 7);

export const shiftMonth = (ym, delta) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const monthLabel = (ym, short = false) => {
  const [y, m] = ym.split("-").map(Number);
  return short ? `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}` : `${MONTHS[m - 1]} ${y}`;
};

export const fmtDate = (iso, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", opts);

export const daysBetween = (a, b) =>
  Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);

export const addPeriod = (iso, freq) => {
  const d = new Date(iso + "T00:00:00");
  if (freq === "weekly") d.setDate(d.getDate() + 7);
  else if (freq === "yearly") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return toISO(d);
};

export const FREQ_LABEL = { weekly: "Mingguan", monthly: "Bulanan", yearly: "Tahunan" };

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const greeting = () => {
  const h = new Date().getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
};

export const toCSV = (rows) =>
  rows
    .map((r) =>
      r
        .map((c) => {
          const s = String(c ?? "");
          return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");

export const download = (filename, content, type = "text/plain") => {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
