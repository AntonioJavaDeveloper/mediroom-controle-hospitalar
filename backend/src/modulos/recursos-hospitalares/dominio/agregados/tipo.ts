import { TipoInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-invalido';

export interface DadosTipo {
    nome: string;
    descricao?: string | null;
}

export class Tipo {
    private constructor(
        public readonly id: number | null,
        public readonly nome: string,
        public readonly descricao: string | null,
    ) {}

    public static criar(dados: DadosTipo): Tipo {
        const nome = dados.nome.trim();

        if (!nome) {
            throw new TipoInvalido('O nome do tipo não pode ser vazio.');
        }

        return new Tipo(null, nome, dados.descricao ?? null);
    }

    public static reconstituir(id: number, dados: DadosTipo): Tipo {
        if (!Number.isInteger(id) || id <= 0) {
            throw new TipoInvalido('O identificador do tipo deve ser um inteiro positivo.');
        }

        const tipo = Tipo.criar(dados);

        return new Tipo(id, tipo.nome, tipo.descricao);
    }
}
