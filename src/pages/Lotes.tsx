import { useState } from 'react';
import { toast } from 'sonner';
import type { Lote, Linhagem } from '@/types';
import { generateId } from '@/lib/storage';
import { LINHAGEM_COLORS } from '@/constants';

interface LotesProps {
  lotes: Lote[];
  onSave: (l: Lote[]) => void;
  canEdit: boolean;
}

const LINHAGENS: Linhagem[] = ['Cobb500', 'Ross308', 'Ross708', 'Hubbard', 'Outro'];
const EMPTY = {
  nome: '', linhagem: 'Ross308' as Linhagem,
  dataNascimento: '', femeasInicial: '', machosInicial: '',
  tecnicoResponsavel: '',
};

export default function Lotes({ lotes, onSave, canEdit }: LotesProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.nome || !form.dataNascimento || !form.femeasInicial || !form.machosInicial) {
      toast.error('Preencha todos os campos obrigatórios.');
      return;
    }
    const record: Lote = {
      id: editId || generateId(),
      nome: form.nome,
      linhagem: form.linhagem as Linhagem,
      dataNascimento: form.dataNascimento,
      femeasInicial: +form.femeasInicial,
      machosInicial: +form.machosInicial,
      galpoId: '',
      aviario: '',
      tecnicoResponsavel: form.tecnicoResponsavel,
      ativo: true,
      createdAt: editId ? (lotes.find(l => l.id === editId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
    };
    const updated = editId ? lotes.map(l => l.id === editId ? record : l) : [...lotes, record];
    onSave(updated);
    setForm({ ...EMPTY });
    setEditId(null);
    setShowForm(false);
    toast.success(editId ? 'Lote atualizado!' : 'Lote criado com sucesso!');
  };

  const handleEdit = (l: Lote) => {
    setForm({
      nome: l.nome, linhagem: l.linhagem,
      dataNascimento: l.dataNascimento, femeasInicial: String(l.femeasInicial),
      machosInicial: String(l.machosInicial),
      tecnicoResponsavel: l.tecnicoResponsavel || '',
    });
    setEditId(l.id);
    setShowForm(true);
  };

  const handleToggle = (id: string) => {
    onSave(lotes.map(l => l.id === id ? { ...l, ativo: !l.ativo } : l));
    toast.success('Status do lote atualizado.');
  };

  const handleDelete = (id: string) => {
    onSave(lotes.filter(l => l.id !== id));
    setConfirmDelete(null);
    toast.success('Lote excluído permanentemente.');
  };

  const ageWeeks = (dataNasc: string) => {
    const days = Math.floor((Date.now() - new Date(dataNasc).getTime()) / 86400000);
    return Math.floor(days / 7);
  };

  const CARD = { background: '#161616', border: '1px solid #2a2a2a' };
  const INPUT_S = { background: '#0f0f0f', border: '1.5px solid #333', color: '#ddd' };

  return (
    <div>
      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl p-8 w-full max-w-sm text-center" style={{ background: '#161616', border: '1px solid #cc0000' }}>
            <div className="text-4xl mb-4">🗑️</div>
            <div className="text-lg font-extrabold text-white mb-2">Excluir Lote?</div>
            <div className="text-sm mb-6" style={{ color: '#888' }}>
              Esta ação é irreversível. Todos os dados do lote serão removidos permanentemente.
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setConfirmDelete(null)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold"
                style={{ background: '#2a2a2a', color: '#ddd' }}>Cancelar</button>
              <button onClick={() => handleDelete(confirmDelete)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: '#cc0000' }}>Sim, excluir</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="text-sm" style={{ color: '#888' }}>
          <span className="text-white font-bold">{lotes.filter(l => l.ativo).length}</span> lote(s) ativo(s) de{' '}
          <span className="text-white font-bold">{lotes.length}</span> total
        </div>
        {canEdit && (
          <button
            onClick={() => { setForm({ ...EMPTY }); setEditId(null); setShowForm(v => !v); }}
            className="px-4 py-2 text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity"
            style={{ background: showForm ? '#333' : '#cc0000' }}
          >
            {showForm ? '✕ Fechar' : '➕ Novo Lote'}
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && canEdit && (
        <div className="rounded-xl p-6 mb-5" style={CARD}>
          <div className="text-sm font-bold mb-4 text-white">{editId ? '✏️ Editar Lote' : '➕ Novo Lote'}</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { key: 'nome', label: 'Nome do Lote *', type: 'text', placeholder: 'Ex: Lote A-01' },
              { key: 'dataNascimento', label: 'Data Nascimento *', type: 'date', placeholder: '' },
              { key: 'femeasInicial', label: 'Fêmeas Inicial *', type: 'number', placeholder: 'Ex: 5000' },
              { key: 'machosInicial', label: 'Machos Inicial *', type: 'number', placeholder: 'Ex: 500' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>{f.label}</label>
                <input
                  type={f.type}
                  value={(form as Record<string, string>)[f.key]}
                  onChange={e => set(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                  style={{ ...INPUT_S }}
                  onFocus={e => (e.target.style.borderColor = '#cc0000')}
                  onBlur={e => (e.target.style.borderColor = '#333')}
                />
              </div>
            ))}

            {/* Técnico */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Técnico Responsável</label>
              <input
                type="text"
                value={form.tecnicoResponsavel}
                onChange={e => set('tecnicoResponsavel', e.target.value)}
                placeholder="Nome do técnico"
                className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                style={{ ...INPUT_S }}
                onFocus={e => (e.target.style.borderColor = '#cc0000')}
                onBlur={e => (e.target.style.borderColor = '#333')}
              />
            </div>

            {/* Linhagem */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1" style={{ color: '#888' }}>Linhagem</label>
              <select
                value={form.linhagem}
                onChange={e => set('linhagem', e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                style={{ ...INPUT_S }}
              >
                {LINHAGENS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={handleSubmit}
              className="px-5 py-2.5 text-white text-sm font-bold rounded-xl hover:opacity-90"
              style={{ background: '#cc0000' }}>
              {editId ? '💾 Atualizar Lote' : '💾 Criar Lote'}
            </button>
            <button
              onClick={() => { setShowForm(false); setEditId(null); setForm({ ...EMPTY }); }}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl"
              style={{ background: '#2a2a2a', color: '#aaa' }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {lotes.length === 0 ? (
          <div className="col-span-3 text-center py-12 rounded-xl" style={{ ...CARD, color: '#555' }}>
            📋 Nenhum lote cadastrado.
          </div>
        ) : lotes.map(l => (
          <div key={l.id}
            className="rounded-xl p-5 flex flex-col gap-3 transition-opacity"
            style={{ ...CARD, borderTop: `4px solid ${l.ativo ? '#cc0000' : '#333'}`, opacity: l.ativo ? 1 : 0.6 }}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-extrabold text-base text-white">{l.nome}</div>
                {l.tecnicoResponsavel && (
                  <div className="mt-1 text-xs px-2 py-0.5 inline-block rounded-full"
                    style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}>
                    👨‍🔬 {l.tecnicoResponsavel}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${l.ativo ? 'bg-green-900 text-green-300' : 'bg-gray-800 text-gray-400'}`}>
                  {l.ativo ? '● Ativo' : '○ Inativo'}
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${LINHAGEM_COLORS[l.linhagem] || 'bg-gray-100 text-gray-700'}`}>
                  {l.linhagem}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Fêmeas', val: l.femeasInicial.toLocaleString('pt-BR') },
                { label: 'Machos', val: l.machosInicial.toLocaleString('pt-BR') },
                { label: 'Idade', val: `${ageWeeks(l.dataNascimento)} sem.` },
                { label: 'Rel. M/F', val: `${((l.machosInicial / l.femeasInicial) * 100).toFixed(1)}%` },
                { label: 'Nasc.', val: l.dataNascimento },
              ].map(stat => (
                <div key={stat.label} className="rounded-lg p-2" style={{ background: '#0f0f0f' }}>
                  <div className="font-semibold" style={{ color: '#555' }}>{stat.label}</div>
                  <div className="font-bold text-white">{stat.val}</div>
                </div>
              ))}
            </div>

            {canEdit && (
              <div className="flex gap-2 mt-auto">
                <button onClick={() => handleEdit(l)}
                  className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
                  style={{ background: '#2a2a2a', color: '#ddd' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#333')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#2a2a2a')}>
                  ✏️ Editar
                </button>
                <button onClick={() => handleToggle(l.id)}
                  className="flex-1 py-1.5 text-xs font-semibold rounded-lg"
                  style={{ background: l.ativo ? '#1a0000' : '#001a00', color: l.ativo ? '#ff6b6b' : '#4ade80' }}>
                  {l.ativo ? '⏸ Inativar' : '▶ Ativar'}
                </button>
                <button onClick={() => setConfirmDelete(l.id)}
                  className="py-1.5 px-3 text-xs font-semibold rounded-lg"
                  style={{ background: '#1a0000', color: '#cc0000' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#cc0000'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#1a0000'; e.currentTarget.style.color = '#cc0000'; }}
                  title="Excluir permanentemente">
                  🗑
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
