import { ResponsavelInvalido } from '@/modulos/responsaveis/dominio/erros/responsavel-invalido';

export class ValidadorResponsavel {
    static validarNome(nome: string): void {
        if (!nome) {
            throw new ResponsavelInvalido('O nome do responsável é obrigatório.');
        }

        if (Array.from(nome).length > 50) {
            throw new ResponsavelInvalido(
                'O nome do responsável deve possuir no máximo 50 caracteres.',
            );
        }
    }

    static validarCredenciais(credenciais: string): void {
        if (!credenciais) {
            throw new ResponsavelInvalido('As credenciais do responsável são obrigatórias.');
        }

        if (Array.from(credenciais).length > 10) {
            throw new ResponsavelInvalido(
                'As credenciais do responsável devem possuir no máximo 10 caracteres.',
            );
        }
    }

    static validarSetor(setor: string): void {
        if (!setor) {
            throw new ResponsavelInvalido('O setor do responsável é obrigatório.');
        }

        if (Array.from(setor).length > 50) {
            throw new ResponsavelInvalido(
                'O setor do responsável deve possuir no máximo 50 caracteres.',
            );
        }
    }

    static validarId(id: number): void {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new ResponsavelInvalido(
                'O identificador interno do responsável deve ser um inteiro positivo.',
            );
        }
    }

    static validarUuid(uuid: string): void {
        const formatoUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!formatoUuid.test(uuid)) {
            throw new ResponsavelInvalido('O UUID do responsável é inválido.');
        }
    }
}
