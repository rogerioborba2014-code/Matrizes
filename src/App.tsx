import { useState, useCallback, useMemo } from 'react';
import { Toaster } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Indicadores from '@/pages/Indicadores';
import Femeas from '@/pages/Femeas';
import Machos from '@/pages/Machos';
import Producao from '@/pages/Producao';
import Lotes from '@/pages/Lotes';
import Alertas, { generateAlerts } from '@/pages/Alertas';
import Referencia from '@/pages/Referencia';
import Usuarios from '@/pages/Usuarios';
import {
  getLotes, saveLotes,
  getFemeas, saveFemeas,
  getMachos, saveMachos,
  getProducao, saveProducao,
  getUsers, saveUsers,
  getPadrao, savePadrao,
} from '@/lib/storage';
import type { Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao, User, PadraoRow } from '@/types';

type Page = 'dashboard' | 'indicadores' | 'femeas' | 'machos' | 'producao' | 'lotes' | 'alertas' | 'referencia' | 'usuarios';

export default function App() {
  const { user, login, logout, isAdmin, canEdit } = useAuth();

  const [page, setPage] = useState<Page>('dashboard');
  const [lotes, setLotes] = useState<Lote[]>(getLotes);
  const [femeas, setFemeas] = useState<RegistroPesoFemea[]>(getFemeas);
  const [machos, setMachos] = useState<RegistroPesoMacho[]>(getMachos);
  const [producao, setProducao] = useState<RegistroProducao[]>(getProducao);
  const [users, setUsers] = useState<User[]>(getUsers);
  const [padrao, setPadrao] = useState<PadraoRow[]>(getPadrao);

  // Reset seed if user changed
  useMemo(() => {
    const stored = localStorage.getItem('mc_users');
    if (stored) {
      const parsed = JSON.parse(stored) as User[];
      const hasRogerio = parsed.some(u => u.email === 'rogerio.borba@seara.com.br');
      if (!hasRogerio) {
        localStorage.removeItem('mc_users');
        localStorage.removeItem('mc_lotes');
        localStorage.removeItem('mc_femeas');
        localStorage.removeItem('mc_machos');
        localStorage.removeItem('mc_producao');
        localStorage.removeItem('mc_session');
      }
    }
  }, []);

  const handleSaveLotes = useCallback((l: Lote[]) => { setLotes(l); saveLotes(l); }, []);
  const handleSaveFemeas = useCallback((f: RegistroPesoFemea[]) => { setFemeas(f); saveFemeas(f); }, []);
  const handleSaveMachos = useCallback((m: RegistroPesoMacho[]) => { setMachos(m); saveMachos(m); }, []);
  const handleSaveProducao = useCallback((p: RegistroProducao[]) => { setProducao(p); saveProducao(p); }, []);
  const handleSaveUsers = useCallback((u: User[]) => { setUsers(u); saveUsers(u); }, []);
  const handleSavePadrao = useCallback((p: PadraoRow[]) => { setPadrao(p); savePadrao(p); }, []);

  const alertCount = generateAlerts(lotes, femeas, machos, producao).length;

  if (!user) {
    return (
      <>
        <Toaster richColors position="top-right" />
        <Login onLogin={login} />
      </>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard lotes={lotes} femeas={femeas} machos={machos} producao={producao} padrao={padrao} />;
      case 'indicadores': return <Indicadores lotes={lotes} femeas={femeas} machos={machos} producao={producao} padrao={padrao} />;
      case 'femeas': return <Femeas lotes={lotes} femeas={femeas} onSave={handleSaveFemeas} canEdit={canEdit} padrao={padrao} />;
      case 'machos': return <Machos lotes={lotes} machos={machos} onSave={handleSaveMachos} canEdit={canEdit} padrao={padrao} />;
      case 'producao': return <Producao lotes={lotes} producao={producao} onSave={handleSaveProducao} canEdit={canEdit} />;
      case 'lotes': return <Lotes lotes={lotes} onSave={handleSaveLotes} canEdit={canEdit} />;
      case 'alertas': return <Alertas lotes={lotes} femeas={femeas} machos={machos} producao={producao} />;
      case 'referencia': return <Referencia padrao={padrao} onSavePadrao={handleSavePadrao} canEdit={canEdit} />;
      case 'usuarios': return isAdmin ? <Usuarios users={users} currentUser={user} onSave={handleSaveUsers} /> : <div className="text-center py-20 text-gray-400">Acesso restrito a administradores.</div>;
      default: return null;
    }
  };

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="flex min-h-screen" style={{     background: '#0a0a0a' }}>
        <Sidebar
          user={user}
          currentPage={page}
          onNavigate={setPage}
          onLogout={logout}
          alertCount={alertCount}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            page={page}
            user={user}
            alertCount={alertCount}
            onAlerts={() => setPage('alertas')}
          />
          <div className="flex-1 overflow-y-auto p-5" style={{ background: '#0a0a0a' }}>
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
}
