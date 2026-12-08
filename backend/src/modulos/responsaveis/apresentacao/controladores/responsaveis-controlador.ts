import { AtualizarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/atualizar-responsavel';
import { CadastrarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/cadastrar-responsavel';
import { ConsultarResponsavelPorCredenciais } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel-por-credenciais';
import { ConsultarResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/consultar-responsavel';
import { ExcluirResponsavel } from '@/modulos/responsaveis/aplicacao/casos-de-uso/excluir-responsavel';
import { ListarResponsaveis } from '@/modulos/responsaveis/aplicacao/casos-de-uso/listar-responsaveis';

import type { AtualizarResponsavelEntrada } from '@/modulos/responsaveis/apresentacao/dtos/entrada/atualizar-responsavel-entrada';
import type { CadastrarResponsavelEntrada } from '@/modulos/responsaveis/apresentacao/dtos/entrada/cadastrar-responsavel-entrada';
import type { ResponsavelSaida } from '@/modulos/responsaveis/apresentacao/dtos/saida/responsavel-saida';
import { ResponsavelMapeador } from '@/modulos/responsaveis/apresentacao/mapeadores/responsavel-mapeador';

export class ResponsaveisControlador {
    constructor(
        private readonly cadastrarResponsavel: CadastrarResponsavel,
        private readonly atualizarResponsavel: AtualizarResponsavel,
        private readonly consultarResponsavel: ConsultarResponsavel,
        private readonly consultarResponsavelPorCredenciais: ConsultarResponsavelPorCredenciais,
        private readonly listarResponsaveis: ListarResponsaveis,
        private readonly excluirResponsavel: ExcluirResponsavel,
    ) {}

    async cadastrar(dados: CadastrarResponsavelEntrada): Promise<ResponsavelSaida> {
        const responsavel = await this.cadastrarResponsavel.executar(dados);

        return ResponsavelMapeador.paraSaida(responsavel);
    }

    async atualizar(uuid: string, dados: AtualizarResponsavelEntrada): Promise<ResponsavelSaida> {
        const responsavel = await this.atualizarResponsavel.executar({
            uuid,
            ...dados,
        });

        return ResponsavelMapeador.paraSaida(responsavel);
    }

    async consultar(uuid: string): Promise<ResponsavelSaida> {
        const responsavel = await this.consultarResponsavel.executar(uuid);

        return ResponsavelMapeador.paraSaida(responsavel);
    }

    async consultarPorCredenciais(credenciais: string): Promise<ResponsavelSaida> {
        const responsavel = await this.consultarResponsavelPorCredenciais.executar(credenciais);

        return ResponsavelMapeador.paraSaida(responsavel);
    }

    async listar(pagina: number, limite: number) {
        const resultado = await this.listarResponsaveis.executar(pagina, limite);

        return {
            itens: resultado.itens.map((responsavel) => ResponsavelMapeador.paraSaida(responsavel)),
            totalItens: resultado.totalItens,
        };
    }

    async excluir(uuid: string): Promise<void> {
        await this.excluirResponsavel.executar({ uuid });
    }
}
