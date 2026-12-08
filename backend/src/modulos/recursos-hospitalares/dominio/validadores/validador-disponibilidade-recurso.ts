import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';

export class ValidadorDisponibilidadeRecurso {
    static validarIndisponibilidade(disponivel: boolean): void {
        if (!disponivel) {
            throw new RecursoHospitalarInvalido('O recurso hospitalar já está indisponível.');
        }
    }

    static validarDisponibilidade(disponivel: boolean): void {
        if (disponivel) {
            throw new RecursoHospitalarInvalido('O recurso hospitalar já está disponível.');
        }
    }
}
