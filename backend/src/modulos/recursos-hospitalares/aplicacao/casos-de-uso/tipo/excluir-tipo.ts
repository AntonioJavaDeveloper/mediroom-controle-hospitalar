import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class ExcluirTipo {
    constructor(private readonly tipos: Tipos) {}

    public async executar(id: number): Promise<void> {
        const tipo = await this.tipos.buscarPorId(id);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        const excluido = await this.tipos.excluir(id);

        if (!excluido) {
            throw new TipoNaoEncontrado();
        }
    }
}
