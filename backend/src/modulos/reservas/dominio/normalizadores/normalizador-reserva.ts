export class NormalizadorReserva {
    static normalizarProcedimento(procedimento: string): string {
        return procedimento.trim().replace(/\s+/g, ' ');
    }
}
