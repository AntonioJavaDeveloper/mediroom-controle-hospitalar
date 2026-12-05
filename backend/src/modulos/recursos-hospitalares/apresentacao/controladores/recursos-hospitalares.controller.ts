import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import type { CadastrarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-recurso-hospitalar-dados';

import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';

import { CadastrarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/cadastrar-recurso-hospitalar';

import { ConsultarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/consultar-recurso-hospitalar';

import { ConsultarRecursoHospitalarPorPatrimonio } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/consultar-recurso-hospitalar-por-patrimonio';

import { ListarRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/listar-recursos-hospitalares';

import { AtualizarRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/atualizar-recurso-hospitalar';

import { ExcluirRecursoHospitalar } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/excluir-recurso-hospitalar';

import { ContarRecursosHospitalaresPorNome } from '@/modulos/recursos-hospitalares/aplicacao/casos-de-uso/recursos-hospitalares/contar-recursos-hospitalares-por-nome';

export class RecursosHospitalaresController {
    constructor(
        private readonly cadastrarRecursoHospitalar: CadastrarRecursoHospitalar,
        private readonly consultarRecursoHospitalar: ConsultarRecursoHospitalar,
        private readonly consultarRecursoHospitalarPorPatrimonio: ConsultarRecursoHospitalarPorPatrimonio,
        private readonly listarRecursosHospitalares: ListarRecursosHospitalares,
        private readonly atualizarRecursoHospitalar: AtualizarRecursoHospitalar,
        private readonly excluirRecursoHospitalar: ExcluirRecursoHospitalar,
        private readonly contarRecursosHospitalaresPorNome: ContarRecursosHospitalaresPorNome,
    ) {}

    public async cadastrar(dados: CadastrarRecursoHospitalarDados): Promise<RecursoHospitalar> {
        return this.cadastrarRecursoHospitalar.executar(dados);
    }

    public async consultar(id: number): Promise<RecursoHospitalar> {
        return this.consultarRecursoHospitalar.executar(id);
    }

    public async consultarPorPatrimonio(patrimonio: string): Promise<RecursoHospitalar> {
        return this.consultarRecursoHospitalarPorPatrimonio.executar(patrimonio);
    }

    public async listar(): Promise<RecursoHospitalar[]> {
        return this.listarRecursosHospitalares.executar();
    }

    public async atualizar(
        id: number,
        dados: AtualizarRecursoHospitalarDados,
    ): Promise<RecursoHospitalar> {
        return this.atualizarRecursoHospitalar.executar(id, dados);
    }

    public async excluir(id: number): Promise<void> {
        return this.excluirRecursoHospitalar.executar(id);
    }

    public async contarPorNome(nomeRecursoId: number): Promise<number> {
        return this.contarRecursosHospitalaresPorNome.executar(nomeRecursoId);
    }
}
