import { describe, expect, it } from 'vitest';

import { NormalizadorResponsavel } from '@/modulos/responsaveis/dominio/normalizadores/normalizador-responsavel';

describe('NormalizadorResponsavel', () => {
    describe('normalizarNome', () => {
        it('deve remover espaços no início e no final do nome', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('  João da Silva  ');

            expect(resultado).toBe('João da Silva');
        });

        it('deve substituir múltiplos espaços por um único espaço', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('João   da    Silva');

            expect(resultado).toBe('João da Silva');
        });

        it('deve normalizar tabulações e quebras de linha', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('João\t da\nSilva');

            expect(resultado).toBe('João da Silva');
        });

        it('deve retornar uma string vazia quando receber somente espaços', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('  JOÃO da Silva  ');

            expect(resultado).toBe('JOÃO da Silva');
        });

        it('deve preservar o nome quando não houver espaços excedentes', () => {
            const resultado = NormalizadorResponsavel.normalizarNome('João da Silva');

            expect(resultado).toBe('João da Silva');
        });
    });

    describe('normalizarCredenciais', () => {
        it('deve remover espaços no início e no final das credenciais', () => {
            const resultado = NormalizadorResponsavel.normalizarCredenciais('  CRM-12345  ');

            expect(resultado).toBe('CRM-12345');
        });

        it('deve preservar espaços internos das credenciais', () => {
            const resultado = NormalizadorResponsavel.normalizarCredenciais('CRM 12345');

            expect(resultado).toBe('CRM 12345');
        });

        it('deve retornar uma string vazia quando receber somente espaços', () => {
            const resultado = NormalizadorResponsavel.normalizarCredenciais('   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado = NormalizadorResponsavel.normalizarCredenciais('  Crm-Á123  ');

            expect(resultado).toBe('Crm-Á123');
        });

        it('deve preservar as credenciais quando não houver espaços excedentes', () => {
            const resultado = NormalizadorResponsavel.normalizarCredenciais('CRM-12345');

            expect(resultado).toBe('CRM-12345');
        });
    });

    describe('normalizarSetor', () => {
        it('deve remover espaços no início e no final do setor', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('  Centro Cirúrgico  ');

            expect(resultado).toBe('Centro Cirúrgico');
        });

        it('deve substituir múltiplos espaços por um único espaço', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('Centro   Cirúrgico');

            expect(resultado).toBe('Centro Cirúrgico');
        });

        it('deve normalizar tabulações e quebras de linha', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('Centro\tCirúrgico\nAdulto');

            expect(resultado).toBe('Centro Cirúrgico Adulto');
        });

        it('deve retornar uma string vazia quando receber somente espaços', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('  UTI ADULTO  ');

            expect(resultado).toBe('UTI ADULTO');
        });

        it('deve preservar o setor quando não houver espaços excedentes', () => {
            const resultado = NormalizadorResponsavel.normalizarSetor('Centro Cirúrgico');

            expect(resultado).toBe('Centro Cirúrgico');
        });
    });
});
