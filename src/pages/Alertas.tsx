import { useMemo, useState } from 'react';
import AlertCard from '@/components/features/AlertCard';
import type { Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao, AlertaItem } from '@/types';

interface AlertasProps {
  lotes: Lote[];
  femeas: RegistroPesoFemea[];
  machos: RegistroPesoMacho[];
  producao: RegistroProducao[];
}

function generateAlerts(lotes: Lote[], femeas: RegistroPesoFemea[], machos: RegistroPesoMacho[], producao: RegistroProducao[]): AlertaItem[] {
  const alerts: AlertaItem[] = [];
  const now = new Date().toLocaleDateString('pt-BR');

  femeas.forEach(f => {
    const lote = lotes.find(l => l.id === f.loteId);
    if (!lote) return;

    if (f.uniformidade < 80) {
      alerts.push({ id: `f-unif-${f.id}`, tipo: 'uniformidade', severidade: 'danger', loteId: f.loteId, loteNome: lote.nome, mensagem: `Uniformidade de fêmeas na semana ${f.semana}: ${f.uniformidade}% (abaixo do mínimo 80%)`, valor: f.uniformidade, padrao: 80, data: f.dataRegistro, lido: false });
    } else if (f.uniformidade < 85) {
      alerts.push({ id: `f-unif-w-${f.id}`, tipo: 'uniformidade', severidade: 'warning', loteId: f.loteId, loteNome: lote.nome, mensagem: `Uniformidade de fêmeas na semana ${f.semana}: ${f.uniformidade}% (atenção — padrão ≥85%)`, valor: f.uniformidade, padrao: 85, data: f.dataRegistro, lido: false });
    }

    if (f.mortalidade > 1) {
      alerts.push({ id: `f-mort-${f.id}`, tipo: 'mortalidade', severidade: 'danger', loteId: f.loteId, loteNome: lote.nome, mensagem: `Mortalidade de fêmeas na semana ${f.semana}: ${f.mortalidade}% (acima do limite 1%)`, valor: f.mortalidade, padrao: 1, data: f.dataRegistro, lido: false });
    }
  });

  machos.forEach(m => {
    const lote = lotes.find(l => l.id === m.loteId);
    if (!lote) return;

    if (m.uniformidade < 75) {
      alerts.push({ id: `m-unif-${m.id}`, tipo: 'uniformidade', severidade: 'danger', loteId: m.loteId, loteNome: lote.nome, mensagem: `Uniformidade de machos na semana ${m.semana}: ${m.uniformidade}% (crítico — abaixo de 75%)`, valor: m.uniformidade, padrao: 75, data: m.dataRegistro, lido: false });
    }

    if (m.mortalidade > 1.5) {
      alerts.push({ id: `m-mort-${m.id}`, tipo: 'mortalidade', severidade: 'danger', loteId: m.loteId, loteNome: lote.nome, mensagem: `Mortalidade de machos na semana ${m.semana}: ${m.mortalidade}% (acima do limite 1.5%)`, valor: m.mortalidade, padrao: 1.5, data: m.dataRegistro, lido: false });
    }
  });

  producao.forEach(p => {
    const lote = lotes.find(l => l.id === p.loteId);
    if (!lote) return;

    if (p.semana >= 25 && p.percentual < 75) {
      alerts.push({ id: `p-prod-${p.id}`, tipo: 'producao', severidade: 'danger', loteId: p.loteId, loteNome: lote.nome, mensagem: `Produção na semana ${p.semana}: ${p.percentual.toFixed(1)}% (abaixo de 75% — investigar)`, valor: p.percentual, padrao: 75, data: p.dataRegistro, lido: false });
    } else if (p.semana >= 25 && p.percentual < 82) {
      alerts.push({ id: `p-prod-w-${p.id}`, tipo: 'producao', severidade: 'warning', loteId: p.loteId, loteNome: lote.nome, mensagem: `Produção na semana ${p.semana}: ${p.percentual.toFixed(1)}% (atenção — padrão ≥82%)`, valor: p.percentual, padrao: 82, data: p.dataRegistro, lido: false });
    }

    if (p.fertilidade > 0 && p.fertilidade < 92) {
      alerts.push({ id: `p-fert-${p.id}`, tipo: 'producao', severidade: 'warning', loteId: p.loteId, loteNome: lote.nome, mensagem: `Fertilidade na semana ${p.semana}: ${p.fertilidade}% (baixo — padrão ≥95%)`, valor: p.fertilidade, padrao: 95, data: p.dataRegistro, lido: false });
    }
  });

  return alerts;
}

export default function Alertas({ lotes, femeas, machos, producao }: AlertasProps) {
  const [lidos, setLidos] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'todos' | 'warning' | 'danger'>('todos');

  const allAlerts = useMemo(() => generateAlerts(lotes, femeas, machos, producao), [lotes, femeas, machos, producao]);
  const alerts = allAlerts.map(a => ({ ...a, lido: lidos.has(a.id) }));

  const marcarLido = (id: string) => setLidos(s => new Set([...s, id]));
  const marcarTodos = () => setLidos(new Set(alerts.map(a => a.id)));

  const filtered = alerts.filter(a => filter === 'todos' || a.severidade === filter);
  const naoLidos = alerts.filter(a => !a.lido).length;
  const dangers = alerts.filter(a => a.severidade === 'danger' && !a.lido).length;
  const warnings = alerts.filter(a => a.severidade === 'warning' && !a.lido).length;

  return (
    <div>
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="bg-white rounded-xl border p-4 shadow-sm" style={{ borderTop: '4px solid #b71c1c' }}>
          <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Alertas Críticos</div>
          <div className="text-2xl font-extrabold text-red-700">{dangers}</div>
          <div className="text-xs text-gray-400 mt-1">Requerem ação imediata</div>
        </div>
        <div className="bg-white rounded-xl border p-4 shadow-sm" style={{ borderTop: '4px solid #e65100' }}>
          <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Atenção</div>
          <div className="text-2xl font-extrabold text-orange-700">{warnings}</div>
          <div className="text-xs text-gray-400 mt-1">Monitorar de perto</div>
        </div>
        <div className="bg-white rounded-xl border p-4 shadow-sm" style={{ borderTop: '4px solid #1a1a1a' }}>
          <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Total Não Lidos</div>
          <div className="text-2xl font-extrabold">{naoLidos}</div>
          <div className="text-xs text-gray-400 mt-1">de {allAlerts.length} alertas gerados</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex gap-1">
            {[
              { key: 'todos', label: `Todos (${alerts.length})` },
              { key: 'danger', label: `🔴 Críticos (${alerts.filter(a => a.severidade === 'danger').length})` },
              { key: 'warning', label: `🟡 Atenção (${alerts.filter(a => a.severidade === 'warning').length})` },
            ].map(f => (
              <button key={f.key} onClick={() => setFilter(f.key as 'todos' | 'warning' | 'danger')}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                style={{ background: filter === f.key ? '#1a1a1a' : '#f3f4f6', color: filter === f.key ? '#fff' : '#6b7280' }}>
                {f.label}
              </button>
            ))}
          </div>
          {naoLidos > 0 && (
            <button onClick={marcarTodos} className="text-xs font-semibold text-gray-500 hover:text-gray-700 underline">
              Marcar todos como lido
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-3xl mb-2">✅</div>
            <div className="font-semibold">Nenhum alerta {filter !== 'todos' ? 'nessa categoria' : 'encontrado'}.</div>
            <div className="text-xs mt-1">Os lotes estão dentro dos parâmetros normais.</div>
          </div>
        ) : (
          <div>
            {filtered.map(a => <AlertCard key={a.id} alerta={a} onMarcarLido={marcarLido} />)}
          </div>
        )}
      </div>
    </div>
  );
}

export { generateAlerts };
