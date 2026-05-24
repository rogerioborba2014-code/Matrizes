import { useMemo, useRef, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar, ComposedChart, ReferenceLine,
} from 'recharts';
import type { Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao, PadraoRow } from '@/types';

interface RelatorioGerencialProps {
  lotes: Lote[];
  femeas: RegistroPesoFemea[];
  machos: RegistroPesoMacho[];
  producao: RegistroProducao[];
  selectedLote: string;
  padrao?: PadraoRow[];
}

function statusBadge(val: number, meta: number, inverso = false) {
  const ok = inverso ? val <= meta : val >= meta;
  const warn = inverso ? val <= meta * 1.2 : val >= meta * 0.92;
  if (ok) return { label: '✓ OK', cls: 'bg-green-900 text-green-300 border border-green-700' };
  if (warn) return { label: '⚠ Atenção', cls: 'bg-yellow-900 text-yellow-300 border border-yellow-700' };
  return { label: '✕ Crítico', cls: 'bg-red-900 text-red-300 border border-red-700' };
}

function pctVsPad(real: number, padrao: number) {
  if (!padrao) return 0;
  return +((real / padrao - 1) * 100).toFixed(2);
}

const TODAY = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
const GRID = '#222';
const TICK = { fontSize: 11, fill: '#666' };
const TT = { contentStyle: { background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }, labelStyle: { color: '#aaa' } };

export default function RelatorioGerencial({ lotes, femeas, machos, producao, selectedLote, padrao: padraoProps }: RelatorioGerencialProps) {
  const getRef = (semana: number) => {
    const p = padraoProps ?? [];
    if (!p.length) return { semana, pesoFemea: 0, pesoMacho: 0, gadFemea: 0, gadMacho: 0, ganhoSemFemea: 0, ganhoSemMacho: 0, producao: 0, producaoAlojada: 0, pesoOvo: 0, relacaoMF: 0, uniformidade: 85, stdViabilidade: 95 };
    return p.reduce((prev, curr) => Math.abs(curr.semana - semana) < Math.abs(prev.semana - semana) ? curr : prev, p[0]);
  };
  const printRef = useRef<HTMLDivElement>(null);
  const [localLote, setLocalLote] = useState(selectedLote || '');

  const effectiveLote = localLote || selectedLote;

  const lote = useMemo(() =>
    effectiveLote ? lotes.find(l => l.id === effectiveLote) : lotes[0], [lotes, effectiveLote]);

  const filtFemeas = useMemo(() =>
    (lote ? femeas.filter(f => f.loteId === lote.id) : femeas).sort((a, b) => a.semana - b.semana), [femeas, lote, effectiveLote]);

  const filtMachos = useMemo(() =>
    (lote ? machos.filter(m => m.loteId === lote.id) : machos).sort((a, b) => a.semana - b.semana), [machos, lote, effectiveLote]);

  const filtProd = useMemo(() =>
    (lote ? producao.filter(p => p.loteId === lote.id) : producao).sort((a, b) => a.semana - b.semana), [producao, lote, effectiveLote]);

  const lastF = filtFemeas[filtFemeas.length - 1];
  const lastM = filtMachos[filtMachos.length - 1];
  const lastP = filtProd[filtProd.length - 1];
  const semanaAtual = lastF?.semana ?? lastM?.semana ?? lastP?.semana ?? 0;

  const refRow = getRef(semanaAtual);

  // ── Resumo da Semana (última semana registrada) ──
  const resumoSemana = useMemo(() => {
    if (!semanaAtual) return null;
    const f = lastF;
    const m = lastM;
    const p = lastP;
    const ref = refRow;
    const mfReal = m?.relacaoMF ?? (lote ? +((lote.machosInicial / lote.femeasInicial) * 100).toFixed(2) : null);
    const pctF = f ? pctVsPad(f.pesoMedio, ref.pesoFemea) : null;
    const pctM = m ? pctVsPad(m.pesoMedio, ref.pesoMacho) : null;
    const pctProd = p ? pctVsPad(p.percentual, ref.producao) : null;
    const deltaMF = mfReal != null ? +(mfReal - ref.relacaoMF).toFixed(2) : null;
    return { f, m, p, ref, mfReal, pctF, pctM, pctProd, deltaMF };
  }, [semanaAtual, lastF, lastM, lastP, refRow, lote]);

  // ── Semana anterior (para comparação) ──
  const semanaAnterior = useMemo(() => {
    const semAnterior = semanaAtual - 1;
    const fAnterior = filtFemeas.find(x => x.semana === semAnterior);
    const mAnterior = filtMachos.find(x => x.semana === semAnterior);
    const pAnterior = filtProd.find(x => x.semana === semAnterior);
    return { fAnterior, mAnterior, pAnterior };
  }, [semanaAtual, filtFemeas, filtMachos, filtProd]);

  // Gráficos
  const chartFvsPad = useMemo(() => filtFemeas.map(f => {
    const ref = getRef(f.semana);
    return { semana: `S${f.semana}`, real: f.pesoMedio, padrao: ref.pesoFemea };
  }), [filtFemeas, padraoProps]);

  const chartMvsPad = useMemo(() => filtMachos.map(m => {
    const ref = getRef(m.semana);
    return { semana: `S${m.semana}`, real: m.pesoMedio, padrao: ref.pesoMacho };
  }), [filtMachos, padraoProps]);

  const chartPvsPad = useMemo(() => filtProd.map(p => {
    const ref = getRef(p.semana);
    return { semana: `S${p.semana}`, real: p.percentual, padrao: ref.producao };
  }), [filtProd, padraoProps]);

  const chartMort = useMemo(() => filtFemeas.map(f => ({
    semana: `S${f.semana}`, mortFemea: f.mortalidade,
    mortMacho: filtMachos.find(m => m.semana === f.semana)?.mortalidade ?? 0,
  })), [filtFemeas, filtMachos]);

  const chartUnif = useMemo(() => filtFemeas.map(f => ({
    semana: `S${f.semana}`, unifFemea: f.uniformidade,
    unifMacho: filtMachos.find(m => m.semana === f.semana)?.uniformidade ?? 0,
  })), [filtFemeas, filtMachos]);

  // Tabela comparativa
  const tabela = useMemo(() => {
    const weeks = new Set([...filtFemeas.map(f => f.semana), ...filtMachos.map(m => m.semana), ...filtProd.map(p => p.semana)]);
    return [...weeks].sort((a, b) => a - b).map(w => {
      const f = filtFemeas.find(x => x.semana === w);
      const m = filtMachos.find(x => x.semana === w);
      const p = filtProd.find(x => x.semana === w);
      const ref = getRef(w);
      return { w, f, m, p, ref };
    });
  }, [filtFemeas, filtMachos, filtProd, padraoProps]);

  // Dados por box (última semana)
  const boxData = useMemo(() => {
    if (!lastM?.pesosPorBox || lastM.pesosPorBox.length === 0) return null;
    return lastM.pesosPorBox;
  }, [lastM]);

  const totalOvos = filtProd.reduce((s, p) => s + p.ovosColetados, 0);
  const avgProd = filtProd.length ? (filtProd.reduce((s, p) => s + p.percentual, 0) / filtProd.length) : 0;
  const avgFert = filtProd.length ? (filtProd.reduce((s, p) => s + p.fertilidade, 0) / filtProd.length) : 0;
  const avgUnifF = filtFemeas.length ? (filtFemeas.reduce((s, f) => s + f.uniformidade, 0) / filtFemeas.length) : 0;

  const stF = lastF ? statusBadge(lastF.pesoMedio, refRow.pesoFemea * 0.97) : null;
  const stM = lastM ? statusBadge(lastM.pesoMedio, refRow.pesoMacho * 0.97) : null;
  const stP = lastP ? statusBadge(lastP.percentual, refRow.producao * 0.92) : null;
  const stU = lastF ? statusBadge(lastF.uniformidade, 85) : null;

  const clr = (d: number | null) => d === null ? '#666' : d >= 0 ? '#4ade80' : '#f87171';

  const pctBadge = (pct: number | null) => {
    if (pct === null) return <span style={{ color: '#444' }}>—</span>;
    return (
      <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${pct >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
        {pct >= 0 ? '+' : ''}{pct}% vs Pad
      </span>
    );
  };

  const deltaArrow = (atual: number | undefined, anterior: number | undefined) => {
    if (atual == null || anterior == null) return null;
    const d = +(atual - anterior).toFixed(1);
    return <span style={{ color: d >= 0 ? '#4ade80' : '#f87171', fontSize: 10 }}>{d >= 0 ? '▲' : '▼'}{Math.abs(d)}</span>;
  };

  return (
    <div>
      {/* Seletor de Lote */}
      <div className="rounded-xl p-4 mb-5 flex items-center gap-4 flex-wrap print:hidden" style={{ background: '#161616', border: '1px solid #2a2a2a' }}>
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>Lote do Relatório:</span>
        <select
          value={localLote}
          onChange={e => setLocalLote(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm focus:outline-none"
          style={{ background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd' }}
        >
          <option value="">Selecionar lote…</option>
          {lotes.map(l => (
            <option key={l.id} value={l.id}>{l.nome}</option>
          ))}
        </select>
        {lote && (
          <div className="flex items-center gap-3 ml-2">
            <span className="text-xs font-bold" style={{ color: '#cc0000' }}>{lote.nome}</span>
            {lote.aviario && <span className="text-xs" style={{ color: '#888' }}>📍 {lote.aviario}</span>}
            {lote.tecnicoResponsavel && <span className="text-xs" style={{ color: '#888' }}>👨‍🔬 {lote.tecnicoResponsavel}</span>}
          </div>
        )}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3 print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-white">Relatório Gerencial</h2>
          <p className="text-xs mt-0.5" style={{ color: '#888' }}>Padrão Ross 308 AP95 • Gerado em {TODAY}</p>
        </div>
        <button onClick={() => window.print()}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
          style={{ background: '#cc0000' }}
          onMouseEnter={e => (e.currentTarget.style.background = '#aa0000')}
          onMouseLeave={e => (e.currentTarget.style.background = '#cc0000')}>
          🖨️ Imprimir / Exportar PDF
        </button>
      </div>

      <div ref={printRef} id="relatorio-print">
        {/* Cabeçalho */}
        <div className="rounded-2xl p-6 mb-5 flex items-center justify-between flex-wrap gap-4"
          style={{ background: 'linear-gradient(135deg, #1a0000 0%, #1a1a1a 100%)', border: '1px solid #2a0000' }}>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-extrabold" style={{ background: '#cc0000' }}>M</div>
              <div><div className="text-white font-extrabold text-xl">MatrizControl</div><div className="text-xs tracking-widest" style={{ color: '#888' }}>SEARA ALIMENTOS</div></div>
            </div>
            <div className="text-2xl font-extrabold text-white mt-2">Relatório de Desempenho Gerencial</div>
            <div className="text-sm mt-1" style={{ color: '#aaa' }}>
              {lote ? `${lote.nome} — Galpão ${lote.galpoId}` : 'Todos os Lotes'} &nbsp;·&nbsp;
              Linhagem: <span className="text-red-400 font-bold">Ross 308 AP95</span>
              {lote?.tecnicoResponsavel && <> &nbsp;·&nbsp; Técnico: <span className="text-red-400 font-bold">{lote.tecnicoResponsavel}</span></>}
              {lote?.aviario && <> &nbsp;·&nbsp; <span className="text-gray-400">{lote.aviario}</span></>}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs" style={{ color: '#666' }}>Data do Relatório</div>
            <div className="text-white font-bold">{TODAY}</div>
            {semanaAtual > 0 && (<><div className="text-xs mt-2" style={{ color: '#666' }}>Semana de Vida</div><div className="text-2xl font-extrabold text-red-400">S{semanaAtual}</div></>)}
          </div>
        </div>

        {/* KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {[
            { label: 'Peso Fêmeas', val: lastF ? `${lastF.pesoMedio}g` : '—', sub: `Padrão: ${refRow.pesoFemea}g`, st: stF, color: '#cc0000' },
            { label: 'Peso Machos', val: lastM ? `${lastM.pesoMedio}g` : '—', sub: `Padrão: ${refRow.pesoMacho}g`, st: stM, color: '#555' },
            { label: '% Produção', val: lastP ? `${lastP.percentual.toFixed(1)}%` : '—', sub: `Padrão: ${refRow.producao}%`, st: stP, color: '#e53935' },
            { label: 'Uniformidade ♀', val: lastF ? `${lastF.uniformidade}%` : '—', sub: 'Padrão: ≥ 85%', st: stU, color: '#888' },
          ].map(kpi => (
            <div key={kpi.label} className="rounded-xl p-4 relative overflow-hidden" style={CARD}>
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl" style={{ background: kpi.color }} />
              <div className="text-xs font-bold uppercase tracking-wide mt-1" style={{ color: '#888' }}>{kpi.label}</div>
              <div className="text-2xl font-extrabold text-white mt-1">{kpi.val}</div>
              <div className="text-xs mt-0.5" style={{ color: '#555' }}>{kpi.sub}</div>
              {kpi.st && <span className={`inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded-full ${kpi.st.cls}`}>{kpi.st.label}</span>}
            </div>
          ))}
        </div>

        {/* ── RESUMO DA SEMANA ── */}
        {resumoSemana && (
          <div className="rounded-xl p-5 mb-5" style={{ background: '#0f0f0f', border: '2px solid #2a0000' }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} />
              <span className="text-sm font-bold text-white">📋 Resumo da Semana S{semanaAtual}</span>
              <span className="text-xs ml-2" style={{ color: '#555' }}>vs Padrão Ross 308 AP95 · vs Semana Anterior</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {/* Fêmeas */}
              <div className="rounded-xl p-4" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#cc0000' }}>🐓 Fêmeas</div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Peso Médio</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{resumoSemana.f?.pesoMedio ?? '—'}g</span>
                      {deltaArrow(resumoSemana.f?.pesoMedio, semanaAnterior.fAnterior?.pesoMedio)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>vs Padrão ({resumoSemana.ref.pesoFemea}g)</span>
                    {pctBadge(resumoSemana.pctF)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Uniformidade</span>
                    <span className={`font-bold text-xs ${(resumoSemana.f?.uniformidade ?? 0) >= 85 ? 'text-green-400' : 'text-orange-400'}`}>
                      {resumoSemana.f?.uniformidade ?? '—'}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>CV</span>
                    <span className={`font-bold text-xs ${(resumoSemana.f?.cv ?? 99) <= 9 ? 'text-green-400' : 'text-orange-400'}`}>{resumoSemana.f?.cv ?? '—'}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Mortalidade</span>
                    <span className={`font-bold text-xs ${(resumoSemana.f?.mortalidade ?? 99) <= 0.5 ? 'text-green-400' : 'text-red-400'}`}>{resumoSemana.f?.mortalidade ?? '—'}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>GAD</span>
                    <span className="font-bold text-xs text-white">{resumoSemana.f?.gad != null ? `${resumoSemana.f.gad} g/dia` : '—'}</span>
                  </div>
                </div>
              </div>

              {/* Machos */}
              <div className="rounded-xl p-4" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#888' }}>🐓 Machos</div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Peso Médio</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{resumoSemana.m?.pesoMedio ?? '—'}g</span>
                      {deltaArrow(resumoSemana.m?.pesoMedio, semanaAnterior.mAnterior?.pesoMedio)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>vs Padrão ({resumoSemana.ref.pesoMacho}g)</span>
                    {pctBadge(resumoSemana.pctM)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Uniformidade</span>
                    <span className={`font-bold text-xs ${(resumoSemana.m?.uniformidade ?? 0) >= 80 ? 'text-green-400' : 'text-orange-400'}`}>{resumoSemana.m?.uniformidade ?? '—'}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>CV</span>
                    <span className={`font-bold text-xs ${(resumoSemana.m?.cv ?? 99) <= 11 ? 'text-green-400' : 'text-orange-400'}`}>{resumoSemana.m?.cv ?? '—'}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>GAD</span>
                    <span className="font-bold text-xs text-white">{resumoSemana.m?.gad != null ? `${resumoSemana.m.gad} g/dia` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Rel M/F</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs" style={{ color: '#cc0000' }}>{resumoSemana.mfReal ?? '—'}%</span>
                      {resumoSemana.deltaMF != null && (
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${resumoSemana.deltaMF >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                          {resumoSemana.deltaMF >= 0 ? '+' : ''}{resumoSemana.deltaMF}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Produção */}
              <div className="rounded-xl p-4" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#e53935' }}>🥚 Produção</div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>% Produção</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-xs ${(resumoSemana.p?.percentual ?? 0) >= 80 ? 'text-green-400' : (resumoSemana.p?.percentual ?? 0) >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {resumoSemana.p?.percentual.toFixed(1) ?? '—'}%
                      </span>
                      {deltaArrow(resumoSemana.p?.percentual, semanaAnterior.pAnterior?.percentual)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>vs Padrão ({resumoSemana.ref.producao}%)</span>
                    {pctBadge(resumoSemana.pctProd)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Ovos Coletados</span>
                    <span className="font-bold text-xs text-white">{resumoSemana.p?.ovosColetados.toLocaleString('pt-BR') ?? '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Ovos Incubados</span>
                    <span className="font-bold text-xs text-white">{resumoSemana.p?.ovosIncubados.toLocaleString('pt-BR') ?? '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Fertilidade</span>
                    <span className={`font-bold text-xs ${(resumoSemana.p?.fertilidade ?? 0) >= 95 ? 'text-green-400' : 'text-orange-400'}`}>
                      {resumoSemana.p?.fertilidade.toFixed(1) ?? '—'}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: '#666' }}>Padrão Viabilidade</span>
                    <span className="font-bold text-xs" style={{ color: '#555' }}>{resumoSemana.ref.stdViabilidade}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Comparativo com semana anterior */}
            {(semanaAnterior.fAnterior || semanaAnterior.mAnterior || semanaAnterior.pAnterior) && (
              <div className="rounded-xl p-4" style={{ background: '#161616', border: '1px solid #2a2a2a' }}>
                <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#555' }}>
                  Δ vs Semana Anterior (S{semanaAtual - 1} → S{semanaAtual})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: 'Peso ♀',
                      atual: lastF?.pesoMedio,
                      anterior: semanaAnterior.fAnterior?.pesoMedio,
                      unit: 'g'
                    },
                    {
                      label: 'Peso ♂',
                      atual: lastM?.pesoMedio,
                      anterior: semanaAnterior.mAnterior?.pesoMedio,
                      unit: 'g'
                    },
                    {
                      label: '% Produção',
                      atual: lastP?.percentual,
                      anterior: semanaAnterior.pAnterior?.percentual,
                      unit: '%'
                    },
                    {
                      label: 'Rel M/F',
                      atual: resumoSemana?.mfReal ?? undefined,
                      anterior: (() => {
                        const mA = semanaAnterior.mAnterior;
                        if (!mA) return undefined;
                        const loteAnterior = lotes.find(l => l.id === mA.loteId);
                        return mA.relacaoMF ?? (loteAnterior ? +((loteAnterior.machosInicial / loteAnterior.femeasInicial) * 100).toFixed(2) : undefined);
                      })(),
                      unit: '%'
                    },
                  ].map(item => {
                    const delta = item.atual != null && item.anterior != null ? +(item.atual - item.anterior).toFixed(2) : null;
                    return (
                      <div key={item.label} className="rounded-lg p-3" style={{ background: '#0a0a0a' }}>
                        <div className="text-xs" style={{ color: '#555' }}>{item.label}</div>
                        <div className="text-sm font-extrabold text-white mt-0.5">
                          {item.atual != null ? `${item.atual}${item.unit}` : '—'}
                        </div>
                        {delta !== null && (
                          <div className={`text-xs font-bold mt-1 ${delta >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}{item.unit}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── DADOS POR BOX (última semana) ── */}
        {boxData && boxData.length > 0 && (
          <div className="rounded-xl p-5 mb-5" style={{ background: '#0f0f0f', border: '1px solid #330000' }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} />
              <span className="text-sm font-bold text-white">📦 Peso Machos por Box — S{semanaAtual}</span>
              <span className="text-xs ml-2" style={{ color: '#555' }}>Padrão: {refRow.pesoMacho}g</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ background: '#0a0a0a' }}>
                    {['Box', 'Qtd Aves', 'Peso Médio (g)', 'Padrão (g)', 'Δ Peso', '% vs Padrão', 'GAD (g/dia)', 'Uniformidade (%)', 'CV (%)'].map(h => (
                      <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                        style={{ color: '#555', borderBottom: '1px solid #1a1a1a', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {boxData.map(b => {
                    const delta = b.pesoMedio > 0 ? b.pesoMedio - refRow.pesoMacho : null;
                    const deltaPct = delta !== null && refRow.pesoMacho > 0 ? ((delta / refRow.pesoMacho) * 100).toFixed(1) : null;
                    return (
                      <tr key={b.boxId} style={{ borderBottom: '1px solid #1a1a1a' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#161616')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <td className="px-3 py-2 font-extrabold" style={{ color: '#cc0000' }}>{b.boxId}</td>
                        <td className="px-3 py-2 text-gray-400">{b.qtdAves ?? '—'}</td>
                        <td className="px-3 py-2 font-bold text-white">{b.pesoMedio > 0 ? `${b.pesoMedio}g` : '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#555' }}>{refRow.pesoMacho}g</td>
                        <td className="px-3 py-2 font-bold" style={{ color: delta === null ? '#666' : delta >= 0 ? '#4ade80' : '#f87171' }}>
                          {delta !== null ? `${delta >= 0 ? '+' : ''}${delta}g` : '—'}
                        </td>
                        <td className="px-3 py-2">
                          {deltaPct !== null ? (
                            <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${+deltaPct >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                              {+deltaPct >= 0 ? '+' : ''}{deltaPct}%
                            </span>
                          ) : '—'}
                        </td>
                        <td className="px-3 py-2" style={{ color: '#fbbf24' }}>{b.gad != null ? `${b.gad}` : '—'}</td>
                        <td className="px-3 py-2">
                          {b.uniformidade != null ? (
                            <span className={b.uniformidade >= 80 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{b.uniformidade}%</span>
                          ) : '—'}
                        </td>
                        <td className="px-3 py-2">
                          {b.cv != null ? (
                            <span className={b.cv <= 11 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{b.cv}%</span>
                          ) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Linha de média */}
                  <tr style={{ background: '#1a0000', borderTop: '2px solid #330000' }}>
                    <td className="px-3 py-2 font-extrabold text-white">MÉDIA</td>
                    <td className="px-3 py-2" style={{ color: '#555' }}>
                      {boxData.reduce((s, b) => s + (b.qtdAves ?? 0), 0) > 0
                        ? boxData.reduce((s, b) => s + (b.qtdAves ?? 0), 0) : '—'}
                    </td>
                    <td className="px-3 py-2 font-bold" style={{ color: '#cc0000' }}>
                      {(() => {
                        const vals = boxData.filter(b => b.pesoMedio > 0).map(b => b.pesoMedio);
                        return vals.length ? `${Math.round(vals.reduce((s, v) => s + v, 0) / vals.length)}g` : '—';
                      })()}
                    </td>
                    <td className="px-3 py-2" style={{ color: '#555' }}>{refRow.pesoMacho}g</td>
                    <td className="px-3 py-2 font-bold" style={{ color: clr((() => {
                      const vals = boxData.filter(b => b.pesoMedio > 0).map(b => b.pesoMedio);
                      if (!vals.length) return null;
                      return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) - refRow.pesoMacho;
                    })()) }}>
                      {(() => {
                        const vals = boxData.filter(b => b.pesoMedio > 0).map(b => b.pesoMedio);
                        if (!vals.length) return '—';
                        const d = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) - refRow.pesoMacho;
                        return `${d >= 0 ? '+' : ''}${d}g`;
                      })()}
                    </td>
                    <td className="px-3 py-2" colSpan={4}></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Estatísticas Globais */}
        <div className="rounded-xl p-5 mb-5 grid grid-cols-2 lg:grid-cols-4 gap-4" style={{ background: '#0f0f0f', border: '1px solid #1f1f1f' }}>
          {[
            { label: 'Total de Ovos Coletados', val: totalOvos.toLocaleString('pt-BR'), unit: 'ovos' },
            { label: 'Média % Produção', val: avgProd.toFixed(1), unit: '%' },
            { label: 'Média Fertilidade', val: avgFert.toFixed(1), unit: '%' },
            { label: 'Média Uniformidade ♀', val: avgUnifF.toFixed(1), unit: '%' },
          ].map(stat => (
            <div key={stat.label}>
              <div className="text-xs font-semibold" style={{ color: '#555' }}>{stat.label}</div>
              <div className="text-xl font-extrabold text-white mt-0.5">
                {stat.val}<span className="text-sm font-normal ml-1" style={{ color: '#666' }}>{stat.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
          <div className="rounded-xl p-4" style={CARD}>
            <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} /><span className="text-sm font-bold text-white">Peso Fêmeas: Real vs Padrão Ross 308 AP95</span></div>
            {chartFvsPad.length === 0 ? <div className="text-center py-10 text-sm" style={{ color: '#555' }}>Sem dados</div> : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartFvsPad}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="semana" tick={TICK} />
                  <YAxis tick={TICK} domain={['auto', 'auto']} />
                  <Tooltip {...TT} formatter={(v: number, n: string) => [`${v}g`, n === 'real' ? 'Real' : 'Padrão R308AP95']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} formatter={v => v === 'real' ? 'Real' : 'Padrão R308AP95'} />
                  <Line type="monotone" dataKey="real" stroke="#cc0000" strokeWidth={2.5} dot={{ r: 4, fill: '#cc0000' }} name="real" />
                  <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={{ r: 3 }} name="padrao" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl p-4" style={CARD}>
            <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full" style={{ background: '#888' }} /><span className="text-sm font-bold text-white">Peso Machos: Real vs Padrão Ross 308 AP95</span></div>
            {chartMvsPad.length === 0 ? <div className="text-center py-10 text-sm" style={{ color: '#555' }}>Sem dados</div> : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartMvsPad}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="semana" tick={TICK} />
                  <YAxis tick={TICK} domain={['auto', 'auto']} />
                  <Tooltip {...TT} formatter={(v: number, n: string) => [`${v}g`, n === 'real' ? 'Real' : 'Padrão R308AP95']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} formatter={v => v === 'real' ? 'Real' : 'Padrão R308AP95'} />
                  <Line type="monotone" dataKey="real" stroke="#cc0000" strokeWidth={2.5} dot={{ r: 4, fill: '#cc0000' }} name="real" />
                  <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={{ r: 3 }} name="padrao" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl p-4" style={CARD}>
            <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full" style={{ background: '#e53935' }} /><span className="text-sm font-bold text-white">% Produção: Real vs Padrão Ross 308 AP95</span></div>
            {chartPvsPad.length === 0 ? <div className="text-center py-10 text-sm" style={{ color: '#555' }}>Sem dados</div> : (
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={chartPvsPad}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="semana" tick={TICK} />
                  <YAxis tick={TICK} domain={[0, 100]} unit="%" />
                  <Tooltip {...TT} formatter={(v: number, n: string) => [`${Number(v).toFixed(1)}%`, n === 'real' ? 'Real' : 'Padrão R308AP95']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} formatter={v => v === 'real' ? 'Real' : 'Padrão R308AP95'} />
                  <Bar dataKey="real" fill="#cc0000" opacity={0.85} radius={[3, 3, 0, 0]} name="real" />
                  <Line type="monotone" dataKey="padrao" stroke="#888" strokeWidth={2} strokeDasharray="6 3" dot={{ r: 3 }} name="padrao" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl p-4" style={CARD}>
            <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full" style={{ background: '#888' }} /><span className="text-sm font-bold text-white">Uniformidade Fêmeas & Machos (%)</span></div>
            {chartUnif.length === 0 ? <div className="text-center py-10 text-sm" style={{ color: '#555' }}>Sem dados</div> : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartUnif}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="semana" tick={TICK} />
                  <YAxis tick={TICK} domain={[70, 100]} unit="%" />
                  <Tooltip {...TT} formatter={(v: number) => [`${v}%`, '']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                  <ReferenceLine y={85} stroke="#cc0000" strokeDasharray="4 3" label={{ value: 'Meta 85%', fill: '#cc0000', fontSize: 10 }} />
                  <Line type="monotone" dataKey="unifFemea" stroke="#cc0000" strokeWidth={2} dot={{ r: 3 }} name="Unif Fêmeas %" />
                  <Line type="monotone" dataKey="unifMacho" stroke="#ff6666" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 3 }} name="Unif Machos %" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Mortalidade */}
        <div className="rounded-xl p-4 mb-5" style={CARD}>
          <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full" style={{ background: '#e53935' }} /><span className="text-sm font-bold text-white">Mortalidade Semanal — Fêmeas & Machos (%)</span></div>
          {chartMort.length === 0 ? <div className="text-center py-8 text-sm" style={{ color: '#555' }}>Sem dados</div> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartMort}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="semana" tick={TICK} />
                <YAxis tick={TICK} unit="%" />
                <Tooltip {...TT} formatter={(v: number) => [`${v}%`, '']} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                <ReferenceLine y={0.5} stroke="#cc0000" strokeDasharray="4 2" label={{ value: 'Limite 0.5%', fill: '#cc0000', fontSize: 10 }} />
                <Bar dataKey="mortFemea" fill="#cc0000" opacity={0.9} radius={[2, 2, 0, 0]} name="Mortalidade Fêmeas %" />
                <Bar dataKey="mortMacho" fill="#ff6666" opacity={0.7} radius={[2, 2, 0, 0]} name="Mortalidade Machos %" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Tabela Comparativa */}
        <div className="rounded-xl p-4 mb-5" style={CARD}>
          <div className="text-sm font-bold text-white mb-3">📋 Tabela Comparativa — Real vs Padrão Ross 308 AP95</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: '#0a0a0a' }}>
                  {['Semana', 'Peso ♀', 'Pad ♀', 'Δ♀', '% vs Pad ♀', 'Peso ♂', 'Pad ♂', 'Δ♂', '% vs Pad ♂', '% Prod', 'Pad Prod', 'Δ Prod', 'Viabilidade Pad'].map(h => (
                    <th key={h} className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide" style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tabela.length === 0
                  ? <tr><td colSpan={13} className="text-center py-8" style={{ color: '#555' }}>Sem dados disponíveis</td></tr>
                  : tabela.map(({ w, f, m, p, ref }) => {
                    const dF = f ? f.pesoMedio - ref.pesoFemea : null;
                    const dM = m ? m.pesoMedio - ref.pesoMacho : null;
                    const dP = p ? p.percentual - ref.producao : null;
                    const pctF = f ? pctVsPad(f.pesoMedio, ref.pesoFemea) : null;
                    const pctM = m ? pctVsPad(m.pesoMedio, ref.pesoMacho) : null;
                    const isCurrentWeek = w === semanaAtual;
                    return (
                      <tr key={w}
                        style={{ borderBottom: '1px solid #1a1a1a', background: isCurrentWeek ? '#1a0000' : 'transparent' }}
                        onMouseEnter={e => (!isCurrentWeek && (e.currentTarget.style.background = '#1a1a1a'))}
                        onMouseLeave={e => (!isCurrentWeek && (e.currentTarget.style.background = 'transparent'))}>
                        <td className="px-3 py-2 font-bold" style={{ color: isCurrentWeek ? '#cc0000' : '#fff' }}>
                          S{w}{isCurrentWeek && <span className="ml-1 text-xs" style={{ color: '#cc0000' }}>← atual</span>}
                        </td>
                        <td className="px-3 py-2 text-white">{f?.pesoMedio ?? '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#666' }}>{ref.pesoFemea}</td>
                        <td className="px-3 py-2 font-bold" style={{ color: clr(dF) }}>{dF !== null ? (dF >= 0 ? `+${dF}g` : `${dF}g`) : '—'}</td>
                        <td className="px-3 py-2">{pctF !== null ? <span className={`font-bold text-xs px-1.5 py-0.5 rounded-full ${pctF >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>{pctF >= 0 ? '+' : ''}{pctF}%</span> : '—'}</td>
                        <td className="px-3 py-2 text-white">{m?.pesoMedio ?? '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#666' }}>{ref.pesoMacho}</td>
                        <td className="px-3 py-2 font-bold" style={{ color: clr(dM) }}>{dM !== null ? (dM >= 0 ? `+${dM}g` : `${dM}g`) : '—'}</td>
                        <td className="px-3 py-2">{pctM !== null ? <span className={`font-bold text-xs px-1.5 py-0.5 rounded-full ${pctM >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>{pctM >= 0 ? '+' : ''}{pctM}%</span> : '—'}</td>
                        <td className="px-3 py-2 text-white">{p ? `${p.percentual.toFixed(1)}%` : '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#666' }}>{ref.producao}%</td>
                        <td className="px-3 py-2 font-bold" style={{ color: clr(dP) }}>{dP !== null ? (dP >= 0 ? `+${dP.toFixed(1)}%` : `${dP.toFixed(1)}%`) : '—'}</td>
                        <td className="px-3 py-2" style={{ color: '#555' }}>{ref.stdViabilidade}%</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rodapé */}
        <div className="rounded-xl p-5 flex items-center justify-between flex-wrap gap-4" style={{ background: '#0f0f0f', border: '1px solid #1f1f1f' }}>
          <div>
            <div className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>Referência Técnica</div>
            <div className="text-xs" style={{ color: '#444' }}>Curvas baseadas no manual oficial Aviagen — Ross 308 AP95 Broiler Breeder Performance Objectives.</div>
          </div>
          <div className="text-right">
            <div className="text-xs" style={{ color: '#444' }}>MatrizControl v4.0 • Seara Alimentos</div>
            <div className="text-xs mt-0.5" style={{ color: '#333' }}>{TODAY}</div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .print\\:hidden { display: none !important; }
          #relatorio-print * { color: #000 !important; background: #fff !important; border-color: #ddd !important; }
          #relatorio-print table th, #relatorio-print table td { border-bottom: 1px solid #eee !important; }
        }
      `}</style>
    </div>
  );
}
