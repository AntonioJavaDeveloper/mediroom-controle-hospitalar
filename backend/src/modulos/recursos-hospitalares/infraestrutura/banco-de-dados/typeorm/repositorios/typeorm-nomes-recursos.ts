import { Repository } from 'typeorm';

import { NomeRecurso } from '@/modulos/recursos-hospitalares/dominio/agregados/nome-recurso';
import type { NomesRecursos } from '@/modulos/recursos-hospitalares/dominio/repositorios/nomes-recursos';

import { NomeRecursoEntity } from '@/modulos/recursos-hospitalares/infraestrutura/banco-de-dados/typeorm/entidades/nome-recurso.entity';

export class TypeOrmNomesRecursos implements NomesRecursos {
    constructor(private readonly repositorio: Repository<NomeRecursoEntity>) {}

    public async salvar(nomeRecurso: NomeRecurso): Promise<NomeRecurso> {
        const entidade = this.repositorio.create({
            tipoId: nomeRecurso.tipoId,
            nome: nomeRecurso.nome,
            descricao: nomeRecurso.descricao,
        });

        const entidadeSalva = await this.repositorio.save(entidade);

        return NomeRecurso.reconstituir(entidadeSalva.id, {
            tipoId: entidadeSalva.tipoId,
            nome: entidadeSalva.nome,
            descricao: entidadeSalva.descricao,
        });
    }

    public async atualizar(nomeRecurso: NomeRecurso): Promise<NomeRecurso | null> {
        if (nomeRecurso.id === null) {
            return null;
        }

        const entidade = await this.repositorio.findOneBy({
            id: nomeRecurso.id,
        });

        if (!entidade) {
            return null;
        }

        entidade.tipoId = nomeRecurso.tipoId;
        entidade.nome = nomeRecurso.nome;
        entidade.descricao = nomeRecurso.descricao;

        const entidadeAtualizada = await this.repositorio.save(entidade);

        return NomeRecurso.reconstituir(entidadeAtualizada.id, {
            tipoId: entidadeAtualizada.tipoId,
            nome: entidadeAtualizada.nome,
            descricao: entidadeAtualizada.descricao,
        });
    }

    public async excluir(id: number): Promise<boolean> {
        const resultado = await this.repositorio.delete(id);

        return (resultado.affected ?? 0) > 0;
    }

    public async buscarPorId(id: number): Promise<NomeRecurso | null> {
        const entidade = await this.repositorio.findOneBy({ id });

        if (!entidade) {
            return null;
        }

        return NomeRecurso.reconstituir(entidade.id, {
            tipoId: entidade.tipoId,
            nome: entidade.nome,
            descricao: entidade.descricao,
        });
    }

    public async existeComNome(nome: string, ignorarId?: number): Promise<boolean> {
        const consulta = this.repositorio
            .createQueryBuilder('nomeRecurso')
            .where('nomeRecurso.nome = :nome', { nome });

        if (ignorarId !== undefined) {
            consulta.andWhere('nomeRecurso.id != :ignorarId', { ignorarId });
        }

        return (await consulta.getCount()) > 0;
    }

    public async listar(): Promise<NomeRecurso[]> {
        const entidades = await this.repositorio.find({
            order: { id: 'ASC' },
        });

        return entidades.map((entidade) =>
            NomeRecurso.reconstituir(entidade.id, {
                tipoId: entidade.tipoId,
                nome: entidade.nome,
                descricao: entidade.descricao,
            }),
        );
    }

    public async existeComTipoId(tipoId: number): Promise<boolean> {
        return (await this.repositorio.countBy({ tipoId })) > 0;
    }

    public async contarPorTipoId(tipoId: number): Promise<number> {
        return this.repositorio.countBy({ tipoId });
    }
}
