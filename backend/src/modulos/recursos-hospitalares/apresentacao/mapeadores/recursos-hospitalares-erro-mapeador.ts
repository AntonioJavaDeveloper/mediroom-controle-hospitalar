import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';

import { RecursoHospitalarInvalido } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-invalido';
import { RecursoHospitalarJaExiste } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-ja-existe';
import { RecursoHospitalarNaoEncontrado } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado';
import { RecursoHospitalarNaoEncontradoPorId } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-id';
import { RecursoHospitalarNaoEncontradoPorPatrimonio } from '@/modulos/recursos-hospitalares/dominio/erros/recurso-hospitalar-nao-encontrado-por-patrimonio';

export class RecursosHospitalaresErroMapeador {
    static paraHttp(erro: unknown): ErroHttp | null {
        if (erro instanceof RecursoHospitalarInvalido) {
            return new ErroHttp(422, erro.message);
        }

        if (erro instanceof RecursoHospitalarJaExiste) {
            return new ErroHttp(409, erro.message);
        }

        if (
            erro instanceof RecursoHospitalarNaoEncontrado ||
            erro instanceof RecursoHospitalarNaoEncontradoPorId ||
            erro instanceof RecursoHospitalarNaoEncontradoPorPatrimonio
        ) {
            return new ErroHttp(404, erro.message);
        }

        return null;
    }
}
