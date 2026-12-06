import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';
import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

export class AtualizarRecursoHospitalar {
    constructor(private readonly repositorio: RecursosHospitalares) {}

    async executar(dados: AtualizarRecursoHospitalarDados): Promise<RecursoHospitalar> {
        const recurso = await this.repositorio.buscarPorUuid(dados.uuid);

        if (!recurso) {
            throw new RecursoHospitalarNaoEncontrado(dados.uuid);
        }

        const id = recurso.obterId();

        if (id === null) {
            throw new RecursoHospitalarNaoEncontrado(dados.uuid);
        }

        const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

        const patrimonioExistente = await this.repositorio.existeComPatrimonio(patrimonio, id);

        if (patrimonioExistente) {
            throw new RecursoHospitalarJaExiste(patrimonio.obterValor());
        }

        recurso.atualizar({
            nome: dados.nome,
            patrimonio: dados.patrimonio,
            disponivel: recurso.estaDisponivel(),
        });

        const recursoAtualizado = await this.repositorio.atualizar(recurso);

        if (!recursoAtualizado) {
            throw new RecursoHospitalarNaoEncontrado(dados.uuid);
        }

        return recursoAtualizado;
    }
}
