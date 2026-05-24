interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string;
  standard?: string;
  badge?: string;
  badgeType?: 'ok' | 'warn' | 'err';
  accentColor?: string;
  dark?: boolean;
}

const badgeClasses = {
  ok: 'bg-green-900 text-green-300 border border-green-700',
  warn: 'bg-yellow-900 text-yellow-300 border border-yellow-700',
  err: 'bg-red-900 text-red-300 border border-red-700',
};

export default function KpiCard({ label, value, unit, standard, badge, badgeType = 'ok', accentColor = '#1a1a1a', dark = true }: KpiCardProps) {
  return (
    <div
      className="rounded-xl p-4 relative overflow-hidden"
      style={{ background: dark ? '#161616' : '#fff', border: `1px solid ${dark ? '#2a2a2a' : '#e5e7eb'}` }}
    >
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl" style={{ background: accentColor }} />
      <div className="text-xs uppercase tracking-wide font-semibold mb-1 mt-1" style={{ color: dark ? '#888' : '#6b7280' }}>
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-extrabold leading-tight" style={{ color: dark ? '#fff' : '#111' }}>
          {value}
        </span>
        {unit && <span className="text-xs font-normal" style={{ color: dark ? '#555' : '#9ca3af' }}>{unit}</span>}
      </div>
      {standard && <div className="text-xs mt-1" style={{ color: dark ? '#555' : '#9ca3af' }}>{standard}</div>}
      {badge && (
        <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-bold ${badgeClasses[badgeType]}`}>
          {badge}
        </span>
      )}
    </div>
  );
}
