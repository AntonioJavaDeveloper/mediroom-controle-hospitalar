import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

export class MarcarRecursoComoIndisponivel {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(uuid: string): Promise<RecursoHospitalar> {
        const recurso = await this.repositorio.buscarPorUuid(uuid);

        if (!recurso) {
            throw new RecursoHospitalarNaoEncontrado(uuid);
        }

        recurso.marcarComoIndisponivel();

        const recursoAtualizado = await this.repositorio.atualizar(recurso);

        if (!recursoAtualizado) {
            throw new RecursoHospitalarNaoEncontrado(uuid);
        }

        return recursoAtualizado;
    }
}
