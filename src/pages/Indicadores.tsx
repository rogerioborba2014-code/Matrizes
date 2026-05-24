import { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar, ComposedChart, ReferenceLine, Cell,
} from 'recharts';
import KpiCard from '@/components/features/KpiCard';
import RelatorioGerencial from '@/pages/RelatorioGerencial';
import type { Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao, PadraoRow } from '@/types';
import { AVIARIOS_PADRAO } from '@/constants';

interface IndicadoresProps {
  lotes: Lote[];
  femeas: RegistroPesoFemea[];
  machos: RegistroPesoMacho[];
  producao: RegistroProducao[];
  padrao: PadraoRow[];
}

const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
const GRID = '#222';
const TICK = { fontSize: 11, fill: '#666' };
const TT = { contentStyle: { background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }, labelStyle: { color: '#aaa' } };
const LEG = { wrapperStyle: { fontSize: 11, color: '#888' } };
const BENCH_COLORS = ['#cc0000', '#ff4444', '#ff6666', '#ff8888', '#dd0000', '#ff3333', '#aa0000'];
const STD_KEY = 'Ross 308 AP95';

function pctVsPad(real: number, padrao: number) {
  if (!padrao) return 0;
  return +((real / padrao - 1) * 100).toFixed(2);
}

const INDICADORES_OPCOES = [
  { id: 'kpi_machos',   label: 'KPIs Machos' },
  { id: 'kpi_femeas',   label: 'KPIs Fêmeas' },
  { id: 'kpi_prod',     label: 'KPIs Produção' },
  { id: 'pct_std',      label: '% vs Padrão (barras)' },
  { id: 'peso_real',    label: 'Peso Real vs Padrão' },
  { id: 'rel_mf',       label: 'Relação M/F' },
  { id: 'gad',          label: 'GAD Machos & Fêmeas' },
  { id: 'unif',         label: 'Uniformidade & CV' },
  { id: 'prod_acum',    label: 'Produção Acumulada' },
  { id: 'tabela',       label: 'Tabela Semanal' },
];

const BENCHMARK_OPCOES = [
  { id: 'ranking',    label: '🏅 Ranking' },
  { id: 'peso_f',     label: 'Peso Fêmeas' },
  { id: 'peso_m',     label: 'Peso Machos' },
  { id: 'prod',       label: '% Produção' },
  { id: 'rel_mf',     label: 'Relação M/F' },
];

export default function Indicadores({ lotes, femeas, machos, producao, padrao }: IndicadoresProps) {
  const getRef = (semana: number) => padrao.reduce((p, c) => Math.abs(c.semana - semana) < Math.abs(p.semana - semana) ? c : p, padrao[0]);
  const [activeTab, setActiveTab] = useState<'indicadores' | 'benchmark' | 'relatorio'>('indicadores');

  const [selectedLote, setSelectedLote] = useState('');
  const [selectedAviario, setSelectedAviario] = useState('');
  const [selectedTecnico, setSelectedTecnico] = useState('');
  const [semanaMin, setSemanaMin] = useState('');
  const [semanaMax, setSemanaMax] = useState('');
  const [selectedSemana, setSelectedSemana] = useState('');

  const [indicadoresAtivos, setIndicadoresAtivos] = useState<string[]>(
    INDICADORES_OPCOES.map(i => i.id)
  );
  const showIndicador = (id: string) => indicadoresAtivos.includes(id);
  const toggleIndicador = (id: string) =>
    setIndicadoresAtivos(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  const [benchLotes, setBenchLotes] = useState<string[]>(() => lotes.map(l => l.id));
  const [benchSemana, setBenchSemana] = useState('');
  const [benchIndicadores, setBenchIndicadores] = useState<string[]>(
    BENCHMARK_OPCOES.map(b => b.id)
  );
  const showBench = (id: string) => benchIndicadores.includes(id);
  const toggleBench = (id: string) =>
    setBenchIndicadores(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  const toggleBenchLote = (id: string) =>
    setBenchLotes(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  // Lista fixa Aviário 1–40
  const AVIARIOS_FIXOS = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => `Aviário ${i + 1}`), []);
  // Aviários que têm lotes cadastrados
  const aviariosComLotes = useMemo(() =>
    new Set(lotes.map(l => l.aviario).filter(Boolean) as string[]), [lotes]);
  // Opções únicas para os selects (mantido para técnico)
  const aviariosDisponiveis = AVIARIOS_FIXOS;
  const tecnicosDisponiveis = useMemo(() =>
    [...new Set(lotes.map(l => l.tecnicoResponsavel).filter(Boolean) as string[])].sort(), [lotes]);

  // Filtro de lotes por seleção
  const lotesFiltrados = useMemo(() => {
    let res = lotes;
    if (selectedAviario) res = res.filter(l => l.aviario === selectedAviario);
    if (selectedTecnico) res = res.filter(l => l.tecnicoResponsavel === selectedTecnico);
    if (selectedLote) res = res.filter(l => l.id === selectedLote);
    return res;
  }, [lotes, selectedAviario, selectedTecnico, selectedLote]);

  // Para compatibilidade com código downstream
  const lotesFiltradosPorAviario = lotesFiltrados;
  const loteId = selectedLote || (lotesFiltrados.length === 1 ? lotesFiltrados[0].id : '');

  const loteInfo = useMemo(() => lotes.find(l => l.id === loteId), [lotes, loteId]);
  const aviarioInfo = useMemo(() =>
    AVIARIOS_PADRAO.find(a => a.nome === (loteInfo?.aviario || selectedAviario)), [loteInfo, selectedAviario]);

  // ── Agregação por semana (média) quando nenhum filtro específico está ativo ──
  const agregaFemeas = (arr: RegistroPesoFemea[]): RegistroPesoFemea[] => {
    const map = new Map<number, RegistroPesoFemea[]>();
    arr.forEach(r => { if (!map.has(r.semana)) map.set(r.semana, []); map.get(r.semana)!.push(r); });
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([semana, rs]) => ({
      ...rs[0], semana,
      pesoMedio: Math.round(rs.reduce((s, r) => s + r.pesoMedio, 0) / rs.length),
      uniformidade: +((rs.reduce((s, r) => s + r.uniformidade, 0) / rs.length).toFixed(1)),
      mortalidade: +((rs.reduce((s, r) => s + r.mortalidade, 0) / rs.length).toFixed(2)),
      gad: rs.some(r => r.gad != null)
        ? +((rs.filter(r => r.gad != null).reduce((s, r) => s + (r.gad ?? 0), 0) / rs.filter(r => r.gad != null).length).toFixed(1))
        : undefined,
      cv: +((rs.reduce((s, r) => s + (r.cv ?? 0), 0) / rs.length).toFixed(1)),
    }));
  };
  const agregaMachos = (arr: RegistroPesoMacho[]): RegistroPesoMacho[] => {
    const map = new Map<number, RegistroPesoMacho[]>();
    arr.forEach(r => { if (!map.has(r.semana)) map.set(r.semana, []); map.get(r.semana)!.push(r); });
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([semana, rs]) => ({
      ...rs[0], semana,
      pesoMedio: Math.round(rs.reduce((s, r) => s + r.pesoMedio, 0) / rs.length),
      uniformidade: +((rs.reduce((s, r) => s + r.uniformidade, 0) / rs.length).toFixed(1)),
      gad: rs.some(r => r.gad != null)
        ? +((rs.filter(r => r.gad != null).reduce((s, r) => s + (r.gad ?? 0), 0) / rs.filter(r => r.gad != null).length).toFixed(1))
        : undefined,
      cv: +((rs.reduce((s, r) => s + (r.cv ?? 0), 0) / rs.length).toFixed(1)),
      relacaoMF: rs.some(r => r.relacaoMF != null)
        ? +((rs.filter(r => r.relacaoMF != null).reduce((s, r) => s + (r.relacaoMF ?? 0), 0) / rs.filter(r => r.relacaoMF != null).length).toFixed(2))
        : undefined,
    }));
  };
  const agregaProd = (arr: RegistroProducao[]): RegistroProducao[] => {
    const map = new Map<number, RegistroProducao[]>();
    arr.forEach(r => { if (!map.has(r.semana)) map.set(r.semana, []); map.get(r.semana)!.push(r); });
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([semana, rs]) => ({
      ...rs[0], semana,
      percentual: +((rs.reduce((s, r) => s + r.percentual, 0) / rs.length).toFixed(1)),
      ovosColetados: Math.round(rs.reduce((s, r) => s + r.ovosColetados, 0) / rs.length),
      fertilidade: +((rs.reduce((s, r) => s + r.fertilidade, 0) / rs.length).toFixed(1)),
    }));
  };

  const isTodos = !selectedAviario && !selectedTecnico && !selectedLote;

  const filterByWeek = <T extends { semana: number }>(arr: T[]) => {
    let r = arr;
    if (selectedSemana) return r.filter(x => x.semana === +selectedSemana);
    if (semanaMin) r = r.filter(x => x.semana >= +semanaMin);
    if (semanaMax) r = r.filter(x => x.semana <= +semanaMax);
    return r;
  };

  // Semanas disponíveis para o seletor
  const semanasDisponiveis = useMemo(() => {
    const all = new Set<number>([
      ...femeas.map(f => f.semana),
      ...machos.map(m => m.semana),
      ...producao.map(p => p.semana),
    ]);
    return [...all].sort((a, b) => a - b);
  }, [femeas, machos, producao]);

  const lotesEfetivos = useMemo(() => {
    if (lotesFiltrados.length > 0 && (selectedLote || selectedAviario || selectedTecnico))
      return lotesFiltrados.map(l => l.id);
    return [];
  }, [lotesFiltrados, selectedLote, selectedAviario, selectedTecnico]);

  const filtFemeas = useMemo(() => {
    const base = filterByWeek(
      lotesEfetivos.length ? femeas.filter(f => lotesEfetivos.includes(f.loteId)) : femeas
    ).sort((a, b) => a.semana - b.semana);
    return isTodos ? agregaFemeas(base) : base;
  }, [femeas, lotesEfetivos, semanaMin, semanaMax, selectedSemana, isTodos]);

  const filtMachos = useMemo(() => {
    const base = filterByWeek(
      lotesEfetivos.length ? machos.filter(m => lotesEfetivos.includes(m.loteId)) : machos
    ).sort((a, b) => a.semana - b.semana);
    return isTodos ? agregaMachos(base) : base;
  }, [machos, lotesEfetivos, semanaMin, semanaMax, selectedSemana, isTodos]);

  const filtProd = useMemo(() => {
    const base = filterByWeek(
      lotesEfetivos.length ? producao.filter(p => lotesEfetivos.includes(p.loteId)) : producao
    ).sort((a, b) => a.semana - b.semana);
    return isTodos ? agregaProd(base) : base;
  }, [producao, lotesEfetivos, semanaMin, semanaMax, selectedSemana, isTodos]);

  const lotesParaBench = useMemo(() =>
    lotes.filter(l => benchLotes.includes(l.id)), [lotes, benchLotes]);

  const kpiMachos = useMemo(() => {
    if (!filtMachos.length) return null;
    const last = filtMachos[filtMachos.length - 1];
    const lote = lotes.find(l => l.id === last.loteId);
    const mfReal = last.relacaoMF ?? (lote ? +((lote.machosInicial / lote.femeasInicial) * 100).toFixed(2) : null);
    const ref = getRef(last.semana);
    const pctPeso = pctVsPad(last.pesoMedio, ref.pesoMacho);
    return { last, gad: last.gad ?? null, mfReal, mfPadrao: ref.relacaoMF, pctPeso, ref };
  }, [filtMachos, lotes]);

  const kpiFemeas = useMemo(() => {
    if (!filtFemeas.length) return null;
    const last = filtFemeas[filtFemeas.length - 1];
    const ref = getRef(last.semana);
    const pctPeso = pctVsPad(last.pesoMedio, ref.pesoFemea);
    return { last, gad: last.gad ?? null, pctPeso, ref };
  }, [filtFemeas]);

  const kpiProd = useMemo(() => {
    if (!filtProd.length) return null;
    const last = filtProd[filtProd.length - 1];
    return { last, acum: filtProd.reduce((s, p) => s + p.ovosColetados, 0) };
  }, [filtProd]);

  const chartFvsP = useMemo(() => filtFemeas.map(f => {
    const ref = getRef(f.semana);
    return { semana: `S${f.semana}`, real: f.pesoMedio, padrao: ref.pesoFemea };
  }), [filtFemeas]);

  const chartMvsP = useMemo(() => filtMachos.map(m => {
    const ref = getRef(m.semana);
    return { semana: `S${m.semana}`, real: m.pesoMedio, padrao: ref.pesoMacho };
  }), [filtMachos]);

  const chartRelMF = useMemo(() => filtMachos.map(m => {
    const lote = lotes.find(l => l.id === m.loteId);
    const mfReal = m.relacaoMF ?? (lote ? +((lote.machosInicial / lote.femeasInicial) * 100).toFixed(2) : null);
    const ref = getRef(m.semana);
    return { semana: `S${m.semana}`, real: mfReal, padrao: ref.relacaoMF };
  }).filter(x => x.real != null), [filtMachos, lotes]);

  const gadMachos = filtMachos.filter(m => m.gad != null).map(m => ({ semana: `S${m.semana}`, gad: m.gad, padrao: getRef(m.semana).gadMacho }));
  const gadFemeas = filtFemeas.filter(f => f.gad != null).map(f => ({ semana: `S${f.semana}`, gad: f.gad, padrao: getRef(f.semana).gadFemea }));
  const unifMachos = filtMachos.map(m => ({ semana: `S${m.semana}`, unif: m.uniformidade, cv: m.cv }));
  const viabFemeas = filtFemeas.map(f => ({ semana: `S${f.semana}`, mort: f.mortalidade, unif: f.uniformidade }));

  const prodAcum = useMemo(() => {
    let acum = 0;
    return filtProd.map(p => {
      acum += p.ovosColetados;
      return { semana: `S${p.semana}`, perc: p.percentual, acum, padrao: getRef(p.semana).producao };
    });
  }, [filtProd]);

  const tableData = useMemo(() => {
    const allWeeks = new Set([...filtFemeas.map(f => f.semana), ...filtMachos.map(m => m.semana), ...filtProd.map(p => p.semana)]);
    return [...allWeeks].sort((a, b) => a - b).map(w => {
      const f = filtFemeas.find(x => x.semana === w);
      const m = filtMachos.find(x => x.semana === w);
      const p = filtProd.find(x => x.semana === w);
      const ref = getRef(w);
      const lote = m ? lotes.find(l => l.id === m.loteId) : null;
      const mfReal = m?.relacaoMF ?? (lote ? +((lote.machosInicial / lote.femeasInicial) * 100).toFixed(2) : null);
      return { w, f, m, p, ref, mfReal };
    });
  }, [filtFemeas, filtMachos, filtProd, lotes]);

  const benchSemanasDisponiveis = useMemo(() => {
    const all = new Set<number>([
      ...femeas.filter(f => benchLotes.includes(f.loteId)).map(f => f.semana),
      ...machos.filter(m => benchLotes.includes(m.loteId)).map(m => m.semana),
      ...producao.filter(p => benchLotes.includes(p.loteId)).map(p => p.semana),
    ]);
    return [...all].sort((a, b) => a - b);
  }, [femeas, machos, producao, benchLotes]);

  const benchmarkFemeas = useMemo(() => {
    const src = benchSemana ? femeas.filter(f => f.semana === +benchSemana) : femeas;
    const allWeeks = [...new Set(src.filter(f => benchLotes.includes(f.loteId)).map(f => f.semana))].sort((a, b) => a - b);
    return allWeeks.map(w => {
      const row: Record<string, string | number> = { semana: `S${w}` };
      lotesParaBench.forEach(l => {
        const f = femeas.find(x => x.loteId === l.id && x.semana === w);
        if (f) row[l.nome] = f.pesoMedio;
      });
      row[STD_KEY] = getRef(w).pesoFemea;
      return row;
    });
  }, [femeas, lotesParaBench, benchLotes, benchSemana]);

  const benchmarkMachos = useMemo(() => {
    const src = benchSemana ? machos.filter(m => m.semana === +benchSemana) : machos;
    const allWeeks = [...new Set(src.filter(m => benchLotes.includes(m.loteId)).map(m => m.semana))].sort((a, b) => a - b);
    return allWeeks.map(w => {
      const row: Record<string, string | number> = { semana: `S${w}` };
      lotesParaBench.forEach(l => {
        const m = machos.find(x => x.loteId === l.id && x.semana === w);
        if (m) row[l.nome] = m.pesoMedio;
      });
      row[STD_KEY] = getRef(w).pesoMacho;
      return row;
    });
  }, [machos, lotesParaBench, benchLotes, benchSemana]);

  const benchmarkProd = useMemo(() => {
    const src = benchSemana ? producao.filter(p => p.semana === +benchSemana) : producao;
    const allWeeks = [...new Set(src.filter(p => benchLotes.includes(p.loteId)).map(p => p.semana))].sort((a, b) => a - b);
    return allWeeks.map(w => {
      const row: Record<string, string | number> = { semana: `S${w}` };
      lotesParaBench.forEach(l => {
        const p = producao.find(x => x.loteId === l.id && x.semana === w);
        if (p) row[l.nome] = p.percentual;
      });
      row[STD_KEY] = getRef(w).producao;
      return row;
    });
  }, [producao, lotesParaBench, benchLotes, benchSemana]);

  const benchmarkRelMF = useMemo(() => {
    const src = benchSemana ? machos.filter(m => m.semana === +benchSemana) : machos;
    const allWeeks = [...new Set(src.filter(m => benchLotes.includes(m.loteId)).map(m => m.semana))].sort((a, b) => a - b);
    return allWeeks.map(w => {
      const row: Record<string, string | number> = { semana: `S${w}` };
      lotesParaBench.forEach(l => {
        const m = machos.find(x => x.loteId === l.id && x.semana === w);
        if (m) {
          const mfVal = m.relacaoMF ?? +((l.machosInicial / l.femeasInicial) * 100).toFixed(2);
          row[l.nome] = mfVal;
        }
      });
      row[STD_KEY] = getRef(w).relacaoMF;
      return row;
    });
  }, [machos, lotesParaBench, benchLotes, benchSemana]);

  const rankingLotes = useMemo(() => {
    return lotesParaBench.map(l => {
      const lF = femeas.filter(f => f.loteId === l.id);
      const lP = producao.filter(p => p.loteId === l.id);
      const lM = machos.filter(m => m.loteId === l.id);
      const avgPeso = lF.length ? Math.round(lF.reduce((s, f) => s + f.pesoMedio, 0) / lF.length) : 0;
      const avgProd = lP.length ? +(lP.reduce((s, p) => s + p.percentual, 0) / lP.length).toFixed(1) : 0;
      const avgUnif = lF.length ? +(lF.reduce((s, f) => s + f.uniformidade, 0) / lF.length).toFixed(1) : 0;
      const pctFemeas = lF.map(f => pctVsPad(f.pesoMedio, getRef(f.semana).pesoFemea));
      const avgPctF = pctFemeas.length ? +(pctFemeas.reduce((s, v) => s + v, 0) / pctFemeas.length).toFixed(2) : null;
      const pctMachos = lM.map(m => pctVsPad(m.pesoMedio, getRef(m.semana).pesoMacho));
      const avgPctM = pctMachos.length ? +(pctMachos.reduce((s, v) => s + v, 0) / pctMachos.length).toFixed(2) : null;
      const pctProd = lP.map(p => pctVsPad(p.percentual, getRef(p.semana).producao));
      const avgPctProd = pctProd.length ? +(pctProd.reduce((s, v) => s + v, 0) / pctProd.length).toFixed(2) : null;
      const lastM = lM.length ? lM[lM.length - 1] : null;
      const mfCurrent = lastM?.relacaoMF ?? +((l.machosInicial / l.femeasInicial) * 100).toFixed(2);
      const mfPadrao = lastM ? getRef(lastM.semana).relacaoMF : null;
      const deltaMF = mfPadrao ? +(mfCurrent - mfPadrao).toFixed(2) : null;
      const score = avgProd + avgUnif * 0.3;
      return { l, avgPeso, avgProd, avgUnif, avgPctF, avgPctM, avgPctProd, mfCurrent, deltaMF, score };
    }).sort((a, b) => b.score - a.score);
  }, [lotesParaBench, femeas, machos, producao]);

  const chartPctFemeas = useMemo(() => filtFemeas.map(f => ({
    semana: `S${f.semana}`,
    pct: pctVsPad(f.pesoMedio, getRef(f.semana).pesoFemea),
  })), [filtFemeas]);

  const chartPctMachos = useMemo(() => filtMachos.map(m => ({
    semana: `S${m.semana}`,
    pct: pctVsPad(m.pesoMedio, getRef(m.semana).pesoMacho),
  })), [filtMachos]);

  const emptyMsg = (msg: string) => (
    <div className="text-sm py-4 text-center" style={{ color: '#555' }}>{msg}</div>
  );

  const tabBtn = (key: string, label: string) => (
    <button key={key} onClick={() => setActiveTab(key as typeof activeTab)}
      className="px-5 py-2.5 text-sm font-bold transition-colors"
      style={{
        color: activeTab === key ? '#cc0000' : '#555',
        background: 'transparent', border: 'none',
        borderBottomWidth: '2px', borderBottomStyle: 'solid',
        borderBottomColor: activeTab === key ? '#cc0000' : 'transparent',
        marginBottom: '-2px',
      }}>{label}</button>
  );

  const toggleChip = (active: boolean, onClick: () => void, label: string) => (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
      style={{
        background: active ? '#cc0000' : '#1a1a1a',
        color: active ? '#fff' : '#555',
        border: active ? '1px solid #cc0000' : '1px solid #2a2a2a',
      }}
    >{label}</button>
  );

  const clearFilters = () => { setSelectedLote(''); setSelectedAviario(''); setSelectedTecnico(''); setSemanaMin(''); setSemanaMax(''); setSelectedSemana(''); };
  const hasFilter = selectedLote || selectedAviario || selectedTecnico || semanaMin || semanaMax || selectedSemana;

  // Para o painel contextual, quando o lote é selecionado por ID precisamos mapear para nome
  const selectedLoteNome = useMemo(() => lotes.find(l => l.id === selectedLote)?.nome || '', [lotes, selectedLote]);

  // Semanas disponíveis por lote filtrado (♀ / ♂ / produção)
  const loteSemanasMap = useMemo(() => {
    const map: Record<string, { f: number[]; m: number[]; p: number[] }> = {};
    lotesFiltrados.forEach(l => {
      map[l.id] = {
        f: [...new Set(femeas.filter(x => x.loteId === l.id).map(x => x.semana))].sort((a, b) => a - b),
        m: [...new Set(machos.filter(x => x.loteId === l.id).map(x => x.semana))].sort((a, b) => a - b),
        p: [...new Set(producao.filter(x => x.loteId === l.id).map(x => x.semana))].sort((a, b) => a - b),
      };
    });
    return map;
  }, [lotesFiltrados, femeas, machos, producao]);

  // Agrupa lotes filtrados por aviário (para resumo)
  const lotesPorAviario = useMemo(() => {
    if (!selectedAviario.trim() || lotesFiltrados.length < 2) return null;
    const map: Record<string, Lote[]> = {};
    lotesFiltrados.forEach(l => {
      const av = l.aviario || '—';
      if (!map[av]) map[av] = [];
      map[av].push(l);
    });
    return map;
  }, [lotesFiltrados, selectedAviario]);

  const pctBar = (pct: number | null) => {
    if (pct === null) return <span style={{ color: '#444' }}>—</span>;
    return (
      <span className={`font-bold text-xs px-1.5 py-0.5 rounded-full ${pct >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
        {pct >= 0 ? '+' : ''}{pct}%
      </span>
    );
  };

  return (
    <div>
      <div className="flex gap-0 mb-5" style={{ borderBottom: '2px solid #2a2a2a' }}>
        {tabBtn('indicadores', '📈 Indicadores')}
        {tabBtn('benchmark', '🏆 Benchmark Lotes')}
        {tabBtn('relatorio', '📊 Relatório Gerencial')}
      </div>

      {activeTab === 'relatorio' && (
        <RelatorioGerencial lotes={lotes} femeas={femeas} machos={machos} producao={producao} selectedLote={loteId} padrao={padrao} />
      )}

      {/* ── BENCHMARK ── */}
      {activeTab === 'benchmark' && (
        <div>
          <div className="rounded-xl p-4 mb-5 grid grid-cols-1 lg:grid-cols-3 gap-5" style={CARD}>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#555' }}>
                Lotes para comparação ({benchLotes.length}/{lotes.length} selecionados)
              </div>
              <div className="flex flex-wrap gap-2 mb-2">
                {lotes.map(l => (
                  toggleChip(benchLotes.includes(l.id), () => toggleBenchLote(l.id), l.nome)
                ))}
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={() => setBenchLotes(lotes.map(l => l.id))}
                  className="text-xs px-2 py-1 rounded font-semibold"
                  style={{ background: '#0f0f0f', color: '#888', border: '1px solid #2a2a2a' }}>✓ Todos</button>
                <button onClick={() => setBenchLotes([])}
                  className="text-xs px-2 py-1 rounded font-semibold"
                  style={{ background: '#0f0f0f', color: '#666', border: '1px solid #2a2a2a' }}>✕ Nenhum</button>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#555' }}>
                Semana
              </div>
              <select
                value={benchSemana}
                onChange={e => setBenchSemana(e.target.value)}
                className="px-3 py-2 rounded-lg text-sm focus:outline-none"
                style={{ background: '#0f0f0f', border: `1.5px solid ${benchSemana ? '#cc0000' : '#333'}`, color: '#ddd', minWidth: 120 }}
              >
                <option value="">Todas as semanas</option>
                {benchSemanasDisponiveis.map(s => (
                  <option key={s} value={s}>S{s}</option>
                ))}
              </select>
              {benchSemana && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#1a0000', color: '#cc0000', border: '1px solid #cc0000' }}>S{benchSemana} selecionada</span>
                  <button onClick={() => setBenchSemana('')} className="text-xs" style={{ color: '#555' }}>✕</button>
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#555' }}>
                Indicadores a exibir
              </div>
              <div className="flex flex-wrap gap-2">
                {BENCHMARK_OPCOES.map(opt =>
                  toggleChip(showBench(opt.id), () => toggleBench(opt.id), opt.label)
                )}
              </div>
            </div>
          </div>

          {benchLotes.length === 0 ? (
            <div className="rounded-xl p-10 text-center" style={CARD}>
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm text-white">Selecione ao menos um lote para comparação.</div>
            </div>
          ) : (
            <>
              {showBench('ranking') && (
                <div className="rounded-xl p-4 mb-5" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">🏅 Ranking de Lotes — Desempenho vs Padrão Ross 308 AP95</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Posição baseada em % produção + uniformidade. % calculadas semana a semana contra Ross 308 AP95.</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr style={{ background: '#0a0a0a' }}>
                          {['Pos.', 'Lote', 'Aviário', 'Técnico', 'Média ♀ (g)', '% ♀ vs Pad', 'Média ♂ (g)', '% ♂ vs Pad', 'Média Prod%', '% Prod vs Pad', 'Unif ♀', 'Rel M/F', 'Δ M/F vs Pad', 'Status'].map(h => (
                            <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                              style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rankingLotes.map(({ l, avgPeso, avgProd, avgUnif, avgPctF, avgPctM, avgPctProd, mfCurrent, deltaMF }, rank) => (
                          <tr key={l.id} style={{ borderBottom: '1px solid #1a1a1a' }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                            <td className="px-3 py-2">
                              <span className="font-extrabold text-base" style={{ color: rank === 0 ? '#fbbf24' : rank === 1 ? '#aaa' : rank === 2 ? '#cd7f32' : '#555' }}>#{rank + 1}</span>
                            </td>
                            <td className="px-3 py-2 font-bold text-white">{l.nome}</td>
                            <td className="px-3 py-2 text-xs" style={{ color: '#cc0000' }}>{l.aviario || '—'}</td>
                            <td className="px-3 py-2" style={{ color: '#888' }}>{l.tecnicoResponsavel || '—'}</td>
                            <td className="px-3 py-2 font-bold text-white">{avgPeso > 0 ? `${avgPeso}g` : '—'}</td>
                            <td className="px-3 py-2">{pctBar(avgPctF)}</td>
                            <td className="px-3 py-2 font-bold text-white">{(() => { const lM = machos.filter(m => m.loteId === l.id); return lM.length ? `${Math.round(lM.reduce((s, m) => s + m.pesoMedio, 0) / lM.length)}g` : '—'; })()}</td>
                            <td className="px-3 py-2">{pctBar(avgPctM)}</td>
                            <td className="px-3 py-2"><span className={`font-bold ${avgProd >= 80 ? 'text-green-400' : avgProd >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{avgProd > 0 ? `${avgProd}%` : '—'}</span></td>
                            <td className="px-3 py-2">{pctBar(avgPctProd)}</td>
                            <td className="px-3 py-2"><span className={`font-bold ${avgUnif >= 85 ? 'text-green-400' : 'text-orange-400'}`}>{avgUnif > 0 ? `${avgUnif}%` : '—'}</span></td>
                            <td className="px-3 py-2 font-bold" style={{ color: '#cc0000' }}>{mfCurrent}%</td>
                            <td className="px-3 py-2">{pctBar(deltaMF)}</td>
                            <td className="px-3 py-2"><span className={`text-xs px-2 py-0.5 rounded-full font-bold ${l.ativo ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-500'}`}>{l.ativo ? 'Ativo' : 'Inativo'}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {showBench('peso_f') && (
                <div className="rounded-xl p-4 mb-5" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">Peso Fêmeas por Lote vs Padrão Ross 308 AP95</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Linha branca tracejada = padrão Ross 308 AP95.</p>
                  {benchmarkFemeas.length === 0 ? emptyMsg('Sem dados.') : (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={benchmarkFemeas}>
                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                        <XAxis dataKey="semana" tick={TICK} />
                        <YAxis tick={TICK} domain={['auto', 'auto']} />
                        <Tooltip {...TT} formatter={(v: number) => [`${v}g`, '']} />
                        <Legend {...LEG} />
                        {lotesParaBench.map((l, i) => <Line key={l.id} type="monotone" dataKey={l.nome} stroke={BENCH_COLORS[i % BENCH_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />)}
                        <Line type="monotone" dataKey={STD_KEY} stroke="#fff" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}

              {showBench('peso_m') && (
                <div className="rounded-xl p-4 mb-5" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">Peso Machos por Lote vs Padrão Ross 308 AP95</div>
                  {benchmarkMachos.length === 0 ? emptyMsg('Sem dados.') : (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={benchmarkMachos}>
                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                        <XAxis dataKey="semana" tick={TICK} />
                        <YAxis tick={TICK} domain={['auto', 'auto']} />
                        <Tooltip {...TT} formatter={(v: number) => [`${v}g`, '']} />
                        <Legend {...LEG} />
                        {lotesParaBench.map((l, i) => <Line key={l.id} type="monotone" dataKey={l.nome} stroke={BENCH_COLORS[i % BENCH_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />)}
                        <Line type="monotone" dataKey={STD_KEY} stroke="#fff" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}

              {showBench('prod') && (
                <div className="rounded-xl p-4 mb-5" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">% Produção por Lote vs Padrão Ross 308 AP95</div>
                  {benchmarkProd.length === 0 ? emptyMsg('Sem dados de produção.') : (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={benchmarkProd}>
                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                        <XAxis dataKey="semana" tick={TICK} />
                        <YAxis tick={TICK} domain={[0, 100]} unit="%" />
                        <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(1)}%`, '']} />
                        <Legend {...LEG} />
                        {lotesParaBench.map((l, i) => <Line key={l.id} type="monotone" dataKey={l.nome} stroke={BENCH_COLORS[i % BENCH_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />)}
                        <Line type="monotone" dataKey={STD_KEY} stroke="#fff" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}

              {showBench('rel_mf') && (
                <div className="rounded-xl p-4" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">Benchmark — Relação Machos/Fêmeas (%) vs Padrão Ross 308 AP95</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Machos por 100 fêmeas. Padrão decresce de ~10% (S22) até ~6.87% (S64).</p>
                  {benchmarkRelMF.length === 0 ? emptyMsg('Sem dados.') : (
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={benchmarkRelMF}>
                        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                        <XAxis dataKey="semana" tick={TICK} />
                        <YAxis tick={TICK} domain={[5, 12]} unit="%" />
                        <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(2)}%`, '']} />
                        <Legend {...LEG} />
                        {lotesParaBench.map((l, i) => <Line key={l.id} type="monotone" dataKey={l.nome} stroke={BENCH_COLORS[i % BENCH_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />)}
                        <Line type="monotone" dataKey={STD_KEY} stroke="#fff" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── INDICADORES ── */}
      {activeTab === 'indicadores' && (
        <div>
          {/* Badge média geral */}
          {isTodos && (
            <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-lg"
              style={{ background: '#0a0a0a', border: '1px solid #2a2a2a' }}>
              <div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} />
              <span className="text-xs font-bold" style={{ color: '#cc0000' }}>Todos os Aviários</span>
              <span className="text-xs" style={{ color: '#555' }}>— gráficos e KPIs exibem a <strong className="text-white">média semanal</strong> de todos os lotes</span>
            </div>
          )}

          {/* Filtros */}
          <div className="rounded-xl p-4 mb-4" style={CARD}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-full">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>Aviário</label>
                  <div className="flex items-center gap-3">
                    {selectedAviario && (
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded-full" style={{ background: '#1a0000', color: '#cc0000', border: '1px solid #cc0000' }}>
                        🏠 {selectedAviario}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: '#444' }}>
                      <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: '#cc0000' }} /> Com lotes
                      <span className="inline-block w-2.5 h-2.5 rounded-sm ml-2" style={{ background: '#1e1e1e', border: '1px solid #2a2a2a' }} /> Sem lotes
                    </div>
                  </div>
                </div>
                {/* Grade compacta Aviário 1–40 */}
                <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))' }}>
                  <button
                    onClick={() => { setSelectedAviario(''); setSelectedLote(''); }}
                    className="py-1.5 rounded-lg text-xs font-bold transition-all col-span-1"
                    style={{
                      background: !selectedAviario ? '#cc0000' : '#0f0f0f',
                      color: !selectedAviario ? '#fff' : '#555',
                      border: !selectedAviario ? '1.5px solid #cc0000' : '1.5px solid #2a2a2a',
                    }}
                  >Todos</button>
                  {AVIARIOS_FIXOS.map((av, idx) => {
                    const temLotes = aviariosComLotes.has(av);
                    const isActive = selectedAviario === av;
                    return (
                      <button
                        key={av}
                        title={temLotes ? `${av} — ${lotes.filter(l => l.aviario === av).length} lote(s)` : `${av} — sem lotes`}
                        onClick={() => { setSelectedAviario(av === selectedAviario ? '' : av); setSelectedLote(''); }}
                        className="py-1.5 rounded-lg text-xs font-bold transition-all relative"
                        style={{
                          background: isActive ? '#cc0000' : temLotes ? '#1a0a0a' : '#0a0a0a',
                          color: isActive ? '#fff' : temLotes ? '#ff8888' : '#333',
                          border: isActive ? '1.5px solid #cc0000' : temLotes ? '1.5px solid #5a1a1a' : '1px solid #1e1e1e',
                          fontWeight: temLotes ? 700 : 500,
                        }}
                      >
                        {idx + 1}
                        {temLotes && !isActive && (
                          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full" style={{ background: '#cc0000' }} />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1 text-xs" style={{ color: '#3a3a3a' }}>
                  Passe o mouse sobre o número para ver detalhes · números destacados em vermelho têm lotes cadastrados
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>Técnico</label>
                <select
                  value={selectedTecnico}
                  onChange={e => { setSelectedTecnico(e.target.value); setSelectedLote(''); }}
                  className="px-3 py-2 rounded-lg text-sm focus:outline-none"
                  style={{ background: '#0f0f0f', border: `1.5px solid ${selectedTecnico ? '#cc0000' : '#333'}`, color: selectedTecnico ? '#ddd' : '#666', minWidth: 160 }}
                >
                  <option value="">Todos os técnicos</option>
                  {tecnicosDisponiveis.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>Lote</label>
                <select
                  value={selectedLote}
                  onChange={e => setSelectedLote(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm focus:outline-none"
                  style={{ background: '#0f0f0f', border: `1.5px solid ${selectedLote ? '#cc0000' : '#333'}`, color: selectedLote ? '#ddd' : '#666', minWidth: 150 }}
                >
                  <option value="">Todos os lotes</option>
                  {(selectedAviario || selectedTecnico ? lotesFiltrados : lotes).map(l => (
                    <option key={l.id} value={l.id}>{l.nome}</option>
                  ))}
                </select>
                {lotesFiltrados.length > 0 && (selectedLote || selectedAviario || selectedTecnico) && (
                  <div className="mt-1 text-xs" style={{ color: '#555' }}>
                    {lotesFiltrados.length} lote(s)
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>Semana Específica</label>
                <select
                  value={selectedSemana}
                  onChange={e => { setSelectedSemana(e.target.value); setSemanaMin(''); setSemanaMax(''); }}
                  className="px-3 py-2 rounded-lg text-sm focus:outline-none"
                  style={{ background: '#0f0f0f', border: `1.5px solid ${selectedSemana ? '#cc0000' : '#333'}`, color: '#ddd', width: 110 }}>
                  <option value="">Todas</option>
                  {semanasDisponiveis.map(s => (
                    <option key={s} value={s}>S{s}</option>
                  ))}
                </select>
              </div>

              <div style={{ opacity: selectedSemana ? 0.4 : 1, pointerEvents: selectedSemana ? 'none' : 'auto' }}>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>De</label>
                <input type="number" value={semanaMin} onChange={e => setSemanaMin(e.target.value)}
                  placeholder="25" className="px-3 py-2 rounded-lg text-sm focus:outline-none w-16"
                  style={{ background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd' }} />
              </div>
              <div style={{ opacity: selectedSemana ? 0.4 : 1, pointerEvents: selectedSemana ? 'none' : 'auto' }}>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#555' }}>Até</label>
                <input type="number" value={semanaMax} onChange={e => setSemanaMax(e.target.value)}
                  placeholder="50" className="px-3 py-2 rounded-lg text-sm focus:outline-none w-16"
                  style={{ background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd' }} />
              </div>

              {hasFilter && (
                <button onClick={clearFilters} className="text-xs font-semibold hover:underline mt-4" style={{ color: '#cc0000' }}>
                  ✕ Limpar
                </button>
              )}

              {selectedSemana && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
                  style={{ background: '#1a0000', border: '1px solid #cc0000' }}>
                  <span className="text-xs font-bold" style={{ color: '#cc0000' }}>S{selectedSemana}</span>
                  <span className="text-xs" style={{ color: '#666' }}>semana selecionada</span>
                </div>
              )}

            </div>
          </div>

          {/* ── Painel contextual: lote(s) + aviário selecionados ── */}
          {lotesFiltrados.length > 0 && (selectedLote || selectedAviario || selectedTecnico) && (
            <div className="rounded-xl p-4 mb-4" style={{ background: '#0a0a0a', border: '1px solid #2a0000' }}>
              {/* Cabeçalho do painel */}
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} />
                  <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#cc0000' }}>Análise Ativa</span>
                </div>
                {selectedAviario && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold"
                    style={{ background: '#1a0000', border: '1px solid #cc0000', color: '#fff' }}>
                    🏠 Aviário: <span style={{ color: '#ff6666' }}>&nbsp;{selectedAviario}</span>
                  </div>
                )}
                {selectedTecnico && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: '#111', border: '1px solid #333', color: '#aaa' }}>
                    👨‍🔬 Técnico: <span className="text-white">&nbsp;{selectedTecnico}</span>
                  </div>
                )}
                {selectedSemana && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: '#001a00', border: '1px solid #22c55e', color: '#4ade80' }}>
                    📅 Semana S{selectedSemana}
                  </div>
                )}
                <span className="text-xs ml-auto" style={{ color: '#444' }}>
                  {lotesFiltrados.length} lote{lotesFiltrados.length !== 1 ? 's' : ''} encontrado{lotesFiltrados.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Cards por lote */}
              <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
                {lotesFiltrados.map(l => {
                  const sems = loteSemanasMap[l.id];
                  const allS = sems ? [...new Set([...sems.f, ...sems.m, ...sems.p])].sort((a, b) => a - b) : [];
                  return (
                    <div key={l.id} className="rounded-xl p-3"
                      style={{ background: '#161616', border: `1px solid ${lotesFiltrados.length === 1 ? '#cc0000' : '#2a2a2a'}` }}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="text-sm font-extrabold text-white">{l.nome}</div>
                          {l.aviario && (
                            <div className="text-xs mt-0.5 font-bold" style={{ color: '#cc0000' }}>🏠 {l.aviario}</div>
                          )}
                          {l.tecnicoResponsavel && (
                            <div className="text-xs mt-0.5" style={{ color: '#666' }}>👨‍🔬 {l.tecnicoResponsavel}</div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${l.ativo ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-400'}`}>
                            {l.ativo ? '● Ativo' : '○ Inativo'}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: '#2a0000', color: '#ff8888', border: '1px solid #3a0000' }}>
                            {allS.length} sem{allS.length !== 1 ? 'anas' : 'ana'}
                          </span>
                        </div>
                      </div>

                      {/* Range de semanas por tipo */}
                      {sems && (
                        <div className="grid grid-cols-3 gap-1.5 mb-2 text-xs">
                          <div className="rounded-lg p-1.5 text-center" style={{ background: '#0f0f0f' }}>
                            <div className="font-semibold" style={{ color: '#555' }}>♀ Fêmeas</div>
                            <div className="font-bold mt-0.5" style={{ color: sems.f.length > 0 ? '#cc0000' : '#333' }}>
                              {sems.f.length > 0 ? `S${sems.f[0]}–S${sems.f[sems.f.length - 1]}` : '—'}
                            </div>
                          </div>
                          <div className="rounded-lg p-1.5 text-center" style={{ background: '#0f0f0f' }}>
                            <div className="font-semibold" style={{ color: '#555' }}>♂ Machos</div>
                            <div className="font-bold mt-0.5" style={{ color: sems.m.length > 0 ? '#888' : '#333' }}>
                              {sems.m.length > 0 ? `S${sems.m[0]}–S${sems.m[sems.m.length - 1]}` : '—'}
                            </div>
                          </div>
                          <div className="rounded-lg p-1.5 text-center" style={{ background: '#0f0f0f' }}>
                            <div className="font-semibold" style={{ color: '#555' }}>🥚 Prod</div>
                            <div className="font-bold mt-0.5" style={{ color: sems.p.length > 0 ? '#e53935' : '#333' }}>
                              {sems.p.length > 0 ? `S${sems.p[0]}–S${sems.p[sems.p.length - 1]}` : '—'}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Chips de semanas disponíveis */}
                      {allS.length > 0 && (
                        <div>
                          <div className="text-xs mb-1" style={{ color: '#444' }}>Semanas com dados:</div>
                          <div className="flex flex-wrap gap-1">
                            {allS.map(s => {
                              const active = selectedSemana && +selectedSemana === s;
                              return (
                                <span key={s} className="text-xs px-1.5 py-0.5 rounded font-bold"
                                  style={{
                                    background: active ? '#cc0000' : '#1a1a1a',
                                    color: active ? '#fff' : '#666',
                                    border: `1px solid ${active ? '#cc0000' : '#2a2a2a'}`,
                                  }}>
                                  S{s}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Resumo de aviário quando múltiplos lotes */}
              {lotesPorAviario && (
                <div className="mt-3 pt-3 flex flex-wrap gap-4" style={{ borderTop: '1px solid #2a2a2a' }}>
                  <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>Resumo Aviário:</span>
                  {Object.entries(lotesPorAviario).map(([av, avLotes]) => (
                    <div key={av} className="flex items-center gap-2 text-xs">
                      <span className="font-bold" style={{ color: '#cc0000' }}>🏠 {av}</span>
                      <span style={{ color: '#666' }}>{avLotes.length} lote{avLotes.length !== 1 ? 's' : ''}</span>
                      <span style={{ color: '#444' }}>({avLotes.map(x => x.nome).join(', ')})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Seleção de indicadores */}
          <div className="rounded-xl p-4 mb-5" style={{ background: '#0f0f0f', border: '1px solid #222' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>
                Indicadores exibidos ({indicadoresAtivos.length}/{INDICADORES_OPCOES.length})
              </div>
              <div className="flex gap-2">
                <button onClick={() => setIndicadoresAtivos(INDICADORES_OPCOES.map(i => i.id))}
                  className="text-xs px-2 py-1 rounded font-semibold"
                  style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}>✓ Todos</button>
                <button onClick={() => setIndicadoresAtivos([])}
                  className="text-xs px-2 py-1 rounded font-semibold"
                  style={{ background: '#1a1a1a', color: '#666', border: '1px solid #2a2a2a' }}>✕ Nenhum</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {INDICADORES_OPCOES.map(opt =>
                toggleChip(showIndicador(opt.id), () => toggleIndicador(opt.id), opt.label)
              )}
            </div>
          </div>

          {showIndicador('kpi_machos') && (
            <div className="rounded-xl p-4 mb-5" style={CARD}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#cc0000' }} />
                <span className="text-sm font-bold text-white">Indicadores — Machos</span>
              </div>
              {kpiMachos ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
                  <KpiCard label="Peso Atual" value={kpiMachos.last.pesoMedio} unit="g" accentColor="#cc0000"
                    badge={kpiMachos.last.pesoMedio >= kpiMachos.ref.pesoMacho ? '✓ OK' : '⚠ Baixo'}
                    badgeType={kpiMachos.last.pesoMedio >= kpiMachos.ref.pesoMacho ? 'ok' : 'warn'} dark />
                  <KpiCard label="% vs Padrão ♂"
                    value={`${kpiMachos.pctPeso >= 0 ? '+' : ''}${kpiMachos.pctPeso}%`}
                    accentColor={kpiMachos.pctPeso >= 0 ? '#4ade80' : '#f87171'}
                    standard={`Padrão S${kpiMachos.last.semana}: ${kpiMachos.ref.pesoMacho}g`}
                    badge={kpiMachos.pctPeso >= 0 ? '✓ Acima' : '⚠ Abaixo'}
                    badgeType={kpiMachos.pctPeso >= 0 ? 'ok' : 'warn'} dark />
                  <KpiCard label="Semana" value={`S${kpiMachos.last.semana}`} accentColor="#cc0000" dark />
                  <KpiCard label="GAD" value={kpiMachos.gad != null ? kpiMachos.gad : '—'} unit="g/dia" accentColor="#cc0000" dark />
                  <KpiCard label="Uniformidade" value={kpiMachos.last.uniformidade} unit="%"
                    badge={kpiMachos.last.uniformidade >= 80 ? '✓ OK' : '⚠ Baixo'}
                    badgeType={kpiMachos.last.uniformidade >= 80 ? 'ok' : 'warn'} accentColor="#cc0000" dark />
                  <KpiCard label="CV" value={kpiMachos.last.cv} unit="%"
                    badge={kpiMachos.last.cv <= 10 ? '✓ OK' : '⚠ Alto'}
                    badgeType={kpiMachos.last.cv <= 10 ? 'ok' : 'warn'} accentColor="#cc0000" dark />
                  <KpiCard label="Rel M/F (%)"
                    value={kpiMachos.mfReal != null ? kpiMachos.mfReal : '—'} unit="%"
                    standard={`Padrão S${kpiMachos.last.semana}: ${kpiMachos.mfPadrao}%`}
                    badge={kpiMachos.mfReal != null ? (kpiMachos.mfReal >= kpiMachos.mfPadrao ? '✓ OK' : '⚠ Baixo') : undefined}
                    badgeType={kpiMachos.mfReal != null ? (kpiMachos.mfReal >= kpiMachos.mfPadrao ? 'ok' : 'warn') : 'ok'}
                    accentColor="#cc0000" dark />
                </div>
              ) : emptyMsg('Sem dados de machos para o período selecionado.')}
            </div>
          )}

          {showIndicador('kpi_femeas') && (
            <div className="rounded-xl p-4 mb-5" style={CARD}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#cc0000' }} />
                <span className="text-sm font-bold text-white">Indicadores — Fêmeas</span>
              </div>
              {kpiFemeas ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <KpiCard label="Peso Atual" value={kpiFemeas.last.pesoMedio} unit="g" accentColor="#cc0000"
                    badge={kpiFemeas.last.pesoMedio >= kpiFemeas.ref.pesoFemea ? '✓ OK' : '⚠ Baixo'}
                    badgeType={kpiFemeas.last.pesoMedio >= kpiFemeas.ref.pesoFemea ? 'ok' : 'warn'} dark />
                  <KpiCard label="% vs Padrão ♀"
                    value={`${kpiFemeas.pctPeso >= 0 ? '+' : ''}${kpiFemeas.pctPeso}%`}
                    accentColor={kpiFemeas.pctPeso >= 0 ? '#4ade80' : '#f87171'}
                    standard={`Padrão S${kpiFemeas.last.semana}: ${kpiFemeas.ref.pesoFemea}g`}
                    badge={kpiFemeas.pctPeso >= 0 ? '✓ Acima' : '⚠ Abaixo'}
                    badgeType={kpiFemeas.pctPeso >= 0 ? 'ok' : 'warn'} dark />
                  <KpiCard label="Semana" value={`S${kpiFemeas.last.semana}`} accentColor="#cc0000" dark />
                  <KpiCard label="GAD" value={kpiFemeas.gad != null ? kpiFemeas.gad : '—'} unit="g/dia" accentColor="#cc0000" dark />
                  <KpiCard label="Uniformidade" value={kpiFemeas.last.uniformidade} unit="%" accentColor="#cc0000"
                    badge={kpiFemeas.last.uniformidade >= 85 ? '✓ OK' : '⚠ Baixo'}
                    badgeType={kpiFemeas.last.uniformidade >= 85 ? 'ok' : 'warn'} dark />
                  <KpiCard label="Mortalidade" value={kpiFemeas.last.mortalidade} unit="%" accentColor="#cc0000"
                    badge={kpiFemeas.last.mortalidade <= 0.5 ? '✓ OK' : '⚠ Alta'}
                    badgeType={kpiFemeas.last.mortalidade <= 0.5 ? 'ok' : 'err'} dark />
                </div>
              ) : emptyMsg('Sem dados de fêmeas para o período selecionado.')}
            </div>
          )}

          {showIndicador('kpi_prod') && (
            <div className="rounded-xl p-4 mb-5" style={CARD}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: '#cc0000' }} />
                <span className="text-sm font-bold text-white">Indicadores — Produção</span>
              </div>
              {kpiProd ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <KpiCard label="% Produção" value={kpiProd.last.percentual.toFixed(1)} unit="%" accentColor="#cc0000"
                    badge={kpiProd.last.percentual >= 80 ? '✓ Ótimo' : kpiProd.last.percentual >= 60 ? '⚠ OK' : '✕ Baixo'}
                    badgeType={kpiProd.last.percentual >= 80 ? 'ok' : kpiProd.last.percentual >= 60 ? 'warn' : 'err'} dark />
                  <KpiCard label="Ovos Coletados" value={kpiProd.last.ovosColetados.toLocaleString('pt-BR')} unit="ovos" accentColor="#cc0000" dark />
                  <KpiCard label="Fertilidade" value={kpiProd.last.fertilidade.toFixed(1)} unit="%" accentColor="#cc0000"
                    badge={kpiProd.last.fertilidade >= 95 ? '✓ OK' : '⚠ Baixo'}
                    badgeType={kpiProd.last.fertilidade >= 95 ? 'ok' : 'warn'} dark />
                  <KpiCard label="Ovos Acumulados" value={kpiProd.acum.toLocaleString('pt-BR')} unit="ovos" accentColor="#cc0000" dark />
                </div>
              ) : emptyMsg('Sem dados de produção para o período selecionado.')}
            </div>
          )}

          {showIndicador('pct_std') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-1">% Peso Fêmeas vs Padrão Ross 308 AP95</div>
                <p className="text-xs mb-3" style={{ color: '#555' }}>0% = igual ao padrão. Positivo = acima.</p>
                {chartPctFemeas.length === 0 ? emptyMsg('Sem dados.') : (
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={chartPctFemeas}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                      <XAxis dataKey="semana" tick={TICK} />
                      <YAxis tick={TICK} unit="%" />
                      <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(2)}%`, '% vs Padrão']} />
                      <ReferenceLine y={0} stroke="#555" />
                      <Bar dataKey="pct" radius={[3, 3, 0, 0]} name="% vs Padrão">
                        {chartPctFemeas.map((entry, index) => (
                          <Cell key={index} fill={entry.pct >= 0 ? '#cc0000' : '#ff4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-1">% Peso Machos vs Padrão Ross 308 AP95</div>
                <p className="text-xs mb-3" style={{ color: '#555' }}>0% = igual ao padrão. Positivo = acima.</p>
                {chartPctMachos.length === 0 ? emptyMsg('Sem dados.') : (
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={chartPctMachos}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                      <XAxis dataKey="semana" tick={TICK} />
                      <YAxis tick={TICK} unit="%" />
                      <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(2)}%`, '% vs Padrão']} />
                      <ReferenceLine y={0} stroke="#555" />
                      <Bar dataKey="pct" radius={[3, 3, 0, 0]} name="% vs Padrão">
                        {chartPctMachos.map((entry, index) => (
                          <Cell key={index} fill={entry.pct >= 0 ? '#cc0000' : '#ff4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          )}

          {showIndicador('peso_real') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">Peso Fêmeas: Real vs Padrão Ross 308 AP95</div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartFvsP}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="semana" tick={TICK} />
                    <YAxis tick={TICK} domain={['auto', 'auto']} />
                    <Tooltip {...TT} formatter={(v: number, n: string) => [`${v}g`, n === 'real' ? 'Real' : 'Padrão R308AP95']} />
                    <Legend {...LEG} formatter={v => v === 'real' ? 'Real' : 'Padrão R308AP95'} />
                    <Line type="monotone" dataKey="real" stroke="#cc0000" strokeWidth={2.5} dot={{ r: 3, fill: '#cc0000' }} name="real" />
                    <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={false} name="padrao" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">Peso Machos: Real vs Padrão Ross 308 AP95</div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartMvsP}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="semana" tick={TICK} />
                    <YAxis tick={TICK} domain={['auto', 'auto']} />
                    <Tooltip {...TT} formatter={(v: number, n: string) => [`${v}g`, n === 'real' ? 'Real' : 'Padrão R308AP95']} />
                    <Legend {...LEG} formatter={v => v === 'real' ? 'Real' : 'Padrão R308AP95'} />
                    <Line type="monotone" dataKey="real" stroke="#cc0000" strokeWidth={2.5} dot={{ r: 3, fill: '#cc0000' }} name="real" />
                    <Line type="monotone" dataKey="padrao" stroke="#555" strokeWidth={1.5} strokeDasharray="6 3" dot={false} name="padrao" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {showIndicador('rel_mf') && (
            <div className="rounded-xl p-4 mb-5" style={CARD}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full" style={{ background: '#cc0000' }} />
                <span className="text-sm font-bold text-white">Relação Machos/Fêmeas (%) — Real vs Padrão Ross 308 AP95</span>
              </div>
              <p className="text-xs mb-3" style={{ color: '#555' }}>Machos por 100 fêmeas. Valores abaixo do padrão indicam perda de machos acima do esperado.</p>
              {chartRelMF.length === 0 ? emptyMsg('Sem dados de relação M/F registrados.') : (
                <ResponsiveContainer width="100%" height={200}>
                  <ComposedChart data={chartRelMF}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="semana" tick={TICK} />
                    <YAxis tick={TICK} domain={[5, 12]} unit="%" />
                    <Tooltip {...TT} formatter={(v: number, n: string) => [`${Number(v).toFixed(2)}%`, n === 'real' ? 'Real M/F' : 'Padrão R308AP95']} />
                    <Legend {...LEG} formatter={v => v === 'real' ? 'Real M/F (%)' : 'Padrão R308AP95 (%)'} />
                    <ReferenceLine y={8} stroke="#444" strokeDasharray="4 2" />
                    <Bar dataKey="real" fill="#cc0000" name="real" radius={[2, 2, 0, 0]} />
                    <Line type="monotone" dataKey="padrao" stroke="#fff" strokeWidth={2} strokeDasharray="6 3" dot={false} name="padrao" />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {showIndicador('gad') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">GAD Machos — Real vs Padrão Ross 308 AP95 (g/dia)</div>
                {gadMachos.length === 0 ? emptyMsg('Nenhum GAD manual registrado para machos.') : (
                  <ResponsiveContainer width="100%" height={200}>
                    <ComposedChart data={gadMachos}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                      <XAxis dataKey="semana" tick={TICK} />
                      <YAxis tick={TICK} />
                      <Tooltip {...TT} />
                      <Legend {...LEG} formatter={v => v === 'gad' ? 'GAD Real' : 'Padrão R308AP95'} />
                      <Bar dataKey="gad" fill="#cc0000" name="gad" radius={[2, 2, 0, 0]} />
                      <Line type="monotone" dataKey="padrao" stroke="#fff" strokeWidth={2} strokeDasharray="5 3" dot={false} name="padrao" />
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">GAD Fêmeas — Real vs Padrão Ross 308 AP95 (g/dia)</div>
                {gadFemeas.length === 0 ? emptyMsg('Nenhum GAD manual registrado para fêmeas.') : (
                  <ResponsiveContainer width="100%" height={200}>
                    <ComposedChart data={gadFemeas}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                      <XAxis dataKey="semana" tick={TICK} />
                      <YAxis tick={TICK} />
                      <Tooltip {...TT} />
                      <Legend {...LEG} formatter={v => v === 'gad' ? 'GAD Real' : 'Padrão R308AP95'} />
                      <Bar dataKey="gad" fill="#cc0000" name="gad" radius={[2, 2, 0, 0]} />
                      <Line type="monotone" dataKey="padrao" stroke="#fff" strokeWidth={2} strokeDasharray="5 3" dot={false} name="padrao" />
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          )}

          {showIndicador('unif') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">Uniformidade & CV — Machos (%)</div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={unifMachos}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="semana" tick={TICK} />
                    <YAxis tick={TICK} />
                    <Tooltip {...TT} />
                    <Legend {...LEG} />
                    <ReferenceLine y={80} stroke="#555" strokeDasharray="4 2" />
                    <Line type="monotone" dataKey="unif" stroke="#cc0000" strokeWidth={2} name="Uniformidade %" dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="cv" stroke="#ff6666" strokeWidth={2} strokeDasharray="5 5" name="CV %" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-xl p-4" style={CARD}>
                <div className="text-sm font-bold text-white mb-3">Uniformidade & Mortalidade — Fêmeas (%)</div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={viabFemeas}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="semana" tick={TICK} />
                    <YAxis tick={TICK} />
                    <Tooltip {...TT} />
                    <Legend {...LEG} />
                    <ReferenceLine y={85} stroke="#cc0000" strokeDasharray="4 2" />
                    <Line type="monotone" dataKey="unif" stroke="#cc0000" strokeWidth={2} name="Uniformidade %" dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="mort" stroke="#ff6666" strokeWidth={2} strokeDasharray="5 5" name="Mortalidade %" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {showIndicador('prod_acum') && (
            <div className="rounded-xl p-4 mb-5" style={CARD}>
              <div className="text-sm font-bold text-white mb-3">% Produção Semanal × Acumulado de Ovos vs Padrão Ross 308 AP95</div>
              <ResponsiveContainer width="100%" height={240}>
                <ComposedChart data={prodAcum}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                  <XAxis dataKey="semana" tick={TICK} />
                  <YAxis yAxisId="left" tick={TICK} domain={[0, 100]} unit="%" />
                  <YAxis yAxisId="right" orientation="right" tick={TICK} />
                  <Tooltip {...TT} />
                  <Legend {...LEG} />
                  <Bar yAxisId="left" dataKey="perc" fill="#cc0000" name="% Produção" radius={[2, 2, 0, 0]} />
                  <Line yAxisId="left" type="monotone" dataKey="padrao" stroke="#fff" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Padrão R308AP95" />
                  <Line yAxisId="right" type="monotone" dataKey="acum" stroke="#ff6666" strokeWidth={2} dot={{ r: 3 }} name="Acumulado (ovos)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}

          {showIndicador('tabela') && (
            <div className="rounded-xl p-4" style={CARD}>
              <div className="text-sm font-bold text-white mb-3">Tabela de Desempenho Semanal vs Padrão Ross 308 AP95</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ background: '#0a0a0a' }}>
                      {['Semana', 'Peso ♀', 'Pad ♀', 'Δ♀', '% vs Pad ♀', 'Unif ♀', 'GAD ♀', 'Peso ♂', 'Pad ♂', 'Δ♂', '% vs Pad ♂', 'Unif ♂', 'GAD ♂', 'Rel M/F', 'Pad M/F', 'Δ M/F', '% Prod', 'Pad Prod', 'Viabil Pad'].map(h => (
                        <th key={h} className="px-2 py-2 text-left font-semibold uppercase tracking-wide"
                          style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.length === 0
                      ? <tr><td colSpan={19} className="text-center py-8" style={{ color: '#555' }}>Sem dados disponíveis.</td></tr>
                      : tableData.map(({ w, f, m, p, ref, mfReal }) => {
                        const dF = f ? f.pesoMedio - ref.pesoFemea : null;
                        const dM = m ? m.pesoMedio - ref.pesoMacho : null;
                        const dMF = mfReal != null ? +(mfReal - ref.relacaoMF).toFixed(2) : null;
                        const pctF = f ? pctVsPad(f.pesoMedio, ref.pesoFemea) : null;
                        const pctM = m ? pctVsPad(m.pesoMedio, ref.pesoMacho) : null;
                        const clr = (d: number | null) => d === null ? '#666' : d >= 0 ? '#4ade80' : '#f87171';
                        return (
                          <tr key={w} style={{ borderBottom: '1px solid #1a1a1a' }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                            <td className="px-2 py-2 font-bold text-white">S{w}</td>
                            <td className="px-2 py-2 text-white">{f?.pesoMedio ?? '—'}</td>
                            <td className="px-2 py-2" style={{ color: '#555' }}>{ref.pesoFemea}</td>
                            <td className="px-2 py-2 font-bold" style={{ color: clr(dF) }}>{dF !== null ? (dF >= 0 ? `+${dF}` : dF) : '—'}</td>
                            <td className="px-2 py-2">{pctBar(pctF)}</td>
                            <td className="px-2 py-2">{f ? <span className={f.uniformidade >= 85 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{f.uniformidade}%</span> : '—'}</td>
                            <td className="px-2 py-2 font-bold" style={{ color: '#cc0000' }}>{f?.gad != null ? f.gad : '—'}</td>
                            <td className="px-2 py-2 text-white">{m?.pesoMedio ?? '—'}</td>
                            <td className="px-2 py-2" style={{ color: '#555' }}>{ref.pesoMacho}</td>
                            <td className="px-2 py-2 font-bold" style={{ color: clr(dM) }}>{dM !== null ? (dM >= 0 ? `+${dM}` : dM) : '—'}</td>
                            <td className="px-2 py-2">{pctBar(pctM)}</td>
                            <td className="px-2 py-2">{m ? <span className={m.uniformidade >= 80 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{m.uniformidade}%</span> : '—'}</td>
                            <td className="px-2 py-2 font-bold text-gray-300">{m?.gad != null ? m.gad : '—'}</td>
                            <td className="px-2 py-2 font-bold" style={{ color: '#cc0000' }}>{mfReal != null ? `${mfReal}%` : '—'}</td>
                            <td className="px-2 py-2" style={{ color: '#555' }}>{ref.relacaoMF}%</td>
                            <td className="px-2 py-2 font-bold" style={{ color: clr(dMF) }}>{dMF !== null ? (dMF >= 0 ? `+${dMF}` : dMF) + '%' : '—'}</td>
                            <td className="px-2 py-2">{p != null ? <span className={p.percentual >= 80 ? 'text-green-400 font-bold' : p.percentual >= 60 ? 'text-orange-400 font-bold' : 'text-red-400 font-bold'}>{p.percentual.toFixed(1)}%</span> : '—'}</td>
                            <td className="px-2 py-2" style={{ color: '#555' }}>{ref.producao}%</td>
                            <td className="px-2 py-2" style={{ color: '#555' }}>{ref.stdViabilidade}%</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
