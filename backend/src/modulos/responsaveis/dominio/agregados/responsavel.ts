import { NormalizadorResponsavel } from '@/modulos/responsaveis/dominio/normalizadores/normalizador-responsavel';
import { ValidadorResponsavel } from '@/modulos/responsaveis/dominio/validadores/validador-responsavel';

interface DadosCadastraisResponsavel {
    nome: string;
    credenciais: string;
    setor: string;
}

interface DadosResponsavelPersistido extends DadosCadastraisResponsavel {
    id: number;
    uuid: string;
}

export class Responsavel {
    private constructor(
        private readonly id: number | null,
        private readonly uuid: string | null,
        private nome: string,
        private credenciais: string,
        private setor: string,
    ) {}

    static criar(dados: DadosCadastraisResponsavel): Responsavel {
        const nome = NormalizadorResponsavel.normalizarNome(dados.nome);
        const credenciais = NormalizadorResponsavel.normalizarCredenciais(dados.credenciais);
        const setor = NormalizadorResponsavel.normalizarSetor(dados.setor);

        ValidadorResponsavel.validarNome(nome);
        ValidadorResponsavel.validarCredenciais(credenciais);
        ValidadorResponsavel.validarSetor(setor);

        return new Responsavel(null, null, nome, credenciais, setor);
    }

    static reconstituir(dados: DadosResponsavelPersistido): Responsavel {
        ValidadorResponsavel.validarId(dados.id);
        ValidadorResponsavel.validarUuid(dados.uuid);

        const nome = NormalizadorResponsavel.normalizarNome(dados.nome);
        const credenciais = NormalizadorResponsavel.normalizarCredenciais(dados.credenciais);
        const setor = NormalizadorResponsavel.normalizarSetor(dados.setor);

        ValidadorResponsavel.validarNome(nome);
        ValidadorResponsavel.validarCredenciais(credenciais);
        ValidadorResponsavel.validarSetor(setor);

        return new Responsavel(dados.id, dados.uuid.toLowerCase(), nome, credenciais, setor);
    }

    atualizar(dados: DadosCadastraisResponsavel): void {
        const nome = NormalizadorResponsavel.normalizarNome(dados.nome);
        const credenciais = NormalizadorResponsavel.normalizarCredenciais(dados.credenciais);
        const setor = NormalizadorResponsavel.normalizarSetor(dados.setor);

        ValidadorResponsavel.validarNome(nome);
        ValidadorResponsavel.validarCredenciais(credenciais);
        ValidadorResponsavel.validarSetor(setor);

        this.nome = nome;
        this.credenciais = credenciais;
        this.setor = setor;
    }

    obterId(): number | null {
        return this.id;
    }

    obterUuid(): string | null {
        return this.uuid;
    }

    obterNome(): string {
        return this.nome;
    }

    obterCredenciais(): string {
        return this.credenciais;
    }

    obterSetor(): string {
        return this.setor;
    }
}
