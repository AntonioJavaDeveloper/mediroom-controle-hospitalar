import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarNaoEncontradoPorId } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-id';

export class RegistrarDevolucaoReserva {
    constructor(private readonly transacoes: TransacoesReservas) {}

    async executar(uuid: string): Promise<Reserva> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const reserva = await unidadeDeTrabalho.reservas.buscarPorUuidParaAtualizacao(uuid);

            if (!reserva) {
                throw new ReservaNaoEncontrada(uuid);
            }

            if (!reserva.estaAtiva()) {
                throw new ReservaInvalida('Esta reserva já foi devolvida.');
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

            reserva.registrarDevolucao(new Date());
            recurso.marcarComoDisponivel();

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
