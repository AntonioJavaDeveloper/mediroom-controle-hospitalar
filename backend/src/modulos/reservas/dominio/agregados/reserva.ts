import { NormalizadorReserva } from '@/modulos/reservas/dominio/normalizadores/normalizador-reserva';
import { ValidadorReserva } from '@/modulos/reservas/dominio/validadores/validador-reserva';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';

interface DadosReserva {
    recursoId: number;
    responsavelId: number;
    procedimento: string;
    dataRetirada: Date;
}

interface DadosReservaPersistida extends DadosReserva {
    id: number;
    uuid: string;
    dataDevolucao: Date | null;
}

export class Reserva {
    private constructor(
        private readonly id: number | null,
        private readonly uuid: string | null,
        private readonly recursoId: number,
        private readonly responsavelId: number,
        private procedimento: string,
        private readonly dataRetirada: Date,
        private dataDevolucao: Date | null,
    ) {}

    static criar(dados: DadosReserva): Reserva {
        ValidadorReserva.validarIdRecurso(dados.recursoId);
        ValidadorReserva.validarIdResponsavel(dados.responsavelId);

        const procedimento = NormalizadorReserva.normalizarProcedimento(dados.procedimento);

        ValidadorReserva.validarProcedimento(procedimento);
        ValidadorReserva.validarData(dados.dataRetirada, 'data de retirada');

        return new Reserva(
            null,
            null,
            dados.recursoId,
            dados.responsavelId,
            procedimento,
            new Date(dados.dataRetirada.getTime()),
            null,
        );
    }

    static reconstituir(dados: DadosReservaPersistida): Reserva {
        ValidadorReserva.validarId(dados.id);
        ValidadorReserva.validarUuid(dados.uuid);
        ValidadorReserva.validarIdRecurso(dados.recursoId);
        ValidadorReserva.validarIdResponsavel(dados.responsavelId);

        const procedimento = NormalizadorReserva.normalizarProcedimento(dados.procedimento);

        ValidadorReserva.validarProcedimento(procedimento);
        ValidadorReserva.validarData(dados.dataRetirada, 'data de retirada');

        if (dados.dataDevolucao !== null) {
            ValidadorReserva.validarDataDevolucao(dados.dataRetirada, dados.dataDevolucao);
        }

        return new Reserva(
            dados.id,
            dados.uuid.toLowerCase(),
            dados.recursoId,
            dados.responsavelId,
            procedimento,
            new Date(dados.dataRetirada.getTime()),
            dados.dataDevolucao === null ? null : new Date(dados.dataDevolucao.getTime()),
        );
    }

    registrarDevolucao(dataDevolucao: Date): void {
        if (this.dataDevolucao !== null) {
            throw new ReservaInvalida('Esta reserva já foi devolvida.');
        }

        ValidadorReserva.validarDataDevolucao(this.dataRetirada, dataDevolucao);

        this.dataDevolucao = new Date(dataDevolucao.getTime());
    }

    desfazerDevolucao(): void {
        if (this.dataDevolucao === null) {
            throw new ReservaInvalida('Esta reserva não está devolvida.');
        }

        this.dataDevolucao = null;
    }

    estaAtiva(): boolean {
        return this.dataDevolucao === null;
    }

    obterId(): number | null {
        return this.id;
    }

    obterUuid(): string | null {
        return this.uuid;
    }

    obterRecursoId(): number {
        return this.recursoId;
    }

    obterResponsavelId(): number {
        return this.responsavelId;
    }

    obterProcedimento(): string {
        return this.procedimento;
    }

    obterDataRetirada(): Date {
        return new Date(this.dataRetirada.getTime());
    }

    obterDataDevolucao(): Date | null {
        return this.dataDevolucao === null ? null : new Date(this.dataDevolucao.getTime());
    }
}
