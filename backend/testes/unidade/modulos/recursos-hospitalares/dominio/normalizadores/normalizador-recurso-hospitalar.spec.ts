import { describe, expect, it } from 'vitest';

import { NormalizadorRecursoHospitalar } from '@/modulos/recursos-hospitalares/dominio/normalizadores/normalizador-recurso-hospitalar';

describe('NormalizadorRecursoHospitalar', () => {
    describe('normalizarNomeRecurso', () => {
        it('deve remover espaços no início e no final do nome', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarNomeRecurso('  Cadeira de rodas  ');

            expect(resultado).toBe('Cadeira de rodas');
        });

        it('deve substituir múltiplos espaços por um único espaço', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarNomeRecurso('Cadeira   de    rodas');

            expect(resultado).toBe('Cadeira de rodas');
        });

        it('deve normalizar tabulações e quebras de linha', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarNomeRecurso('Cadeira\tde\nrodas');

            expect(resultado).toBe('Cadeira de rodas');
        });

        it('deve retornar uma string vazia quando receber somente espaços', () => {
            const resultado = NormalizadorRecursoHospitalar.normalizarNomeRecurso('   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarNomeRecurso('  Cadeira ORTOPÉDICA  ');

            expect(resultado).toBe('Cadeira ORTOPÉDICA');
        });

        it('deve preservar o nome quando não houver espaços excedentes', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarNomeRecurso('Cadeira de rodas');

            expect(resultado).toBe('Cadeira de rodas');
        });
    });

    describe('normalizarCodigoPatrimonio', () => {
        it('deve remover espaços no início e no final do código', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio('  PAT-001  ');

            expect(resultado).toBe('PAT-001');
        });

        it('deve preservar espaços internos do código', () => {
            const resultado = NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio('PAT 001');

            expect(resultado).toBe('PAT 001');
        });

        it('deve retornar uma string vazia quando receber somente espaços', () => {
            const resultado = NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio('   ');

            expect(resultado).toBe('');
        });

        it('deve preservar letras maiúsculas, minúsculas e acentos', () => {
            const resultado =
                NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio('  Pat-Á001  ');

            expect(resultado).toBe('Pat-Á001');
        });

        it('deve preservar o código quando não houver espaços excedentes', () => {
            const resultado = NormalizadorRecursoHospitalar.normalizarCodigoPatrimonio('PAT-001');

            expect(resultado).toBe('PAT-001');
        });
    });
});
