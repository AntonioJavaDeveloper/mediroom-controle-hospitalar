import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class ConsultarTipo {
    constructor(private readonly tipos: Tipos) {}

    public async executar(id: number): Promise<Tipo> {
        const tipo = await this.tipos.buscarPorId(id);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        return tipo;
    }
}
