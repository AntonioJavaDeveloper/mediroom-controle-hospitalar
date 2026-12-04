import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

export class ExcluirNomeRecurso {
    constructor(private readonly nomesRecursos: NomesRecursos) {}

    public async executar(id: number): Promise<void> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(id);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        const excluido = await this.nomesRecursos.excluir(id);

        if (!excluido) {
            throw new NomeRecursoNaoEncontrado();
        }
    }
}
