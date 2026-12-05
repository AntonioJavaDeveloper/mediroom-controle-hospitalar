import type { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';

import type { CadastrarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-tipo-dados';

import type { AtualizarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-tipo-dados';

import { CadastrarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/cadastrar-tipo';

import { ConsultarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/consultar-tipo';

import { ListarTipos } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/listar-tipos';

import { AtualizarTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/atualizar-tipo';

import { ExcluirTipo } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/tipo/excluir-tipo';

export class TiposController {
    constructor(
        private readonly cadastrarTipo: CadastrarTipo,
        private readonly consultarTipo: ConsultarTipo,
        private readonly listarTipos: ListarTipos,
        private readonly atualizarTipo: AtualizarTipo,
        private readonly excluirTipo: ExcluirTipo,
    ) {}

    public async cadastrar(dados: CadastrarTipoDados): Promise<Tipo> {
        return this.cadastrarTipo.executar(dados);
    }

    public async consultar(id: number): Promise<Tipo> {
        return this.consultarTipo.executar(id);
    }

    public async listar(): Promise<Tipo[]> {
        return this.listarTipos.executar();
    }

    public async atualizar(id: number, dados: AtualizarTipoDados): Promise<Tipo> {
        return this.atualizarTipo.executar(id, dados);
    }

    public async excluir(id: number): Promise<void> {
        return this.excluirTipo.executar(id);
    }
}
