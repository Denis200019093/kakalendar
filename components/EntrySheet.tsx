"use client";

import { useEffect, useState } from "react";
import { hhmm, longDate } from "@/lib/dates";
import { BRISTOL, COLORS, FEELINGS, NOTICED, PAIN, hasRedFlag, type Entry } from "@/lib/symptoms";

export type Draft = {
  occurred_at: string;
  bristol: number | null;
  color: string | null;
  symptoms: string[];
  pain: number | null;
  note: string | null;
};

type Props = {
  entry: Entry | null;
  defaultWhen: Date;
  onClose: () => void;
  onSave: (draft: Draft) => Promise<boolean>;
  onDelete?: () => Promise<void>;
};

export default function EntrySheet({ entry, defaultWhen, onClose, onSave, onDelete }: Props) {
  const base = entry ? new Date(entry.occurred_at) : defaultWhen;
  const [time, setTime] = useState(hhmm(base));
  const [bristol, setBristol] = useState<number | null>(entry?.bristol ?? null);
  const [color, setColor] = useState<string | null>(entry?.color ?? null);
  const [symptoms, setSymptoms] = useState<string[]>(entry?.symptoms ?? []);
  const [pain, setPain] = useState<number | null>(entry?.pain ?? null);
  const [note, setNote] = useState(entry?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function toggle(key: string) {
    setSymptoms((list) => {
      if (list.includes(key)) return list.filter((k) => k !== key);
      // "All good" and actual complaints exclude each other.
      if (key === "fine") return ["fine"];
      return [...list.filter((k) => k !== "fine"), key];
    });
  }

  async function save() {
    const [h, m] = (time || hhmm(base)).split(":").map(Number);
    const when = new Date(base);
    when.setHours(h, m, 0, 0);
    setBusy(true);
    const ok = await onSave({
      occurred_at: when.toISOString(),
      bristol,
      color,
      symptoms,
      pain,
      note: note.trim() || null,
    });
    if (!ok) setBusy(false);
  }

  async function remove() {
    if (!armed) return setArmed(true);
    setBusy(true);
    await onDelete?.();
  }

  const flag = hasRedFlag({ color, symptoms, pain });

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <div className="sheet-head">
          <div>
            <h2>{entry ? "Деталі" : "Як пройшло?"}</h2>
            <div className="sheet-when">
              {longDate(base)},
              <TimePicker value={time} onChange={setTime} />
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Закрити">
            ✕
          </button>
        </div>

        <div className="sheet-body">
          <section>
            <h3>Консистенція</h3>
            <p className="section-hint">Брістольська шкала — її розуміє будь-який лікар</p>
            <div className="scroller">
              {BRISTOL.map((b) => (
                <button
                  key={b.type}
                  className={`bristol ${bristol === b.type ? "on" : ""}`}
                  onClick={() => setBristol(bristol === b.type ? null : b.type)}
                >
                  <span className="bristol-num">{b.type}</span>
                  <BristolIcon type={b.type} />
                  <span className="bristol-label">{b.label}</span>
                  <span className="bristol-hint">{b.hint}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Колір</h3>
            <div className="scroller">
              {COLORS.map((c) => (
                <button
                  key={c.key}
                  className={`swatch ${color === c.key ? "on" : ""}`}
                  onClick={() => setColor(color === c.key ? null : c.key)}
                >
                  <span className="swatch-dot" style={{ background: c.hex }} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Відчуття</h3>
            <div className="chips">
              {FEELINGS.map((s) => (
                <button key={s.key} className={`chip ${symptoms.includes(s.key) ? "on" : ""}`} onClick={() => toggle(s.key)}>
                  <span>{s.emoji}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Що помітив</h3>
            <div className="chips">
              {NOTICED.map((s) => (
                <button key={s.key} className={`chip ${symptoms.includes(s.key) ? "on" : ""}`} onClick={() => toggle(s.key)}>
                  <span>{s.emoji}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Біль</h3>
            <div className="segmented">
              {PAIN.map((label, i) => (
                <button key={label} className={pain === i ? "on" : ""} onClick={() => setPain(pain === i ? null : i)}>
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Нотатка</h3>
            <textarea
              className="note"
              rows={3}
              maxLength={1000}
              placeholder="Що їв, ліки, стрес, будь-що для лікаря…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </section>

          {flag && (
            <div className="flag-hint">
              🩸 Кров, чорний, червоний чи дуже світлий колір або сильний біль — варто показати лікарю.
            </div>
          )}
        </div>

        <div className="sheet-foot">
          {entry && onDelete && (
            <button className={`del-btn ${armed ? "armed" : ""}`} onClick={remove} disabled={busy}>
              {armed ? "Точно видалити?" : "Видалити"}
            </button>
          )}
          <button className="save-btn" onClick={save} disabled={busy}>
            {busy ? "Зберігаю…" : "Зберегти"}
          </button>
        </div>
      </div>
    </div>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

// Always 24h: native <input type="time"> follows the OS locale and may show AM/PM.
function TimePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [h, m] = value.split(":");
  return (
    <span className="time">
      <select aria-label="Години" value={h} onChange={(e) => onChange(`${e.target.value}:${m}`)}>
        {HOURS.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      :
      <select aria-label="Хвилини" value={m} onChange={(e) => onChange(`${h}:${e.target.value}`)}>
        {MINUTES.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
    </span>
  );
}

function BristolIcon({ type }: { type: number }) {
  const fill = "#8a5a33";
  const shapes: Record<number, React.ReactNode> = {
    1: (
      <>
        <circle cx="11" cy="15" r="5" />
        <circle cx="24" cy="12" r="5.5" />
        <circle cx="37" cy="16" r="4.5" />
      </>
    ),
    2: (
      <>
        <circle cx="10" cy="15" r="6" />
        <circle cx="18" cy="12" r="6.5" />
        <circle cx="27" cy="14" r="6.5" />
        <circle cx="35" cy="12" r="6" />
        <circle cx="41" cy="15" r="5" />
      </>
    ),
    3: (
      <>
        <rect x="4" y="8" width="40" height="13" rx="6.5" />
        <path d="M13 8v4M21 8v3M29 8v4M37 9v3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
    4: <rect x="4" y="9" width="40" height="11" rx="5.5" />,
    5: (
      <>
        <ellipse cx="11" cy="15" rx="7" ry="5" />
        <ellipse cx="25" cy="13" rx="6" ry="5" />
        <ellipse cx="38" cy="16" rx="6" ry="4.5" />
      </>
    ),
    6: (
      <>
        <ellipse cx="24" cy="16" rx="17" ry="6" />
        <circle cx="10" cy="13" r="3.5" />
        <circle cx="17" cy="10" r="4" />
        <circle cx="26" cy="9.5" r="4.5" />
        <circle cx="34" cy="11" r="3.8" />
        <circle cx="40" cy="14" r="3" />
      </>
    ),
    7: (
      <>
        <ellipse cx="24" cy="20" rx="19" ry="4.5" />
        <path d="M14 6c2 3 3 5 0 7c-3-2-2-4 0-7zM30 3c2 3 3 5 0 7c-3-2-2-4 0-7z" />
      </>
    ),
  };
  return (
    <svg className="bristol-icon" viewBox="0 0 48 28" fill={fill} aria-hidden>
      {shapes[type]}
    </svg>
  );
}
