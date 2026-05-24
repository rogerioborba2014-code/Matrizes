import type { User, Lote, RegistroPesoFemea, RegistroPesoMacho, RegistroProducao } from '@/types';

export const USERS_SEED: User[] = [
  { id: 'u1', nome: 'Rogério Borba', email: 'rogerio.borba@seara.com.br', senha: 'Rdoborba', role: 'admin', ativo: true },
  { id: 'u2', nome: 'Técnico Campo', email: 'tecnico@seara.com', senha: 'seara2024', role: 'tecnico', ativo: true },
  { id: 'u3', nome: 'Visualizador', email: 'viewer@seara.com', senha: 'seara2024', role: 'viewer', ativo: true },
];

export const LOTES_SEED: Lote[] = [
  { id: 'l1', nome: 'Lote A-01', linhagem: 'Ross308', dataNascimento: '2023-10-01', femeasInicial: 5000, machosInicial: 500, galpoId: 'G1', aviario: 'Aviário 1', ativo: true, createdAt: '2023-10-01', tecnicoResponsavel: 'Camila Bueno' },
  { id: 'l2', nome: 'Lote B-02', linhagem: 'Ross308', dataNascimento: '2024-01-15', femeasInicial: 4800, machosInicial: 480, galpoId: 'G2', aviario: 'Aviário 2', ativo: true, createdAt: '2024-01-15', tecnicoResponsavel: 'Jesus Carlos' },
  { id: 'l3', nome: 'Lote C-03', linhagem: 'Ross308', dataNascimento: '2024-03-20', femeasInicial: 5200, machosInicial: 520, galpoId: 'G3', aviario: 'Aviário 3', ativo: true, createdAt: '2024-03-20', tecnicoResponsavel: 'Beatriz Ferreira' },
];

export const FEMEAS_SEED: RegistroPesoFemea[] = [
  { id: 'pf1', loteId: 'l1', semana: 24, pesoMedio: 2850, uniformidade: 88, cv: 8.2, mortalidade: 0.4, consumoRacao: 145, dataRegistro: '2024-03-10' },
  { id: 'pf2', loteId: 'l1', semana: 25, pesoMedio: 2920, uniformidade: 87, cv: 8.5, mortalidade: 0.3, consumoRacao: 148, dataRegistro: '2024-03-17' },
  { id: 'pf3', loteId: 'l1', semana: 26, pesoMedio: 2980, uniformidade: 89, cv: 7.9, mortalidade: 0.2, consumoRacao: 150, dataRegistro: '2024-03-24' },
  { id: 'pf4', loteId: 'l1', semana: 27, pesoMedio: 3050, uniformidade: 86, cv: 9.1, mortalidade: 0.5, consumoRacao: 152, dataRegistro: '2024-03-31' },
  { id: 'pf5', loteId: 'l2', semana: 18, pesoMedio: 2200, uniformidade: 85, cv: 9.5, mortalidade: 0.6, consumoRacao: 128, dataRegistro: '2024-05-10' },
  { id: 'pf6', loteId: 'l2', semana: 19, pesoMedio: 2280, uniformidade: 84, cv: 9.8, mortalidade: 0.4, consumoRacao: 131, dataRegistro: '2024-05-17' },
  { id: 'pf7', loteId: 'l3', semana: 12, pesoMedio: 1650, uniformidade: 90, cv: 7.2, mortalidade: 0.3, consumoRacao: 112, dataRegistro: '2024-06-14' },
  { id: 'pf8', loteId: 'l3', semana: 13, pesoMedio: 1740, uniformidade: 91, cv: 7.0, mortalidade: 0.2, consumoRacao: 116, dataRegistro: '2024-06-21' },
];

export const MACHOS_SEED: RegistroPesoMacho[] = [
  { id: 'pm1', loteId: 'l1', semana: 24, pesoMedio: 3650, uniformidade: 82, cv: 10.5, mortalidade: 0.8, consumoRacao: 185, dataRegistro: '2024-03-10' },
  { id: 'pm2', loteId: 'l1', semana: 25, pesoMedio: 3720, uniformidade: 83, cv: 10.2, mortalidade: 0.6, consumoRacao: 188, dataRegistro: '2024-03-17' },
  { id: 'pm3', loteId: 'l1', semana: 26, pesoMedio: 3800, uniformidade: 81, cv: 10.8, mortalidade: 0.5, consumoRacao: 191, dataRegistro: '2024-03-24' },
  { id: 'pm4', loteId: 'l1', semana: 27, pesoMedio: 3850, uniformidade: 80, cv: 11.0, mortalidade: 0.7, consumoRacao: 193, dataRegistro: '2024-03-31' },
  { id: 'pm5', loteId: 'l2', semana: 18, pesoMedio: 2950, uniformidade: 84, cv: 9.8, mortalidade: 0.9, consumoRacao: 165, dataRegistro: '2024-05-10' },
  { id: 'pm6', loteId: 'l2', semana: 19, pesoMedio: 3020, uniformidade: 83, cv: 10.1, mortalidade: 0.7, consumoRacao: 168, dataRegistro: '2024-05-17' },
  { id: 'pm7', loteId: 'l3', semana: 12, pesoMedio: 2280, uniformidade: 86, cv: 9.0, mortalidade: 0.5, consumoRacao: 142, dataRegistro: '2024-06-14' },
  { id: 'pm8', loteId: 'l3', semana: 13, pesoMedio: 2380, uniformidade: 85, cv: 9.3, mortalidade: 0.4, consumoRacao: 146, dataRegistro: '2024-06-21' },
];

export const PRODUCAO_SEED: RegistroProducao[] = [
  { id: 'pr1', loteId: 'l1', semana: 24, ovosColetados: 3850, femeasCapitalizadas: 4450, percentual: 86.5, ovosIncubados: 3700, fertilidade: 96.1, dataRegistro: '2024-03-10' },
  { id: 'pr2', loteId: 'l1', semana: 25, ovosColetados: 3920, femeasCapitalizadas: 4430, percentual: 88.5, ovosIncubados: 3780, fertilidade: 96.4, dataRegistro: '2024-03-17' },
  { id: 'pr3', loteId: 'l1', semana: 26, ovosColetados: 3980, femeasCapitalizadas: 4410, percentual: 90.2, ovosIncubados: 3840, fertilidade: 96.5, dataRegistro: '2024-03-24' },
  { id: 'pr4', loteId: 'l1', semana: 27, ovosColetados: 3850, femeasCapitalizadas: 4390, percentual: 87.7, ovosIncubados: 3700, fertilidade: 96.1, dataRegistro: '2024-03-31' },
  { id: 'pr5', loteId: 'l2', semana: 18, ovosColetados: 2500, femeasCapitalizadas: 4300, percentual: 58.1, ovosIncubados: 2400, fertilidade: 96.0, dataRegistro: '2024-05-10' },
  { id: 'pr6', loteId: 'l2', semana: 19, ovosColetados: 2750, femeasCapitalizadas: 4280, percentual: 64.3, ovosIncubados: 2650, fertilidade: 96.4, dataRegistro: '2024-05-17' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Ross 308 AP — Tabela de referência oficial Aviagen (completa)
// Fonte: manual técnico Ross 308 AP Performance Objectives
// Campos: semana (idade), pesoFemea(g), pesoMacho(g),
//         gadFemea(g/dia), gadMacho(g/dia),
//         ganhoSemFemea(g), ganhoSemMacho(g),
//         producaoSemanal(%), producaoFemeaAlojada(%)
//         pesoOvo(g), relacaoMF(machos por 100 fêmeas),
//         uniformidade(%), stdViabilidade(%)
// ─────────────────────────────────────────────────────────────────────────────
export const REFERENCIA_ROSS308AP = [
  { semana: 22, pesoFemea: 2575, pesoMacho: 3355, gadFemea: 109, gadMacho: 112, ganhoSemFemea: 175, ganhoSemMacho: 160, producao: 0,    producaoAlojada: 0,     pesoOvo: 0,    relacaoMF: 10.00, uniformidade: 90, stdViabilidade: 100.0 },
  { semana: 23, pesoFemea: 2745, pesoMacho: 3515, gadFemea: 113, gadMacho: 118, ganhoSemFemea: 170, ganhoSemMacho: 160, producao: 0,    producaoAlojada: 0,     pesoOvo: 0,    relacaoMF: 9.86,  uniformidade: 90, stdViabilidade: 99.75 },
  { semana: 24, pesoFemea: 2915, pesoMacho: 3675, gadFemea: 119, gadMacho: 121, ganhoSemFemea: 170, ganhoSemMacho: 160, producao: 0,    producaoAlojada: 0,     pesoOvo: 0,    relacaoMF: 9.71,  uniformidade: 90, stdViabilidade: 99.50 },
  { semana: 25, pesoFemea: 3080, pesoMacho: 3825, gadFemea: 150, gadMacho: 123, ganhoSemFemea: 165, ganhoSemMacho: 165, producao: 4.9,  producaoAlojada: 4.90,  pesoOvo: 50,   relacaoMF: 9.57,  uniformidade: 85, stdViabilidade: 99.20 },
  { semana: 26, pesoFemea: 3235, pesoMacho: 3960, gadFemea: 153, gadMacho: 124, ganhoSemFemea: 155, ganhoSemMacho: 135, producao: 27.6, producaoAlojada: 27.50, pesoOvo: 52,   relacaoMF: 9.57,  uniformidade: 85, stdViabilidade: 99.20 },
  { semana: 27, pesoFemea: 3365, pesoMacho: 4035, gadFemea: 165, gadMacho: 125, ganhoSemFemea: 130, ganhoSemMacho: 75,  producao: 57.5, producaoAlojada: 57.20, pesoOvo: 54,   relacaoMF: 9.43,  uniformidade: 85, stdViabilidade: 98.80 },
  { semana: 28, pesoFemea: 3455, pesoMacho: 4090, gadFemea: 168, gadMacho: 126, ganhoSemFemea: 90,  ganhoSemMacho: 55,  producao: 77.6, producaoAlojada: 77.00, pesoOvo: 56,   relacaoMF: 9.29,  uniformidade: 85, stdViabilidade: 98.35 },
  { semana: 29, pesoFemea: 3515, pesoMacho: 4120, gadFemea: 168, gadMacho: 127, ganhoSemFemea: 60,  ganhoSemMacho: 60,  producao: 85.5, producaoAlojada: 84.60, pesoOvo: 57,   relacaoMF: 9.14,  uniformidade: 85, stdViabilidade: 97.95 },
  { semana: 30, pesoFemea: 3555, pesoMacho: 4150, gadFemea: 168, gadMacho: 128, ganhoSemFemea: 40,  ganhoSemMacho: 30,  producao: 87.5, producaoAlojada: 86.50, pesoOvo: 58,   relacaoMF: 9.00,  uniformidade: 85, stdViabilidade: 97.38 },
  { semana: 31, pesoFemea: 3590, pesoMacho: 4180, gadFemea: 168, gadMacho: 128, ganhoSemFemea: 35,  ganhoSemMacho: 35,  producao: 87.0, producaoAlojada: 85.80, pesoOvo: 59,   relacaoMF: 8.90,  uniformidade: 85, stdViabilidade: 97.38 },
  { semana: 32, pesoFemea: 3620, pesoMacho: 4210, gadFemea: 168, gadMacho: 129, ganhoSemFemea: 30,  ganhoSemMacho: 30,  producao: 86.5, producaoAlojada: 85.10, pesoOvo: 60,   relacaoMF: 8.80,  uniformidade: 85, stdViabilidade: 97.13 },
  { semana: 33, pesoFemea: 3640, pesoMacho: 4240, gadFemea: 168, gadMacho: 129, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 86.0, producaoAlojada: 84.50, pesoOvo: 61,   relacaoMF: 8.70,  uniformidade: 85, stdViabilidade: 96.88 },
  { semana: 34, pesoFemea: 3660, pesoMacho: 4270, gadFemea: 168, gadMacho: 131, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 85.0, producaoAlojada: 83.30, pesoOvo: 61,   relacaoMF: 8.60,  uniformidade: 85, stdViabilidade: 96.63 },
  { semana: 35, pesoFemea: 3680, pesoMacho: 4300, gadFemea: 168, gadMacho: 132, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 84.0, producaoAlojada: 82.20, pesoOvo: 62,   relacaoMF: 8.50,  uniformidade: 85, stdViabilidade: 96.38 },
  { semana: 36, pesoFemea: 3700, pesoMacho: 4330, gadFemea: 167, gadMacho: 133, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 83.0, producaoAlojada: 81.00, pesoOvo: 61,   relacaoMF: 8.40,  uniformidade: 85, stdViabilidade: 96.13 },
  { semana: 37, pesoFemea: 3720, pesoMacho: 4360, gadFemea: 167, gadMacho: 134, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 82.0, producaoAlojada: 79.90, pesoOvo: 63,   relacaoMF: 8.30,  uniformidade: 85, stdViabilidade: 95.88 },
  { semana: 38, pesoFemea: 3740, pesoMacho: 4390, gadFemea: 167, gadMacho: 135, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 81.0, producaoAlojada: 78.80, pesoOvo: 63,   relacaoMF: 8.20,  uniformidade: 85, stdViabilidade: 95.63 },
  { semana: 39, pesoFemea: 3760, pesoMacho: 4420, gadFemea: 167, gadMacho: 136, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 80.0, producaoAlojada: 77.60, pesoOvo: 63,   relacaoMF: 8.10,  uniformidade: 85, stdViabilidade: 95.43 },
  { semana: 40, pesoFemea: 3780, pesoMacho: 4450, gadFemea: 166, gadMacho: 137, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 79.0, producaoAlojada: 76.50, pesoOvo: 64,   relacaoMF: 8.00,  uniformidade: 85, stdViabilidade: 95.23 },
  { semana: 41, pesoFemea: 3800, pesoMacho: 4480, gadFemea: 166, gadMacho: 138, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 77.7, producaoAlojada: 75.10, pesoOvo: 64,   relacaoMF: 7.90,  uniformidade: 85, stdViabilidade: 95.03 },
  { semana: 42, pesoFemea: 3820, pesoMacho: 4510, gadFemea: 166, gadMacho: 138, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 76.4, producaoAlojada: 73.70, pesoOvo: 64,   relacaoMF: 7.80,  uniformidade: 85, stdViabilidade: 94.83 },
  { semana: 43, pesoFemea: 3840, pesoMacho: 4540, gadFemea: 166, gadMacho: 139, ganhoSemFemea: 20,  ganhoSemMacho: 20,  producao: 74.6, producaoAlojada: 72.30, pesoOvo: 65,   relacaoMF: 7.70,  uniformidade: 85, stdViabilidade: 94.63 },
  { semana: 44, pesoFemea: 3860, pesoMacho: 4570, gadFemea: 165, gadMacho: 140, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 73.9, producaoAlojada: 70.90, pesoOvo: 65,   relacaoMF: 7.60,  uniformidade: 85, stdViabilidade: 94.43 },
  { semana: 45, pesoFemea: 3880, pesoMacho: 4600, gadFemea: 165, gadMacho: 141, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 72.7, producaoAlojada: 69.60, pesoOvo: 65,   relacaoMF: 7.50,  uniformidade: 85, stdViabilidade: 94.23 },
  { semana: 46, pesoFemea: 3900, pesoMacho: 4630, gadFemea: 164, gadMacho: 141, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 71.5, producaoAlojada: 68.30, pesoOvo: 66,   relacaoMF: 7.47,  uniformidade: 85, stdViabilidade: 94.03 },
  { semana: 47, pesoFemea: 3920, pesoMacho: 4660, gadFemea: 164, gadMacho: 142, ganhoSemFemea: 20,  ganhoSemMacho: 30,  producao: 70.3, producaoAlojada: 67.00, pesoOvo: 66,   relacaoMF: 7.43,  uniformidade: 85, stdViabilidade: 93.83 },
  { semana: 48, pesoFemea: 3935, pesoMacho: 4690, gadFemea: 163, gadMacho: 143, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 69.1, producaoAlojada: 65.80, pesoOvo: 67,   relacaoMF: 7.40,  uniformidade: 85, stdViabilidade: 93.63 },
  { semana: 49, pesoFemea: 3950, pesoMacho: 4720, gadFemea: 163, gadMacho: 144, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 67.9, producaoAlojada: 64.50, pesoOvo: 67,   relacaoMF: 7.37,  uniformidade: 85, stdViabilidade: 93.43 },
  { semana: 50, pesoFemea: 3965, pesoMacho: 4750, gadFemea: 162, gadMacho: 145, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 66.7, producaoAlojada: 63.20, pesoOvo: 67,   relacaoMF: 7.30,  uniformidade: 85, stdViabilidade: 93.23 },
  { semana: 51, pesoFemea: 3980, pesoMacho: 4780, gadFemea: 162, gadMacho: 145, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 65.5, producaoAlojada: 61.90, pesoOvo: 68,   relacaoMF: 7.30,  uniformidade: 85, stdViabilidade: 93.03 },
  { semana: 52, pesoFemea: 3995, pesoMacho: 4810, gadFemea: 161, gadMacho: 146, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 64.3, producaoAlojada: 60.70, pesoOvo: 68,   relacaoMF: 7.27,  uniformidade: 85, stdViabilidade: 92.83 },
  { semana: 53, pesoFemea: 4010, pesoMacho: 4840, gadFemea: 160, gadMacho: 147, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 63.1, producaoAlojada: 59.40, pesoOvo: 68,   relacaoMF: 7.23,  uniformidade: 85, stdViabilidade: 92.63 },
  { semana: 54, pesoFemea: 4025, pesoMacho: 4870, gadFemea: 160, gadMacho: 148, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 61.9, producaoAlojada: 58.20, pesoOvo: 69,   relacaoMF: 7.20,  uniformidade: 85, stdViabilidade: 92.43 },
  { semana: 55, pesoFemea: 4040, pesoMacho: 4900, gadFemea: 159, gadMacho: 148, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 60.7, producaoAlojada: 56.90, pesoOvo: 69,   relacaoMF: 7.17,  uniformidade: 85, stdViabilidade: 92.23 },
  { semana: 56, pesoFemea: 4055, pesoMacho: 4930, gadFemea: 159, gadMacho: 149, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 59.5, producaoAlojada: 55.70, pesoOvo: 69,   relacaoMF: 7.13,  uniformidade: 85, stdViabilidade: 92.03 },
  { semana: 57, pesoFemea: 4070, pesoMacho: 4960, gadFemea: 158, gadMacho: 150, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 58.3, producaoAlojada: 54.40, pesoOvo: 69,   relacaoMF: 7.10,  uniformidade: 85, stdViabilidade: 91.83 },
  { semana: 58, pesoFemea: 4085, pesoMacho: 4990, gadFemea: 158, gadMacho: 150, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 57.1, producaoAlojada: 53.20, pesoOvo: 70,   relacaoMF: 7.07,  uniformidade: 85, stdViabilidade: 91.73 },
  { semana: 59, pesoFemea: 4100, pesoMacho: 5020, gadFemea: 157, gadMacho: 151, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 55.9, producaoAlojada: 52.00, pesoOvo: 70,   relacaoMF: 7.03,  uniformidade: 85, stdViabilidade: 91.63 },
  { semana: 60, pesoFemea: 4115, pesoMacho: 5050, gadFemea: 157, gadMacho: 151, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 54.7, producaoAlojada: 50.80, pesoOvo: 70,   relacaoMF: 7.00,  uniformidade: 85, stdViabilidade: 91.53 },
  { semana: 61, pesoFemea: 4130, pesoMacho: 5080, gadFemea: 156, gadMacho: 152, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 53.5, producaoAlojada: 49.50, pesoOvo: 70,   relacaoMF: 6.97,  uniformidade: 85, stdViabilidade: 91.43 },
  { semana: 62, pesoFemea: 4145, pesoMacho: 5110, gadFemea: 156, gadMacho: 153, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 52.3, producaoAlojada: 48.30, pesoOvo: 70,   relacaoMF: 6.93,  uniformidade: 85, stdViabilidade: 91.33 },
  { semana: 63, pesoFemea: 4160, pesoMacho: 5140, gadFemea: 155, gadMacho: 153, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 51.1, producaoAlojada: 47.10, pesoOvo: 70,   relacaoMF: 6.90,  uniformidade: 85, stdViabilidade: 91.23 },
  { semana: 64, pesoFemea: 4175, pesoMacho: 5170, gadFemea: 155, gadMacho: 154, ganhoSemFemea: 15,  ganhoSemMacho: 30,  producao: 49.9, producaoAlojada: 45.90, pesoOvo: 70,   relacaoMF: 6.87,  uniformidade: 85, stdViabilidade: 91.13 },
];

// Aviários padrão com técnicos responsáveis
export const AVIARIOS_PADRAO = [
  { id: 'av1', nome: 'Aviário 1', tecnico: 'Camila Bueno',    stdUnif: 90, cv: 7 },
  { id: 'av2', nome: 'Aviário 2', tecnico: 'Jesus Carlos',    stdUnif: 90, cv: 7 },
  { id: 'av3', nome: 'Aviário 3', tecnico: 'Beatriz Ferreira', stdUnif: 90, cv: 7 },
  { id: 'av4', nome: 'Aviário 4', tecnico: 'Thatiane Vieira', stdUnif: 85, cv: 6 },
];

export const REFERENCIA_COBB500 = [
  { semana: 20, pesoFemea: 2450, pesoMacho: 3200, producao: 5,  uniformidade: 88, relacaoMF: 10.0 },
  { semana: 22, pesoFemea: 2600, pesoMacho: 3380, producao: 25, uniformidade: 87, relacaoMF: 9.8  },
  { semana: 24, pesoFemea: 2780, pesoMacho: 3580, producao: 72, uniformidade: 86, relacaoMF: 9.5  },
  { semana: 26, pesoFemea: 2900, pesoMacho: 3750, producao: 84, uniformidade: 85, relacaoMF: 9.2  },
  { semana: 28, pesoFemea: 2980, pesoMacho: 3850, producao: 86, uniformidade: 84, relacaoMF: 9.0  },
  { semana: 30, pesoFemea: 3020, pesoMacho: 3900, producao: 83, uniformidade: 83, relacaoMF: 8.7  },
  { semana: 32, pesoFemea: 3050, pesoMacho: 3950, producao: 79, uniformidade: 83, relacaoMF: 8.5  },
  { semana: 36, pesoFemea: 3100, pesoMacho: 4000, producao: 70, uniformidade: 82, relacaoMF: 8.0  },
  { semana: 40, pesoFemea: 3150, pesoMacho: 4050, producao: 60, uniformidade: 81, relacaoMF: 7.8  },
  { semana: 44, pesoFemea: 3180, pesoMacho: 4100, producao: 50, uniformidade: 80, relacaoMF: 7.5  },
  { semana: 48, pesoFemea: 3200, pesoMacho: 4150, producao: 40, uniformidade: 79, relacaoMF: 7.3  },
  { semana: 52, pesoFemea: 3220, pesoMacho: 4200, producao: 30, uniformidade: 78, relacaoMF: 7.0  },
  { semana: 60, pesoFemea: 3250, pesoMacho: 4250, producao: 15, uniformidade: 77, relacaoMF: 6.8  },
];

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  tecnico: 'Técnico',
  viewer: 'Viewer',
};

export const LINHAGEM_COLORS: Record<string, string> = {
  Cobb500: 'bg-red-100 text-red-800',
  Ross308: 'bg-gray-100 text-gray-800',
  Ross708: 'bg-zinc-100 text-zinc-800',
  Hubbard: 'bg-stone-100 text-stone-800',
  Outro: 'bg-neutral-100 text-neutral-700',
};
