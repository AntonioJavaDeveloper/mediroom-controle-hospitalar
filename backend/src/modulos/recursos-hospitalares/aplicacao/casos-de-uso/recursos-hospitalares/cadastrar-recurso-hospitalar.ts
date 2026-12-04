import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';

import { NomeRecursoNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/nome-recurso-nao-encontrado';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

import type { CadastrarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-recurso-hospitalar-dados';

import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class CadastrarRecursoHospitalar {
    constructor(
        private readonly nomesRecursos: NomesRecursos,
        private readonly recursosHospitalares: RecursosHospitalares,
    ) {}

    public async executar(dados: CadastrarRecursoHospitalarDados): Promise<RecursoHospitalar> {
        const nomeRecurso = await this.nomesRecursos.buscarPorId(dados.nomeRecursoId);

        if (!nomeRecurso) {
            throw new NomeRecursoNaoEncontrado();
        }

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        const patrimonioJaExiste = await this.recursosHospitalares.existeComPatrimonio(patrimonio);

        if (patrimonioJaExiste) {
            throw new RecursoHospitalarJaExiste();
        }

        const recursoHospitalar = RecursoHospitalar.criar({
            nomeRecursoId: dados.nomeRecursoId,
            patrimonio,
            descricao: dados.descricao ?? null,
            localizacao: dados.localizacao ?? null,
        });

        return this.recursosHospitalares.salvar(recursoHospitalar);
    }
}
