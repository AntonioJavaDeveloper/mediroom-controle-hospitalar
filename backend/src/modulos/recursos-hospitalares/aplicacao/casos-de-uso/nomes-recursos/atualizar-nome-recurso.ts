import { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';
import { NomeRecursoJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-ja-existe';
import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';
import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { AtualizarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-nome-recurso-dados';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class AtualizarNomeRecurso {
    constructor(
        private readonly tipos: Tipos,
        private readonly nomesRecursos: NomesRecursos,
    ) {}

    public async executar(id: number, dados: AtualizarNomeRecursoDados): Promise<NomeRecurso> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(id);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        const tipo = await this.tipos.buscarPorId(dados.tipoId);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        const nome = dados.nome.trim();

        const nomeJaExiste = await this.nomesRecursos.existeComNome(nome, id);

        if (nomeJaExiste) {
            throw new NomeRecursoJaExiste();
        }

        nomeRecurso.atualizar({
            tipoId: dados.tipoId,
            nome,
            descricao: dados.descricao ?? null,
        });

        const nomeRecursoAtualizado = await this.nomesRecursos.atualizar(nomeRecurso);

        if (!nomeRecursoAtualizado) {
            throw new NomeRecursoNaoEncontrado();
        }

        return nomeRecursoAtualizado;
    }
}
