import type { User } from '@/types';

type Page =
  | 'dashboard' | 'indicadores'
  | 'femeas' | 'machos' | 'producao'
  | 'lotes' | 'alertas' | 'referencia' | 'usuarios';

interface SidebarProps {
  user: User;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  alertCount: number;
}

const navItems: { page: Page; icon: string; label: string; adminOnly?: boolean; group?: string }[] = [
  { page: 'dashboard', icon: '📊', label: 'Dashboard', group: 'Visão Geral' },
  { page: 'indicadores', icon: '📈', label: 'Indicadores' },
  { page: 'femeas', icon: '🐓', label: 'Peso Fêmeas', group: 'Registros' },
  { page: 'machos', icon: '🐓', label: 'Peso Machos' },
  { page: 'producao', icon: '🥚', label: 'Produção' },
  { page: 'lotes', icon: '📋', label: 'Lotes', group: 'Gestão' },
  { page: 'alertas', icon: '⚠️', label: 'Alertas' },
  { page: 'referencia', icon: '📖', label: 'Referência' },
  { page: 'usuarios', icon: '👥', label: 'Usuários', adminOnly: true, group: 'Administração' },
];

export default function Sidebar({ user, currentPage, onNavigate, onLogout, alertCount }: SidebarProps) {
  let lastGroup = '';

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col" style={{ background: '#1a1a1a', color: '#fff' }}>
      {/* Logo */}
      <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
        <div className="text-base font-extrabold">🐔 MatrizControl</div>
        <div className="text-xs opacity-60 mt-0.5">Seara Alimentos</div>
        <div className="mt-2 text-xs opacity-80 rounded-md px-2 py-1 flex items-center gap-1.5 truncate"
          style={{ background: 'rgba(255,255,255,0.12)' }}>
          <span>👤</span>
          <span className="truncate">{user.nome}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto">
        {navItems.map((item) => {
          if (item.adminOnly && user.role !== 'admin') return null;

          const showGroup = item.group && item.group !== lastGroup;
          if (item.group) lastGroup = item.group;

          return (
            <div key={item.page}>
              {showGroup && (
                <div className="px-4 pt-3 pb-1 text-xs uppercase tracking-widest opacity-50">
                  {item.group}
                </div>
              )}
              <button
                onClick={() => onNavigate(item.page)}
                className="w-full flex items-center gap-2.5 px-5 py-2.5 text-sm transition-all text-left"
                style={{
                  background: currentPage === item.page ? 'rgba(255,255,255,0.10)' : 'transparent',
                  borderLeft: currentPage === item.page ? '3px solid #cc0000' : '3px solid transparent',
                  fontWeight: currentPage === item.page ? '700' : '400',
                }}
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                <span>{item.label}</span>
                {item.page === 'alertas' && alertCount > 0 && (
                  <span className="ml-auto text-xs font-bold text-white px-1.5 py-0.5 rounded-full" style={{ background: '#cc0000' }}>
                    {alertCount}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
        <button
          onClick={onLogout}
          className="w-full py-2 rounded-lg text-xs font-semibold transition-colors"
          style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
        >
          🚪 Sair
        </button>
      </div>
    </aside>
  );
}
