import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import MetricCard from '@/components/features/MetricCard';
import type { Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao, PadraoRow } from '@/types';

interface DashboardProps {
  lotes: Lote[];
  femeas: RegistroPesoFemea[];
  machos: RegistroPesoMacho[];
  producao: RegistroProducao[];
  padrao: PadraoRow[];
}

export default function Dashboard({ lotes, femeas, machos, producao, padrao }: DashboardProps) {
  const getRef = (semana: number) => padrao.reduce((p, c) => Math.abs(c.semana - semana) < Math.abs(p.semana - semana) ? c : p, padrao[0]);
  const [selectedLote, setSelectedLote] = useState('');

  const activeLotes = lotes.filter(l => l.ativo);
  const selectedLoteObj = selectedLote ? lotes.find(l => l.id === selectedLote) : null;

  // Filter data based on selected lot
  const filtFemeas = useMemo(() =>
    (selectedLote ? femeas.filter(f => f.loteId === selectedLote) : femeas)
      .sort((a, b) => a.semana - b.semana),
    [femeas, selectedLote]);

  const filtMachos = useMemo(() =>
    (selectedLote ? machos.filter(m => m.loteId === selectedLote) : machos)
      .sort((a, b) => a.semana - b.semana),
    [machos, selectedLote]);

  const filtProd = useMemo(() =>
    (selectedLote ? producao.filter(p => p.loteId === selectedLote) : producao),
    [producao, selectedLote]);

  const metrics = useMemo(() => {
    const totalFemeas = selectedLoteObj
      ? selectedLoteObj.femeasInicial
      : activeLotes.reduce((s, l) => s + l.femeasInicial, 0);
    const totalMachos = selectedLoteObj
      ? selectedLoteObj.machosInicial
      : activeLotes.reduce((s, l) => s + l.machosInicial, 0);
    const lastProd = filtProd.length ? filtProd[filtProd.length - 1] : null;
    const lastF = filtFemeas.length ? filtFemeas[filtFemeas.length - 1] : null;
    const lastM = filtMachos.length ? filtMachos[filtMachos.length - 1] : null;
    return { totalFemeas, totalMachos, lastProd, lastF, lastM };
  }, [activeLotes, filtFemeas, filtMachos, filtProd, selectedLoteObj]);

  // Ross 308 reference for last week
  const refForLastF = useMemo(() => {
    if (!metrics.lastF) return null;
    return getRef(metrics.lastF.semana);
  }, [metrics.lastF, padrao]);

  // Chart data with Ross 308 reference line
  const chartFemeas = useMemo(() => filtFemeas.map(r => {
    const ref = getRef(r.semana);
    return { semana: `S${r.semana}`, peso: r.pesoMedio, padrao: ref.pesoFemea };
  }), [filtFemeas, padrao]);

  const chartMachos = useMemo(() => filtMachos.map(r => {
    const ref = getRef(r.semana);
    return { semana: `S${r.semana}`, peso: r.pesoMedio, padrao: ref.pesoMacho };
  }), [filtMachos, padrao]);

  const chartProd = useMemo(() => {
    const allWeeks = new Set<number>();
    filtProd.forEach(p => allWeeks.add(p.semana));
    const weeks = [...allWeeks].sort((a, b) => a - b);
    const lotsToShow = selectedLoteObj ? [selectedLoteObj] : lotes;

    return weeks.map(w => {
      const row: Record<string, string | number> = { semana: `S${w}` };
      lotsToShow.forEach(l => {
        const p = filtProd.find(pr => pr.loteId === l.id && pr.semana === w);
        row[l.nome] = p ? p.percentual : 0;
      });
      row['Padrão R308AP95'] = getRef(w).producao;
      return row;
    });
  }, [filtProd, lotes, selectedLoteObj, padrao]);

  const lastRecords = useMemo(() => {
    const all: { tipo: string; loteNome: string; semana: number; valor: string; data: string }[] = [];
    filtFemeas.slice(-3).forEach(f => {
      const l = lotes.find(x => x.id === f.loteId);
      all.push({ tipo: 'Fêmea', loteNome: l?.nome || f.loteId, semana: f.semana, valor: `${f.pesoMedio}g`, data: f.dataRegistro });
    });
    filtMachos.slice(-3).forEach(m => {
      const l = lotes.find(x => x.id === m.loteId);
      all.push({ tipo: 'Macho', loteNome: l?.nome || m.loteId, semana: m.semana, valor: `${m.pesoMedio}g`, data: m.dataRegistro });
    });
    filtProd.slice(-3).forEach(p => {
      const l = lotes.find(x => x.id === p.loteId);
      all.push({ tipo: 'Produção', loteNome: l?.nome || p.loteId, semana: p.semana, valor: `${p.percentual.toFixed(1)}%`, data: p.dataRegistro });
    });
    return all.sort((a, b) => b.data.localeCompare(a.data)).slice(0, 10);
  }, [filtFemeas, filtMachos, filtProd, lotes]);

  const LOTE_COLORS = ['#cc0000', '#888', '#555', '#e53935', '#aaa'];

  return (
    <div>
      {/* Lot selector bar */}
      <div className="flex items-center gap-3 mb-5 flex-wrap p-4 rounded-xl" style={{ background: '#161616', border: '1px solid #2a2a2a' }}>
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>Visualizar Lote:</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedLote('')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={{
              background: selectedLote === '' ? '#cc0000' : '#1a1a1a',
              color: selectedLote === '' ? '#fff' : '#666',
              border: selectedLote === '' ? '1px solid #cc0000' : '1px solid #2a2a2a',
            }}
          >
            Todos
          </button>
          {activeLotes.map(l => (
            <button
              key={l.id}
              onClick={() => setSelectedLote(l.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                background: selectedLote === l.id ? '#cc0000' : '#1a1a1a',
                color: selectedLote === l.id ? '#fff' : '#888',
                border: selectedLote === l.id ? '1px solid #cc0000' : '1px solid #2a2a2a',
              }}
            >
              {l.nome}
              <span className="ml-1 opacity-60">G{l.galpoId}</span>
            </button>
          ))}
        </div>
        {selectedLoteObj?.tecnicoResponsavel && (
          <div className="ml-auto text-xs px-3 py-1.5 rounded-lg" style={{ background: '#0f0f0f', color: '#cc0000', border: '1px solid #330000' }}>
            👨‍🔬 {selectedLoteObj.tecnicoResponsavel}
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
        <MetricCard
          label={selectedLoteObj ? `Lote: ${selectedLoteObj.nome}` : 'Lotes Ativos'}
          value={selectedLoteObj ? `G${selectedLoteObj.galpoId}` : activeLotes.length}
          sub={selectedLoteObj ? selectedLoteObj.linhagem : 'galpões em operação'}
          accentColor="#1a1a1a"
        />
        <MetricCard label="Total Fêmeas" value={metrics.totalFemeas.toLocaleString('pt-BR')} sub="fêmeas alojadas" accentColor="#cc0000" />
        <MetricCard label="Total Machos" value={metrics.totalMachos.toLocaleString('pt-BR')} sub="machos alojados" accentColor="#888" />
        <MetricCard
          label="Último Peso ♀"
          value={metrics.lastF ? `${metrics.lastF.pesoMedio}g` : '—'}
          sub={metrics.lastF && refForLastF ? `Padrão: ${refForLastF.pesoFemea}g` : ''}
          badge={metrics.lastF && refForLastF
            ? (metrics.lastF.pesoMedio >= refForLastF.pesoFemea ? '✓ OK' : '⚠ Abaixo')
            : undefined}
          badgeType={metrics.lastF && refForLastF
            ? (metrics.lastF.pesoMedio >= refForLastF.pesoFemea ? 'ok' : 'warn')
            : 'ok'}
          accentColor="#cc0000"
        />
        <MetricCard
          label="Produção Atual"
          value={metrics.lastProd ? `${metrics.lastProd.percentual.toFixed(1)}%` : '—'}
          sub={metrics.lastProd ? `${metrics.lastProd.ovosColetados.toLocaleString()} ovos` : ''}
          badge={metrics.lastProd ? (metrics.lastProd.percentual >= 80 ? '✓ OK' : '⚠ Baixo') : undefined}
          badgeType={metrics.lastProd ? (metrics.lastProd.percentual >= 80 ? 'ok' : 'warn') : 'ok'}
          accentColor="#e53935"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="rounded-xl border p-4" style={{ background: '#161616', borderColor: '#2a2a2a' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#cc0000' }} />
            <span className="text-sm font-bold text-white">Evolução Peso Fêmeas vs Padrão Ross 308 AP95</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartFemeas}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="semana" tick={{ fontSize: 11, fill: '#666' }} />
              <YAxis tick={{ fontSize: 11, fill: '#666' }} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }} labelStyle={{ color: '#aaa' }} formatter={(v: number) => [`${v}g`, '']} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
              <Line type="monotone" dataKey="peso" stroke="#cc0000" strokeWidth={2.5} dot={{ r: 3 }} name="Real (g)" />
              <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={false} name="Padrão R308AP95" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border p-4" style={{ background: '#161616', borderColor: '#2a2a2a' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#888' }} />
            <span className="text-sm font-bold text-white">Evolução Peso Machos vs Padrão Ross 308 AP95</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartMachos}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="semana" tick={{ fontSize: 11, fill: '#666' }} />
              <YAxis tick={{ fontSize: 11, fill: '#666' }} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }} labelStyle={{ color: '#aaa' }} formatter={(v: number) => [`${v}g`, '']} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
              <Line type="monotone" dataKey="peso" stroke="#aaa" strokeWidth={2.5} dot={{ r: 3 }} name="Real (g)" />
              <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={false} name="Padrão R308AP95" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Produção por Lote */}
      <div className="rounded-xl border p-4 mb-5" style={{ background: '#161616', borderColor: '#2a2a2a' }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#cc0000' }} />
          <span className="text-sm font-bold text-white">% Produção Semanal vs Padrão Ross 308 AP95</span>
        </div>
        {chartProd.length === 0 ? (
          <div className="text-center py-8" style={{ color: '#555' }}>Sem dados de produção.</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartProd}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="semana" tick={{ fontSize: 11, fill: '#666' }} />
              <YAxis tick={{ fontSize: 11, fill: '#666' }} domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }} labelStyle={{ color: '#aaa' }} formatter={(v: number) => [`${v}%`, '']} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
              {(selectedLoteObj ? [selectedLoteObj] : lotes).map((l, i) => (
                <Bar key={l.id} dataKey={l.nome} fill={LOTE_COLORS[i % LOTE_COLORS.length]} radius={[2, 2, 0, 0]} />
              ))}
              <Line type="monotone" dataKey="Padrão R308AP95" stroke="#fff" strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Last Records */}
      <div className="rounded-xl border p-4" style={{ background: '#161616', borderColor: '#2a2a2a' }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#333' }} />
          <span className="text-sm font-bold text-white">Últimos Registros</span>
        </div>
        {lastRecords.length === 0 ? (
          <div className="text-center py-8" style={{ color: '#555' }}>📭 Nenhum registro encontrado.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: '#0a0a0a' }}>
                  {['Tipo', 'Lote', 'Semana', 'Valor', 'Data'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide" style={{ color: '#555', borderBottom: '1px solid #222' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lastRecords.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #1a1a1a' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td className="px-3 py-2 font-semibold" style={{ color: '#ddd' }}>{r.tipo}</td>
                    <td className="px-3 py-2" style={{ color: '#aaa' }}>{r.loteNome}</td>
                    <td className="px-3 py-2" style={{ color: '#aaa' }}>S{r.semana}</td>
                    <td className="px-3 py-2 font-bold text-white">{r.valor}</td>
                    <td className="px-3 py-2" style={{ color: '#555' }}>{r.data}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
