import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class ContarNomesRecursosPorTipo {
    constructor(
        private readonly tipos: Tipos,
        private readonly nomesRecursos: NomesRecursos,
    ) {}

    public async executar(tipoId: number): Promise<number> {
        const tipo = await this.tipos.buscarPorId(tipoId);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        return this.nomesRecursos.contarPorTipoId(tipoId);
    }
}
