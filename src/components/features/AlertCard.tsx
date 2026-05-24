import type { AlertaItem } from '@/types';

interface AlertCardProps {
  alerta: AlertaItem;
  onMarcarLido?: (id: string) => void;
}

const severityStyles = {
  warning: { border: '#e65100', bg: '#fff8e1', text: '#e65100' },
  danger: { border: '#b71c1c', bg: '#ffebee', text: '#b71c1c' },
  success: { border: '#2e7d32', bg: '#e8f5e9', text: '#2e7d32' },
};

const tipoLabels: Record<string, string> = {
  peso: '⚖️ Peso',
  producao: '🥚 Produção',
  mortalidade: '💀 Mortalidade',
  uniformidade: '📊 Uniformidade',
  relacao: '⚖️ Relação M/F',
};

export default function AlertCard({ alerta, onMarcarLido }: AlertCardProps) {
  const s = severityStyles[alerta.severidade];
  return (
    <div
      className="rounded-r-lg p-3 mb-2 border-l-4 flex items-start justify-between gap-3"
      style={{ borderLeftColor: s.border, background: s.bg, opacity: alerta.lido ? 0.6 : 1 }}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-sm" style={{ color: s.text }}>
            {tipoLabels[alerta.tipo] || alerta.tipo}
          </span>
          <span className="text-xs font-semibold text-gray-600 bg-white/60 px-2 py-0.5 rounded-full">
            {alerta.loteNome}
          </span>
          {alerta.lido && <span className="text-xs text-gray-400 italic">Lido</span>}
        </div>
        <div className="text-xs text-gray-600 mt-1">{alerta.mensagem}</div>
        <div className="text-xs text-gray-400 mt-1">{alerta.data}</div>
      </div>
      {!alerta.lido && onMarcarLido && (
        <button
          onClick={() => onMarcarLido(alerta.id)}
          className="text-xs px-2 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 font-semibold text-gray-600 whitespace-nowrap"
        >
          Marcar lido
        </button>
      )}
    </div>
  );
}
