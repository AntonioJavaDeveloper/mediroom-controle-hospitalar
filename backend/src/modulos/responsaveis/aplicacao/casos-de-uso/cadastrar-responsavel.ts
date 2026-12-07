import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import type { Responsaveis } from '@/modulos/responsaveis/dominio/repositorios/responsaveis';
import type { CadastrarResponsavelDados } from '@/modulos/responsaveis/aplicacao/dtos/cadastrar-responsavel-dados';

export class CadastrarResponsavel {
    constructor(private readonly repositorio: Responsaveis) {}

    async executar(dados: CadastrarResponsavelDados): Promise<Responsavel> {
        const responsavelExistente = await this.repositorio.existeComCredenciais(dados.credenciais);

        if (responsavelExistente) {
            throw new ResponsavelJaExiste(dados.credenciais);
        }

        const responsavel = Responsavel.criar(dados);

        return this.repositorio.salvar(responsavel);
    }
}
