import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ListarResponsaveis {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(): Promise<Responsavel[]> {
        return this.repositorio.listar();
    }
}
