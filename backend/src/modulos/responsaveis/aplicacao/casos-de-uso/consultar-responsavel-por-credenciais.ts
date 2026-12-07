import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import { NormalizadorResponsavel } from '@/modulos/responsaveis/dominio/normalizadores/normalizador-responsavel';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ConsultarResponsavelPorCredenciais {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(credenciais: string): Promise<Responsavel> {
        const credenciaisNormalizadas = NormalizadorResponsavel.normalizarCredenciais(credenciais);

        const responsavel = await this.repositorio.buscarPorCredenciais(credenciaisNormalizadas);

        if (!responsavel) {
            throw new ResponsavelNaoEncontrado(credenciaisNormalizadas);
        }

        return responsavel;
    }
}
