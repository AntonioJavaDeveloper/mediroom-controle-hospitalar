import type { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';

import type { CadastrarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-nome-recurso-dados';

import type { AtualizarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-nome-recurso-dados';

import { CadastrarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/cadastrar-nome-recurso';

import { ConsultarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/consultar-nome-recurso';

import { ListarNomesRecursos } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/listar-nomes-recursos';

import { AtualizarNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/atualizar-nome-recurso';

import { ExcluirNomeRecurso } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/excluir-nome-recurso';

import { ContarNomesRecursosPorTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/nomes-recursos/contar-nomes-recursos-por-tipo';

export class NomesRecursosController {
    constructor(
        private readonly cadastrarNomeRecurso: CadastrarNomeRecurso,
        private readonly consultarNomeRecurso: ConsultarNomeRecurso,
        private readonly listarNomesRecursos: ListarNomesRecursos,
        private readonly atualizarNomeRecurso: AtualizarNomeRecurso,
        private readonly excluirNomeRecurso: ExcluirNomeRecurso,
        private readonly contarNomesRecursosPorTipo: ContarNomesRecursosPorTipo,
    ) {}

    public async cadastrar(dados: CadastrarNomeRecursoDados): Promise<NomeRecurso> {
        return this.cadastrarNomeRecurso.executar(dados);
    }

    public async consultar(id: number): Promise<NomeRecurso> {
        return this.consultarNomeRecurso.executar(id);
    }

    public async listar(): Promise<NomeRecurso[]> {
        return this.listarNomesRecursos.executar();
    }

    public async atualizar(id: number, dados: AtualizarNomeRecursoDados): Promise<NomeRecurso> {
        return this.atualizarNomeRecurso.executar(id, dados);
    }

    public async excluir(id: number): Promise<void> {
        return this.excluirNomeRecurso.executar(id);
    }

    public async contarPorTipo(tipoId: number): Promise<number> {
        return this.contarNomesRecursosPorTipo.executar(tipoId);
    }
}
