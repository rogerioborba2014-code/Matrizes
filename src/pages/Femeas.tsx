import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import type { Lote, RegistroPesoFemea, PadraoRow } from '@/types';
import { generateId } from '@/lib/storage';

interface FemeasProps {
  lotes: Lote[];
  femeas: RegistroPesoFemea[];
  onSave: (f: RegistroPesoFemea[]) => void;
  canEdit: boolean;
  padrao: PadraoRow[];
}

const EMPTY = {
  loteId: '', aviario: '', semana: '', pesoMedio: '', uniformidade: '',
  cv: '', mortalidade: '', consumoRacao: '', gad: '',
  dataRegistro: new Date().toISOString().slice(0, 10),
};

export default function Femeas({ lotes, femeas, onSave, canEdit, padrao }: FemeasProps) {
  const getRef = (semana: number) => padrao.reduce((p, c) => Math.abs(c.semana - semana) < Math.abs(p.semana - semana) ? c : p, padrao[0]);
  const [tab, setTab] = useState<'novo' | 'historico'>('novo');
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [filterLote, setFilterLote] = useState('');

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Padrão Ross 308 AP para a semana selecionada
  const refSemana = useMemo(() => {
    if (!form.semana) return null;
    return getRef(+form.semana);
  }, [form.semana, padrao]);

  // Auto-fill aviário when lote changes
  const prevLoteId = useMemo(() => form.loteId, [form.loteId]);
  useMemo(() => {
    if (form.loteId) {
      const l = lotes.find(x => x.id === form.loteId);
      if (l?.aviario) setForm(f => ({ ...f, aviario: l.aviario ?? '' }));
    }
  }, [form.loteId]);

  const handleSubmit = () => {
    if (!form.loteId || !form.semana || !form.pesoMedio) {
      toast.error('Preencha os campos obrigatórios: Lote, Semana e Peso Médio.');
      return;
    }
    const record: RegistroPesoFemea = {
      id: editId || generateId(),
      loteId: form.loteId,
      aviario: form.aviario || undefined,
      semana: +form.semana,
      pesoMedio: +form.pesoMedio,
      uniformidade: +form.uniformidade || 0,
      cv: +form.cv || 0,
      mortalidade: +form.mortalidade || 0,
      consumoRacao: +form.consumoRacao || 0,
      gad: form.gad ? +form.gad : undefined,
      dataRegistro: form.dataRegistro,
    };
    const updated = editId
      ? femeas.map(f => f.id === editId ? record : f)
      : [...femeas, record];
    onSave(updated);
    setForm({ ...EMPTY });
    setEditId(null);
    toast.success(editId ? 'Registro atualizado!' : 'Registro salvo com sucesso!');
    setTab('historico');
  };

  const handleEdit = (f: RegistroPesoFemea) => {
    setForm({
      loteId: f.loteId, aviario: f.aviario || '', semana: String(f.semana), pesoMedio: String(f.pesoMedio),
      uniformidade: String(f.uniformidade), cv: String(f.cv), mortalidade: String(f.mortalidade),
      consumoRacao: String(f.consumoRacao), gad: f.gad != null ? String(f.gad) : '',
      dataRegistro: f.dataRegistro,
    });
    setEditId(f.id);
    setTab('novo');
  };

  const handleDelete = (id: string) => {
    if (!confirm('Confirmar exclusão deste registro?')) return;
    onSave(femeas.filter(f => f.id !== id));
    toast.success('Registro excluído.');
  };

  const filtered = femeas
    .filter(f => !filterLote || f.loteId === filterLote)
    .sort((a, b) => b.semana - a.semana);

  const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
  const INPUT = {
    background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd',
    padding: '8px 12px', borderRadius: 8, fontSize: 13, width: '100%',
  };

  const tabBtn = (key: string, label: string) => (
    <button
      onClick={() => setTab(key as typeof tab)}
      className="px-4 py-2.5 text-sm font-medium transition-colors"
      style={{
        color: tab === key ? '#cc0000' : '#555',
        borderBottom: tab === key ? '2px solid #cc0000' : '2px solid transparent',
        marginBottom: '-2px', background: 'transparent',
        border: 'none', borderBottomWidth: '2px', borderBottomStyle: 'solid',
        borderBottomColor: tab === key ? '#cc0000' : 'transparent',
        fontWeight: tab === key ? 700 : 500,
      }}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex gap-1 mb-5" style={{ borderBottom: '2px solid #2a2a2a' }}>
        {tabBtn('novo', editId ? '✏️ Editar Registro' : '➕ Novo Registro')}
        {tabBtn('historico', '📋 Histórico')}
      </div>

      {tab === 'novo' ? (
        <div className="rounded-xl p-6" style={CARD}>
              <div className="text-sm font-bold mb-4 text-white">{editId ? '✏️ Editando Registro' : '➕ Novo Registro de Peso — Fêmeas'}</div>
          {!canEdit && (
            <div className="rounded-xl px-4 py-3 text-sm font-semibold mb-4"
              style={{ background: 'rgba(204,0,0,0.1)', border: '1px solid rgba(204,0,0,0.3)', color: '#ff8888' }}>
              ⚠️ Seu perfil não tem permissão para criar registros.
            </div>
          )}



          {/* Padrão Ross para a semana */}
          {refSemana && (
            <div className="rounded-xl px-4 py-3 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3"
              style={{ background: '#0f0f0f', border: '1px solid #1a1a1a' }}>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: '#555' }}>Padrão Ross 308 AP95 — S{refSemana.semana}</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: '#888' }}>Peso ♀ Padrão</div>
                <div className="text-sm font-extrabold" style={{ color: '#cc0000' }}>{refSemana.pesoFemea}g</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: '#888' }}>% Produção Padrão</div>
                <div className="text-sm font-extrabold" style={{ color: '#cc0000' }}>{refSemana.producao}%</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: '#888' }}>Uniformidade Padrão</div>
                <div className="text-sm font-extrabold" style={{ color: '#cc0000' }}>{refSemana.uniformidade}%</div>
              </div>
              {form.pesoMedio && (
                <div className="col-span-2 sm:col-span-4">
                  <div className="text-xs" style={{ color: '#888' }}>Desvio vs Padrão</div>
                  <div className={`text-sm font-extrabold ${+form.pesoMedio >= refSemana.pesoFemea ? 'text-green-400' : 'text-red-400'}`}>
                    {+form.pesoMedio >= refSemana.pesoFemea ? '+' : ''}{+form.pesoMedio - refSemana.pesoFemea}g
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Lote *</label>
              <select value={form.loteId} onChange={e => set('loteId', e.target.value)}
                style={{ ...INPUT }} disabled={!canEdit}>
                <option value="">Selecione…</option>
                {lotes.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Aviário</label>
              <input type="text" value={form.aviario} onChange={e => set('aviario', e.target.value)}
                placeholder="Ex: Aviário 1" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Semana *</label>
              <input type="number" value={form.semana} onChange={e => set('semana', e.target.value)}
                placeholder="Ex: 24" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Peso Médio (g) *</label>
              <input type="number" value={form.pesoMedio} onChange={e => set('pesoMedio', e.target.value)}
                placeholder="Ex: 2850" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1 flex items-center gap-1" style={{ color: '#888' }}>
                GAD <span className="normal-case font-normal" style={{ color: '#555' }}>(g/dia — manual)</span>
              </label>
              <input type="number" step="0.1" value={form.gad} onChange={e => set('gad', e.target.value)}
                placeholder="Ex: 12.5" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Uniformidade (%)</label>
              <input type="number" step="0.1" value={form.uniformidade} onChange={e => set('uniformidade', e.target.value)}
                placeholder="Ex: 88" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>CV (%)</label>
              <input type="number" step="0.1" value={form.cv} onChange={e => set('cv', e.target.value)}
                placeholder="Ex: 8.2" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Mortalidade (%)</label>
              <input type="number" step="0.01" value={form.mortalidade} onChange={e => set('mortalidade', e.target.value)}
                placeholder="Ex: 0.4" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Consumo Ração (g/ave)</label>
              <input type="number" value={form.consumoRacao} onChange={e => set('consumoRacao', e.target.value)}
                placeholder="Ex: 145" style={{ ...INPUT }} disabled={!canEdit} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Data Registro</label>
              <input type="date" value={form.dataRegistro} onChange={e => set('dataRegistro', e.target.value)}
                style={{ ...INPUT }} disabled={!canEdit} />
            </div>
          </div>
          {canEdit && (
            <div className="flex gap-3 mt-5 flex-wrap">
              <button onClick={handleSubmit}
                className="px-5 py-2.5 text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity"
                style={{ background: '#cc0000' }}>
                {editId ? '💾 Atualizar' : '💾 Salvar Registro'}
              </button>
              {editId && (
                <button onClick={() => { setForm({ ...EMPTY }); setEditId(null); }}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl"
                  style={{ background: '#2a2a2a', color: '#aaa' }}>
                  Cancelar
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl p-4" style={CARD}>
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <span className="text-sm font-bold text-white">Histórico de Peso — Fêmeas</span>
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
                  {['Lote', 'Semana', 'Peso (g)', 'Padrão R308', 'Δ vs Padrão', 'GAD (g/dia)', 'Unif (%)', 'CV (%)', 'Mort. (%)', 'Ração', 'Data', 'Ações'].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold uppercase tracking-wide"
                      style={{ color: '#555', borderBottom: '1px solid #222', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={12} className="text-center py-8" style={{ color: '#555' }}>📭 Nenhum registro encontrado.</td></tr>
                ) : filtered.map(f => {
                  const lote = lotes.find(l => l.id === f.loteId);
                  const ref = getRef(f.semana);
                  const delta = f.pesoMedio - ref.pesoFemea;
                  return (
                    <tr key={f.id} style={{ borderBottom: '1px solid #1a1a1a' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#1a1a1a')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      <td className="px-3 py-2 font-semibold text-white">{lote?.nome || f.loteId}{f.aviario && <span className="ml-1 text-xs" style={{ color: '#cc0000' }}>({f.aviario})</span>}</td>
                      <td className="px-3 py-2 text-gray-400">S{f.semana}</td>
                      <td className="px-3 py-2 font-bold text-white">{f.pesoMedio}g</td>
                      <td className="px-3 py-2 text-gray-500">{ref.pesoFemea}g</td>
                      <td className="px-3 py-2 font-bold" style={{ color: delta >= 0 ? '#4ade80' : '#f87171' }}>
                        {delta >= 0 ? '+' : ''}{delta}g
                      </td>
                      <td className="px-3 py-2 font-bold" style={{ color: '#cc0000' }}>
                        {f.gad != null ? `${f.gad}` : '—'}
                      </td>
                      <td className="px-3 py-2">
                        <span className={f.uniformidade >= 85 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{f.uniformidade}%</span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={f.cv <= 9 ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>{f.cv}%</span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={f.mortalidade <= 0.5 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>{f.mortalidade}%</span>
                      </td>
                      <td className="px-3 py-2 text-gray-400">{f.consumoRacao}g</td>
                      <td className="px-3 py-2" style={{ color: '#555' }}>{f.dataRegistro}</td>
                      <td className="px-3 py-2">
                        {canEdit && (
                          <div className="flex gap-1">
                            <button onClick={() => handleEdit(f)} className="px-2 py-1 text-xs rounded font-semibold"
                              style={{ background: '#2a2a2a', color: '#ddd' }}>✏️</button>
                            <button onClick={() => handleDelete(f.id)} className="px-2 py-1 text-xs rounded font-semibold"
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
