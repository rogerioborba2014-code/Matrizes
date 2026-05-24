import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';

const PAGE_TITLES: Record<string, string> = {
  dashboard: '📊 Dashboard',
  indicadores: '📈 Indicadores',
  femeas: '🐓 Peso Fêmeas',
  machos: '🐓 Peso Machos',
  producao: '🥚 Produção',
  lotes: '📋 Lotes',
  alertas: '⚠️ Alertas',
  referencia: '📖 Referência',
  usuarios: '👥 Usuários',
};

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  tecnico: 'Técnico',
  viewer: 'Viewer',
};

interface TopBarProps {
  page: string;
  user: User;
  alertCount: number;
  onAlerts: () => void;
}

export default function TopBar({ page, user, alertCount, onAlerts }: TopBarProps) {
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  return (
    <div className="flex items-center justify-between px-6 py-3" style={{ background: '#0f0f0f', borderBottom: '1px solid #1a1a1a' }}>
      <h1 className="text-base font-bold text-white">{PAGE_TITLES[page] || page}</h1>
      <div className="flex items-center gap-3">
        {alertCount > 0 && (
          <button
            onClick={onAlerts}
            className="text-xs font-bold text-white px-3 py-1 rounded-full transition-opacity hover:opacity-90"
            style={{ background: '#b71c1c' }}
          >
            ⚠️ {alertCount} alerta{alertCount > 1 ? 's' : ''}
          </button>
        )}
        <div className="flex items-center gap-2 rounded-full px-3 py-1.5" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
          <span className="text-sm">👤</span>
          <span className="text-xs font-medium" style={{ color: '#ccc' }}>{user.nome.split(' ')[0]}</span>
          <span className="text-xs font-bold text-white px-1.5 py-0.5 rounded" style={{ background: '#cc0000' }}>
            {ROLE_LABELS[user.role]}
          </span>
        </div>
        <span className="text-xs" style={{ color: '#444' }}>{today}</span>
        <button
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Sair da apresentação (Esc)' : 'Modo apresentação (tela cheia)'}
          className="flex items-center justify-center rounded-lg transition-all"
          style={{
            width: 32, height: 32,
            background: isFullscreen ? '#cc0000' : '#1a1a1a',
            border: `1px solid ${isFullscreen ? '#cc0000' : '#2a2a2a'}`,
            color: isFullscreen ? '#fff' : '#666',
            fontSize: 15,
          }}
          onMouseEnter={e => {
            if (!isFullscreen) {
              (e.currentTarget as HTMLButtonElement).style.background = '#2a2a2a';
              (e.currentTarget as HTMLButtonElement).style.color = '#ccc';
            }
          }}
          onMouseLeave={e => {
            if (!isFullscreen) {
              (e.currentTarget as HTMLButtonElement).style.background = '#1a1a1a';
              (e.currentTarget as HTMLButtonElement).style.color = '#666';
            }
          }}
        >
          {isFullscreen ? (
            // Compress / exit fullscreen icon
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3v3a2 2 0 0 1-2 2H3" />
              <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
              <path d="M3 16h3a2 2 0 0 1 2 2v3" />
              <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
            </svg>
          ) : (
            // Expand / enter fullscreen icon
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V3h4" />
              <path d="M17 3h4v4" />
              <path d="M21 17v4h-4" />
              <path d="M7 21H3v-4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
