import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { ConsultasReservas } from '@/modulos/reservas/aplicacao/contratos/consultas-reservas';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';

export class ListarReservas {
    constructor(private readonly consultas: ConsultasReservas) {}

    async executar(pagina: number, limite: number): Promise<ResultadoPaginado<ReservaConsulta>> {
        const deslocamento = (pagina - 1) * limite;

        return this.consultas.listar(deslocamento, limite);
    }
}
