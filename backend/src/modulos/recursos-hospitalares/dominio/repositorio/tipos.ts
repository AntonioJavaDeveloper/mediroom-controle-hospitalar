import { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';

export interface Tipos {
    salvar(tipo: Tipo): Promise<Tipo>;

    atualizar(tipo: Tipo): Promise<Tipo | null>;

    excluir(id: number): Promise<boolean>;

    buscarPorId(id: number): Promise<Tipo | null>;

    existeComNome(nome: string, ignorarId?: number): Promise<boolean>;

    listar(): Promise<Tipo[]>;
}
