import { RecursoHospitalarNaoEncontradoPorPatrimonio } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-patrimonio';
import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

export class ConsultarRecursoHospitalarPorPatrimonio {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(patrimonio: string): Promise<RecursoHospitalar> {
        const codigoPatrimonio = CodigoPatrimonio.criar(patrimonio);

        const recurso = await this.repositorio.buscarPorPatrimonio(codigoPatrimonio);

        if (!recurso) {
            throw new RecursoHospitalarNaoEncontradoPorPatrimonio(codigoPatrimonio.obterValor());
        }

        return recurso;
    }
}
