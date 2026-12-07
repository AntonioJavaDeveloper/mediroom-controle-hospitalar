import type { UnidadeDeTrabalhoResponsaveis } from '@/modulos/responsaveis/aplicacao/contratos/unidade-de-trabalho-responsaveis';

export interface TransacoesResponsaveis {
    executar<T>(
        operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoResponsaveis) => Promise<T>,
    ): Promise<T>;
}
