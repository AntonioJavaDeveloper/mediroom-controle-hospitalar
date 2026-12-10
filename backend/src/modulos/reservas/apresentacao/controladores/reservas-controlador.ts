import type { CadastrarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/cadastrar-reserva';
import type { ConsultarReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/consultar-reserva';
import type { DesfazerDevolucaoReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/desfazer-devolucao-reserva';
import type { ListarReservas } from '@/modulos/reservas/aplicacao/casos-de-uso/listar-reservas';
import type { RegistrarDevolucaoReserva } from '@/modulos/reservas/aplicacao/casos-de-uso/registrar-devolucao-reserva';
import type { CadastrarReservaEntrada } from '@/modulos/reservas/apresentacao/dtos/entrada/cadastrar-reserva-entrada';
import type { ReservaSaida } from '@/modulos/reservas/apresentacao/dtos/saida/reserva-saida';
import { ReservasMapeador } from '@/modulos/reservas/apresentacao/mapeadores/reservas-mapeador';

export class ReservasControlador {
    constructor(
        private readonly cadastrarReserva: CadastrarReserva,
        private readonly consultarReserva: ConsultarReserva,
        private readonly listarReservas: ListarReservas,
        private readonly registrarDevolucaoReserva: RegistrarDevolucaoReserva,
        private readonly desfazerDevolucaoReserva: DesfazerDevolucaoReserva,
    ) {}

    async cadastrar(dados: CadastrarReservaEntrada): Promise<ReservaSaida> {
        const reserva = await this.cadastrarReserva.executar(dados);
        const uuid = reserva.obterUuid();

        if (uuid === null) {
            throw new Error('A reserva cadastrada não possui UUID.');
        }

        const reservaConsulta = await this.consultarReserva.executar(uuid);

        return ReservasMapeador.paraSaida(reservaConsulta);
    }

    async consultar(uuid: string): Promise<ReservaSaida> {
        const reserva = await this.consultarReserva.executar(uuid);

        return ReservasMapeador.paraSaida(reserva);
    }

    async listar(pagina: number, limite: number) {
        const resultado = await this.listarReservas.executar(pagina, limite);

        return {
            itens: resultado.itens.map((reserva) => ReservasMapeador.paraSaida(reserva)),
            totalItens: resultado.totalItens,
        };
    }

    async registrarDevolucao(uuid: string): Promise<ReservaSaida> {
        const reserva = await this.registrarDevolucaoReserva.executar(uuid);
        const reservaUuid = reserva.obterUuid();

        if (reservaUuid === null) {
            throw new Error('A reserva devolvida não possui UUID.');
        }

        const reservaConsulta = await this.consultarReserva.executar(reservaUuid);

        return ReservasMapeador.paraSaida(reservaConsulta);
    }

    async desfazerDevolucao(uuid: string): Promise<ReservaSaida> {
        const reserva = await this.desfazerDevolucaoReserva.executar(uuid);
        const reservaUuid = reserva.obterUuid();

        if (reservaUuid === null) {
            throw new Error('A reserva reaberta não possui UUID.');
        }

        const reservaConsulta = await this.consultarReserva.executar(reservaUuid);

        return ReservasMapeador.paraSaida(reservaConsulta);
    }
}
