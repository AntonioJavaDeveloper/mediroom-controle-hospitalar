import type { UnidadeDeTrabalhoRecursosHospitalares } from '@/modulos/recursos-hospitalares/aplicacao/contratos/unidade-de-trabalho-recursos-hospitalares';

export interface TransacoesRecursosHospitalares {
    executar<T>(
        operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoRecursosHospitalares) => Promise<T>,
    ): Promise<T>;
}
