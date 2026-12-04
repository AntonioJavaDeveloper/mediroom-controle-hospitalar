import type { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

export class ListarNomesRecursos {
    constructor(private readonly nomesRecursos: NomesRecursos) {}

    public async executar(): Promise<NomeRecurso[]> {
        return this.nomesRecursos.listar();
    }
}
