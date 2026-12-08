export class MovimentacaoReserva {
    private data_devolucao: Date | null;

    constructor(
        public id: number,
        public recurso_id: number,
        public responsavel_id: number,
        public procedimento: string,
        public data_retirada: Date,
        data_devolucao: Date | null = null
    ) {
        this.data_devolucao = data_devolucao;
    }

    devolverRecurso(): void {
        if (this.data_devolucao !== null) {
            throw new Error(
                'O recurso informado já foi devolvido anteriormente'
            );
        }

        this.data_devolucao = new Date();
    }

    verificarDataDevolucao(): Date | null {
        return this.data_devolucao;
    }
}