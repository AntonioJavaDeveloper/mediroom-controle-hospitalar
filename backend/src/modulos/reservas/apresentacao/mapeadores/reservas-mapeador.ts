import type { ReservaConsulta } from '@/modulos/reservas/aplicacao/dtos/reserva-consulta';
import type { ReservaSaida } from '@/modulos/reservas/apresentacao/dtos/saida/reserva-saida';

export class ReservasMapeador {
    static paraSaida(reserva: ReservaConsulta): ReservaSaida {
        return {
            uuid: reserva.uuid,
            recursoUuid: reserva.recursoUuid,
            responsavelUuid: reserva.responsavelUuid,
            procedimento: reserva.procedimento,
            dataRetirada: reserva.dataRetirada.toISOString(),
            dataDevolucao: reserva.dataDevolucao?.toISOString() ?? null,
            ativa: reserva.ativa,
        };
    }
}
