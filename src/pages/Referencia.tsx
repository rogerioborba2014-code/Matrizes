import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { PadraoRow } from '@/types';
import { REFERENCIA_ROSS308AP } from '@/constants';

interface ReferenciaProps {
  padrao: PadraoRow[];
  onSavePadrao: (p: PadraoRow[]) => void;
  canEdit: boolean;
}

const COLS: { key: keyof PadraoRow; label: string; unit?: string; color?: string }[] = [
  { key: 'pesoFemea',      label: 'Peso ♀ (g)',        color: '#cc0000' },
  { key: 'pesoMacho',      label: 'Peso ♂ (g)',        color: '#aaa' },
  { key: 'gadFemea',       label: 'GAD ♀',             unit: 'g/dia' },
  { key: 'gadMacho',       label: 'GAD ♂',             unit: 'g/dia' },
  { key: 'ganhoSemFemea',  label: 'Gan. Sem ♀ (g)' },
  { key: 'ganhoSemMacho',  label: 'Gan. Sem ♂ (g)' },
  { key: 'producao',       label: '% Prod. Semanal',   unit: '%',  color: '#e53935' },
  { key: 'producaoAlojada',label: '% Prod. Alojada',   unit: '%' },
  { key: 'pesoOvo',        label: 'Peso Ovo (g)' },
  { key: 'relacaoMF',      label: 'Rel M/F (%)',       color: '#cc0000' },
  { key: 'uniformidade',   label: 'Uniformidade (%)',  unit: '%' },
  { key: 'stdViabilidade', label: 'STD Viab. (%)' },
];

const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
const TICK = { fontSize: 11, fill: '#666' };
const TT = { contentStyle: { background: '#1a1a1a', border: '1px solid #333', borderRadius: 8 }, labelStyle: { color: '#aaa' } };

export default function Referencia({ padrao, onSavePadrao, canEdit }: ReferenciaProps) {
  const [tab, setTab] = useState<'tabela' | 'graficos'>('tabela');
  const [editCell, setEditCell] = useState<{ row: number; col: keyof PadraoRow } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [draft, setDraft] = useState<PadraoRow[]>(() => padrao.map(r => ({ ...r })));
  const [hasChanges, setHasChanges] = useState(false);

  const startEdit = (rowIdx: number, col: keyof PadraoRow) => {
    if (!canEdit || col === 'semana') return;
    setEditCell({ row: rowIdx, col });
    setEditValue(String(draft[rowIdx][col]));
  };

  const commitEdit = () => {
    if (!editCell) return;
    const val = parseFloat(editValue);
    if (isNaN(val)) { setEditCell(null); return; }
    const newDraft = draft.map((r, i) =>
      i === editCell.row ? { ...r, [editCell.col]: val } : r
    );
    setDraft(newDraft);
    setHasChanges(true);
    setEditCell(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') setEditCell(null);
  };

  const handleSave = () => {
    onSavePadrao(draft);
    setHasChanges(false);
    toast.success('Padrão Ross 308 AP95 salvo com sucesso!');
  };

  const handleReset = () => {
    if (!confirm('Restaurar todos os valores ao padrão original Aviagen?')) return;
    const original = (REFERENCIA_ROSS308AP as PadraoRow[]).map(r => ({ ...r }));
    setDraft(original);
    onSavePadrao(original);
    setHasChanges(false);
    toast.success('Padrão restaurado ao original Aviagen Ross 308 AP95.');
  };

  const addRow = () => {
    const lastRow = draft[draft.length - 1];
    const newRow: PadraoRow = {
      semana: lastRow.semana + 1,
      pesoFemea: lastRow.pesoFemea,
      pesoMacho: lastRow.pesoMacho,
      gadFemea: lastRow.gadFemea,
      gadMacho: lastRow.gadMacho,
      ganhoSemFemea: lastRow.ganhoSemFemea,
      ganhoSemMacho: lastRow.ganhoSemMacho,
      producao: Math.max(0, lastRow.producao - 1.5),
      producaoAlojada: Math.max(0, lastRow.producaoAlojada - 1.5),
      pesoOvo: lastRow.pesoOvo,
      relacaoMF: Math.max(6.5, lastRow.relacaoMF - 0.03),
      uniformidade: lastRow.uniformidade,
      stdViabilidade: Math.max(88, lastRow.stdViabilidade - 0.1),
    };
    setDraft([...draft, newRow]);
    setHasChanges(true);
    toast.success(`Semana ${newRow.semana} adicionada.`);
  };

  const removeRow = (idx: number) => {
    if (draft.length <= 1) { toast.error('Não é possível remover a única semana.'); return; }
    setDraft(draft.filter((_, i) => i !== idx));
    setHasChanges(true);
  };

  const chartPeso = useMemo(() => draft.map(r => ({
    semana: `S${r.semana}`, femea: r.pesoFemea, macho: r.pesoMacho,
  })), [draft]);

  const chartProd = useMemo(() => draft.map(r => ({
    semana: `S${r.semana}`, prod: r.producao, alojada: r.producaoAlojada,
  })), [draft]);

  const chartMF = useMemo(() => draft.map(r => ({
    semana: `S${r.semana}`, relMF: r.relacaoMF, unif: r.uniformidade,
  })), [draft]);

  const tabBtn = (key: string, label: string) => (
    <button key={key} onClick={() => setTab(key as typeof tab)}
      className="px-5 py-2.5 text-sm font-bold transition-colors"
      style={{
        color: tab === key ? '#cc0000' : '#555', background: 'transparent', border: 'none',
        borderBottomWidth: '2px', borderBottomStyle: 'solid',
        borderBottomColor: tab === key ? '#cc0000' : 'transparent', marginBottom: '-2px',
      }}>{label}</button>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-base font-extrabold text-white">Padrão Ross 308 AP95</h2>
          <p className="text-xs mt-0.5" style={{ color: '#555' }}>
            Clique em qualquer valor para editar manualmente · {draft.length} semanas configuradas
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {hasChanges && (
            <span className="text-xs font-bold px-2 py-1 rounded-lg"
              style={{ background: '#1a0a00', color: '#f97316', border: '1px solid #7c2d12' }}>
              ⚠ Alterações não salvas
            </span>
          )}
          {canEdit && (
            <>
              <button onClick={addRow}
                className="px-3 py-2 text-sm font-bold rounded-xl"
                style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}>
                + Semana
              </button>
              <button onClick={handleReset}
                className="px-3 py-2 text-sm font-bold rounded-xl hover:opacity-80"
                style={{ background: '#1a0000', color: '#ff6b6b', border: '1px solid #330000' }}>
                ↺ Restaurar Original
              </button>
              <button onClick={handleSave} disabled={!hasChanges}
                className="px-4 py-2 text-sm font-bold rounded-xl transition-opacity"
                style={{
                  background: hasChanges ? '#cc0000' : '#2a2a2a',
                  color: hasChanges ? '#fff' : '#555',
                  opacity: hasChanges ? 1 : 0.6,
                }}>
                💾 Salvar Alterações
              </button>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="rounded-xl px-4 py-3 mb-5 text-xs flex items-start gap-3"
        style={{ background: '#0f0f0f', border: '1px solid #1a1a1a' }}>
        <span style={{ color: '#cc0000', fontSize: 16 }}>ℹ</span>
        <div style={{ color: '#666' }}>
          <strong className="text-white">Padrão editável:</strong> Todos os valores desta tabela são utilizados em tempo real nos
          Indicadores, Dashboard, Gráficos, Benchmark e Relatório Gerencial.
          {!canEdit && <span className="ml-2 text-orange-400 font-bold">Somente Admin/Técnico pode editar.</span>}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-5" style={{ borderBottom: '2px solid #2a2a2a' }}>
        {tabBtn('tabela', '📋 Tabela Editável')}
        {tabBtn('graficos', '📈 Gráficos')}
      </div>

      {tab === 'graficos' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl p-4" style={CARD}>
              <div className="text-sm font-bold text-white mb-3">Curva de Peso — Fêmeas & Machos (g)</div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartPeso}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="semana" tick={TICK} interval={3} />
                  <YAxis tick={TICK} domain={['auto', 'auto']} />
                  <Tooltip {...TT} formatter={(v: number) => [`${v}g`, '']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                  <Line type="monotone" dataKey="femea" stroke="#cc0000" strokeWidth={2.5} dot={false} name="Fêmeas (g)" />
                  <Line type="monotone" dataKey="macho" stroke="#aaa" strokeWidth={2} dot={false} name="Machos (g)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl p-4" style={CARD}>
              <div className="text-sm font-bold text-white mb-3">Curva de Produção (%)</div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartProd}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="semana" tick={TICK} interval={3} />
                  <YAxis tick={TICK} domain={[0, 100]} unit="%" />
                  <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(1)}%`, '']} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                  <Line type="monotone" dataKey="prod" stroke="#cc0000" strokeWidth={2.5} dot={false} name="% Prod. Semanal" />
                  <Line type="monotone" dataKey="alojada" stroke="#ff6666" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="% Prod. Alojada" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl p-4" style={CARD}>
            <div className="text-sm font-bold text-white mb-3">Relação M/F (%) e Uniformidade (%)</div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartMF}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="semana" tick={TICK} interval={3} />
                <YAxis tick={TICK} />
                <Tooltip {...TT} formatter={(v: number) => [`${Number(v).toFixed(2)}%`, '']} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#888' }} />
                <Line type="monotone" dataKey="relMF" stroke="#cc0000" strokeWidth={2} dot={false} name="Rel M/F (%)" />
                <Line type="monotone" dataKey="unif" stroke="#aaa" strokeWidth={1.5} strokeDasharray="5 3" dot={false} name="Uniformidade (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'tabela' && (
        <div className="rounded-xl p-4" style={CARD}>
          {canEdit && (
            <div className="rounded-lg px-3 py-2 mb-3 text-xs flex items-center gap-2"
              style={{ background: '#0f0f0f', border: '1px solid #222', color: '#555' }}>
              <span style={{ color: '#cc0000' }}>✏️</span>
              <span>Clique em qualquer célula para editar o valor. Pressione <kbd className="px-1 py-0.5 rounded text-xs" style={{ background: '#1a1a1a', color: '#aaa' }}>Enter</kbd> para confirmar ou <kbd className="px-1 py-0.5 rounded text-xs" style={{ background: '#1a1a1a', color: '#aaa' }}>Esc</kbd> para cancelar.</span>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr style={{ background: '#0a0a0a' }}>
                  <th className="px-3 py-2.5 text-left font-bold uppercase tracking-wide sticky left-0 z-10"
                    style={{ color: '#cc0000', borderBottom: '2px solid #2a2a2a', background: '#0a0a0a', minWidth: 70 }}>
                    Semana
                  </th>
                  {COLS.map(c => (
                    <th key={c.key} className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide"
                      style={{ color: c.color || '#555', borderBottom: '2px solid #2a2a2a', whiteSpace: 'nowrap', minWidth: 110 }}>
                      {c.label}
                    </th>
                  ))}
                  {canEdit && (
                    <th className="px-3 py-2.5 text-center font-semibold uppercase tracking-wide"
                      style={{ color: '#555', borderBottom: '2px solid #2a2a2a', minWidth: 60 }}>
                      Ações
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {draft.map((row, rowIdx) => (
                  <tr key={rowIdx}
                    style={{ borderBottom: '1px solid #1a1a1a' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#111')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    {/* Semana (não editável) */}
                    <td className="px-3 py-2 font-extrabold sticky left-0 z-10"
                      style={{ color: '#cc0000', background: '#161616' }}>
                      S{row.semana}
                    </td>
                    {/* Colunas editáveis */}
                    {COLS.map(col => {
                      const isEditing = editCell?.row === rowIdx && editCell?.col === col.key;
                      const val = row[col.key];
                      return (
                        <td key={col.key} className="px-2 py-1.5"
                          style={{ cursor: canEdit ? 'text' : 'default' }}>
                          {isEditing ? (
                            <input
                              autoFocus
                              type="number"
                              step="0.01"
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              onBlur={commitEdit}
                              onKeyDown={handleKeyDown}
                              className="w-full px-2 py-1 rounded text-xs text-white focus:outline-none"
                              style={{
                                background: '#0a0a0a', border: '2px solid #cc0000',
                                color: '#fff', minWidth: 80,
                              }}
                            />
                          ) : (
                            <span
                              onClick={() => startEdit(rowIdx, col.key)}
                              className="block px-2 py-1 rounded transition-colors"
                              style={{
                                color: col.color || '#ccc',
                                fontWeight: col.color ? 700 : 400,
                                border: canEdit ? '1px solid transparent' : 'none',
                                cursor: canEdit && col.key !== 'semana' ? 'text' : 'default',
                              }}
                              onMouseEnter={e => {
                                if (canEdit && col.key !== 'semana')
                                  (e.currentTarget as HTMLElement).style.border = '1px solid #333';
                              }}
                              onMouseLeave={e => {
                                (e.currentTarget as HTMLElement).style.border = '1px solid transparent';
                              }}
                            >
                              {typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(2)) : val}
                              {col.unit && <span className="ml-0.5 text-xs font-normal" style={{ color: '#555' }}>{col.unit}</span>}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    {canEdit && (
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() => removeRow(rowIdx)}
                          className="px-2 py-1 rounded text-xs font-bold"
                          style={{ background: '#1a0000', color: '#cc0000' }}
                          title="Remover semana"
                        >🗑</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {canEdit && (
            <div className="mt-4 flex justify-between items-center flex-wrap gap-3">
              <div className="text-xs" style={{ color: '#555' }}>{draft.length} semanas · {hasChanges ? '⚠ Salve para aplicar as alterações no app inteiro' : '✓ Sincronizado'}</div>
              <button onClick={handleSave} disabled={!hasChanges}
                className="px-5 py-2 text-sm font-bold rounded-xl transition-opacity"
                style={{
                  background: hasChanges ? '#cc0000' : '#2a2a2a',
                  color: hasChanges ? '#fff' : '#555',
                  opacity: hasChanges ? 1 : 0.6,
                }}>
                💾 Salvar Alterações
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
