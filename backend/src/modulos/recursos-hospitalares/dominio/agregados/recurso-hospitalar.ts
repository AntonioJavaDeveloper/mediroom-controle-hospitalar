import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import { NormalizadorRecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/normalizadores/normalizador-recurso-hospitalar';
import { ValidadorRecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/validadores/validador-recurso-hospitalar';
import { ValidadorDisponibilidadeRecurso } from '@/modulos/recursos-hospitalares/dominio/validadores/validador-disponibilidade-recurso';

interface DadosCadastraisRecursoHospitalar {
    nome: string;
    patrimonio: string;
}

interface DadosRecursoHospitalar extends DadosCadastraisRecursoHospitalar {
    disponivel: boolean;
}

interface DadosRecursoHospitalarPersistido extends DadosRecursoHospitalar {
    id: number;
    uuid: string;
}

export class RecursoHospitalar {
    private constructor(
        private readonly id: number | null,
        private readonly uuid: string | null,
        private nome: string,
        private patrimonio: CodigoPatrimonio,
        private disponivel: boolean,
    ) {}

    static criar(dados: DadosRecursoHospitalar): RecursoHospitalar {
        const nome = NormalizadorRecursoHospitalar.normalizarNomeRecurso(dados.nome);

        ValidadorRecursoHospitalar.validarNome(nome);
        ValidadorRecursoHospitalar.validarDisponibilidade(dados.disponivel);

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        return new RecursoHospitalar(null, null, nome, patrimonio, dados.disponivel);
    }

    static reconstituir(dados: DadosRecursoHospitalarPersistido): RecursoHospitalar {
        ValidadorRecursoHospitalar.validarId(dados.id);
        ValidadorRecursoHospitalar.validarUuid(dados.uuid);
        ValidadorRecursoHospitalar.validarDisponibilidade(dados.disponivel);

        const nome = NormalizadorRecursoHospitalar.normalizarNomeRecurso(dados.nome);

        ValidadorRecursoHospitalar.validarNome(nome);

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        return new RecursoHospitalar(
            dados.id,
            dados.uuid.toLowerCase(),
            nome,
            patrimonio,
            dados.disponivel,
        );
    }

    atualizar(dados: DadosRecursoHospitalar): void {
        const nome = NormalizadorRecursoHospitalar.normalizarNomeRecurso(dados.nome);

        ValidadorRecursoHospitalar.validarNome(nome);

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        this.nome = nome;
        this.patrimonio = patrimonio;
    }

    marcarComoIndisponivel(): void {
        ValidadorDisponibilidadeRecurso.validarIndisponibilidade(this.disponivel);

        this.disponivel = false;
    }

    marcarComoDisponivel(): void {
        ValidadorDisponibilidadeRecurso.validarDisponibilidade(this.disponivel);

        this.disponivel = true;
    }
    estaDisponivel(): boolean {
        return this.disponivel;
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

    obterPatrimonio(): CodigoPatrimonio {
        return this.patrimonio;
    }
}
