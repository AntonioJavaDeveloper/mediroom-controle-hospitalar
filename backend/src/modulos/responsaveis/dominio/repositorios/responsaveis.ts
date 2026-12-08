import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';

export interface Responsaveis {
    salvar(responsavel: Responsavel): Promise<Responsavel>;

    atualizar(responsavel: Responsavel): Promise<Responsavel | null>;

    excluir(uuid: string): Promise<boolean>;

    buscarPorUuid(uuid: string): Promise<Responsavel | null>;

    buscarPorUuidParaAtualizacao(uuid: string): Promise<Responsavel | null>;

    buscarPorIdInterno(id: number): Promise<Responsavel | null>;

    buscarPorCredenciais(credenciais: string): Promise<Responsavel | null>;

    existeComCredenciais(credenciais: string, ignorarId?: number): Promise<boolean>;

    listar(deslocamento: number, limite: number): Promise<ResultadoPaginado<Responsavel>>;
}
