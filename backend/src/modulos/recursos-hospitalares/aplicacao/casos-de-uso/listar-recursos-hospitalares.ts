import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ListarRecursosHospitalares {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(pagina: number, limite: number): Promise<ResultadoPaginado<RecursoHospitalar>> {
        const deslocamento = (pagina - 1) * limite;

        return this.repositorio.listar(deslocamento, limite);
    }
}
