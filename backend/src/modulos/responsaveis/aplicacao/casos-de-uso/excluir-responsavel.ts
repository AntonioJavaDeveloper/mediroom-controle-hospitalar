import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import type { ExcluirResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/excluir-responsavel-dados';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';

export class ExcluirResponsavel {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(dados: ExcluirResponsavelDados): Promise<void> {
        const responsavel = await this.repositorio.buscarPorUuid(dados.uuid);

        if (!responsavel) {
            throw new ResponsavelNaoEncontrado(dados.uuid);
        }

        const excluido = await this.repositorio.excluir(dados.uuid);

        if (!excluido) {
            throw new ResponsavelNaoEncontrado(dados.uuid);
        }
    }
}
