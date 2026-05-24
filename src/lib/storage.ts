import type { User, Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao } from '@/types';
import type { PadraoRow } from '@/types';
import {
  USERS_SEED, LOTES_SEED, FEMEAS_SEED, MACHOS_SEED, PRODUCAO_SEED, REFERENCIA_ROSS308AP
} from '@/constants';

function getOrSeed<T>(key: string, seed: T[]): T[] {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as T[];
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ---- Users ----
export const getUsers = (): User[] => getOrSeed('mc_users', USERS_SEED);
export const saveUsers = (u: User[]) => save('mc_users', u);

// ---- Lotes ----
export const getLotes = (): Lote[] => getOrSeed('mc_lotes', LOTES_SEED);
export const saveLotes = (l: Lote[]) => save('mc_lotes', l);

// ---- Fêmeas ----
export const getFemeas = (): RegistroPesoFemea[] => getOrSeed('mc_femeas', FEMEAS_SEED);
export const saveFemeas = (f: RegistroPesoFemea[]) => save('mc_femeas', f);

// ---- Machos ----
export const getMachos = (): RegistroPesoMacho[] => getOrSeed('mc_machos', MACHOS_SEED);
export const saveMachos = (m: RegistroPesoMacho[]) => save('mc_machos', m);

// ---- Produção ----
export const getProducao = (): RegistroProducao[] => getOrSeed('mc_producao', PRODUCAO_SEED);
export const saveProducao = (p: RegistroProducao[]) => save('mc_producao', p);

// ---- Session ----
export const getSession = (): User | null => {
  const raw = localStorage.getItem('mc_session');
  return raw ? JSON.parse(raw) as User : null;
};
export const setSession = (u: User | null) => {
  if (u) localStorage.setItem('mc_session', JSON.stringify(u));
  else localStorage.removeItem('mc_session');
};

// ---- Padrão (editável) ----
export const getPadrao = (): PadraoRow[] => getOrSeed<PadraoRow>('mc_padrao', REFERENCIA_ROSS308AP as PadraoRow[]);
export const savePadrao = (p: PadraoRow[]) => save('mc_padrao', p);

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
