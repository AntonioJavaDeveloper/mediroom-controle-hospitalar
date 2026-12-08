import type { ErrorRequestHandler } from 'express';

import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';
import { RecursosHospitalaresErroMapeador } from '@/modulos/recursos-hospitalares/apresentacao/mapeadores/recursos-hospitalares-erro-mapeador';
import { ResponsaveisErroMapeador } from '@/modulos/responsaveis/apresentacao/mapeadores/responsaveis-erro-mapeador';
import { ReservasErroMapeador } from '@/modulos/reservas/apresentacao/mapeadores/reservas-erro-mapeador';

interface ErroDeParseJson extends SyntaxError {
    status?: number;
    type?: string;
}

function ehErroDeJsonMalformado(erro: unknown): boolean {
    if (!(erro instanceof SyntaxError)) {
        return false;
    }

    const erroDeParse = erro as ErroDeParseJson;

    return erroDeParse.status === 400 && erroDeParse.type === 'entity.parse.failed';
}

function mapearErro(erro: unknown): ErroHttp {
    if (erro instanceof ErroHttp) {
        return erro;
    }

    if (ehErroDeJsonMalformado(erro)) {
        return new ErroHttp(400, 'O corpo da requisição contém um JSON inválido.');
    }

    const erroDeRecursos = RecursosHospitalaresErroMapeador.paraHttp(erro);

    if (erroDeRecursos !== null) {
        return erroDeRecursos;
    }

    const erroDeResponsaveis = ResponsaveisErroMapeador.paraHttp(erro);

    if (erroDeResponsaveis !== null) {
        return erroDeResponsaveis;
    }

    const erroDeReservas = ReservasErroMapeador.paraHttp(erro);

    if (erroDeReservas !== null) {
        return erroDeReservas;
    }

    return new ErroHttp(500, 'Erro interno do servidor.');
}

export const manipuladorDeErros: ErrorRequestHandler = (erro, _requisicao, resposta, proximo) => {
    if (resposta.headersSent) {
        proximo(erro);
        return;
    }

    const erroHttp = mapearErro(erro);

    resposta.status(erroHttp.status).json({
        erro: {
            status: erroHttp.status,
            mensagem: erroHttp.message,
        },
    });
};
