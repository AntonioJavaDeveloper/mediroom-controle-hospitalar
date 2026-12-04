import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'nome_recursos' })
export class NomeRecursoEntity {
    @PrimaryGeneratedColumn({ name: 'id', type: 'integer' })
    id!: number;

    @Column({ name: 'tipo_id', type: 'integer' })
    tipoId!: number;

    @Column({ name: 'nome', type: 'varchar', length: 120 })
    nome!: string;

    @Column({ name: 'descricao', type: 'text', nullable: true })
    descricao!: string | null;
}
