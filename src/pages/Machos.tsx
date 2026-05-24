import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import type { Lote, RegistroPesoMacho, PesoBox, PadraoRow } from '@/types';
import { generateId } from '@/lib/storage';

interface MachosProps {
  lotes: Lote[];
  machos: RegistroPesoMacho[];
  onSave: (m: RegistroPesoMacho[]) => void;
  canEdit: boolean;
  padrao: PadraoRow[];
}

const BOXES = ['BOX1','BOX2','BOX3','BOX4','BOX5','BOX6','BOX7','BOX8'];

const EMPTY = {
  loteId: '', semana: '', pesoMedio: '', uniformidade: '',
  cv: '', mortalidade: '', consumoRacao: '', gad: '', relacaoMF: '',
  dataRegistro: new Date().toISOString().slice(0, 10),
};

const EMPTY_BOX: Omit<PesoBox, 'boxId'> = { pesoMedio: 0, gad: undefined, uniformidade: undefined, cv: undefined, qtdAves: undefined };

export default function Machos({ lotes, machos, onSave, canEdit, padrao }: MachosProps) {
  const getRef = (semana: number) => padrao.reduce((p, c) => Math.abs(c.semana - semana) < Math.abs(p.semana - semana) ? c : p, padrao[0]);

  const [tab, setTab] = useState<'novo' | 'historico' | 'boxes' | 'graficos'>('novo');
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [filterLote, setFilterLote] = useState('');

  const [boxesAtivos, setBoxesAtivos] = useState<string[]>([]);
  const [boxData, setBoxData] = useState<Record<string, Omit<PesoBox, 'boxId'>>>(
    Object.fromEntries(BOXES.map(b => [b, { ...EMPTY_BOX }]))
  );

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const refSemana = useMemo(() => {
    if (!form.semana) return null;
    return getRef(+form.semana);
  }, [form.semana, padrao]);

  const loteObj = useMemo(() => lotes.find(l => l.id === form.loteId), [lotes, form.loteId]);
  const relacaoCalculada = useMemo(() => {
    if (!loteObj) return null;
    return +((loteObj.machosInicial / loteObj.femeasInicial) * 100).toFixed(2);
  }, [loteObj]);

  const pesoMedioBoxes = useMemo(() => {
    if (boxesAtivos.length === 0) return null;
    const vals = boxesAtivos.map(b => boxData[b].pesoMedio).filter(v => v > 0);
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  }, [boxesAtivos, boxData]);

  const toggleBox = (b: string) => setBoxesAtivos(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b].sort());

  const setBox = (boxId: string, field: keyof Omit<PesoBox, 'boxId'>, value: string) => {
    setBoxData(prev => ({ ...prev, [boxId]: { ...prev[boxId], [field]: value === '' ? undefined : +value } }));
  };

  const handleSubmit = () => {
    if (!form.loteId || !form.semana) {
      toast.error('Preencha os campos obrigatórios: Lote e Semana.');
      return;
    }
    const finalPeso = pesoMedioBoxes ?? (form.pesoMedio ? +form.pesoMedio : 0);
    if (!finalPeso) {
      toast.error('Informe o Peso Médio ou preencha os dados dos boxes.');
      return;
    }

    const pesosPorBox: PesoBox[] = boxesAtivos.map(b => ({ boxId: b, ...boxData[b] }));

    const record: RegistroPesoMacho = {
      id: editId || generateId(),
      loteId: form.loteId,
      semana: +form.semana,
      pesoMedio: finalPeso,
      uniformidade: +form.uniformidade || 0,
      cv: +form.cv || 0,
      mortalidade: +form.mortalidade || 0,
      consumoRacao: +form.consumoRacao || 0,
      gad: form.gad ? +form.gad : undefined,
      relacaoMF: form.relacaoMF ? +form.relacaoMF : relacaoCalculada ?? undefined,
      pesosPorBox: pesosPorBox.length > 0 ? pesosPorBox : undefined,
      dataRegistro: form.dataRegistro,
    };
    const updated = editId ? machos.map(m => m.id === editId ? record : m) : [...machos, record];
    onSave(updated);
    setForm({ ...EMPTY });
    setBoxesAtivos([]);
    setBoxData(Object.fromEntries(BOXES.map(b => [b, { ...EMPTY_BOX }])));
    setEditId(null);
    toast.success(editId ? 'Registro atualizado!' : 'Registro salvo!');
    setTab('historico');
  };

  const handleEdit = (m: RegistroPesoMacho) => {
    setForm({
      loteId: m.loteId, semana: String(m.semana), pesoMedio: String(m.pesoMedio),
      uniformidade: String(m.uniformidade), cv: String(m.cv), mortalidade: String(m.mortalidade),
      consumoRacao: String(m.consumoRacao), gad: m.gad != null ? String(m.gad) : '',
      relacaoMF: m.relacaoMF != null ? String(m.relacaoMF) : '',
      dataRegistro: m.dataRegistro,
    });
    if (m.pesosPorBox && m.pesosPorBox.length > 0) {
      const active = m.pesosPorBox.map(b => b.boxId);
      setBoxesAtivos(active);
      const bd = Object.fromEntries(BOXES.map(b => [b, { ...EMPTY_BOX }]));
      m.pesosPorBox.forEach(b => { bd[b.boxId] = { pesoMedio: b.pesoMedio, gad: b.gad, uniformidade: b.uniformidade, cv: b.cv, qtdAves: b.qtdAves }; });
      setBoxData(bd);
    }
    setEditId(m.id);
    setTab('novo');
  };

  const handleDelete = (id: string) => {
    if (!confirm('Confirmar exclusão?')) return;
    onSave(machos.filter(m => m.id !== id));
    toast.success('Registro excluído.');
  };

  const filtered = machos.filter(m => !filterLote || m.loteId === filterLote).sort((a, b) => b.semana - a.semana);

  const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
  const INPUT: React.CSSProperties = {
    background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd',
    padding: '8px 12px', borderRadius: 8, fontSize: 13, width: '100%',
  };

  const [chartRecord, setChartRecord] = useState<string>('');

  const recordsComBox = useMemo(() =>
    machos.filter(m => m.pesosPorBox && m.pesosPorBox.length > 0)
      .sort((a, b) => b.semana - a.semana),
    [machos]);

  const selectedChartRecord = useMemo(() => {
    if (!chartRecord && recordsComBox.length > 0) return recordsComBox[0];
    return recordsComBox.find(m => m.id === chartRecord) ?? recordsComBox[0] ?? null;
  }, [chartRecord, recordsComBox]);

  const boxChartData = useMemo(() => {
    if (!selectedChartRecord?.pesosPorBox) return [];
    const ref = getRef(selectedChartRecord.semana);
    return selectedChartRecord.pesosPorBox.map(b => ({
      box: b.boxId,
      peso: b.pesoMedio > 0 ? b.pesoMedio : null,
      padraoP: ref.pesoMacho,
      gad: b.gad ?? null,
      padraoG: ref.gadMacho,
      unif: b.uniformidade ?? null,
      cv: b.cv ?? null,
    }));
  }, [selectedChartRecord]);

  const BTICK = { fontSize: 11, fill: '#666' };
  const BTT = { contentStyle: { background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }, labelStyle: { color: '#aaa' } };

  const tabBtn = (key: string, label: string) => (
    <button key={key} onClick={() => setTab(key as typeof tab)}
      className="px-4 py-2.5 text-sm font-medium transition-colors"
      style={{
        color: tab === key ? '#cc0000' : '#555', background: 'transparent', border: 'none',
        borderBottomWidth: '2px', borderBottomStyle: 'solid',
        borderBottomColor: tab === key ? '#cc0000' : 'transparent',
        marginBottom: '-2px', fontWeight: tab === key ? 700 : 500,
      }}>{label}</button>
  );

  return (
    <div>
      <div className="flex gap-1 mb-5" style={{ borderBottom: '2px solid #2a2a2a' }}>
        {tabBtn('novo', editId ? '✏️ Editar' : '➕ Novo Registro')}
        {tabBtn('boxes', '📦 Dados por Box')}
        {tabBtn('graficos', '📊 Gráficos Box')}
        {tabBtn('historico', '📋 Histórico')}
      </div>

      {tab === 'novo' && (
        <div className="rounded-xl p-6" style={CARD}>
          <div className="text-sm font-bold mb-4 text-white">{editId ? '✏️ Editando Registro' : '➕ Novo Registro de Peso — Machos'}</div>

          {!canEdit && (
            <div className="rounded-xl px-4 py-3 text-sm font-semibold mb-4"
              style={{ background: 'rgba(204,0,0,0.1)', border: '1px solid rgba(204,0,0,0.3)', color: '#ff8888' }}>
              ⚠️ Seu perfil não tem permissão para criar registros.
            </div>
          )}

          {refSemana && (
            <div className="rounded-xl px-4 py-3 mb-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"
              style={{ background: '#0f0f0f', border: '1px solid #1a1a1a' }}>
              <div className="col-span-2 sm:col-span-4 lg:col-span-5">
                <div className="text-xs font-semibold" style={{ color: '#555' }}>Padrão Ross 308 AP95 — S{refSemana.semana}</div>
              </div>
              <div><div className="text-xs" style={{ color: '#888' }}>Peso ♂ Padrão</div><div className="text-sm font-extrabold" style={{ color: '#aaa' }}>{refSemana.pesoMacho}g</div></div>
              <div><div className="text-xs" style={{ color: '#888' }}>GAD ♂ Padrão</div><div className="text-sm font-extrabold" style={{ color: '#aaa' }}>{refSemana.gadMacho} g/dia</div></div>
              <div><div className="text-xs" style={{ color: '#888' }}>% Prod Padrão</div><div className="text-sm font-extrabold" style={{ color: '#aaa' }}>{refSemana.producao}%</div></div>
              <div><div className="text-xs" style={{ color: '#888' }}>Rel M/F Padrão</div><div className="text-sm font-extrabold" style={{ color: '#cc0000' }}>{refSemana.relacaoMF}%</div></div>
              {(pesoMedioBoxes ?? (form.pesoMedio ? +form.pesoMedio : 0)) > 0 && (
                <div>
                  <div className="text-xs" style={{ color: '#888' }}>Δ Peso ♂ vs Padrão</div>
                  <div className={`text-sm font-extrabold ${(pesoMedioBoxes ?? +form.pesoMedio) >= refSemana.pesoMacho ? 'text-green-400' : 'text-red-400'}`}>
                    {(pesoMedioBoxes ?? +form.pesoMedio) >= refSemana.pesoMacho ? '+' : ''}{(pesoMedioBoxes ?? +form.pesoMedio) - refSemana.pesoMacho}g
                    {' '}({(((pesoMedioBoxes ?? +form.pesoMedio) / refSemana.pesoMacho - 1) * 100).toFixed(1)}%)
                  </div>
                </div>
              )}
            </div>
          )}

          {relacaoCalculada !== null && (
            <div className="rounded-xl px-4 py-2.5 mb-4 flex items-center gap-4 flex-wrap"
              style={{ background: '#0f0f0f', border: '1px solid #1a1a1a' }}>
              <div><div className="text-xs" style={{ color: '#666' }}>Rel. M/F calculada (lote)</div><div className="text-sm font-extrabold" style={{ color: '#cc0000' }}>{relacaoCalculada}%</div></div>
              {refSemana && (<><div><div className="text-xs" style={{ color: '#666' }}>Padrão Ross S{refSemana.semana}</div><div className="text-sm font-extrabold text-white">{refSemana.relacaoMF}%</div></div>
              <div><div className="text-xs" style={{ color: '#666' }}>Δ M/F vs Padrão</div>
                <div className={`text-sm font-extrabold ${relacaoCalculada >= refSemana.relacaoMF ? 'text-green-400' : 'text-orange-400'}`}>
                  {relacaoCalculada >= refSemana.relacaoMF ? '+' : ''}{(relacaoCalculada - refSemana.relacaoMF).toFixed(2)}%
                </div>
              </div></>)}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Lote *</label>
              <select value={form.loteId} onChange={e => set('loteId', e.target.value)} style={INPUT} disabled={!canEdit}>
                <option value="">Selecione…</option>
                {lotes.map(l => <option key={l.id} value={l.id}>{l.nome} — {l.aviario || l.galpoId}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Semana *</label>
              <input type="number" value={form.semana} onChange={e => set('semana', e.target.value)} placeholder="Ex: 28" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>
                Peso Médio (g) {boxesAtivos.length > 0 && <span className="normal-case font-normal text-green-400">auto: {pesoMedioBoxes}g</span>}
              </label>
              <input type="number" value={pesoMedioBoxes ? String(pesoMedioBoxes) : form.pesoMedio}
                onChange={e => set('pesoMedio', e.target.value)}
                placeholder="Ex: 4090" style={INPUT} disabled={!canEdit || boxesAtivos.length > 0} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>GAD <span className="normal-case font-normal" style={{ color: '#555' }}>(g/dia — manual)</span></label>
              <input type="number" step="0.1" value={form.gad} onChange={e => set('gad', e.target.value)} placeholder="Ex: 10.0" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Rel. M/F (%) <span className="normal-case font-normal" style={{ color: '#555' }}>machos/100 fêmeas</span></label>
              <input type="number" step="0.01" value={form.relacaoMF} onChange={e => set('relacaoMF', e.target.value)}
                placeholder={relacaoCalculada != null ? `Auto: ${relacaoCalculada}%` : 'Ex: 9.14'} style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Uniformidade (%)</label>
              <input type="number" step="0.1" value={form.uniformidade} onChange={e => set('uniformidade', e.target.value)} placeholder="Ex: 82" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>CV (%)</label>
              <input type="number" step="0.1" value={form.cv} onChange={e => set('cv', e.target.value)} placeholder="Ex: 10.5" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Mortalidade (%)</label>
              <input type="number" step="0.01" value={form.mortalidade} onChange={e => set('mortalidade', e.target.value)} placeholder="Ex: 0.8" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Consumo Ração (g/ave)</label>
              <input type="number" value={form.consumoRacao} onChange={e => set('consumoRacao', e.target.value)} placeholder="Ex: 185" style={INPUT} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Data Registro</label>
              <input type="date" value={form.dataRegistro} onChange={e => set('dataRegistro', e.target.value)} style={INPUT} disabled={!canEdit} />
            </div>
          </div>

          {/* Boxes section */}
          <div className="rounded-xl p-4 mb-5" style={{ background: '#0f0f0f', border: '1px solid #222' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-white">📦 Dados por Box (Machos)</div>
              <div className="text-xs" style={{ color: '#555' }}>Peso, GAD, Uniformidade e CV por box</div>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {BOXES.map(b => (
                <button key={b} onClick={() => canEdit && toggleBox(b)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  style={{
                    background: boxesAtivos.includes(b) ? '#cc0000' : '#1a1a1a',
                    color: boxesAtivos.includes(b) ? '#fff' : '#555',
                    border: boxesAtivos.includes(b) ? '1px solid #cc0000' : '1px solid #2a2a2a',
                  }}>{b}</button>
              ))}
            </div>
            {boxesAtivos.length === 0 && (
              <div className="text-center py-3 text-xs" style={{ color: '#555' }}>Selecione os boxes para inserir dados detalhados.</div>
            )}
            {boxesAtivos.map(b => {
              const bData = boxData[b];
              const stdPeso = refSemana?.pesoMacho ?? 0;
              const deltaPct = stdPeso > 0 && bData.pesoMedio > 0 ? (((bData.pesoMedio / stdPeso) - 1) * 100).toFixed(1) : null;
              return (
                <div key={b} className="rounded-lg p-3 mb-3" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs font-extrabold" style={{ color: '#cc0000' }}>{b}</div>
                    {deltaPct !== null && (
                      <div className={`text-xs font-bold px-2 py-0.5 rounded-full ${+deltaPct >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                        {+deltaPct >= 0 ? '+' : ''}{deltaPct}% vs Padrão
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {[
                      { key: 'pesoMedio', label: '⚖️ Peso Médio (g)', color: '#ddd' },
                      { key: 'gad', label: '📈 GAD (g/dia)', color: '#fbbf24' },
                      { key: 'uniformidade', label: '📊 Uniformidade (%)', color: '#4ade80' },
                      { key: 'cv', label: '📉 CV (%)', color: '#60a5fa' },
                      { key: 'qtdAves', label: '🐓 Qtd Aves', color: '#aaa' },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold mb-1" style={{ color: field.color }}>{field.label}</label>
                        <input
                          type="number" step="0.1"
                          value={(bData as Record<string, number | undefined>)[field.key] ?? ''}
                          onChange={e => setBox(b, field.key as keyof Omit<PesoBox, 'boxId'>, e.target.value)}
                          placeholder="0" disabled={!canEdit}
                          className="w-full px-2 py-1.5 rounded-lg text-xs focus:outline-none"
                          style={{ background: '#0a0a0a', border: '1.5px solid #333', color: '#ddd' }}
                          onFocus={e => (e.target.style.borderColor = '#cc0000')}
                          onBlur={e => (e.target.style.borderColor = '#333')}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {canEdit && (
            <div className="flex gap-3 flex-wrap">
              <button onClick={handleSubmit}
                className="px-5 py-2.5 text-white text-sm font-bold rounded-xl hover:opacity-90"
                style={{ background: '#cc0000' }}>
                {editId ? '💾 Atualizar' : '💾 Salvar Registro'}
              </button>
              {editId && (
                <button onClick={() => { setForm({ ...EMPTY }); setEditId(null); setBoxesAtivos([]); }}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl"
                  style={{ background: '#2a2a2a', color: '#aaa' }}>Cancelar</button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'boxes' && (
        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <select value={filterLote} onChange={e => setFilterLote(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm focus:outline-none"
              style={{ background: '#1a1a1a', border: '1.5px solid #333', color: '#ddd' }}>
              <option value="">Todos os lotes</option>
              {lotes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
            <span className="text-xs" style={{ color: '#555' }}>Registros com dados detalhados por box</span>
          </div>

          {filtered.filter(m => m.pesosPorBox && m.pesosPorBox.length > 0).length === 0 ? (
            <div className="rounded-xl p-10 text-center" style={CARD}>
              <div className="text-3xl mb-3">📦</div>
              <div className="text-sm font-bold text-white mb-1">Nenhum dado por box registrado</div>
              <div className="text-xs" style={{ color: '#555' }}>Use o formulário "Novo Registro" e selecione os boxes ativos.</div>
            </div>
          ) : filtered.filter(m => m.pesosPorBox && m.pesosPorBox.length > 0).map(m => {
            const lote = lotes.find(l => l.id === m.loteId);
            const ref = getRef(m.semana);
            return (
              <div key={m.id} className="rounded-xl p-5 mb-4" style={CARD}>
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <span className="text-sm font-extrabold text-white">{lote?.nome}</span>
                    <span className="text-xs ml-2" style={{ color: '#666' }}>Semana {m.semana} • {m.dataRegistro}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-xs" style={{ color: '#888' }}>
                      Média Geral: <span className="font-extrabold text-white">{m.pesoMedio}g</span>
                      <span className="ml-1" style={{ color: '#555' }}>(Padrão: {ref.pesoMacho}g)</span>
                    </div>
                    <div className={`text-xs font-bold px-2 py-0.5 rounded-full ${m.pesoMedio >= ref.pesoMacho ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      {m.pesoMedio >= ref.pesoMacho ? '+' : ''}{m.pesoMedio - ref.pesoMacho}g ({(((m.pesoMedio / ref.pesoMacho) - 1) * 100).toFixed(1)}%)
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ background: '#0a0a0a' }}>
                        {['Box', 'Qtd Aves', 'Peso Médio (g)', 'Padrão (g)', 'Δ Peso (g)', '% vs Padrão', 'GAD (g/dia)', 'Uniformidade (%)', 'CV (%)'].map(h => (
                          <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                            style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {m.pesosPorBox!.map(b => {
                        const delta = b.pesoMedio > 0 ? b.pesoMedio - ref.pesoMacho : null;
                        const deltaPct = delta !== null && ref.pesoMacho > 0 ? ((delta / ref.pesoMacho) * 100).toFixed(1) : null;
                        return (
                          <tr key={b.boxId} style={{ borderBottom: '1px solid #1a1a1a' }}>
                            <td className="px-3 py-2 font-extrabold" style={{ color: '#cc0000' }}>{b.boxId}</td>
                            <td className="px-3 py-2 text-gray-400">{b.qtdAves ?? '—'}</td>
                            <td className="px-3 py-2 font-bold text-white">{b.pesoMedio > 0 ? `${b.pesoMedio}g` : '—'}</td>
                            <td className="px-3 py-2" style={{ color: '#555' }}>{ref.pesoMacho}g</td>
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
                            <td className="px-3 py-2">{b.uniformidade != null ? <span className={b.uniformidade >= 80 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{b.uniformidade}%</span> : '—'}</td>
                            <td className="px-3 py-2">{b.cv != null ? <span className={b.cv <= 11 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{b.cv}%</span> : '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'graficos' && (
        <div>
          {recordsComBox.length === 0 ? (
            <div className="rounded-xl p-10 text-center" style={CARD}>
              <div className="text-3xl mb-3">📊</div>
              <div className="text-sm font-bold text-white mb-1">Nenhum dado por box disponível</div>
              <div className="text-xs" style={{ color: '#555' }}>Registre pesos por box na aba "Novo Registro".</div>
            </div>
          ) : (
            <>
              {/* Seletor de Registro */}
              <div className="rounded-xl p-4 mb-5 flex items-center gap-4 flex-wrap" style={CARD}>
                <div className="text-xs font-bold uppercase tracking-wide" style={{ color: '#555' }}>Registro:</div>
                <select
                  value={chartRecord || (recordsComBox[0]?.id ?? '')}
                  onChange={e => setChartRecord(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm focus:outline-none flex-1"
                  style={{ background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd', maxWidth: 340 }}>
                  {recordsComBox.map(m => {
                    const l = lotes.find(x => x.id === m.loteId);
                    return (
                      <option key={m.id} value={m.id}>
                        {l?.nome ?? m.loteId} — S{m.semana} ({m.dataRegistro})
                      </option>
                    );
                  })}
                </select>
                {selectedChartRecord && (() => {
                  const ref = getRef(selectedChartRecord.semana);
                  return (
                    <div className="flex items-center gap-4 ml-auto flex-wrap">
                      <div><div className="text-xs" style={{ color: '#666' }}>Peso Médio Geral</div><div className="text-sm font-bold text-white">{selectedChartRecord.pesoMedio}g</div></div>
                      <div><div className="text-xs" style={{ color: '#666' }}>Padrão S{selectedChartRecord.semana}</div><div className="text-sm font-bold" style={{ color: '#cc0000' }}>{ref.pesoMacho}g</div></div>
                      <div><div className="text-xs" style={{ color: '#666' }}>Boxes</div><div className="text-sm font-bold text-white">{selectedChartRecord.pesosPorBox?.length ?? 0}</div></div>
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Peso por Box */}
                <div className="rounded-xl p-4" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">⚖️ Peso Médio por Box (g)</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Linha vermelha = padrão Ross 308 AP95 S{selectedChartRecord?.semana}.</p>
                  {boxChartData.length === 0 ? <div className="text-center py-6 text-xs" style={{ color: '#555' }}>Sem dados</div> : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={boxChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="box" tick={BTICK} />
                        <YAxis tick={BTICK} domain={['auto', 'auto']} />
                        <Tooltip {...BTT} formatter={(v: number) => [`${v}g`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                        {selectedChartRecord && <ReferenceLine y={getRef(selectedChartRecord.semana).pesoMacho} stroke="#cc0000" strokeDasharray="5 3" label={{ value: 'Padrão', fill: '#cc0000', fontSize: 10 }} />}
                        <Bar dataKey="peso" name="Peso (g)" radius={[4, 4, 0, 0]}>
                          {boxChartData.map((entry, i) => (
                            <Cell key={i} fill={entry.peso !== null && selectedChartRecord && entry.peso >= getRef(selectedChartRecord.semana).pesoMacho ? '#4ade80' : '#cc0000'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* GAD por Box */}
                <div className="rounded-xl p-4" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">📈 GAD por Box (g/dia)</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Linha = padrão Ross 308 AP95. Boxes sem GAD não aparecem.</p>
                  {boxChartData.filter(d => d.gad !== null).length === 0 ? (
                    <div className="text-center py-6 text-xs" style={{ color: '#555' }}>Nenhum GAD registrado para os boxes.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={boxChartData.filter(d => d.gad !== null)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="box" tick={BTICK} />
                        <YAxis tick={BTICK} />
                        <Tooltip {...BTT} formatter={(v: number) => [`${v} g/dia`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                        {selectedChartRecord && <ReferenceLine y={getRef(selectedChartRecord.semana).gadMacho} stroke="#fbbf24" strokeDasharray="5 3" label={{ value: 'Padrão', fill: '#fbbf24', fontSize: 10 }} />}
                        <Bar dataKey="gad" name="GAD (g/dia)" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Uniformidade por Box */}
                <div className="rounded-xl p-4" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">📊 Uniformidade por Box (%)</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Meta ≥ 80%. Verde = acima da meta.</p>
                  {boxChartData.filter(d => d.unif !== null).length === 0 ? (
                    <div className="text-center py-6 text-xs" style={{ color: '#555' }}>Nenhuma uniformidade registrada.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={boxChartData.filter(d => d.unif !== null)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="box" tick={BTICK} />
                        <YAxis tick={BTICK} domain={[60, 100]} unit="%" />
                        <Tooltip {...BTT} formatter={(v: number) => [`${v}%`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                        <ReferenceLine y={80} stroke="#22c55e" strokeDasharray="5 3" label={{ value: 'Meta 80%', fill: '#22c55e', fontSize: 10 }} />
                        <Bar dataKey="unif" name="Uniformidade (%)" radius={[4, 4, 0, 0]}>
                          {boxChartData.filter(d => d.unif !== null).map((entry, i) => (
                            <Cell key={i} fill={(entry.unif ?? 0) >= 80 ? '#4ade80' : '#f97316'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* CV por Box */}
                <div className="rounded-xl p-4" style={CARD}>
                  <div className="text-sm font-bold text-white mb-1">📉 CV (Coef. Variação) por Box (%)</div>
                  <p className="text-xs mb-3" style={{ color: '#555' }}>Meta ≤ 11%. Verde = dentro da meta.</p>
                  {boxChartData.filter(d => d.cv !== null).length === 0 ? (
                    <div className="text-center py-6 text-xs" style={{ color: '#555' }}>Nenhum CV registrado.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={boxChartData.filter(d => d.cv !== null)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="box" tick={BTICK} />
                        <YAxis tick={BTICK} unit="%" />
                        <Tooltip {...BTT} formatter={(v: number) => [`${v}%`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                        <ReferenceLine y={11} stroke="#cc0000" strokeDasharray="5 3" label={{ value: 'Limite 11%', fill: '#cc0000', fontSize: 10 }} />
                        <Bar dataKey="cv" name="CV (%)" radius={[4, 4, 0, 0]}>
                          {boxChartData.filter(d => d.cv !== null).map((entry, i) => (
                            <Cell key={i} fill={(entry.cv ?? 99) <= 11 ? '#4ade80' : '#f87171'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'historico' && (
        <div className="rounded-xl p-4" style={CARD}>
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <span className="text-sm font-bold text-white">Histórico de Peso — Machos</span>
            <select value={filterLote} onChange={e => setFilterLote(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-sm focus:outline-none"
              style={{ background: '#1a1a1a', border: '1.5px solid #333', color: '#ddd' }}>
              <option value="">Todos os lotes</option>
              {lotes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: '#0a0a0a' }}>
                  {['Lote', 'Semana', 'Peso (g)', 'Pad ♂', 'Δ Peso', '% vs Pad', 'GAD', 'Rel M/F', 'Pad M/F', 'Δ M/F', 'Unif', 'CV', 'Mort.', 'Boxes', 'Data', 'Ações'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                      style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={16} className="text-center py-8" style={{ color: '#555' }}>📭 Nenhum registro.</td></tr>
                ) : filtered.map(m => {
                  const lote = lotes.find(l => l.id === m.loteId);
                  const ref = getRef(m.semana);
                  const deltaPeso = m.pesoMedio - ref.pesoMacho;
                  const deltaPct = ((m.pesoMedio / ref.pesoMacho - 1) * 100).toFixed(1);
                  const mfReal = m.relacaoMF ?? (lote ? +((lote.machosInicial / lote.femeasInicial) * 100).toFixed(2) : null);
                  const deltaMF = mfReal != null ? +(mfReal - ref.relacaoMF).toFixed(2) : null;
                  return (
                    <tr key={m.id} style={{ borderBottom: '1px solid #1a1a1a' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td className="px-3 py-2 font-semibold text-white">{lote?.nome || m.loteId}</td>
                      <td className="px-3 py-2 text-gray-400">S{m.semana}</td>
                      <td className="px-3 py-2 font-bold text-white">{m.pesoMedio}g</td>
                      <td className="px-3 py-2" style={{ color: '#555' }}>{ref.pesoMacho}g</td>
                      <td className="px-3 py-2 font-bold" style={{ color: deltaPeso >= 0 ? '#4ade80' : '#f87171' }}>{deltaPeso >= 0 ? '+' : ''}{deltaPeso}g</td>
                      <td className="px-3 py-2"><span className={`font-bold text-xs px-1.5 py-0.5 rounded-full ${+deltaPct >= 0 ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>{+deltaPct >= 0 ? '+' : ''}{deltaPct}%</span></td>
                      <td className="px-3 py-2 font-bold text-gray-300">{m.gad != null ? `${m.gad}` : '—'}</td>
                      <td className="px-3 py-2 font-bold" style={{ color: '#cc0000' }}>{mfReal != null ? `${mfReal}%` : '—'}</td>
                      <td className="px-3 py-2" style={{ color: '#555' }}>{ref.relacaoMF}%</td>
                      <td className="px-3 py-2 font-bold" style={{ color: deltaMF === null ? '#666' : deltaMF >= 0 ? '#4ade80' : '#f87171' }}>{deltaMF === null ? '—' : `${deltaMF >= 0 ? '+' : ''}${deltaMF}%`}</td>
                      <td className="px-3 py-2"><span className={m.uniformidade >= 80 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{m.uniformidade}%</span></td>
                      <td className="px-3 py-2"><span className={m.cv <= 11 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{m.cv}%</span></td>
                      <td className="px-3 py-2"><span className={m.mortalidade <= 1 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>{m.mortalidade}%</span></td>
                      <td className="px-3 py-2">{m.pesosPorBox && m.pesosPorBox.length > 0 ? <span className="text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ background: '#1a0000', color: '#cc0000' }}>{m.pesosPorBox.length} boxes</span> : <span style={{ color: '#444' }}>—</span>}</td>
                      <td className="px-3 py-2" style={{ color: '#555' }}>{m.dataRegistro}</td>
                      <td className="px-3 py-2">{canEdit && (<div className="flex gap-1"><button onClick={() => handleEdit(m)} className="px-2 py-1 text-xs rounded font-semibold" style={{ background: '#2a2a2a', color: '#ddd' }}>✏️</button><button onClick={() => handleDelete(m.id)} className="px-2 py-1 text-xs rounded font-semibold" style={{ background: '#1a0000', color: '#ff6b6b' }}>🗑</button></div>)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
