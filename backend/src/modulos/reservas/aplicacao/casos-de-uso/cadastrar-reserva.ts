import type { TransacoesReservas } from '@/modulos/reservas/aplicacao/contratos/transacoes-reservas';
import type { CadastrarReservaDados } from '@/modulos/reservas/aplicacao/dtos/cadastrar-reserva-dados';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ReservaJaExiste } from '@/modulos/reservas/dominio/erros/reserva-ja-existe';
import { RecursoHospitalarIndisponivel } from '@/modulos/reservas/dominio/erros/recurso-hospitalar-indisponivel';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';

export class CadastrarReserva {
    constructor(private readonly transacoes: TransacoesReservas) {}

    async executar(dados: CadastrarReservaDados): Promise<Reserva> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const recurso =
                await unidadeDeTrabalho.recursosHospitalares.buscarPorUuidParaAtualizacao(
                    dados.recursoUuid,
                );

            if (!recurso) {
                throw new RecursoHospitalarNaoEncontrado(dados.recursoUuid);
            }

            if (!recurso.estaDisponivel()) {
                throw new RecursoHospitalarIndisponivel(dados.recursoUuid);
            }

            const responsavel = await unidadeDeTrabalho.responsaveis.buscarPorUuid(
                dados.responsavelUuid,
            );

            if (!responsavel) {
                throw new ResponsavelNaoEncontrado(dados.responsavelUuid);
            }

            const recursoId = recurso.obterId();
            const responsavelId = responsavel.obterId();

            if (recursoId === null || responsavelId === null) {
                throw new ReservaInvalida('Não foi possível identificar os registros da reserva.');
            }

            if (await unidadeDeTrabalho.reservas.existeReservaAtivaParaRecurso(recursoId)) {
                throw new ReservaJaExiste(recursoId);
            }

            const reserva = Reserva.criar({
                recursoId,
                responsavelId,
                procedimento: dados.procedimento,
                dataRetirada: new Date(),
            });

            recurso.marcarComoIndisponivel();

            const reservaSalva = await unidadeDeTrabalho.reservas.salvar(reserva);

            const recursoAtualizado =
                await unidadeDeTrabalho.recursosHospitalares.atualizar(recurso);

            if (recursoAtualizado === null) {
                throw new RecursoHospitalarNaoEncontrado(dados.recursoUuid);
            }

            return reservaSalva;
        });
    }
}
