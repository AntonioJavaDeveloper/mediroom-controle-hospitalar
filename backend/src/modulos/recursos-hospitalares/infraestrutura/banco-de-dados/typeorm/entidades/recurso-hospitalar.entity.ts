import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'recursos_hospitalares' })
export class RecursoHospitalarEntity {
    @PrimaryGeneratedColumn({ name: 'id', type: 'integer' })
    id!: number;

    @Column({ name: 'nome_recursos_id', type: 'integer' })
    nomeRecursoId!: number;

    @Column({ name: 'patrimonio', type: 'varchar', length: 50 })
    patrimonio!: string;

    @Column({ name: 'disponivel', type: 'boolean', default: true })
    disponivel!: boolean;

    @Column({ name: 'descricao', type: 'text', nullable: true })
    descricao!: string | null;

    @Column({
        name: 'localizacao',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    localizacao!: string | null;

    @Column({
        name: 'data_cadastro',
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
    })
    dataCadastro!: Date;

    @Column({
        name: 'atualizado_em',
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
    })
    atualizadoEm!: Date;
}
