import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import { NormalizadorResponsavel } from '@/modulos/responsaveis/dominio/normalizadores/normalizador-responsavel';

import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';
import type { CadastrarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/cadastrar-responsavel-dados';

export class CadastrarResponsavel {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(dados: CadastrarResponsavelDados): Promise<Responsavel> {
        const credenciais = NormalizadorResponsavel.normalizarCredenciais(dados.credenciais);

        const responsavelExistente = await this.repositorio.existeComCredenciais(credenciais);

        if (responsavelExistente) {
            throw new ResponsavelJaExiste(credenciais);
        }

        const responsavel = Responsavel.criar({
            ...dados,
            credenciais,
        });

        return this.repositorio.salvar(responsavel);
    }
}
