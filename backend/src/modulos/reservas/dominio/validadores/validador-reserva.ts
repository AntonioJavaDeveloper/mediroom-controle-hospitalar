import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';

export class ValidadorReserva {
    static validarId(id: number): void {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new ReservaInvalida(
                'O identificador interno da reserva deve ser um inteiro positivo.',
            );
        }
    }

    static validarIdRecurso(recursoId: number): void {
        if (!Number.isSafeInteger(recursoId) || recursoId <= 0) {
            throw new ReservaInvalida(
                'O identificador interno do recurso deve ser um inteiro positivo.',
            );
        }
    }

    static validarIdResponsavel(responsavelId: number): void {
        if (!Number.isSafeInteger(responsavelId) || responsavelId <= 0) {
            throw new ReservaInvalida(
                'O identificador interno do responsável deve ser um inteiro positivo.',
            );
        }
    }

    static validarUuid(uuid: string): void {
        const formatoUuid =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!formatoUuid.test(uuid)) {
            throw new ReservaInvalida('O UUID da reserva é inválido.');
        }
    }

    static validarProcedimento(procedimento: string): void {
        if (!procedimento) {
            throw new ReservaInvalida('O procedimento da reserva é obrigatório.');
        }

        if (Array.from(procedimento).length > 30) {
            throw new ReservaInvalida(
                'O procedimento da reserva deve possuir no máximo 30 caracteres.',
            );
        }
    }

    static validarData(data: Date, campo: string): void {
        if (!(data instanceof Date) || Number.isNaN(data.getTime())) {
            throw new ReservaInvalida(`A ${campo} da reserva é inválida.`);
        }
    }

    static validarDataDevolucao(
        dataRetirada: Date,
        dataDevolucao: Date,
    ): void {
        this.validarData(dataRetirada, 'data de retirada');
        this.validarData(dataDevolucao, 'data de devolução');

        if (dataDevolucao.getTime() < dataRetirada.getTime()) {
            throw new ReservaInvalida(
                'A data de devolução não pode ser anterior à data de retirada.',
            );
        }
    }
}