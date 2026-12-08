import { describe, expect, it } from 'vitest';
import { Responsavel } from '@/modulos/responsaveis/dominio/agregados/responsavel';

describe('Responsavel', () => {
    const dadosValidos = {
        nome: 'Antonio Richard',
        credenciais: 'CRM12345',
        setor: 'Emergência',
    };

    describe('criar', () => {
        it('deve criar um responsável com os dados válidos', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(responsavel).toBeInstanceOf(Responsavel);
            expect(responsavel.obterNome()).toBe('Antonio Richard');
            expect(responsavel.obterCredenciais()).toBe('CRM12345');
            expect(responsavel.obterSetor()).toBe('Emergência');
        });

        it('deve criar um responsável com identificadores nulos', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(responsavel.obterId()).toBeNull();
            expect(responsavel.obterUuid()).toBeNull();
        });

        it('deve normalizar os espaços do nome', () => {
            const responsavel = Responsavel.criar({
                ...dadosValidos,
                nome: '  Antonio   Richard  ',
            });

            expect(responsavel.obterNome()).toBe('Antonio Richard');
        });

        it('deve remover espaços externos das credenciais', () => {
            const responsavel = Responsavel.criar({
                ...dadosValidos,
                credenciais: '  CRM12345  ',
            });

            expect(responsavel.obterCredenciais()).toBe('CRM12345');
        });

        it('deve normalizar os espaços do setor', () => {
            const responsavel = Responsavel.criar({
                ...dadosValidos,
                setor: '  Unidade   de   Emergência  ',
            });

            expect(responsavel.obterSetor()).toBe('Unidade de Emergência');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const responsavel = Responsavel.criar({
                nome: 'João da Silva',
                credenciais: 'CrM12345',
                setor: 'UTI Pediátrica',
            });

            expect(responsavel.obterNome()).toBe('João da Silva');
            expect(responsavel.obterCredenciais()).toBe('CrM12345');
            expect(responsavel.obterSetor()).toBe('UTI Pediátrica');
        });

        it('deve rejeitar nome vazio', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    nome: '',
                }),
            ).toThrow('O nome do responsável é obrigatório.');
        });

        it('deve rejeitar nome contendo apenas espaços', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    nome: '   ',
                }),
            ).toThrow('O nome do responsável é obrigatório.');
        });

        it('deve rejeitar nome com mais de 50 caracteres', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    nome: 'A'.repeat(51),
                }),
            ).toThrow('O nome do responsável deve possuir no máximo 50 caracteres.');
        });

        it('deve aceitar nome com exatamente 50 caracteres', () => {
            const nome = 'A'.repeat(50);

            const responsavel = Responsavel.criar({
                ...dadosValidos,
                nome,
            });

            expect(responsavel.obterNome()).toBe(nome);
        });

        it('deve contar caracteres Unicode corretamente no nome', () => {
            const nome = 'A'.repeat(50);

            const responsavel = Responsavel.criar({
                ...dadosValidos,
                nome,
            });

            expect(responsavel.obterNome()).toBe(nome);
        });

        it('deve rejeitar nome com mais de 50 caracteres Unicode', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    nome: 'A'.repeat(51),
                }),
            ).toThrow('O nome do responsável deve possuir no máximo 50 caracteres.');
        });

        it('deve rejeitar credenciais vazias', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    credenciais: '',
                }),
            ).toThrow('As credenciais do responsável são obrigatórias.');
        });

        it('deve rejeitar credenciais contendo apenas espaços', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    credenciais: '   ',
                }),
            ).toThrow('As credenciais do responsável são obrigatórias.');
        });

        it('deve rejeitar credenciais com mais de 10 caracteres', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    credenciais: '12345678901',
                }),
            ).toThrow('As credenciais do responsável devem possuir no máximo 10 caracteres.');
        });

        it('deve aceitar credenciais com exatamente 10 caracteres', () => {
            const credenciais = '1234567890';

            const responsavel = Responsavel.criar({
                ...dadosValidos,
                credenciais,
            });

            expect(responsavel.obterCredenciais()).toBe(credenciais);
        });

        it('deve rejeitar setor vazio', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    setor: '',
                }),
            ).toThrow('O setor do responsável é obrigatório.');
        });

        it('deve rejeitar setor contendo apenas espaços', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    setor: '   ',
                }),
            ).toThrow('O setor do responsável é obrigatório.');
        });

        it('deve rejeitar setor com mais de 50 caracteres', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    setor: 'A'.repeat(51),
                }),
            ).toThrow('O setor do responsável deve possuir no máximo 50 caracteres.');
        });

        it('deve aceitar setor com exatamente 50 caracteres', () => {
            const setor = 'A'.repeat(50);

            const responsavel = Responsavel.criar({
                ...dadosValidos,
                setor,
            });

            expect(responsavel.obterSetor()).toBe(setor);
        });

        it('deve contar caracteres Unicode corretamente no setor', () => {
            const setor = 'A'.repeat(50);

            const responsavel = Responsavel.criar({
                ...dadosValidos,
                setor,
            });

            expect(responsavel.obterSetor()).toBe(setor);
        });

        it('deve rejeitar setor com mais de 50 caracteres Unicode', () => {
            expect(() =>
                Responsavel.criar({
                    ...dadosValidos,
                    setor: 'A'.repeat(51),
                }),
            ).toThrow('O setor do responsável deve possuir no máximo 50 caracteres.');
        });
    });

    describe('reconstituir', () => {
        const dadosPersistidos = {
            id: 1,
            uuid: '550e8400-e29b-41d4-a716-446655440000',
            ...dadosValidos,
        };

        it('deve reconstituir um responsável com os dados persistidos', () => {
            const responsavel = Responsavel.reconstituir(dadosPersistidos);

            expect(responsavel).toBeInstanceOf(Responsavel);
            expect(responsavel.obterId()).toBe(1);
            expect(responsavel.obterUuid()).toBe(dadosPersistidos.uuid);
            expect(responsavel.obterNome()).toBe(dadosValidos.nome);
            expect(responsavel.obterCredenciais()).toBe(dadosValidos.credenciais);
            expect(responsavel.obterSetor()).toBe(dadosValidos.setor);
        });

        it('deve converter o UUID para letras minúsculas', () => {
            const responsavel = Responsavel.reconstituir({
                ...dadosPersistidos,
                uuid: '550E8400-E29B-41D4-A716-446655440000',
            });

            expect(responsavel.obterUuid()).toBe('550e8400-e29b-41d4-a716-446655440000');
        });

        it('deve normalizar os dados cadastrais durante a reconstituição', () => {
            const responsavel = Responsavel.reconstituir({
                ...dadosPersistidos,
                nome: '  Antonio   Richard  ',
                credenciais: '  CRM12345  ',
                setor: '  Unidade   de   Emergência  ',
            });

            expect(responsavel.obterNome()).toBe('Antonio Richard');
            expect(responsavel.obterCredenciais()).toBe('CRM12345');
            expect(responsavel.obterSetor()).toBe('Unidade de Emergência');
        });

        it('deve rejeitar identificador igual a zero', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    id: 0,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador negativo', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    id: -1,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador decimal', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    id: 1.5,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar identificador fora do limite seguro', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    id: Number.MAX_SAFE_INTEGER + 1,
                }),
            ).toThrow('O identificador interno do responsável deve ser um inteiro positivo.');
        });

        it('deve rejeitar UUID inválido', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    uuid: 'uuid-invalido',
                }),
            ).toThrow('O UUID do responsável é inválido.');
        });

        it('deve rejeitar UUID vazio', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    uuid: '',
                }),
            ).toThrow('O UUID do responsável é inválido.');
        });

        it('deve rejeitar nome inválido durante a reconstituição', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    nome: '',
                }),
            ).toThrow('O nome do responsável é obrigatório.');
        });

        it('deve rejeitar credenciais inválidas durante a reconstituição', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    credenciais: '',
                }),
            ).toThrow('As credenciais do responsável são obrigatórias.');
        });

        it('deve rejeitar setor inválido durante a reconstituição', () => {
            expect(() =>
                Responsavel.reconstituir({
                    ...dadosPersistidos,
                    setor: '',
                }),
            ).toThrow('O setor do responsável é obrigatório.');
        });
    });

    describe('atualizar', () => {
        it('deve atualizar os dados cadastrais do responsável', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            responsavel.atualizar({
                nome: 'Maria Oliveira',
                credenciais: 'CRM54321',
                setor: 'UTI',
            });

            expect(responsavel.obterNome()).toBe('Maria Oliveira');
            expect(responsavel.obterCredenciais()).toBe('CRM54321');
            expect(responsavel.obterSetor()).toBe('UTI');
        });

        it('deve normalizar os dados durante a atualização', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            responsavel.atualizar({
                nome: '  Maria   Oliveira  ',
                credenciais: '  CRM54321  ',
                setor: '  Unidade   de   Terapia  ',
            });

            expect(responsavel.obterNome()).toBe('Maria Oliveira');
            expect(responsavel.obterCredenciais()).toBe('CRM54321');
            expect(responsavel.obterSetor()).toBe('Unidade de Terapia');
        });

        it('deve preservar os identificadores durante a atualização', () => {
            const responsavel = Responsavel.reconstituir({
                id: 10,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                ...dadosValidos,
            });

            responsavel.atualizar({
                nome: 'Maria Oliveira',
                credenciais: 'CRM54321',
                setor: 'UTI',
            });

            expect(responsavel.obterId()).toBe(10);
            expect(responsavel.obterUuid()).toBe('550e8400-e29b-41d4-a716-446655440000');
        });

        it('deve rejeitar atualização com nome inválido', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(() =>
                responsavel.atualizar({
                    ...dadosValidos,
                    nome: '',
                }),
            ).toThrow('O nome do responsável é obrigatório.');

            expect(responsavel.obterNome()).toBe(dadosValidos.nome);
            expect(responsavel.obterCredenciais()).toBe(dadosValidos.credenciais);
            expect(responsavel.obterSetor()).toBe(dadosValidos.setor);
        });

        it('deve rejeitar atualização com credenciais inválidas', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(() =>
                responsavel.atualizar({
                    ...dadosValidos,
                    credenciais: '',
                }),
            ).toThrow('As credenciais do responsável são obrigatórias.');

            expect(responsavel.obterNome()).toBe(dadosValidos.nome);
            expect(responsavel.obterCredenciais()).toBe(dadosValidos.credenciais);
            expect(responsavel.obterSetor()).toBe(dadosValidos.setor);
        });

        it('deve rejeitar atualização com setor inválido', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(() =>
                responsavel.atualizar({
                    ...dadosValidos,
                    setor: '',
                }),
            ).toThrow('O setor do responsável é obrigatório.');

            expect(responsavel.obterNome()).toBe(dadosValidos.nome);
            expect(responsavel.obterCredenciais()).toBe(dadosValidos.credenciais);
            expect(responsavel.obterSetor()).toBe(dadosValidos.setor);
        });
    });

    describe('métodos de consulta', () => {
        it('deve retornar o identificador interno', () => {
            const responsavel = Responsavel.reconstituir({
                id: 10,
                uuid: '550e8400-e29b-41d4-a716-446655440000',
                ...dadosValidos,
            });

            expect(responsavel.obterId()).toBe(10);
        });

        it('deve retornar o UUID', () => {
            const uuid = '550e8400-e29b-41d4-a716-446655440000';

            const responsavel = Responsavel.reconstituir({
                id: 10,
                uuid,
                ...dadosValidos,
            });

            expect(responsavel.obterUuid()).toBe(uuid);
        });

        it('deve retornar o nome', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(responsavel.obterNome()).toBe(dadosValidos.nome);
        });

        it('deve retornar as credenciais', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(responsavel.obterCredenciais()).toBe(dadosValidos.credenciais);
        });

        it('deve retornar o setor', () => {
            const responsavel = Responsavel.criar(dadosValidos);

            expect(responsavel.obterSetor()).toBe(dadosValidos.setor);
        });
    });
});
