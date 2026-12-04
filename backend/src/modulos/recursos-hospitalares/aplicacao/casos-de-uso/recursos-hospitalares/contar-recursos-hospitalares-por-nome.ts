import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ContarRecursosHospitalaresPorNome {
    constructor(
        private readonly nomesRecursos: NomesRecursos,
        private readonly recursosHospitalares: RecursosHospitalares,
    ) {}

    public async executar(nomeRecursoId: number): Promise<number> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(nomeRecursoId);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        return this.recursosHospitalares.contarPorNomeRecursoId(nomeRecursoId);
    }
}
