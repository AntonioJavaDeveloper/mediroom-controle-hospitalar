import { describe, expect, it } from 'vitest';
import { Reserva } from '@/modulos/reservas/dominio/agregados/reserva';

describe('Reserva', () => {
    const dataRetirada = new Date('2026-12-01T10:00:00.000Z');

    const dadosValidos = {
        recursoId: 1,
        responsavelId: 2,
        procedimento: 'Manutenção preventiva',
        dataRetirada,
    };

    describe('criar', () => {
        it('deve criar uma reserva com os dados válidos', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva).toBeInstanceOf(Reserva);
            expect(reserva.obterRecursoId()).toBe(1);
            expect(reserva.obterResponsavelId()).toBe(2);
            expect(reserva.obterProcedimento()).toBe('Manutenção preventiva');
        });

        it('deve criar uma reserva com identificadores nulos', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.obterId()).toBeNull();
            expect(reserva.obterUuid()).toBeNull();
        });

        it('deve criar uma reserva ativa', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.estaAtiva()).toBe(true);
            expect(reserva.obterDataDevolucao()).toBeNull();
        });

        it('deve normalizar os espaços do procedimento', () => {
            const reserva = Reserva.criar({
                ...dadosValidos,
                procedimento: '  Manutenção   preventiva  ',
            });

            expect(reserva.obterProcedimento()).toBe('Manutenção preventiva');
        });

        it('deve preservar maiúsculas, minúsculas e acentos do procedimento', () => {
            const reserva = Reserva.criar({
                ...dadosValidos,
                procedimento: 'Revisão Técnica Especial',
            });

            expect(reserva.obterProcedimento()).toBe('Revisão Técnica Especial');
        });

        it('deve rejeitar identificador de recurso igual a zero', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    recursoId: 0,
                }),
            ).toThrow('O identificador interno do recurso deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador de recurso negativo', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    recursoId: -1,
                }),
            ).toThrow('O identificador interno do recurso deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador de recurso decimal', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    recursoId: 1.5,
                }),
            ).toThrow('O identificador interno do recurso deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador de responsável igual a zero', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    responsavelId: 0,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador de responsável negativo', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    responsavelId: -1,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador de responsável decimal', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    responsavelId: 1.5,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar procedimento vazio', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    procedimento: '',
                }),
            ).toThrow('O procedimento da reserva é obrigatório.');
        });

        it('deve rejeitar procedimento contendo apenas espaços', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    procedimento: '   ',
                }),
            ).toThrow('O procedimento da reserva é obrigatório.');
        });

        it('deve rejeitar procedimento com mais de 30 caracteres', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    procedimento: 'A'.repeat(31),
                }),
            ).toThrow('O procedimento da reserva deve possuir no máximo 30 caracteres.');
        });

        it('deve aceitar procedimento com exatamente 30 caracteres', () => {
            const procedimento = 'A'.repeat(30);

            const reserva = Reserva.criar({
                ...dadosValidos,
                procedimento,
            });

            expect(reserva.obterProcedimento()).toBe(procedimento);
        });

        it('deve contar caracteres Unicode corretamente no procedimento', () => {
            const procedimento = 'A'.repeat(30);

            const reserva = Reserva.criar({
                ...dadosValidos,
                procedimento,
            });

            expect(reserva.obterProcedimento()).toBe(procedimento);
        });

        it('deve rejeitar procedimento com mais de 30 caracteres Unicode', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    procedimento: 'A'.repeat(31),
                }),
            ).toThrow('O procedimento da reserva deve possuir no máximo 30 caracteres.');
        });

        it('deve rejeitar data de retirada inválida', () => {
            expect(() =>
                Reserva.criar({
                    ...dadosValidos,
                    dataRetirada: new Date('data inválida'),
                }),
            ).toThrow('A data de retirada da reserva é inválida.');
        });

        it('deve armazenar uma cópia da data de retirada', () => {
            const data = new Date('2026-12-01T10:00:00.000Z');

            const reserva = Reserva.criar({
                ...dadosValidos,
                dataRetirada: data,
            });

            data.setFullYear(2030);

            expect(reserva.obterDataRetirada()).toEqual(new Date('2026-12-01T10:00:00.000Z'));
        });
    });

    describe('reconstituir', () => {
        const dadosPersistidos = {
            id: 10,
            uuid: '550e8400-e29b-41d4-a716-446655440000',
            ...dadosValidos,
            dataDevolucao: null,
        };

        it('deve reconstituir uma reserva ativa', () => {
            const reserva = Reserva.reconstituir(dadosPersistidos);

            expect(reserva).toBeInstanceOf(Reserva);
            expect(reserva.obterId()).toBe(10);
            expect(reserva.obterUuid()).toBe(dadosPersistidos.uuid);
            expect(reserva.estaAtiva()).toBe(true);
            expect(reserva.obterDataDevolucao()).toBeNull();
        });

        it('deve reconstituir uma reserva devolvida', () => {
            const dataDevolucao = new Date('2026-12-02T10:00:00.000Z');

            const reserva = Reserva.reconstituir({
                ...dadosPersistidos,
                dataDevolucao,
            });

            expect(reserva.estaAtiva()).toBe(false);
            expect(reserva.obterDataDevolucao()).toEqual(dataDevolucao);
        });

        it('deve converter o UUID para letras minúsculas', () => {
            const reserva = Reserva.reconstituir({
                ...dadosPersistidos,
                uuid: '550E8400-E29B-41D4-A716-446655440000',
            });

            expect(reserva.obterUuid()).toBe('550e8400-e29b-41d4-a716-446655440000');
        });

        it('deve rejeitar identificador interno igual a zero', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    id: 0,
                }),
            ).toThrow('O identificador interno da reserva deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador interno negativo', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    id: -1,
                }),
            ).toThrow('O identificador interno da reserva deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador interno decimal', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    id: 1.5,
                }),
            ).toThrow('O identificador interno da reserva deve ser um inteiro positivo.');
        });

        it('deve rejeitar UUID inválido', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    uuid: 'uuid-invalido',
                }),
            ).toThrow('O UUID da reserva é inválido.');
        });

        it('deve rejeitar data de retirada inválida', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    dataRetirada: new Date('data inválida'),
                }),
            ).toThrow('A data de retirada da reserva é inválida.');
        });

        it('deve rejeitar data de devolução inválida', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    dataDevolucao: new Date('data inválida'),
                }),
            ).toThrow('A data de devolução da reserva é inválida.');
        });

        it('deve rejeitar devolução anterior à retirada', () => {
            expect(() =>
                Reserva.reconstituir({
                    ...dadosPersistidos,
                    dataDevolucao: new Date('2026-11-30T10:00:00.000Z'),
                }),
            ).toThrow('A data de devolução não pode ser anterior à data de retirada.');
        });

        it('deve aceitar devolução na mesma data da retirada', () => {
            const dataDevolucao = new Date('2026-12-01T10:00:00.000Z');

            const reserva = Reserva.reconstituir({
                ...dadosPersistidos,
                dataDevolucao,
            });

            expect(reserva.estaAtiva()).toBe(false);
            expect(reserva.obterDataDevolucao()).toEqual(dataDevolucao);
        });
    });

    describe('registrarDevolucao', () => {
        it('deve registrar a devolução de uma reserva ativa', () => {
            const reserva = Reserva.criar(dadosValidos);
            const dataDevolucao = new Date('2026-12-02T10:00:00.000Z');

            reserva.registrarDevolucao(dataDevolucao);

            expect(reserva.estaAtiva()).toBe(false);
            expect(reserva.obterDataDevolucao()).toEqual(dataDevolucao);
        });

        it('deve aceitar devolução na mesma data da retirada', () => {
            const reserva = Reserva.criar(dadosValidos);

            reserva.registrarDevolucao(new Date('2026-12-01T10:00:00.000Z'));

            expect(reserva.estaAtiva()).toBe(false);
        });

        it('deve rejeitar data de devolução inválida', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(() => reserva.registrarDevolucao(new Date('data inválida'))).toThrow(
                'A data de devolução da reserva é inválida.',
            );

            expect(reserva.estaAtiva()).toBe(true);
            expect(reserva.obterDataDevolucao()).toBeNull();
        });

        it('deve rejeitar devolução anterior à retirada', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(() => reserva.registrarDevolucao(new Date('2026-11-30T10:00:00.000Z'))).toThrow(
                'A data de devolução não pode ser anterior à data de retirada.',
            );

            expect(reserva.estaAtiva()).toBe(true);
            expect(reserva.obterDataDevolucao()).toBeNull();
        });

        it('deve rejeitar uma segunda devolução', () => {
            const reserva = Reserva.criar(dadosValidos);

            reserva.registrarDevolucao(new Date('2026-12-02T10:00:00.000Z'));

            expect(() => reserva.registrarDevolucao(new Date('2026-12-03T10:00:00.000Z'))).toThrow(
                'Esta reserva já foi devolvida.',
            );
        });

        it('deve preservar a primeira data de devolução após tentativa de nova devolução', () => {
            const reserva = Reserva.criar(dadosValidos);
            const primeiraDevolucao = new Date('2026-12-02T10:00:00.000Z');

            reserva.registrarDevolucao(primeiraDevolucao);

            expect(() => reserva.registrarDevolucao(new Date('2026-12-03T10:00:00.000Z'))).toThrow(
                'Esta reserva já foi devolvida.',
            );

            expect(reserva.obterDataDevolucao()).toEqual(primeiraDevolucao);
        });

        it('deve armazenar uma cópia da data de devolução', () => {
            const reserva = Reserva.criar(dadosValidos);
            const dataDevolucao = new Date('2026-12-02T10:00:00.000Z');

            reserva.registrarDevolucao(dataDevolucao);

            dataDevolucao.setFullYear(2030);

            expect(reserva.obterDataDevolucao()).toEqual(new Date('2026-12-02T10:00:00.000Z'));
        });
    });

    describe('estaAtiva', () => {
        it('deve retornar verdadeiro quando a reserva não possui devolução', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.estaAtiva()).toBe(true);
        });

        it('deve retornar falso quando a reserva possui devolução', () => {
            const reserva = Reserva.criar(dadosValidos);

            reserva.registrarDevolucao(new Date('2026-12-02T10:00:00.000Z'));

            expect(reserva.estaAtiva()).toBe(false);
        });
    });

    describe('métodos de consulta', () => {
        it('deve retornar o identificador interno', () => {
            const reserva = Reserva.reconstituir({
                id: 10,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                ...dadosValidos,
                dataDevolucao: null,
            });

            expect(reserva.obterId()).toBe(10);
        });

        it('deve retornar o UUID', () => {
            const uuid = '550e8400-e29b-41d4-a716-446655440000';

            const reserva = Reserva.reconstituir({
                id: 10,
                uuid,
                ...dadosValidos,
                dataDevolucao: null,
            });

            expect(reserva.obterUuid()).toBe(uuid);
        });

        it('deve retornar o identificador do recurso', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.obterRecursoId()).toBe(1);
        });

        it('deve retornar o identificador do responsável', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.obterResponsavelId()).toBe(2);
        });

        it('deve retornar o procedimento', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.obterProcedimento()).toBe('Manutenção preventiva');
        });

        it('deve retornar uma cópia da data de retirada', () => {
            const reserva = Reserva.criar(dadosValidos);
            const data = reserva.obterDataRetirada();

            data.setFullYear(2030);

            expect(reserva.obterDataRetirada()).toEqual(dataRetirada);
        });

        it('deve retornar uma cópia da data de devolução', () => {
            const dataDevolucao = new Date('2026-12-02T10:00:00.000Z');

            const reserva = Reserva.reconstituir({
                id: 10,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                ...dadosValidos,
                dataDevolucao,
            });

            const dataObtida = reserva.obterDataDevolucao();

            expect(dataObtida).not.toBeNull();

            dataObtida?.setFullYear(2030);

            expect(reserva.obterDataDevolucao()).toEqual(dataDevolucao);
        });

        it('deve retornar null como data de devolução para reserva ativa', () => {
            const reserva = Reserva.criar(dadosValidos);

            expect(reserva.obterDataDevolucao()).toBeNull();
        });
    });
});
