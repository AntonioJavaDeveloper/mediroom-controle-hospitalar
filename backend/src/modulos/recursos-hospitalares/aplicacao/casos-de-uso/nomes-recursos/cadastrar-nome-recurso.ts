import { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';
import { NomeRecursoJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-ja-existe';
import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { CadastrarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-nome-recurso-dados';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class CadastrarNomeRecurso {
    constructor(
        private readonly tipos: Tipos,
        private readonly nomesRecursos: NomesRecursos,
    ) {}

    public async executar(dados: CadastrarNomeRecursoDados): Promise<NomeRecurso> {
        const tipo = await this.tipos.buscarPorId(dados.tipoId);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        const nome = dados.nome.trim();

        const nomeRecursoJaExiste = await this.nomesRecursos.existeComNome(nome);

        if (nomeRecursoJaExiste) {
            throw new NomeRecursoJaExiste();
        }

        const nomeRecurso = NomeRecurso.criar({
            tipoId: dados.tipoId,
            nome,
            descricao: dados.descricao ?? null,
        });

        return this.nomesRecursos.salvar(nomeRecurso);
    }
}
