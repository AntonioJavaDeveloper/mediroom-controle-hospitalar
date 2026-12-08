import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';
import type { TransacoesRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/transacoes-recursos-hospitalares';
import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

export class AtualizarRecursoHospitalar {
    constructor(private readonly transacoes: TransacoesRecursosHospitalares) {}

    async executar(dados: AtualizarRecursoHospitalarDados): Promise<RecursoHospitalar> {
        return this.transacoes.executar(async (unidadeDeTrabalho) => {
            const repositorio = unidadeDeTrabalho.recursosHospitalares;

            const recurso = await repositorio.buscarPorUuidParaAtualizacao(dados.uuid);

            if (!recurso) {
                throw new RecursoHospitalarNaoEncontrado(dados.uuid);
            }

            const id = recurso.obterId();

            if (id === null) {
                throw new RecursoHospitalarNaoEncontrado(dados.uuid);
            }

            const patrimonio = CodigoPatrimonio.criar(dados.patrimonio);

            const patrimonioExistente = await repositorio.existeComPatrimonio(patrimonio, id);

            if (patrimonioExistente) {
                throw new RecursoHospitalarJaExiste(patrimonio.obterValor());
            }

            recurso.atualizar({
                nome: dados.nome,
                patrimonio: dados.patrimonio,
                disponivel: recurso.estaDisponivel(),
            });

            const recursoAtualizado = await repositorio.atualizar(recurso);

            if (recursoAtualizado === null) {
                throw new RecursoHospitalarNaoEncontrado(dados.uuid);
            }

            return recursoAtualizado;
        });
    }
}
