import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';
import { TipoEmUso } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-em-uso';

import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

export class ExcluirTipo {
    constructor(
        private readonly tipos: Tipos,
        private readonly nomesRecursos: NomesRecursos,
    ) {}

    public async executar(id: number): Promise<void> {
        const tipo = await this.tipos.buscarPorId(id);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        const possuiNomesRecursos = await this.nomesRecursos.existeComTipoId(id);

        if (possuiNomesRecursos) {
            throw new TipoEmUso();
        }

        const excluido = await this.tipos.excluir(id);

        if (!excluido) {
            throw new TipoNaoEncontrado();
        }
    }
}
