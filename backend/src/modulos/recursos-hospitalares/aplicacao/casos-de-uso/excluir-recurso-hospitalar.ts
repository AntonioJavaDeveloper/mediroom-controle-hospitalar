import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { ExcluirRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/excluir-recurso-hospitalar-dados';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ExcluirRecursoHospitalar {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(dados: ExcluirRecursoHospitalarDados): Promise<void> {
        const recurso = await this.repositorio.buscarPorUuid(dados.uuid);

        if (!recurso) {
            throw new RecursoHospitalarNaoEncontrado(dados.uuid);
        }

        const excluido = await this.repositorio.excluir(dados.uuid);

        if (!excluido) {
            throw new RecursoHospitalarNaoEncontrado(dados.uuid);
        }
    }
}
