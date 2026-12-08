import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';

import { ResponsavelInvalido } from '@/modulos/responsaveis/dominio/erros/responsavel-invalido';
import { ResponsavelJaExiste } from '@/modulos/responsaveis/dominio/erros/responsavel-ja-existe';
import { ResponsavelNaoEncontrado } from '@/modulos/responsaveis/dominio/erros/responsavel-nao-encontrado';

export class ResponsaveisErroMapeador {
    static paraHttp(erro: unknown): ErroHttp | null {
        if (erro instanceof ResponsavelInvalido) {
            return new ErroHttp(422, erro.message);
        }

        if (erro instanceof ResponsavelJaExiste) {
            return new ErroHttp(409, erro.message);
        }

        if (erro instanceof ResponsavelNaoEncontrado) {
            return new ErroHttp(404, erro.message);
        }

        return null;
    }
}
