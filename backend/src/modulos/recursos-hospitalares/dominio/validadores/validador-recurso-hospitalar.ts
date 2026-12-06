import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

export class ValidadorRecursoHospitalar {
    static validarNome(nome: string): void {
        if (!nome) {
            throw new RecursoHospitalarInvalido('O nome do recurso hospitalar é obrigatório.');
        }

        if (Array.from(nome).length > 50) {
            throw new RecursoHospitalarInvalido(
                'O nome do recurso hospitalar deve possuir no máximo 50 caracteres.',
            );
        }
    }

    static validarId(id: number): void {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new RecursoHospitalarInvalido(
                'O identificador interno do recurso hospitalar deve ser um inteiro positivo.',
            );
        }
    }

    static validarUuid(uuid: string): void {
        const formatoUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!formatoUuid.test(uuid)) {
            throw new RecursoHospitalarInvalido('O UUID do recurso hospitalar é inválido.');
        }
    }

    static validarDisponibilidade(disponivel: boolean): void {
        if (typeof disponivel !== 'boolean') {
            throw new RecursoHospitalarInvalido(
                'A disponibilidade do recurso hospitalar deve ser um valor booleano.',
            );
        }
    }
}
