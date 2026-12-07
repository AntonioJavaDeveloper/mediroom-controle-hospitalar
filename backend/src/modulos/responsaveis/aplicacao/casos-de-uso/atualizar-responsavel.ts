import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';
import type { AtualizarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/atualizar-responsavel-dados';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';

export class AtualizarResponsavel {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(dados: AtualizarResponsavelDados): Promise<Responsavel> {
        const responsavel = await this.repositorio.buscarPorUuid(dados.uuid);

        if (!responsavel) {
            throw new ResponsavelNaoEncontrado(dados.uuid);
        }

        const id = responsavel.obterId();

        if (id === null) {
            throw new ResponsavelNaoEncontrado(dados.uuid);
        }

        const credenciaisExistentes = await this.repositorio.existeComCredenciais(
            dados.credenciais,
            id,
        );

        if (credenciaisExistentes) {
            throw new ResponsavelJaExiste(dados.credenciais);
        }

        responsavel.atualizar({
            nome: dados.nome,
            credenciais: dados.credenciais,
            setor: dados.setor,
        });

        const responsavelAtualizado = await this.repositorio.atualizar(responsavel);

        if (!responsavelAtualizado) {
            throw new ResponsavelNaoEncontrado(dados.uuid);
        }

        return responsavelAtualizado;
    }
}
