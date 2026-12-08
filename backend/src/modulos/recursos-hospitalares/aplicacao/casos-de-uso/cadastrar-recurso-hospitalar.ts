import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { CadastrarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-recurso-hospitalar-dados';

export class CadastrarRecursoHospitalar {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(dados: CadastrarRecursoHospitalarDados): Promise<RecursoHospitalar> {
        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        const patrimonioExistente = await this.repositorio.existeComPatrimonio(patrimonio);

        if (patrimonioExistente) {
            throw new RecursoHospitalarJaExiste(patrimonio.obterValor());
        }

        const recurso = RecursoHospitalar.criar(dados);

        return this.repositorio.salvar(recurso);
    }
}
