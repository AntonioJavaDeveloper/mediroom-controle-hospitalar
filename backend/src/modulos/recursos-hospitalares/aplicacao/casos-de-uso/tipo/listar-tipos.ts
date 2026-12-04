import type { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class ListarTipos {
    constructor(private readonly tipos: Tipos) {}

    public async executar(): Promise<Tipo[]> {
        return this.tipos.listar();
    }
}
