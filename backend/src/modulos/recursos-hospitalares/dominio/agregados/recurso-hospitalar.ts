
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

import { DisponibilidadeRecurso } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/disponibilidade-recurso';

export interface DadosRecursoHospitalar {
    nomeRecursoId: number;
    patrimonio: CodigoPatrimonio;
    descricao?: string | null;
    localizacao?: string | null;
}

export interface DadosRecursoHospitalarPersistido extends DadosRecursoHospitalar {
    disponivel: boolean;
}

export class RecursoHospitalar {
    private _nomeRecursoId: number;
    private _patrimonio: CodigoPatrimonio;
    private _disponibilidade: DisponibilidadeRecurso;
    private _descricao: string | null;
    private _localizacao: string | null;

    private constructor(
        public readonly id: number | null,
        nomeRecursoId: number,
        patrimonio: CodigoPatrimonio,
        disponibilidade: DisponibilidadeRecurso,
        descricao: string | null,
        localizacao: string | null,
    ) {
        this._nomeRecursoId = nomeRecursoId;
        this._patrimonio = patrimonio;
        this._disponibilidade = disponibilidade;
        this._descricao = descricao;
        this._localizacao = localizacao;
    }

    public get nomeRecursoId(): number {
        return this._nomeRecursoId;
    }

    public get patrimonio(): CodigoPatrimonio {
        return this._patrimonio;
    }

    public get disponibilidade(): DisponibilidadeRecurso {
        return this._disponibilidade;
    }

    public get descricao(): string | null {
        return this._descricao;
    }

    public get localizacao(): string | null {
        return this._localizacao;
    }

    public static criar(dados: DadosRecursoHospitalar): RecursoHospitalar {
        if (!Number.isInteger(dados.nomeRecursoId) || dados.nomeRecursoId <= 0) {
            throw new RecursoHospitalarInvalido(
                'O identificador do nome de recurso deve ser um inteiro positivo.',
            );
        }

        return new RecursoHospitalar(
            null,
            dados.nomeRecursoId,
            dados.patrimonio,
            DisponibilidadeRecurso.disponivel(),
            dados.descricao ?? null,
            dados.localizacao ?? null,
        );
    }

    public static reconstituir(
        id: number,
        dados: DadosRecursoHospitalarPersistido,
    ): RecursoHospitalar {
        if (!Number.isInteger(id) || id <= 0) {
            throw new RecursoHospitalarInvalido(
                'O identificador do recurso hospitalar deve ser um inteiro positivo.',
            );
        }

        const recurso = RecursoHospitalar.criar(dados);

        const disponibilidade = dados.disponivel
            ? DisponibilidadeRecurso.disponivel()
            : DisponibilidadeRecurso.indisponivel();

        return new RecursoHospitalar(
            id,
            recurso.nomeRecursoId,
            recurso.patrimonio,
            disponibilidade,
            recurso.descricao,
            recurso.localizacao,
        );
    }

    public atualizar(dados: DadosRecursoHospitalar): void {
        if (!Number.isInteger(dados.nomeRecursoId) || dados.nomeRecursoId <= 0) {
            throw new RecursoHospitalarInvalido(
                'O identificador do nome de recurso deve ser um inteiro positivo.',
            );
        }

        this._nomeRecursoId = dados.nomeRecursoId;
        this._patrimonio = dados.patrimonio;
        this._descricao = dados.descricao ?? null;
        this._localizacao = dados.localizacao ?? null;
    }

    public estaDisponivel(): boolean {
        return this._disponibilidade.disponivel;
    }

    public marcarComoIndisponivel(): void {
        if (!this.estaDisponivel()) {
            throw new RecursoHospitalarInvalido(
                'Não é possível retirar um recurso hospitalar que já está indisponível.',
            );
        }

        this._disponibilidade = DisponibilidadeRecurso.indisponivel();
    }

    public marcarComoDisponivel(): void {
        if (this.estaDisponivel()) {
            throw new RecursoHospitalarInvalido(
                'Não é possível devolver um recurso hospitalar que já está disponível.',
            );
        }

        this._disponibilidade = DisponibilidadeRecurso.disponivel();
    }
}
