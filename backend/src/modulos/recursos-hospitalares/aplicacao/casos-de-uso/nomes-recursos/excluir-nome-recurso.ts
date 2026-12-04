import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';
import { NomeRecursoEmUso } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-em-uso';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ExcluirNomeRecurso {
    constructor(
        private readonly nomesRecursos: NomesRecursos,
        private readonly recursosHospitalares: RecursosHospitalares,
    ) {}

    public async executar(id: number): Promise<void> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(id);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        const possuiRecursosHospitalares =
            await this.recursosHospitalares.existeComNomeRecursoId(id);

        if (possuiRecursosHospitalares) {
            throw new NomeRecursoEmUso();
        }

        const excluido = await this.nomesRecursos.excluir(id);

        if (!excluido) {
            throw new NomeRecursoNaoEncontrado();
        }
    }
}
