import { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';

import { TipoJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/tipo-ja-existe';

import type { CadastrarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-tipo-dados';

import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

export class CadastrarTipo {
    constructor(private readonly tipos: Tipos) {}

    public async executar(dados: CadastrarTipoDados): Promise<Tipo> {
        const nome = dados.nome.trim();

        const tipoJaExiste = await this.tipos.existeComNome(nome);

        if (tipoJaExiste) {
            throw new TipoJaExiste();
        }

        const tipo = Tipo.criar({
            nome,
            descricao: dados.descricao ?? null,
        });

        return this.tipos.salvar(tipo);
    }
}
