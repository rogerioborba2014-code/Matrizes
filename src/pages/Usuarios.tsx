import { useState } from 'react';
import { toast } from 'sonner';
import type { User, UserRole } from '@/types';
import { generateId } from '@/lib/storage';

interface UsuariosProps {
  users: User[];
  currentUser: User;
  onSave: (u: User[]) => void;
}

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'admin', label: 'Admin', desc: 'Acesso total + gerenciamento de usuários' },
  { value: 'tecnico', label: 'Técnico', desc: 'Criar/editar registros e lotes' },
  { value: 'viewer', label: 'Viewer', desc: 'Somente visualização' },
];

const ROLE_COLORS: Record<UserRole, string> = {
  admin: 'bg-red-100 text-red-800',
  tecnico: 'bg-gray-100 text-gray-700',
  viewer: 'bg-zinc-100 text-zinc-600',
};

const EMPTY = { nome: '', email: '', senha: '', role: 'tecnico' as UserRole };

export default function Usuarios({ users, currentUser, onSave }: UsuariosProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<string | null>(null);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.nome || !form.email) {
      toast.error('Nome e e-mail são obrigatórios.');
      return;
    }
    if (!editId && !form.senha) {
      toast.error('Senha é obrigatória para novo usuário.');
      return;
    }
    const existing = users.find(u => u.email === form.email && u.id !== editId);
    if (existing) {
      toast.error('Já existe um usuário com este e-mail.');
      return;
    }
    const record: User = {
      id: editId || generateId(),
      nome: form.nome,
      email: form.email,
      senha: form.senha || (users.find(u => u.id === editId)?.senha || ''),
      role: form.role,
      ativo: true,
    };
    const updated = editId ? users.map(u => u.id === editId ? record : u) : [...users, record];
    onSave(updated);
    setForm({ ...EMPTY });
    setEditId(null);
    setShowModal(false);
    toast.success(editId ? 'Usuário atualizado!' : 'Usuário criado!');
  };

  const handleEdit = (u: User) => {
    setForm({ nome: u.nome, email: u.email, senha: '', role: u.role });
    setEditId(u.id);
    setShowModal(true);
  };

  const handleToggle = (id: string) => {
    if (id === currentUser.id) {
      toast.error('Você não pode desativar seu próprio usuário.');
      return;
    }
    onSave(users.map(u => u.id === id ? { ...u, ativo: !u.ativo } : u));
    toast.success('Status do usuário atualizado.');
  };

  const getInitial = (nome: string) => nome.trim().charAt(0).toUpperCase();

  const AVATAR_COLORS = ['#cc0000', '#888', '#1a1a1a', '#555', '#e53935'];

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div className="text-sm text-gray-500">{users.filter(u => u.ativo).length} usuário(s) ativo(s)</div>
        <button
          onClick={() => { setForm({ ...EMPTY }); setEditId(null); setShowModal(true); }}
          className="px-4 py-2 text-white text-sm font-bold rounded-lg hover:opacity-90"
          style={{ background: '#1a1a1a' }}
        >
          ➕ Novo Usuário
        </button>
      </div>

      {/* User List */}
      <div className="space-y-3">
        {users.map((u, i) => (
          <div key={u.id}
            className={`bg-white rounded-xl border p-4 shadow-sm flex items-center gap-4 transition-opacity ${u.ativo ? '' : 'opacity-60'}`}
            style={{ borderColor: '#e5e7eb' }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-extrabold text-base flex-shrink-0"
              style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
              {getInitial(u.nome)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-gray-800">{u.nome}</span>
                {u.id === currentUser.id && <span className="text-xs text-gray-400 italic">(você)</span>}
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ROLE_COLORS[u.role]}`}>{u.role}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${u.ativo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {u.ativo ? '● Ativo' : '○ Inativo'}
                </span>
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{u.email}</div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={() => handleEdit(u)} className="px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 rounded-lg">✏️ Editar</button>
              <button onClick={() => handleToggle(u.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${u.ativo ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                {u.ativo ? 'Desativar' : 'Ativar'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Roles Info */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="text-sm font-bold mb-3">Perfis de Acesso</div>
        <div className="space-y-2">
          {ROLES.map(r => (
            <div key={r.value} className="flex items-center gap-3 text-sm">
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${ROLE_COLORS[r.value]}`}>{r.label}</span>
              <span className="text-gray-500 text-xs">{r.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-base font-bold mb-5">{editId ? '✏️ Editar Usuário' : '➕ Novo Usuário'}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Nome *</label>
                <input value={form.nome} onChange={e => set('nome', e.target.value)} placeholder="Nome completo" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">E-mail *</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@seara.com" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{editId ? 'Nova Senha (deixe em branco para manter)' : 'Senha *'}</label>
                <input type="password" value={form.senha} onChange={e => set('senha', e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Perfil</label>
                <select value={form.role} onChange={e => set('role', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-red-600">
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label} — {r.desc}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleSubmit} className="flex-1 py-2.5 text-white text-sm font-bold rounded-lg hover:opacity-90" style={{ background: '#1a1a1a' }}>
                {editId ? '💾 Salvar Alterações' : '✅ Criar Usuário'}
              </button>
              <button onClick={() => { setShowModal(false); setEditId(null); setForm({ ...EMPTY }); }} className="px-4 py-2 border border-gray-300 text-sm font-semibold rounded-lg hover:bg-gray-50">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
