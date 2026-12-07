import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import type { TransacoesRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/transacoes-recursos-hospitalares';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

export class MarcarRecursoComoIndisponivel {
    constructor(private readonly transacoes: TransacoesRecursosHospitalares) {}

    async executar(uuid: string): Promise<RecursoHospitalar> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const repositorio = unidadeDeTrabalho.recursosHospitalares;

            const recurso = await repositorio.buscarPorUuidParaAtualizacao(uuid);

            if (!recurso) {
                throw new RecursoHospitalarNaoEncontrado(uuid);
            }

            recurso.marcarComoIndisponivel();

            const recursoAtualizado = await repositorio.atualizar(recurso);

            if (recursoAtualizado === null) {
                throw new RecursoHospitalarNaoEncontrado(uuid);
            }

            return recursoAtualizado;
        });
    }
}
