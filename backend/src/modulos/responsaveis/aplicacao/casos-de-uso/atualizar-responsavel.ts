import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import { NormalizadorResponsavel } from '@/modulos/responsaveis/dominio/normalizadores/normalizador-responsavel';

import type { TransacoesResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/transacoes-responsaveis';
import type { AtualizarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/atualizar-responsavel-dados';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';

export class AtualizarResponsavel {
    constructor(private readonly transacoes: TransacoesResponsaveis) {}

    async executar(dados: AtualizarResponsavelDados): Promise<Responsavel> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const repositorio = unidadeDeTrabalho.responsaveis;

            const responsavel = await repositorio.buscarPorUuidParaAtualizacao(dados.uuid);

            if (!responsavel) {
                throw new ResponsavelNaoEncontrado(dados.uuid);
            }

            const id = responsavel.obterId();

            if (id === null) {
                throw new ResponsavelNaoEncontrado(dados.uuid);
            }

            const credenciais = NormalizadorResponsavel.normalizarCredenciais(dados.credenciais);

            const credenciaisExistentes = await repositorio.existeComCredenciais(credenciais, id);

            if (credenciaisExistentes) {
                throw new ResponsavelJaExiste(credenciais);
            }

            responsavel.atualizar({
                nome: dados.nome,
                credenciais,
                setor: dados.setor,
            });

            const responsavelAtualizado = await repositorio.atualizar(responsavel);

            if (responsavelAtualizado === null) {
                throw new ResponsavelNaoEncontrado(dados.uuid);
            }

            return responsavelAtualizado;
        });
    }
}
