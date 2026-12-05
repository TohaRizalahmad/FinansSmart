import { useEffect } from "react";
import { X, Inbox } from "lucide-react";
import { fmtNum, parseNum } from "../lib/utils";

export function Modal({ title, onClose, children, footer, size }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size || ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn sm" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = "Hapus", danger = true, onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={() => { onConfirm(); onClose(); }} autoFocus>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-2" style={{ margin: 0 }}>{message}</p>
    </Modal>
  );
}

export function Field({ label, hint, children, className = "" }) {
  return (
    <div className={`field ${className}`}>
      {label && <label>{label}</label>}
      {children}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

export function MoneyInput({ value, onChange, autoFocus, placeholder = "0" }) {
  return (
    <div className="money-input">
      <span>Rp</span>
      <input
        className="input tabular"
        inputMode="numeric"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value ? fmtNum(value) : ""}
        onChange={(e) => onChange(parseNum(e.target.value))}
      />
    </div>
  );
}

export function Segmented({ options, value, onChange, block, typed }) {
  return (
    <div className={`segmented ${block ? "block" : ""}`} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className={`${value === o.value ? "active" : ""} ${typed ? "t-" + o.value : ""}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Progress({ value, color }) {
  const w = Math.max(0, Math.min(100, value * 100));
  return (
    <div className="progress">
      <div style={{ width: `${w}%`, background: color }} />
    </div>
  );
}

export function Empty({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon"><Icon size={28} /></div>
      <h4>{title}</h4>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function Ring({ value, color, size = 84, stroke = 9 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="goal-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: "stroke-dashoffset .6s" }}
        />
      </svg>
      <span>{Math.round(value * 100)}%</span>
    </div>
  );
}

export const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#ef4444", "#f97316", "#f59e0b", "#10b981", "#14b8a6", "#0ea5e9", "#3b82f6", "#64748b", "#94a3b8"];

export function ColorPicker({ value, onChange }) {
  return (
    <div className="swatches">
      {COLORS.map((c) => (
        <button key={c} type="button" className={`swatch ${value === c ? "active" : ""}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={c} />
      ))}
    </div>
  );
}

export function EmojiPicker({ value, onChange, options }) {
  return (
    <div className="emoji-grid">
      {options.map((e) => (
        <button key={e} type="button" className={value === e ? "active" : ""} onClick={() => onChange(e)}>{e}</button>
      ))}
    </div>
  );
}

export function Trend({ current, previous, invert }) {
  if (!previous) return <span className="trend flat">—</span>;
  const diff = ((current - previous) / previous) * 100;
  const good = invert ? diff <= 0 : diff >= 0;
  const cls = Math.abs(diff) < 0.5 ? "flat" : good ? "up" : "down";
  return (
    <span className={`trend ${cls}`}>
      {diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(0)}%
    </span>
  );
}
