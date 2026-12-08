import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';

import { RecursoHospitalarIndisponivel } from '@/modulos/reservas/dominio/erros/recurso-hospitalar-indisponivel';
import { ReservaInvalida } from '@/modulos/reservas/dominio/erros/reserva-invalida';
import { ReservaJaExiste } from '@/modulos/reservas/dominio/erros/reserva-ja-existe';
import { ReservaNaoEncontrada } from '@/modulos/reservas/dominio/erros/reserva-nao-encontrada';

export class ReservasErroMapeador {
    static paraHttp(erro: unknown): ErroHttp | null {
        if (erro instanceof ReservaInvalida) {
            return new ErroHttp(422, erro.message);
        }

        if (erro instanceof ReservaJaExiste) {
            return new ErroHttp(409, erro.message);
        }

        if (erro instanceof ReservaNaoEncontrada) {
            return new ErroHttp(404, erro.message);
        }

        if (erro instanceof RecursoHospitalarIndisponivel) {
            return new ErroHttp(409, erro.message);
        }

        return null;
    }
}
