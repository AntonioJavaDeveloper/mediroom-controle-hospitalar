import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ListarResponsaveis {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(pagina: number, limite: number): Promise<ResultadoPaginado<Responsavel>> {
        const deslocamento = (pagina - 1) * limite;

        return this.repositorio.listar(deslocamento, limite);
    }
}
