import type { ResultadoPaginado } from '@/compartilhado/dominio/repositorios/resultado-paginado';
import type { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

export interface RecursosHospitalares {
    salvar(recurso: RecursoHospitalar): Promise<RecursoHospitalar>;

    atualizar(recurso: RecursoHospitalar): Promise<RecursoHospitalar | null>;

    excluir(uuid: string): Promise<boolean>;

    buscarPorIdInterno(id: number): Promise<RecursoHospitalar | null>;

    buscarPorIdInternoParaAtualizacao(id: number): Promise<RecursoHospitalar | null>;

    buscarPorUuid(uuid: string): Promise<RecursoHospitalar | null>;

    buscarPorUuidParaAtualizacao(uuid: string): Promise<RecursoHospitalar | null>;

    buscarPorPatrimonio(patrimonio: CodigoPatrimonio): Promise<RecursoHospitalar | null>;

    existeComPatrimonio(patrimonio: CodigoPatrimonio, ignorarId?: number): Promise<boolean>;

    listar(deslocamento: number, limite: number): Promise<ResultadoPaginado<RecursoHospitalar>>;
}
