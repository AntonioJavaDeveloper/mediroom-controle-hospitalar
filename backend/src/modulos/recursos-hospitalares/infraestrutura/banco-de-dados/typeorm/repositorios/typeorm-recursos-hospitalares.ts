import { Repository } from 'typeorm';

import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import type { RecursosHospitalares } from '@/modulos/recursos-hospitalares/dominio/repositorios/recursos-hospitalares';

import { CodigoPatrimonio } from '@/modulos/recursos-hospitalares/dominio/objetos-de-valor/codigo-patrimonio';

import { RecursoHospitalarEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/recurso-hospitalar.entity';

export class TypeOrmRecursosHospitalares implements RecursosHospitalares {
    constructor(private readonly repositorio: Repository<RecursoHospitalarEntity>) {}

    public async salvar(recursoHospitalar: RecursoHospitalar): Promise<RecursoHospitalar> {
        const entidade = this.repositorio.create({
            nomeRecursoId: recursoHospitalar.nomeRecursoId,
            patrimonio: recursoHospitalar.patrimonio.valor,
            disponivel: recursoHospitalar.estaDisponivel(),
            descricao: recursoHospitalar.descricao,
            localizacao: recursoHospitalar.localizacao,
        });

        const entidadeSalva = await this.repositorio.save(entidade);

        return this.reconstituir(entidadeSalva);
    }

    public async atualizar(
        recursoHospitalar: RecursoHospitalar,
    ): Promise<RecursoHospitalar | null> {
        if (recursoHospitalar.id === null) {
            return null;
        }

        const entidade = await this.repositorio.findOneBy({
            id: recursoHospitalar.id,
        });

        if (!entidade) {
            return null;
        }

        entidade.nomeRecursoId = recursoHospitalar.nomeRecursoId;
        entidade.patrimonio = recursoHospitalar.patrimonio.valor;
        entidade.disponivel = recursoHospitalar.estaDisponivel();
        entidade.descricao = recursoHospitalar.descricao;
        entidade.localizacao = recursoHospitalar.localizacao;
        entidade.atualizadoEm = new Date();

        const entidadeAtualizada = await this.repositorio.save(entidade);

        return this.reconstituir(entidadeAtualizada);
    }

    public async excluir(id: number): Promise<boolean> {
        const resultado = await this.repositorio.delete(id);

        return (resultado.affected ?? 0) > 0;
    }

    public async buscarPorId(id: number): Promise<RecursoHospitalar | null> {
        const entidade = await this.repositorio.findOneBy({ id });

        if (!entidade) {
            return null;
        }

        return this.reconstituir(entidade);
    }

    public async existeComPatrimonio(
        patrimonio: CodigoPatrimonio,
        ignorarId?: number,
    ): Promise<boolean> {
        const consulta = this.repositorio
            .createQueryBuilder('recurso')
            .where('LOWER(recurso.patrimonio) = LOWER(:patrimonio)', {
                patrimonio: patrimonio.valor,
            });

        if (ignorarId !== undefined) {
            consulta.andWhere('recurso.id != :ignorarId', { ignorarId });
        }

        return (await consulta.getCount()) > 0;
    }

    public async listar(): Promise<RecursoHospitalar[]> {
        const entidades = await this.repositorio.find({
            order: { id: 'ASC' },
        });

        return entidades.map((entidade) => this.reconstituir(entidade));
    }

    public async existeComNomeRecursoId(nomeRecursoId: number): Promise<boolean> {
        return (await this.repositorio.countBy({ nomeRecursoId })) > 0;
    }

    public async contarPorNomeRecursoId(nomeRecursoId: number): Promise<number> {
        return this.repositorio.countBy({ nomeRecursoId });
    }

    public async buscarPorPatrimonio(
        patrimonio: CodigoPatrimonio,
    ): Promise<RecursoHospitalar | null> {
        const entidade = await this.repositorio
            .createQueryBuilder('recurso')
            .where('LOWER(recurso.patrimonio) = LOWER(:patrimonio)', {
                patrimonio: patrimonio.valor,
            })
            .getOne();

        if (!entidade) {
            return null;
        }

        return this.reconstituir(entidade);
    }

    private reconstituir(entidade: RecursoHospitalarEntity): RecursoHospitalar {
        return RecursoHospitalar.reconstituir(entidade.id, {
            nomeRecursoId: entidade.nomeRecursoId,
            patrimonio: CodigoPatrimonio.criar(entidade.patrimonio),
            disponivel: entidade.disponivel,
            descricao: entidade.descricao,
            localizacao: entidade.localizacao,
        });
    }
}
