import { TipoInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-invalido';

export interface DadosTipo {
    nome: string;
    descricao?: string | null;
}

export class Tipo {
    private _nome: string;
    private _descricao: string | null;

    private constructor(
        public readonly id: number | null,
        nome: string,
        descricao: string | null,
    ) {
        this._nome = nome;
        this._descricao = descricao;
    }

    public get nome(): string {
        return this._nome;
    }

    public get descricao(): string | null {
        return this._descricao;
    }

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

    public atualizar(dados: DadosTipo): void {
        const nome = dados.nome.trim();

        if (!nome) {
            throw new TipoInvalido('O nome do tipo não pode ser vazio.');
        }

        this._nome = nome;
        this._descricao = dados.descricao ?? null;
    }
}
