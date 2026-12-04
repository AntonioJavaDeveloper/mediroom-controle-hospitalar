
import { NomeRecursoInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-invalido';

export interface DadosNomeRecurso {
    tipoId: number;
    nome: string;
    descricao?: string | null;
}

export class NomeRecurso {
    private _tipoId: number;
    private _nome: string;
    private _descricao: string | null;

    private constructor(
        public readonly id: number | null,
        tipoId: number,
        nome: string,
        descricao: string | null,
    ) {
        this._tipoId = tipoId;
        this._nome = nome;
        this._descricao = descricao;
    }

    public get tipoId(): number {
        return this._tipoId;
    }

    public get nome(): string {
        return this._nome;
    }

    public get descricao(): string | null {
        return this._descricao;
    }

    public static criar(dados: DadosNomeRecurso): NomeRecurso {
        const nome = dados.nome.trim();

        if (!nome) {
            throw new NomeRecursoInvalido('O nome do recurso não pode ser vazio.');
        }

        if (!Number.isInteger(dados.tipoId) || dados.tipoId <= 0) {
            throw new NomeRecursoInvalido(
                'O identificador do tipo deve ser um inteiro positivo.',
            );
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

        return new NomeRecurso(
            id,
            nomeRecurso.tipoId,
            nomeRecurso.nome,
            nomeRecurso.descricao,
        );
    }

    public atualizar(dados: DadosNomeRecurso): void {
        const nome = dados.nome.trim();

        if (!nome) {
            throw new NomeRecursoInvalido('O nome do recurso não pode ser vazio.');
        }

        if (!Number.isInteger(dados.tipoId) || dados.tipoId <= 0) {
            throw new NomeRecursoInvalido(
                'O identificador do tipo deve ser um inteiro positivo.',
            );
        }

        this._tipoId = dados.tipoId;
        this._nome = nome;
        this._descricao = dados.descricao ?? null;
    }
}
