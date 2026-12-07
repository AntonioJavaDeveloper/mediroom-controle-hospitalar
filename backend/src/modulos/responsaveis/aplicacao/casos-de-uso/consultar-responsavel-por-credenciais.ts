import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ConsultarResponsavelPorCredenciais {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(credenciais: string): Promise<Responsavel> {
        const responsavel = await this.repositorio.buscarPorCredenciais(credenciais);

        if (!responsavel) {
            throw new ResponsavelNaoEncontrado(credenciais);
        }

        return responsavel;
    }
}
