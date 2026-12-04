import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class ConsultarRecursoHospitalarPorPatrimonio {
    constructor(private readonly recursosHospitalares: RecursosHospitalares) {}

    public async executar(patrimonio: string): Promise<RecursoHospitalar> {
        const codigoPatrimonio = CodigoPatrimonio.criar(patrimonio);

        const recursoHospitalar =
            await this.recursosHospitalares.buscarPorPatrimonio(codigoPatrimonio);

        if (!recursoHospitalar) {
            throw new RecursoHospitalarNaoEncontrado();
        }

        return recursoHospitalar;
    }
}
