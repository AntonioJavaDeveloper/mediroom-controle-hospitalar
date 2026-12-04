import { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';
import { TipoJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-ja-existe';
import { TipoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-nao-encontrado';

import type { AtualizarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-tipo-dados';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class AtualizarTipo {
    constructor(private readonly tipos: Tipos) {}

    public async executar(id: number, dados: AtualizarTipoDados): Promise<Tipo> {
        const tipo = await this.tipos.buscarPorId(id);

        if (!tipo) {
            throw new TipoNaoEncontrado();
        }

        const nome = dados.nome.trim();

        const tipoJaExiste = await this.tipos.existeComNome(nome, id);

        if (tipoJaExiste) {
            throw new TipoJaExiste();
        }

        tipo.atualizar({
            nome,
            descricao: dados.descricao ?? null,
        });

        const tipoAtualizado = await this.tipos.atualizar(tipo);

        if (!tipoAtualizado) {
            throw new TipoNaoEncontrado();
        }

        return tipoAtualizado;
    }
}
