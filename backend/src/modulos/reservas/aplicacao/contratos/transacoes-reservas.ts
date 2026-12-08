import type { UnidadeDeTrabalhoReservas } from '@/modulos/reservas/aplicacao/contratos/unidade-de-trabalho-reservas';

export interface TransacoesReservas {
    executar<T>(operacao: (unidadeDeTrabalho: UnidadeDeTrabalhoReservas) => Promise<T>): Promise<T>;
}
