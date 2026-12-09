import Link from "next/link";
import ReadySignal from "./ReadySignal";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="legal">
      <ReadySignal />
      <div className="card legal-card">
        <Link href="/" className="legal-back">
          ‹ Какалендар
        </Link>
        <h1>{title}</h1>
        {children}
        <p className="muted small">Оновлено: 2 грудня 2026</p>
      </div>
    </main>
  );
}
