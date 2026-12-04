import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';

import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';

import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class AtualizarRecursoHospitalar {
    constructor(
        private readonly nomesRecursos: NomesRecursos,
        private readonly recursosHospitalares: RecursosHospitalares,
    ) {}

    public async executar(
        id: number,
        dados: AtualizarRecursoHospitalarDados,
    ): Promise<RecursoHospitalar> {
        const recursoHospitalar = await this.recursosHospitalares.buscarPorId(id);

        if (!recursoHospitalar) {
            throw new RecursoHospitalarNaoEncontrado();
        }

        const nomeRecurso = await this.nomesRecursos.buscarPorId(dados.nomeRecursoId);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        const patrimonioJaExiste = await this.recursosHospitalares.existeComPatrimonio(
            patrimonio,
            id,
        );

        if (patrimonioJaExiste) {
            throw new RecursoHospitalarJaExiste();
        }

        recursoHospitalar.atualizar({
            nomeRecursoId: dados.nomeRecursoId,
            patrimonio,
            descricao: dados.descricao ?? null,
            localizacao: dados.localizacao ?? null,
        });

        const recursoAtualizado = await this.recursosHospitalares.atualizar(recursoHospitalar);

        if (!recursoAtualizado) {
            throw new RecursoHospitalarNaoEncontrado();
        }

        return recursoAtualizado;
    }
}
