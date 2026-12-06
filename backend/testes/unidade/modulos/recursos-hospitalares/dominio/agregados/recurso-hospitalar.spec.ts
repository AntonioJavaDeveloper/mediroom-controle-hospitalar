import { describe, expect, it } from 'vitest';

import { RecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/agregados/recurso-hospitalar';
import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

describe('RecursoHospitalar', () => {
    describe('criar', () => {
        it('deve criar um recurso hospitalar com dados válidos', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterId()).toBeNull();
            expect(recurso.obterUuid()).toBeNull();
            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-001');
            expect(recurso.estaDisponivel()).toBe(true);
        });

        it('deve normalizar o nome durante a criação', () => {
            const recurso = RecursoHospitalar.criar({
                nome: '  Monitor   Multiparamétrico  ',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
        });

        it('deve permitir criar um recurso indisponível', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: false,
            });

            expect(recurso.estaDisponivel()).toBe(false);
        });

        it('deve rejeitar um nome vazio', () => {
            expect(() =>
                RecursoHospitalar.criar({
                    nome: '',
                    patrimonio: 'PAT-001',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um nome com mais de 50 caracteres', () => {
            expect(() =>
                RecursoHospitalar.criar({
                    nome: 'A'.repeat(51),
                    patrimonio: 'PAT-001',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve contar corretamente caracteres Unicode', () => {
            expect(() =>
                RecursoHospitalar.criar({
                    nome: 'A'.repeat(50),
                    patrimonio: 'PAT-001',
                    disponivel: true,
                }),
            ).not.toThrow();

            expect(() =>
                RecursoHospitalar.criar({
                    nome: 'A'.repeat(51),
                    patrimonio: 'PAT-001',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um código de patrimônio vazio', () => {
            expect(() =>
                RecursoHospitalar.criar({
                    nome: 'Monitor Multiparamétrico',
                    patrimonio: '   ',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um código de patrimônio com mais de 20 caracteres', () => {
            expect(() =>
                RecursoHospitalar.criar({
                    nome: 'Monitor Multiparamétrico',
                    patrimonio: 'P'.repeat(21),
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });
    });

    describe('reconstituir', () => {
        const dadosPersistidos = {
            id: 1,
            uuid: '550e8400-e29b-41d4-a716-446655440000',
            nome: 'Monitor Multiparamétrico',
            patrimonio: 'PAT-001',
            disponivel: true,
        };

        it('deve reconstituir um recurso hospitalar com dados válidos', () => {
            const recurso = RecursoHospitalar.reconstituir(dadosPersistidos);

            expect(recurso.obterId()).toBe(1);
            expect(recurso.obterUuid()).toBe(dadosPersistidos.uuid);
            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-001');
            expect(recurso.estaDisponivel()).toBe(true);
        });

        it('deve normalizar o nome durante a reconstituição', () => {
            const recurso = RecursoHospitalar.reconstituir({
                ...dadosPersistidos,
                nome: '  Monitor   Multiparamétrico  ',
            });

            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
        });

        it('deve converter o UUID para letras minúsculas', () => {
            const recurso = RecursoHospitalar.reconstituir({
                ...dadosPersistidos,
                uuid: '550E8400-E29B-41D4-A716-446655440000',
            });

            expect(recurso.obterUuid()).toBe('550e8400-e29b-41d4-a716-446655440000');
        });

        it('deve preservar a disponibilidade persistida como falsa', () => {
            const recurso = RecursoHospitalar.reconstituir({
                ...dadosPersistidos,
                disponivel: false,
            });

            expect(recurso.estaDisponivel()).toBe(false);
        });

        it('deve rejeitar um identificador inválido', () => {
            expect(() =>
                RecursoHospitalar.reconstituir({
                    ...dadosPersistidos,
                    id: 0,
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um UUID inválido', () => {
            expect(() =>
                RecursoHospitalar.reconstituir({
                    ...dadosPersistidos,
                    uuid: 'uuid-invalido',
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um nome vazio', () => {
            expect(() =>
                RecursoHospitalar.reconstituir({
                    ...dadosPersistidos,
                    nome: '',
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });

        it('deve rejeitar um código de patrimônio vazio', () => {
            expect(() =>
                RecursoHospitalar.reconstituir({
                    ...dadosPersistidos,
                    patrimonio: '',
                }),
            ).toThrow(RecursoHospitalarInvalido);
        });
    });

    describe('atualizar', () => {
        it('deve atualizar o nome e o patrimônio', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            recurso.atualizar({
                nome: 'Bomba de Infusão',
                patrimonio: 'PAT-002',
                disponivel: false,
            });

            expect(recurso.obterNome()).toBe('Bomba de Infusão');
            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-002');
        });

        it('deve normalizar o nome durante a atualização', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            recurso.atualizar({
                nome: '  Bomba   de   Infusão  ',
                patrimonio: 'PAT-002',
                disponivel: true,
            });

            expect(recurso.obterNome()).toBe('Bomba de Infusão');
        });

        it('não deve alterar a disponibilidade durante a atualização', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            recurso.atualizar({
                nome: 'Bomba de Infusão',
                patrimonio: 'PAT-002',
                disponivel: false,
            });

            expect(recurso.estaDisponivel()).toBe(true);
        });

        it('não deve alterar o nome quando a atualização recebe um nome inválido', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(() =>
                recurso.atualizar({
                    nome: '',
                    patrimonio: 'PAT-002',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);

            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-001');
        });

        it('não deve alterar os dados quando a atualização recebe um patrimônio inválido', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(() =>
                recurso.atualizar({
                    nome: 'Bomba de Infusão',
                    patrimonio: '',
                    disponivel: true,
                }),
            ).toThrow(RecursoHospitalarInvalido);

            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-001');
        });
    });

    describe('marcarComoIndisponivel', () => {
        it('deve marcar um recurso disponível como indisponível', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            recurso.marcarComoIndisponivel();

            expect(recurso.estaDisponivel()).toBe(false);
        });

        it('deve rejeitar a operação quando o recurso já está indisponível', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: false,
            });

            expect(() => recurso.marcarComoIndisponivel()).toThrow(RecursoHospitalarInvalido);

            expect(recurso.estaDisponivel()).toBe(false);
        });
    });

    describe('marcarComoDisponivel', () => {
        it('deve marcar um recurso indisponível como disponível', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: false,
            });

            recurso.marcarComoDisponivel();

            expect(recurso.estaDisponivel()).toBe(true);
        });

        it('deve rejeitar a operação quando o recurso já está disponível', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(() => recurso.marcarComoDisponivel()).toThrow(RecursoHospitalarInvalido);

            expect(recurso.estaDisponivel()).toBe(true);
        });
    });

    describe('métodos de consulta', () => {
        it('deve retornar o identificador interno', () => {
            const recurso = RecursoHospitalar.reconstituir({
                id: 10,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterId()).toBe(10);
        });

        it('deve retornar o UUID', () => {
            const uuid = '550e8400-e29b-41d4-a716-446655440000';

            const recurso = RecursoHospitalar.reconstituir({
                id: 10,
                uuid,
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterUuid()).toBe(uuid);
        });

        it('deve retornar o nome', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterNome()).toBe('Monitor Multiparamétrico');
        });

        it('deve retornar o objeto de valor do patrimônio', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.obterPatrimonio().obterValor()).toBe('PAT-001');
        });

        it('deve retornar a disponibilidade atual', () => {
            const recurso = RecursoHospitalar.criar({
                nome: 'Monitor Multiparamétrico',
                patrimonio: 'PAT-001',
                disponivel: true,
            });

            expect(recurso.estaDisponivel()).toBe(true);

            recurso.marcarComoIndisponivel();

            expect(recurso.estaDisponivel()).toBe(false);
        });
    });
});
