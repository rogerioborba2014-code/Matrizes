export type UserRole = 'admin' | 'tecnico' | 'viewer';

export interface User {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
  ativo: boolean;
}

export type Linhagem = 'Cobb500' | 'Ross308' | 'Ross708' | 'Hubbard' | 'Outro';

export interface Lote {
  id: string;
  nome: string;
  linhagem: Linhagem;
  dataNascimento: string;
  femeasInicial: number;
  machosInicial: number;
  galpoId: string;
  aviario?: string;
  ativo: boolean;
  createdAt: string;
  tecnicoResponsavel?: string;
}

export interface RegistroPesoFemea {
  id: string;
  loteId: string;
  aviario?: string;
  semana: number;
  pesoMedio: number;
  uniformidade: number;
  cv: number;
  mortalidade: number;
  consumoRacao: number;
  gad?: number;
  dataRegistro: string;
}

// Dados de peso por box (machos)
export interface PesoBox {
  boxId: string;       // BOX1 … BOX8
  pesoMedio: number;   // g
  gad?: number;        // g/dia
  uniformidade?: number; // %
  cv?: number;         // %
  qtdAves?: number;    // qtd de machos no box
}

export interface RegistroPesoMacho {
  id: string;
  loteId: string;
  semana: number;
  pesoMedio: number;
  uniformidade: number;
  cv: number;
  mortalidade: number;
  consumoRacao: number;
  gad?: number;
  relacaoMF?: number;
  pesosPorBox?: PesoBox[];   // dados individuais por box
  dataRegistro: string;
}

export interface RegistroProducao {
  id: string;
  loteId: string;
  semana: number;
  ovosColetados: number;
  femeasCapitalizadas: number;
  percentual: number;
  ovosIncubados: number;
  fertilidade: number;
  ovosPorGalpao?: OvosPorGalpao[];
  dataRegistro: string;
}

export interface OvosPorGalpao {
  galpoId: string;
  ovosTotal: number;
  ovosTrincados: number;
  ovosCama: number;
  ovosSujosNinho: number;
  ovosDuasGemas: number;
}

// Linha da tabela de padrão de referência (editável pelo usuário)
export interface PadraoRow {
  semana: number;
  pesoFemea: number;
  pesoMacho: number;
  gadFemea: number;
  gadMacho: number;
  ganhoSemFemea: number;
  ganhoSemMacho: number;
  producao: number;
  producaoAlojada: number;
  pesoOvo: number;
  relacaoMF: number;
  uniformidade: number;
  stdViabilidade: number;
}

export interface AlertaItem {
  id: string;
  tipo: 'peso' | 'producao' | 'mortalidade' | 'uniformidade' | 'relacao';
  severidade: 'warning' | 'danger' | 'success';
  loteId: string;
  loteNome: string;
  mensagem: string;
  valor: number;
  padrao: number;
  data: string;
  lido: boolean;
}

export interface ReferenciaLinhagem {
  linhagem: Linhagem;
  semanas: {
    semana: number;
    pesoFemea: number;
    pesoMacho: number;
    producao: number;
    uniformidade: number;
    relacaoMF?: number;
  }[];
}
