import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ConsultarResponsavel {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(uuid: string): Promise<Responsavel> {
        const responsavel = await this.repositorio.buscarPorUuid(uuid);

        if (!responsavel) {
            throw new ResponsavelNaoEncontrado(uuid);
        }

        return responsavel;
    }
}
