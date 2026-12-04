import { Repository } from 'typeorm';

import { Tipo } from '@/modulos/recursos-hospitalares/dominio/agregados/tipo';
import type { Tipos } from '@/modulos/recursos-hospitalares/dominio/repositorios/tipos';

import { TipoEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/tipo.entity';

export class TypeOrmTipos implements Tipos {
    constructor(private readonly repositorio: Repository<TipoEntity>) {}

    public async salvar(tipo: Tipo): Promise<Tipo> {
        const entidade = this.repositorio.create({
            nome: tipo.nome,
            descricao: tipo.descricao,
        });

        const entidadeSalva = await this.repositorio.save(entidade);

        return Tipo.reconstituir(entidadeSalva.id, {
            nome: entidadeSalva.nome,
            descricao: entidadeSalva.descricao,
        });
    }

    public async atualizar(tipo: Tipo): Promise<Tipo | null> {
        if (tipo.id === null) {
            return null;
        }

        const entidade = await this.repositorio.findOneBy({
            id: tipo.id,
        });

        if (!entidade) {
            return null;
        }

        entidade.nome = tipo.nome;
        entidade.descricao = tipo.descricao;

        const entidadeAtualizada = await this.repositorio.save(entidade);

        return Tipo.reconstituir(entidadeAtualizada.id, {
            nome: entidadeAtualizada.nome,
            descricao: entidadeAtualizada.descricao,
        });
    }

    public async excluir(id: number): Promise<boolean> {
        const resultado = await this.repositorio.delete(id);

        return (resultado.affected ?? 0) > 0;
    }

    public async buscarPorId(id: number): Promise<Tipo | null> {
        const entidade = await this.repositorio.findOneBy({ id });

        if (!entidade) {
            return null;
        }

        return Tipo.reconstituir(entidade.id, {
            nome: entidade.nome,
            descricao: entidade.descricao,
        });
    }

    public async existeComNome(nome: string, ignorarId?: number): Promise<boolean> {
        const consulta = this.repositorio
            .createQueryBuilder('tipo')
            .where('tipo.nome = :nome', { nome });

        if (ignorarId !== undefined) {
            consulta.andWhere('tipo.id != :ignorarId', { ignorarId });
        }

        return (await consulta.getCount()) > 0;
    }

    public async listar(): Promise<Tipo[]> {
        const entidades = await this.repositorio.find({
            order: { id: 'ASC' },
        });

        return entidades.map((entidade) =>
            Tipo.reconstituir(entidade.id, {
                nome: entidade.nome,
                descricao: entidade.descricao,
            }),
        );
    }
}
