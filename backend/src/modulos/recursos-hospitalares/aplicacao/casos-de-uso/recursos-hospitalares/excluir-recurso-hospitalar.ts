import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';

import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ExcluirRecursoHospitalar {
    constructor(private readonly recursosHospitalares: RecursosHospitalares) {}

    public async executar(id: number): Promise<void> {
        const recursoHospitalar = await this.recursosHospitalares.buscarPorId(id);

        if (!recursoHospitalar) {
            throw new RecursoHospitalarNaoEncontrado();
        }

        const excluido = await this.recursosHospitalares.excluir(id);

        if (!excluido) {
            throw new RecursoHospitalarNaoEncontrado();
        }
    }
}
