import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

export interface RecursosHospitalares {
    salvar(recursoHospitalar: RecursoHospitalar): Promise<RecursoHospitalar>;

    atualizar(recursoHospitalar: RecursoHospitalar): Promise<RecursoHospitalar | null>;

    excluir(id: number): Promise<boolean>;

    buscarPorId(id: number): Promise<RecursoHospitalar | null>;

    existeComPatrimonio(patrimonio: CodigoPatrimonio, ignorarId?: number): Promise<boolean>;

    listar(): Promise<RecursoHospitalar[]>;

    existeComNomeRecursoId(nomeRecursoId: number): Promise<boolean>;

    contarPorNomeRecursoId(nomeRecursoId: number): Promise<number>;

    buscarPorPatrimonio(patrimonio: CodigoPatrimonio): Promise<RecursoHospitalar | null>;
}
