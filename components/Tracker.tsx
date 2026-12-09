"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import EntrySheet, { type Draft } from "./EntrySheet";
import { signalReady } from "@/lib/ready";
import { MONTHS, MONTHS_GEN, WEEKDAYS, WEEKDAYS_FULL, dayKey, parseKey, hhmm, firstOfMonth, longDate } from "@/lib/dates";
import { BRISTOL, COLORS, ENTRY_COLUMNS, hasDetails, hasRedFlag, type Entry } from "@/lib/symptoms";

type Toast = { text: string; tone: "ok" | "error"; entryId?: string };
type SheetState = { entry: Entry | null } | null;

// Dates depend on the phone's timezone, so render only in the browser.
export default function Tracker({ email }: { email: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null; // the boot loader from the layout is on screen meanwhile
  return <TrackerInner email={email} />;
}

function TrackerInner({ email }: { email: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const todayKey = dayKey(new Date());
  const [month, setMonth] = useState(() => firstOfMonth(new Date()));
  const [selected, setSelected] = useState(todayKey);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [booted, setBooted] = useState(false); // first month of data has arrived
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const touchX = useRef<number | null>(null);

  const grid = useMemo(() => {
    const offset = (month.getDay() + 6) % 7; // Monday first
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const total = Math.ceil((offset + daysInMonth) / 7) * 7;
    return Array.from(
      { length: total },
      (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - offset + i)
    );
  }, [month]);

  const showError = useCallback((msg: string) => setToast({ text: `Помилка: ${msg}`, tone: "error" }), []);

  useEffect(() => {
    let cancelled = false;
    const from = grid[0];
    const last = grid[grid.length - 1];
    const to = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
    setLoading(true);
    supabase
      .from("poops")
      .select(ENTRY_COLUMNS)
      .gte("occurred_at", from.toISOString())
      .lt("occurred_at", to.toISOString())
      .order("occurred_at")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) showError(error.message);
        else setEntries((data ?? []) as Entry[]);
        setLoading(false);
        setBooted(true);
      });
    return () => {
      cancelled = true;
    };
  }, [grid, supabase, showError]);

  useEffect(() => {
    if (booted) signalReady();
  }, [booted]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.entryId ? 4500 : 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const byDay = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      const k = dayKey(new Date(e.occurred_at));
      const list = map.get(k);
      if (list) list.push(e);
      else map.set(k, [e]);
    }
    for (const list of map.values()) list.sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
    return map;
  }, [entries]);

  const stats = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const isCurrent = now.getMonth() === month.getMonth() && now.getFullYear() === month.getFullYear();
    const isPast = month < firstOfMonth(now);
    // Today is not over yet, so it never counts as a day without.
    const lastFullDay = isCurrent ? now.getDate() - 1 : isPast ? daysInMonth : 0;

    let days = 0;
    let run = 0;
    let longestGap = 0;
    let gapEnd = 0;
    for (let i = 1; i <= daysInMonth; i++) {
      const has = byDay.has(dayKey(new Date(month.getFullYear(), month.getMonth(), i)));
      if (has) days += 1;
      if (i > lastFullDay) continue;
      run = has ? 0 : run + 1;
      if (run > longestGap) {
        longestGap = run;
        gapEnd = i;
      }
    }
    const gapStart = gapEnd - longestGap + 1;
    const monthName = MONTHS_GEN[month.getMonth()];
    const gapRange =
      longestGap === 0
        ? null
        : longestGap === 1
          ? `${gapStart} ${monthName}`
          : `з ${gapStart} по ${gapEnd} ${monthName}`;
    return { days, longestGap, gapRange };
  }, [byDay, month]);

  function goMonth(delta: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + delta, 1);
    setMonth(next);
    const now = new Date();
    setSelected(
      next.getMonth() === now.getMonth() && next.getFullYear() === now.getFullYear() ? todayKey : dayKey(next)
    );
  }

  function goToday() {
    setMonth(firstOfMonth(new Date()));
    setSelected(dayKey(new Date()));
  }

  function pickDay(d: Date) {
    setSelected(dayKey(d));
    if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) {
      setMonth(firstOfMonth(d));
    }
  }

  function defaultWhen() {
    const now = new Date();
    if (selected === todayKey) return now;
    const d = parseKey(selected);
    d.setHours(now.getHours(), now.getMinutes());
    return d;
  }

  async function quickAdd() {
    if (busy || selected > todayKey) return;
    setBusy(true);
    navigator.vibrate?.(25);
    const { data, error } = await supabase
      .from("poops")
      .insert({ occurred_at: defaultWhen().toISOString() })
      .select(ENTRY_COLUMNS)
      .single();
    setBusy(false);
    if (error) return showError(error.message);
    const entry = data as Entry;
    setEntries((prev) => [...prev, entry]);
    setToast({ text: "Відмічено 💩", tone: "ok", entryId: entry.id });
  }

  const closeSheet = useCallback(() => setSheet(null), []);

  async function saveDraft(draft: Draft) {
    const current = sheet?.entry;
    const query = current
      ? supabase.from("poops").update(draft).eq("id", current.id)
      : supabase.from("poops").insert(draft);
    const { data, error } = await query.select(ENTRY_COLUMNS).single();
    if (error) {
      showError(error.message);
      return false;
    }
    const saved = data as Entry;
    setEntries((prev) => (current ? prev.map((e) => (e.id === saved.id ? saved : e)) : [...prev, saved]));
    setSheet(null);
    navigator.vibrate?.(25);
    return true;
  }

  async function deleteEntry() {
    const current = sheet?.entry;
    if (!current) return;
    const { error } = await supabase.from("poops").delete().eq("id", current.id);
    if (error) return showError(error.message);
    setEntries((prev) => prev.filter((e) => e.id !== current.id));
    setSheet(null);
  }

  async function signOut() {
    setMenuOpen(false);
    await supabase.auth.signOut();
    router.refresh();
  }

  const today = new Date();
  const sel = parseKey(selected);
  const selList = byDay.get(selected) ?? [];
  const isFuture = selected > todayKey;
  const toastEntry = toast?.entryId ? entries.find((e) => e.id === toast.entryId) : undefined;

  return (
    <main className="app">
      <header className="top">
        <button className="today-btn" onClick={goToday} aria-label="Перейти до сьогодні">
          <div className="eyebrow">Сьогодні</div>
          <h1>{longDate(today)}</h1>
        </button>
        <div className="user-menu">
          <button
            className="avatar"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Меню акаунта"
            aria-expanded={menuOpen}
          >
            {email[0]?.toUpperCase()}
          </button>
          {menuOpen && (
            <>
              <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
              <div className="dropdown" role="menu">
                <div className="dropdown-email">{email}</div>
                <button className="dropdown-item danger" role="menuitem" onClick={signOut}>
                  Вийти
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <section
        className="card cal"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 60) goMonth(dx < 0 ? 1 : -1);
        }}
      >
        <div className="cal-head">
          <button className="icon-btn" onClick={() => goMonth(-1)} aria-label="Попередній місяць">
            ‹
          </button>
          <span className={loading ? "pulse" : ""}>
            {MONTHS[month.getMonth()]} {month.getFullYear()}
          </span>
          <button className="icon-btn" onClick={() => goMonth(1)} aria-label="Наступний місяць">
            ›
          </button>
        </div>

        <div className="weekdays">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        <div className="grid">
          {grid.map((d) => {
            const k = dayKey(d);
            const list = byDay.get(k);
            const flagged = list?.some(hasRedFlag);
            const cls = [
              "day",
              d.getMonth() !== month.getMonth() && "out",
              k === todayKey && "today",
              k === selected && "selected",
              k > todayKey && "future",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button key={k} className={cls} onClick={() => pickDay(d)}>
                <span className="num">
                  {d.getDate()}
                  {flagged && <span className="flag-dot" />}
                </span>
                <span className="mark">
                  {list ? "💩" : ""}
                  {list && list.length > 1 && <span className="count">{list.length}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="stats">
        <div className="stat">
          <b>{stats.days}</b>
          <span>{plural(stats.days, "день", "дні", "днів")}, коли 💩</span>
        </div>
        <div className={`stat ${stats.longestGap >= 3 ? "warn" : ""}`}>
          <b>{stats.longestGap}</b>
          <span>
            {plural(stats.longestGap, "день", "дні", "днів")} без 💩 — найдовша перерва
          </span>
          {stats.gapRange && <span className="stat-range">{stats.gapRange}</span>}
        </div>
      </section>

      <section className="card day-card">
        <h2>
          {selected === todayKey ? "Сьогодні" : WEEKDAYS_FULL[sel.getDay()]}, {longDate(sel)}
        </h2>
        {selList.length === 0 ? (
          <p className="muted">{isFuture ? "Це ще не настало 🙂" : "Відміток немає"}</p>
        ) : (
          <ul className="entries">
            {selList.map((e) => (
              <li key={e.id}>
                <button className="entry" onClick={() => setSheet({ entry: e })}>
                  <span className="entry-emoji">💩</span>
                  <span className="entry-main">
                    <b>{hhmm(new Date(e.occurred_at))}</b>
                    <EntrySummary entry={e} />
                  </span>
                  {hasRedFlag(e) && <span className="entry-flag">🩸</span>}
                  <span className="chev">›</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <nav className="actions">
        <div className="action">
          <button
            className="action-btn plus"
            onClick={() => setSheet({ entry: null })}
            disabled={isFuture}
            aria-label="Симптоми"
          >
            +
          </button>
          <span className="action-label">Симптоми</span>
        </div>
        <div className="action">
          <button className="action-btn poop" onClick={quickAdd} disabled={busy || isFuture} aria-label="Срау">
            💩
          </button>
          <span className="action-label">Срау</span>
        </div>
      </nav>

      {toast && (
        <div className={`toast ${toast.tone}`}>
          <span>{toast.text}</span>
          {toastEntry && (
            <button
              onClick={() => {
                setToast(null);
                setSheet({ entry: toastEntry });
              }}
            >
              Додати деталі
            </button>
          )}
        </div>
      )}

      {sheet && (
        <EntrySheet
          key={sheet.entry?.id ?? "new"}
          entry={sheet.entry}
          defaultWhen={defaultWhen()}
          onClose={closeSheet}
          onSave={saveDraft}
          onDelete={sheet.entry ? deleteEntry : undefined}
        />
      )}
    </main>
  );
}

// Ukrainian plural: 1 день, 2 дні, 5 днів, 11 днів, 21 день.
function plural(n: number, one: string, few: string, many: string) {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return one;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
  return many;
}

function EntrySummary({ entry }: { entry: Entry }) {
  if (!hasDetails(entry)) return <span className="entry-sub muted">без деталей · натисни, щоб додати</span>;
  const parts: React.ReactNode[] = [];
  if (entry.bristol) parts.push(`Тип ${entry.bristol} · ${BRISTOL[entry.bristol - 1].hint}`);
  const n = (entry.symptoms ?? []).filter((s) => s !== "fine").length;
  if (n) parts.push(`${n} ${plural(n, "симптом", "симптоми", "симптомів")}`);
  if ((entry.symptoms ?? []).includes("fine") && !n) parts.push("все чудово");
  const color = COLORS.find((c) => c.key === entry.color);
  return (
    <span className="entry-sub">
      {color && <span className="mini-dot" style={{ background: color.hex }} />}
      {parts.join(" · ") || (entry.note ? "є нотатка" : color?.label)}
    </span>
  );
}
