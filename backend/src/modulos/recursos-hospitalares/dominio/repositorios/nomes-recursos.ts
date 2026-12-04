import { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';

export interface NomesRecursos {
    salvar(nomeRecurso: NomeRecurso): Promise<NomeRecurso>;

    atualizar(nomeRecurso: NomeRecurso): Promise<NomeRecurso | null>;

    excluir(id: number): Promise<boolean>;

    buscarPorId(id: number): Promise<NomeRecurso | null>;

    existeComNome(nome: string, ignorarId?: number): Promise<boolean>;

    listar(): Promise<NomeRecurso[]>;

    existeComTipoId(tipoId: number): Promise<boolean>;

    contarPorTipoId(tipoId: number): Promise<number>;
}
