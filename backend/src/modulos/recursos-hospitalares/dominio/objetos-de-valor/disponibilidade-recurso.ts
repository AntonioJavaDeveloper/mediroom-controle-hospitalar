export class DisponibilidadeRecurso {
    private constructor(
        public readonly disponivel: boolean,
    ) {}

    public static disponivel(): DisponibilidadeRecurso {
        return new DisponibilidadeRecurso(true);
    }

    public static indisponivel(): DisponibilidadeRecurso {
        return new DisponibilidadeRecurso(false);
    }

    public igual(outro: DisponibilidadeRecurso): boolean {
        return this.disponivel === outro.disponivel;
    }
}