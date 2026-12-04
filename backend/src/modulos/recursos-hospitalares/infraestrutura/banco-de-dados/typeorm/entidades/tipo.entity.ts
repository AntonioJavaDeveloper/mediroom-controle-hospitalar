import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'tipos' })
export class TipoEntity {
    @PrimaryGeneratedColumn({ name: 'id', type: 'integer' })
    id!: number;

    @Column({ name: 'nome', type: 'varchar', length: 100 })
    nome!: string;

    @Column({ name: 'descricao', type: 'text', nullable: true })
    descricao!: string | null;
}
