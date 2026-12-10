import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import type { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { RecursoHospitalarIndisponivel } from '@/modulos/reservas/dominio/erros/recurso-hospitalar-indisponivel';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarNaoEncontradoPorId } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-id';

const JANELA_DESFAZER_MS = 5 * 60 * 1000;

export class DesfazerDevolucaoReserva {
    constructor(private readonly transacoes: TransacoesReservas) {}

    async executar(uuid: string): Promise<Reserva> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const reserva = await unidadeDeTrabalho.reservas.buscarPorUuidParaAtualizacao(uuid);

            if (!reserva) {
                throw new ReservaNaoEncontrada(uuid);
            }

            const dataDevolucao = reserva.obterDataDevolucao();

            if (dataDevolucao === null) {
                throw new ReservaInvalida('Esta reserva não está devolvida.');
            }

            if (Date.now() - dataDevolucao.getTime() > JANELA_DESFAZER_MS) {
                throw new ReservaInvalida('O prazo para desfazer a devolução expirou.');
            }

            const recursoId = reserva.obterRecursoId();

            const recurso =
                await unidadeDeTrabalho.recursosHospitalares.buscarPorIdInternoParaAtualizacao(
                    recursoId,
                );

            if (!recurso) {
                throw new RecursoHospitalarNaoEncontradoPorId(recursoId);
            }

            const recursoUuid = recurso.obterUuid();

            if (recursoUuid === null) {
                throw new ReservaInvalida(
                    'Não foi possível identificar o recurso hospitalar associado à reserva.',
                );
            }

            if (!recurso.estaDisponivel()) {
                throw new RecursoHospitalarIndisponivel(recursoUuid);
            }

            if (await unidadeDeTrabalho.reservas.existeReservaAtivaParaRecurso(recursoId)) {
                throw new RecursoHospitalarIndisponivel(recursoUuid);
            }

            reserva.desfazerDevolucao();
            recurso.marcarComoIndisponivel();

            const reservaAtualizada = await unidadeDeTrabalho.reservas.atualizar(reserva);

            if (reservaAtualizada === null) {
                throw new ReservaNaoEncontrada(uuid);
            }

            const recursoAtualizado =
                await unidadeDeTrabalho.recursosHospitalares.atualizar(recurso);

            if (recursoAtualizado === null) {
                throw new RecursoHospitalarNaoEncontrado(recursoUuid);
            }

            return reservaAtualizada;
        });
    }
}
