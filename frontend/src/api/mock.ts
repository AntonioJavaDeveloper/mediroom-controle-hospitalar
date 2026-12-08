import { ErroApi } from './erros.js';
import { SIMULAR_CONFLITO } from './config.js';
import type { Recurso, Reserva, NovaRetirada, NovoRecurso } from '../tipos.js';

const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
let conflitoJaSimulado = false;

// Mesmos dados do design (design/png/Desktop/02 · Painel de recursos.png)
const recursos: Recurso[] = [
  { id: 1, nome: 'Sala Cirúrgica 03', patrimonio: 'PAT-SC-003', disponivel: false },
  { id: 2, nome: 'Sala Cirúrgica 05', patrimonio: 'PAT-SC-005', disponivel: true },
  { id: 3, nome: 'Desfibrilador Bifásico 02', patrimonio: 'PAT-EQ-0142', disponivel: true },
  { id: 4, nome: 'Ultrassom Portátil 01', patrimonio: 'PAT-EQ-0087', disponivel: false },
  { id: 5, nome: 'Monitor Multiparâmetro 04', patrimonio: 'PAT-EQ-0210', disponivel: false },
  { id: 6, nome: 'Videolaringoscópio 01', patrimonio: 'PAT-EQ-0408', disponivel: true },
  { id: 7, nome: 'Ultrassom Portátil 02', patrimonio: 'PAT-EQ-0091', disponivel: true },
  { id: 8, nome: 'Ultrassom Portátil 03', patrimonio: 'PAT-EQ-0093', disponivel: true },
  { id: 9, nome: 'Sala Cirúrgica 01', patrimonio: 'PAT-SC-001', disponivel: true },
  { id: 10, nome: 'Sala Cirúrgica 02', patrimonio: 'PAT-SC-002', disponivel: false },
  { id: 11, nome: 'Bomba de Infusão 01', patrimonio: 'PAT-EQ-0121', disponivel: true },
  { id: 12, nome: 'Aspirador Cirúrgico 01', patrimonio: 'PAT-EQ-0122', disponivel: false },
];

const reservas: Reserva[] = [
  { id: 1, recurso_id: 1, responsavel: 'Dr. Paulo Mendes', setor: 'Cardiologia',
    procedimento: 'Revascularização do miocárdio', data_retirada: '2026-12-02T10:30:00.000Z', data_devolucao: null },
  { id: 2, recurso_id: 4, responsavel: 'Dr. Rafael Costa', setor: 'Emergência',
    procedimento: 'Avaliação FAST (trauma)', data_retirada: '2026-12-02T10:15:00.000Z', data_devolucao: null },
  { id: 3, recurso_id: 5, responsavel: 'Dr. Bruno Lima', setor: 'Neurocirurgia',
    procedimento: 'Microcirurgia de coluna', data_retirada: '2026-12-02T12:05:00.000Z', data_devolucao: null },
  { id: 4, recurso_id: 3, responsavel: 'Enf. Juliana Alves', setor: 'UTI Adulto',
    procedimento: 'Cardioversão elétrica', data_retirada: '2026-12-02T11:55:00.000Z',
    data_devolucao: '2026-12-02T13:31:00.000Z' },
  { id: 5, recurso_id: 10, responsavel: 'Dra. Camila Torres', setor: 'Ortopedia',
    procedimento: 'Artroscopia de joelho', data_retirada: '2026-12-08T11:40:00.000Z',
    data_devolucao: null },
  { id: 6, recurso_id: 12, responsavel: 'Enf. Patrícia Nunes', setor: 'UTI Adulto',
    procedimento: 'Aspiração de vias aéreas', data_retirada: '2026-12-08T12:10:00.000Z',
    data_devolucao: null },
  // ...adicione mais para testar a paginação do histórico
];

// Cenário da F-07: com o conflito ligado, o Ultrassom 01 aparece livre
// (painel desatualizado) e é tomado por outra equipe na primeira tentativa.
// Assim a tela de bloqueio mostra as duas alternativas do design: 02 e 03.
if (SIMULAR_CONFLITO) {
  const ultrassom01 = recursos.find((recurso) => recurso.id === 4);

  if (ultrassom01) {
    ultrassom01.disponivel = true;
  }

  const indice = reservas.findIndex(
    (reserva) => reserva.recurso_id === 4 && reserva.data_devolucao === null
  );

  if (indice >= 0) {
    reservas.splice(indice, 1);
  }
}

// O cenário de conflito remove uma reserva da lista; por isso o próximo id
// vem do maior id existente, e não do tamanho do array (evita id repetido).
function proximoIdReserva(): number {
  return reservas.reduce((maior, reserva) => Math.max(maior, reserva.id), 0) + 1;
}

export async function listarRecursos(): Promise<Recurso[]> {
  await esperar(600);
  return structuredClone(recursos); // devolve uma CÓPIA, como uma API de verdade
}

export async function listarReservas(): Promise<Reserva[]> {
  await esperar(600);
  return structuredClone(reservas);
}

export async function registrarRetirada(dados: NovaRetirada): Promise<Reserva> {
  await esperar(600);
  const recurso = recursos.find((r) => r.id === dados.recurso_id);
  if (!recurso) throw new ErroApi(404, 'Recurso não encontrado.');
  if (!dados.responsavel.trim() || !dados.procedimento.trim()) {
    throw new ErroApi(400, 'Informe o responsável e o procedimento.');
  }

  // Para testar a F-07: finge que outra pessoa retirou há 3h27min.
  if (SIMULAR_CONFLITO && !conflitoJaSimulado) {
    conflitoJaSimulado = true;
    recurso.disponivel = false;

    const retiradaSimulada = new Date(
      Date.now() - (3 * 60 + 27) * 60 * 1000
    ).toISOString();

    reservas.push({ id: proximoIdReserva(), recurso_id: recurso.id, responsavel: 'Dr. Rafael Costa',
      setor: 'Emergência', procedimento: 'Avaliação FAST (trauma)',
      data_retirada: retiradaSimulada, data_devolucao: null });
  }

  if (!recurso.disponivel) {
    const ativa = reservas.find((r) => r.recurso_id === recurso.id && r.data_devolucao === null);
    throw new ErroApi(409, `${recurso.nome} já está em uso.`, ativa);
  }

  recurso.disponivel = false;
  const nova: Reserva = { id: proximoIdReserva(), ...dados, data_retirada: new Date().toISOString(), data_devolucao: null };
  reservas.push(nova);
  return structuredClone(nova);
}

export async function registrarDevolucao(reservaId: number): Promise<Reserva> {
  await esperar(600);
  const reserva = reservas.find((r) => r.id === reservaId);
  if (!reserva) throw new ErroApi(404, 'Reserva não encontrada.');
  if (reserva.data_devolucao) throw new ErroApi(409, 'Esta devolução já foi registrada.');
  reserva.data_devolucao = new Date().toISOString();
  const recurso = recursos.find((r) => r.id === reserva.recurso_id);
  if (recurso) recurso.disponivel = true;
  return structuredClone(reserva);
}

export async function cadastrarRecurso(dados: NovoRecurso): Promise<Recurso> {
  await esperar(600);
  const dono = recursos.find((r) => r.patrimonio === dados.patrimonio);
  if (dono) throw new ErroApi(409, `Este código já pertence ao ${dono.nome}.`, dono);
  const novo: Recurso = { id: recursos.length + 1, ...dados };
  recursos.push(novo);
  return structuredClone(novo);
}
