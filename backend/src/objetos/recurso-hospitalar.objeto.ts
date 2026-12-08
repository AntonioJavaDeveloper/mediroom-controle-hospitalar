export class RecursoHospitalar {
    constructor(
        public id: number,
        public nome: string,
        public patrimonio: string,
        private disponivel: boolean
    ) {}

    reservar(): void {
        if (!this.disponivel) {
            throw new Error(
                'O recurso informado não está disponível para retirada'
            );
        }

        this.disponivel = false;
    }

    liberarReserva(): void {
        if (this.disponivel) {
            throw new Error(
                'O recurso informado já está disponível para retirada'
            );
        }

        this.disponivel = true;
    }

    verificarDisponibilidade(): boolean {
        return this.disponivel;
    }
}