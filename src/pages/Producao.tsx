import { useState } from 'react';
import { toast } from 'sonner';
import type { Lote, RegistroProducao, OvosPorGalpao } from '@/types';
import { generateId } from '@/lib/storage';

interface ProducaoProps {
  lotes: Lote[];
  producao: RegistroProducao[];
  onSave: (p: RegistroProducao[]) => void;
  canEdit: boolean;
}

const EMPTY_FORM = {
  loteId: '', semana: '', ovosColetados: '',
  femeasCapitalizadas: '', ovosIncubados: '', fertilidade: '',
  dataRegistro: new Date().toISOString().slice(0, 10),
};

const EMPTY_GALPAO: Omit<OvosPorGalpao, 'galpoId'> = {
  ovosTotal: 0, ovosTrincados: 0, ovosCama: 0,
  ovosSujosNinho: 0, ovosDuasGemas: 0,
};

// Lista padrão de galpões
const GALPOES_PADRAO = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'];

export default function Producao({ lotes, producao, onSave, canEdit }: ProducaoProps) {
  const [tab, setTab] = useState<'novo' | 'historico' | 'galpoes'>('novo');
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editId, setEditId] = useState<string | null>(null);
  const [filterLote, setFilterLote] = useState('');

  // Galpões state
  const [galpoesAtivos, setGalpoesAtivos] = useState<string[]>(['G1', 'G2', 'G3']);
  const [galpoData, setGalpoData] = useState<Record<string, Omit<OvosPorGalpao, 'galpoId'>>>(
    Object.fromEntries(GALPOES_PADRAO.map(g => [g, { ...EMPTY_GALPAO }]))
  );

  const setF = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const calcPercentual = (ovos: number, femeas: number) =>
    femeas > 0 ? +((ovos / femeas) * 100).toFixed(2) : 0;

  const handleSubmit = () => {
    if (!form.loteId || !form.semana || !form.ovosColetados) {
      toast.error('Preencha os campos obrigatórios: Lote, Semana e Ovos Coletados.');
      return;
    }
    const ovos = +form.ovosColetados;
    const femeas = +form.femeasCapitalizadas || 0;

    // Build ovosPorGalpao only for active galpões that have data
    const ovosPorGalpao: OvosPorGalpao[] = galpoesAtivos.map(g => ({
      galpoId: g,
      ...galpoData[g],
    }));

    const record: RegistroProducao = {
      id: editId || generateId(),
      loteId: form.loteId,
      semana: +form.semana,
      ovosColetados: ovos,
      femeasCapitalizadas: femeas,
      percentual: calcPercentual(ovos, femeas),
      ovosIncubados: +form.ovosIncubados || 0,
      fertilidade: +form.fertilidade || 0,
      ovosPorGalpao: ovosPorGalpao.some(g => g.ovosTotal > 0) ? ovosPorGalpao : undefined,
      dataRegistro: form.dataRegistro,
    };
    const updated = editId ? producao.map(p => p.id === editId ? record : p) : [...producao, record];
    onSave(updated);
    setForm({ ...EMPTY_FORM });
    setGalpoData(Object.fromEntries(GALPOES_PADRAO.map(g => [g, { ...EMPTY_GALPAO }])));
    setEditId(null);
    toast.success(editId ? 'Registro atualizado!' : 'Registro salvo!');
    setTab('historico');
  };

  const handleEdit = (p: RegistroProducao) => {
    setForm({
      loteId: p.loteId, semana: String(p.semana),
      ovosColetados: String(p.ovosColetados), femeasCapitalizadas: String(p.femeasCapitalizadas),
      ovosIncubados: String(p.ovosIncubados), fertilidade: String(p.fertilidade),
      dataRegistro: p.dataRegistro,
    });
    if (p.ovosPorGalpao) {
      const active = p.ovosPorGalpao.map(g => g.galpoId);
      setGalpoesAtivos(active);
      const gd = Object.fromEntries(GALPOES_PADRAO.map(g => [g, { ...EMPTY_GALPAO }]));
      p.ovosPorGalpao.forEach(g => { gd[g.galpoId] = { ovosTotal: g.ovosTotal, ovosTrincados: g.ovosTrincados, ovosCama: g.ovosCama, ovosSujosNinho: g.ovosSujosNinho, ovosDuasGemas: g.ovosDuasGemas }; });
      setGalpoData(gd);
    }
    setEditId(p.id);
    setTab('novo');
  };

  const handleDelete = (id: string) => {
    if (!confirm('Confirmar exclusão?')) return;
    onSave(producao.filter(p => p.id !== id));
    toast.success('Registro excluído.');
  };

  const setGalpao = (galpoId: string, field: keyof typeof EMPTY_GALPAO, value: string) => {
    setGalpoData(prev => ({
      ...prev,
      [galpoId]: { ...prev[galpoId], [field]: +value || 0 },
    }));
  };

  const toggleGalpao = (g: string) => {
    setGalpoesAtivos(prev =>
      prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g].sort()
    );
  };

  const filtered = producao.filter(p => !filterLote || p.loteId === filterLote).sort((a, b) => b.semana - a.semana);
  const prevPerc = form.ovosColetados && form.femeasCapitalizadas
    ? calcPercentual(+form.ovosColetados, +form.femeasCapitalizadas) : null;

  const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
  const INPUT_STYLE = {
    background: '#0f0f0f', border: '1.5px solid #333',
    color: '#ddd', padding: '8px 12px', borderRadius: 8,
    fontSize: 13, width: '100%',
  };

  const tabBtn = (key: string, label: string) => (
    <button
      onClick={() => setTab(key as typeof tab)}
      className="px-4 py-2.5 text-sm font-medium transition-colors"
      style={{
        color: tab === key ? '#cc0000' : '#555',
        borderBottom: tab === key ? '2px solid #cc0000' : '2px solid transparent',
        marginBottom: '-2px', background: 'transparent', border: 'none',
        borderBottomWidth: '2px', borderBottomStyle: 'solid',
        borderBottomColor: tab === key ? '#cc0000' : 'transparent',
        fontWeight: tab === key ? 700 : 500,
      }}
    >
      {label}
    </button>
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-5" style={{ borderBottom: '2px solid #2a2a2a' }}>
        {tabBtn('novo', editId ? '✏️ Editar Registro' : '➕ Novo Registro')}
        {tabBtn('galpoes', '🏗 Dados por Galpão')}
        {tabBtn('historico', '📋 Histórico')}
      </div>

      {/* ── Novo/Editar ── */}
      {tab === 'novo' && (
        <div className="rounded-xl p-6" style={CARD}>
          <div className="text-sm font-bold mb-4 text-white">{editId ? '✏️ Editando Registro' : '🥚 Novo Registro de Produção'}</div>
          {!canEdit && (
            <div className="rounded-xl px-4 py-3 text-sm font-semibold mb-4"
              style={{ background: 'rgba(204,0,0,0.1)', border: '1px solid rgba(204,0,0,0.3)', color: '#ff8888' }}>
              ⚠️ Seu perfil não tem permissão para criar registros.
            </div>
          )}
          {prevPerc !== null && (
            <div className="mb-4 rounded-xl px-4 py-3 text-sm font-bold"
              style={{ background: 'rgba(204,0,0,0.08)', border: '1px solid rgba(204,0,0,0.2)', color: '#ff8888' }}>
              📊 % Produção calculado: <span className="text-xl text-white">{prevPerc}%</span>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Lote *</label>
              <select value={form.loteId} onChange={e => setF('loteId', e.target.value)}
                style={{ ...INPUT_STYLE }} disabled={!canEdit}>
                <option value="">Selecione…</option>
                {lotes.map(l => <option key={l.id} value={l.id}>{l.nome} — {l.galpoId}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Semana *</label>
              <input type="number" value={form.semana} onChange={e => setF('semana', e.target.value)}
                placeholder="Ex: 24" style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Ovos Coletados *</label>
              <input type="number" value={form.ovosColetados} onChange={e => setF('ovosColetados', e.target.value)}
                placeholder="Ex: 3850" style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Fêmeas Capitalizadas</label>
              <input type="number" value={form.femeasCapitalizadas} onChange={e => setF('femeasCapitalizadas', e.target.value)}
                placeholder="Ex: 4450" style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Ovos Incubados</label>
              <input type="number" value={form.ovosIncubados} onChange={e => setF('ovosIncubados', e.target.value)}
                placeholder="Ex: 3700" style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Fertilidade (%)</label>
              <input type="number" step="0.1" value={form.fertilidade} onChange={e => setF('fertilidade', e.target.value)}
                placeholder="Ex: 96.1" style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Data Registro</label>
              <input type="date" value={form.dataRegistro} onChange={e => setF('dataRegistro', e.target.value)}
                style={{ ...INPUT_STYLE }} disabled={!canEdit} />
            </div>
          </div>

          {/* Galpões section dentro do form */}
          <div className="rounded-xl p-4 mb-5" style={{ background: '#0f0f0f', border: '1px solid #222' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-white">🏗 Classificação de Ovos por Galpão</div>
              <div className="text-xs" style={{ color: '#555' }}>Selecione os galpões com produção</div>
            </div>

            {/* Toggle galpões */}
            <div className="flex flex-wrap gap-2 mb-4">
              {GALPOES_PADRAO.map(g => (
                <button
                  key={g}
                  onClick={() => canEdit && toggleGalpao(g)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  style={{
                    background: galpoesAtivos.includes(g) ? '#cc0000' : '#1a1a1a',
                    color: galpoesAtivos.includes(g) ? '#fff' : '#555',
                    border: galpoesAtivos.includes(g) ? '1px solid #cc0000' : '1px solid #2a2a2a',
                  }}
                >
                  {g}
                </button>
              ))}
            </div>

            {galpoesAtivos.length === 0 && (
              <div className="text-center py-4 text-xs" style={{ color: '#555' }}>Nenhum galpão selecionado.</div>
            )}

            {galpoesAtivos.map(g => (
              <div key={g} className="rounded-lg p-3 mb-3" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
                <div className="text-xs font-extrabold mb-3" style={{ color: '#cc0000' }}>Galpão {g}</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    { key: 'ovosTotal', label: 'Total Ovos', color: '#ddd' },
                    { key: 'ovosTrincados', label: '🥚 Trincados', color: '#f59e0b' },
                    { key: 'ovosCama', label: '🪹 Cama', color: '#8b5cf6' },
                    { key: 'ovosSujosNinho', label: '🏚 Sujos Ninho', color: '#f97316' },
                    { key: 'ovosDuasGemas', label: '🥚🥚 2 Gemas', color: '#06b6d4' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold mb-1" style={{ color: field.color }}>{field.label}</label>
                      <input
                        type="number"
                        value={(galpoData[g] as Record<string, number>)[field.key] || ''}
                        onChange={e => setGalpao(g, field.key as keyof typeof EMPTY_GALPAO, e.target.value)}
                        placeholder="0"
                        disabled={!canEdit}
                        className="w-full px-2 py-1.5 rounded-lg text-xs focus:outline-none"
                        style={{ background: '#0a0a0a', border: '1.5px solid #333', color: '#ddd' }}
                        onFocus={e => (e.target.style.borderColor = '#cc0000')}
                        onBlur={e => (e.target.style.borderColor = '#333')}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {canEdit && (
            <div className="flex gap-3 flex-wrap">
              <button onClick={handleSubmit}
                className="px-5 py-2.5 text-white text-sm font-bold rounded-xl hover:opacity-90"
                style={{ background: '#cc0000' }}>
                {editId ? '💾 Atualizar' : '💾 Salvar Registro'}
              </button>
              {editId && (
                <button onClick={() => { setForm({ ...EMPTY_FORM }); setEditId(null); }}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl"
                  style={{ background: '#2a2a2a', color: '#aaa' }}>
                  Cancelar
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Dados por Galpão ── */}
      {tab === 'galpoes' && (
        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <select value={filterLote} onChange={e => setFilterLote(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm focus:outline-none"
              style={{ background: '#1a1a1a', border: '1.5px solid #333', color: '#ddd' }}>
              <option value="">Todos os lotes</option>
              {lotes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
            <span className="text-xs" style={{ color: '#555' }}>Classificação de ovos por galpão registrada</span>
          </div>

          {filtered.filter(p => p.ovosPorGalpao && p.ovosPorGalpao.length > 0).length === 0 ? (
            <div className="rounded-xl p-10 text-center" style={CARD}>
              <div className="text-3xl mb-3">🏗</div>
              <div className="text-sm font-bold text-white mb-1">Nenhum dado por galpão</div>
              <div className="text-xs" style={{ color: '#555' }}>Registre a produção com dados por galpão usando o formulário "Novo Registro".</div>
            </div>
          ) : filtered.filter(p => p.ovosPorGalpao && p.ovosPorGalpao.length > 0).map(p => {
            const lote = lotes.find(l => l.id === p.loteId);
            return (
              <div key={p.id} className="rounded-xl p-5 mb-4" style={CARD}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-sm font-extrabold text-white">{lote?.nome}</span>
                    <span className="text-xs ml-2" style={{ color: '#666' }}>Semana {p.semana} • {p.dataRegistro}</span>
                  </div>
                  <div className="text-sm font-bold" style={{ color: p.percentual >= 80 ? '#4ade80' : p.percentual >= 60 ? '#fbbf24' : '#f87171' }}>
                    {p.percentual.toFixed(1)}% produção
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ background: '#0a0a0a' }}>
                        {['Galpão', 'Total Ovos', '🥚 Trincados', '🪹 Cama', '🏚 Sujos Ninho', '🥚🥚 2 Gemas', '% Descarte'].map(h => (
                          <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                            style={{ color: '#555', borderBottom: '1px solid #222' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {p.ovosPorGalpao!.map(g => {
                        const descarte = g.ovosTotal > 0
                          ? (((g.ovosTrincados + g.ovosCama + g.ovosSujosNinho + g.ovosDuasGemas) / g.ovosTotal) * 100).toFixed(1)
                          : '0.0';
                        return (
                          <tr key={g.galpoId} style={{ borderBottom: '1px solid #1a1a1a' }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                            <td className="px-3 py-2 font-extrabold" style={{ color: '#cc0000' }}>{g.galpoId}</td>
                            <td className="px-3 py-2 font-bold text-white">{g.ovosTotal.toLocaleString('pt-BR')}</td>
                            <td className="px-3 py-2" style={{ color: '#fbbf24' }}>{g.ovosTrincados}</td>
                            <td className="px-3 py-2" style={{ color: '#a78bfa' }}>{g.ovosCama}</td>
                            <td className="px-3 py-2" style={{ color: '#fb923c' }}>{g.ovosSujosNinho}</td>
                            <td className="px-3 py-2" style={{ color: '#22d3ee' }}>{g.ovosDuasGemas}</td>
                            <td className="px-3 py-2">
                              <span className="font-bold" style={{ color: +descarte > 5 ? '#f87171' : '#4ade80' }}>
                                {descarte}%
                              </span>
                            </td>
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

      {/* ── Histórico ── */}
      {tab === 'historico' && (
        <div className="rounded-xl p-4" style={CARD}>
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <span className="text-sm font-bold text-white">Histórico de Produção</span>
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
                  {['Lote', 'Galpão', 'Semana', 'Ovos Colet.', 'Fêmeas Cap.', '% Produção', 'Ovos Incub.', 'Fertilidade', 'Data', 'Ações'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                      style={{ color: '#555', borderBottom: '1px solid #222' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={10} className="text-center py-8" style={{ color: '#555' }}>📭 Nenhum registro.</td></tr>
                ) : filtered.map(p => {
                  const lote = lotes.find(l => l.id === p.loteId);
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid #1a1a1a' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td className="px-3 py-2 font-semibold text-white">{lote?.nome || p.loteId}</td>
                      <td className="px-3 py-2 font-bold" style={{ color: '#cc0000' }}>{lote?.galpoId || '—'}</td>
                      <td className="px-3 py-2 text-gray-400">S{p.semana}</td>
                      <td className="px-3 py-2 font-bold text-white">{p.ovosColetados.toLocaleString('pt-BR')}</td>
                      <td className="px-3 py-2 text-gray-400">{p.femeasCapitalizadas.toLocaleString('pt-BR')}</td>
                      <td className="px-3 py-2">
                        <span className={`font-bold ${p.percentual >= 80 ? 'text-green-400' : p.percentual >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {p.percentual.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-400">{p.ovosIncubados.toLocaleString('pt-BR')}</td>
                      <td className="px-3 py-2">
                        <span className={p.fertilidade >= 95 ? 'text-green-400 font-bold' : 'text-yellow-400 font-bold'}>{p.fertilidade}%</span>
                      </td>
                      <td className="px-3 py-2" style={{ color: '#555' }}>{p.dataRegistro}</td>
                      <td className="px-3 py-2">
                        {canEdit && (
                          <div className="flex gap-1">
                            <button onClick={() => handleEdit(p)} className="px-2 py-1 text-xs rounded font-semibold"
                              style={{ background: '#2a2a2a', color: '#ddd' }}>✏️</button>
                            <button onClick={() => handleDelete(p.id)} className="px-2 py-1 text-xs rounded font-semibold"
                              style={{ background: '#1a0000', color: '#ff6b6b' }}>🗑</button>
                          </div>
                        )}
                      </td>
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
