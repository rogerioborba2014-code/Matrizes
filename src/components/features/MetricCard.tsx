interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  badge?: string;
  badgeType?: 'ok' | 'warn' | 'err';
  accentColor?: string;
}

const badgeClasses = {
  ok: 'bg-green-900 text-green-300 border border-green-700',
  warn: 'bg-yellow-900 text-yellow-300 border border-yellow-700',
  err: 'bg-red-900 text-red-300 border border-red-700',
};

export default function MetricCard({ label, value, sub, badge, badgeType = 'ok', accentColor = '#1a1a1a' }: MetricCardProps) {
  return (
    <div
      className="rounded-xl p-4 relative overflow-hidden"
      style={{ background: '#161616', border: '1px solid #2a2a2a', borderTop: `4px solid ${accentColor}` }}
    >
      <div className="text-xs uppercase tracking-wide font-semibold mb-1" style={{ color: '#888' }}>{label}</div>
      <div className="text-2xl font-extrabold leading-tight text-white">{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: '#555' }}>{sub}</div>}
      {badge && (
        <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-bold ${badgeClasses[badgeType]}`}>
          {badge}
        </span>
      )}
    </div>
  );
}
