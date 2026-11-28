import { Link } from 'react-router-dom';

/** Kartu ajakan ke bagian RMT milik menu ini (mis. di akhir Pemanasan → Langkah 1–2). */
export function RmtEntry({ to, label, desc }: { to: string; label: string; desc: string }) {
  return (
    <Link to={to} className="flex min-h-touch items-center gap-3 rounded-card border-2 border-accent bg-surface px-4 py-3 text-left shadow-sm">
      <span aria-hidden className="text-2xl">
        🧠
      </span>
      <span className="flex-1">
        <span className="block text-xs font-bold uppercase tracking-wide text-ink-muted">{label}</span>
        <span className="block font-bold">{desc}</span>
      </span>
      <span aria-hidden className="text-xl text-accent">
        ›
      </span>
    </Link>
  );
}
