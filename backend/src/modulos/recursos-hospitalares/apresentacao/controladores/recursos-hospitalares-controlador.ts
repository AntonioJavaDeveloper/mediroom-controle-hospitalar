import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';

import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';
import type { ExcluirRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/excluir-recurso-hospitalar-dados';

import type { AtualizarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/atualizar-recurso-hospitalar';
import type { CadastrarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/cadastrar-recurso-hospitalar';
import type { ConsultarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar';
import type { ConsultarRecursoHospitalarPorPatrimonio } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/consultar-recurso-hospitalar-por-patrimonio';
import type { ExcluirRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/excluir-recurso-hospitalar';
import type { ListarRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/listar-recursos-hospitalares';
import type { MarcarRecursoComoDisponivel } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/marcar-recurso-como-disponivel';
import type { MarcarRecursoComoIndisponivel } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/marcar-recurso-como-indisponivel';

import type { AtualizarRecursoHospitalarEntrada } from '@/modulos/recursos-hospitalares/apresentacao/dtos/entrada/atualizar-recurso-hospitalar-entrada';
import type { CadastrarRecursoHospitalarEntrada } from '@/modulos/recursos-hospitalares/apresentacao/dtos/entrada/cadastrar-recurso-hospitalar-entrada';
import type { RecursoHospitalarSaida } from '@/modulos/recursos-hospitalares/apresentacao/dtos/saida/recurso-hospitalar-saida';

import { RecursoHospitalarMapeador } from '@/modulos/recursos-hospitalares/apresentacao/mapeadores/recurso-hospitalar-mapeador';

export class RecursosHospitalaresControlador {
    constructor(
        private readonly cadastrarRecursoHospitalar: CadastrarRecursoHospitalar,
        private readonly atualizarRecursoHospitalar: AtualizarRecursoHospitalar,
        private readonly consultarRecursoHospitalar: ConsultarRecursoHospitalar,
        private readonly consultarRecursoHospitalarPorPatrimonio: ConsultarRecursoHospitalarPorPatrimonio,
        private readonly excluirRecursoHospitalar: ExcluirRecursoHospitalar,
        private readonly listarRecursosHospitalares: ListarRecursosHospitalares,
        private readonly marcarRecursoComoDisponivel: MarcarRecursoComoDisponivel,
        private readonly marcarRecursoComoIndisponivel: MarcarRecursoComoIndisponivel,
    ) {}

    async cadastrar(dados: CadastrarRecursoHospitalarEntrada): Promise<RecursoHospitalarSaida> {
        const recurso = await this.cadastrarRecursoHospitalar.executar(dados);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }

    async atualizar(
        uuid: string,
        dados: AtualizarRecursoHospitalarEntrada,
    ): Promise<RecursoHospitalarSaida> {
        const dadosAtualizacao: AtualizarRecursoHospitalarDados = {
            uuid,
            nome: dados.nome,
            patrimonio: dados.patrimonio,
        };

        const recurso = await this.atualizarRecursoHospitalar.executar(dadosAtualizacao);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }

    async consultar(uuid: string): Promise<RecursoHospitalarSaida> {
        const recurso = await this.consultarRecursoHospitalar.executar(uuid);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }

    async consultarPorPatrimonio(patrimonio: string): Promise<RecursoHospitalarSaida> {
        const recurso = await this.consultarRecursoHospitalarPorPatrimonio.executar(patrimonio);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }

    async excluir(uuid: string): Promise<void> {
        const dados: ExcluirRecursoHospitalarDados = { uuid };

        await this.excluirRecursoHospitalar.executar(dados);
    }

    async listar(
        pagina: number,
        limite: number,
    ): Promise<ResultadoPaginado<RecursoHospitalarSaida>> {
        const resultado = await this.listarRecursosHospitalares.executar(pagina, limite);

        return {
            itens: resultado.itens.map((recurso) => RecursoHospitalarMapeador.paraSaida(recurso)),
            totalItens: resultado.totalItens,
        };
    }

    async marcarComoDisponivel(uuid: string): Promise<RecursoHospitalarSaida> {
        const recurso = await this.marcarRecursoComoDisponivel.executar(uuid);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }

    async marcarComoIndisponivel(uuid: string): Promise<RecursoHospitalarSaida> {
        const recurso = await this.marcarRecursoComoIndisponivel.executar(uuid);

        return RecursoHospitalarMapeador.paraSaida(recurso);
    }
}
