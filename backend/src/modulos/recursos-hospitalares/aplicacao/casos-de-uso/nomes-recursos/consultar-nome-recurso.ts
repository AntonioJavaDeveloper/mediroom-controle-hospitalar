import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';

import type { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

export class ConsultarNomeRecurso {
    constructor(private readonly nomesRecursos: NomesRecursos) {}

    public async executar(id: number): Promise<NomeRecurso> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(id);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        return nomeRecurso;
    }
}
