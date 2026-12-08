import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';

export interface ConsultasReservas {
    buscarPorUuid(uuid: string): Promise<ReservaConsulta | null>;

    listar(deslocamento: number, limite: number): Promise<ResultadoPaginado<ReservaConsulta>>;
}
