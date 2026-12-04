import { NomeRecursoInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-invalido';

export interface DadosNomeRecurso {
    tipoId: number;
    nome: string;
    descricao?: string | null;
}

export class NomeRecurso {
    private constructor(
        public readonly id: number | null,
        public readonly tipoId: number,
        public readonly nome: string,
        public readonly descricao: string | null,
    ) {}

    public static criar(dados: DadosNomeRecurso): NomeRecurso {
        const nome = dados.nome.trim();

        if (!nome) {
            throw new NomeRecursoInvalido('O nome do recurso não pode ser vazio.');
        }

        if (!Number.isInteger(dados.tipoId) || dados.tipoId <= 0) {
            throw new NomeRecursoInvalido('O identificador do tipo deve ser um inteiro positivo.');
        }

        return new NomeRecurso(null, dados.tipoId, nome, dados.descricao ?? null);
    }

    public static reconstituir(id: number, dados: DadosNomeRecurso): NomeRecurso {
        if (!Number.isInteger(id) || id <= 0) {
            throw new NomeRecursoInvalido(
                'O identificador do nome de recurso deve ser um inteiro positivo.',
            );
        }

        const nomeRecurso = NomeRecurso.criar(dados);

        return new NomeRecurso(id, nomeRecurso.tipoId, nomeRecurso.nome, nomeRecurso.descricao);
    }
}
