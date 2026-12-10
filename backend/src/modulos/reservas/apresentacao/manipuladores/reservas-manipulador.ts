import type { RequestHandler } from 'express';

import { ColecaoRecursos } from '@/compartilhado/apresentacao/recurso/colecao-recursos';
import {
    criarLinksPaginacao,
    criarMetadadosPaginacao,
} from '@/compartilhado/apresentacao/recurso/paginacao';
import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';

import type { ReservasControlador } from '@/modulos/reservas/apresentacao/controladores/reservas-controlador';
import type { CadastrarReservaEntrada } from '@/modulos/reservas/apresentacao/dtos/entrada/cadastrar-reserva-entrada';
import { ReservasRecurso } from '@/modulos/reservas/apresentacao/recursos/reservas-recurso';

interface DadosPaginacao {
    pagina: number;
    limite: number;
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function obterCorpo(requisicao: unknown): Record<string, unknown> {
    if (!ehObjeto(requisicao)) {
        throw new ErroHttp(400, 'O corpo da requisição deve ser um objeto JSON.');
    }

    return requisicao;
}

function obterTexto(corpo: Record<string, unknown>, campo: string): string {
    const valor = corpo[campo];

    if (typeof valor !== 'string') {
        throw new ErroHttp(400, `O campo "${campo}" deve ser um texto.`);
    }

    return valor;
}

function obterUuid(valor: unknown): string {
    if (
        typeof valor !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor)
    ) {
        throw new ErroHttp(400, 'O UUID informado é inválido.');
    }

    return valor;
}

function obterInteiroPositivo(
    valor: unknown,
    padrao: number,
    campo: string,
    maximo?: number,
): number {
    if (valor === undefined) {
        return padrao;
    }

    if (typeof valor !== 'string' || valor.trim() === '') {
        throw new ErroHttp(400, `O parâmetro "${campo}" deve ser um número inteiro positivo.`);
    }

    const numero = Number(valor);

    if (!Number.isSafeInteger(numero) || numero < 1) {
        throw new ErroHttp(400, `O parâmetro "${campo}" deve ser um número inteiro positivo.`);
    }

    if (maximo !== undefined && numero > maximo) {
        throw new ErroHttp(400, `O parâmetro "${campo}" não pode ser maior que ${maximo}.`);
    }

    return numero;
}

function obterPaginacao(query: Record<string, unknown>): DadosPaginacao {
    return {
        pagina: obterInteiroPositivo(query.pagina, 1, 'pagina'),
        limite: obterInteiroPositivo(query.limite, 10, 'limite', 100),
    };
}

export class ReservasManipulador {
    constructor(private readonly controlador: ReservasControlador) {}

    readonly cadastrar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const corpo = obterCorpo(requisicao.body);

            const dados: CadastrarReservaEntrada = {
                recursoUuid: obterUuid(corpo.recursoUuid),
                responsavelUuid: obterUuid(corpo.responsavelUuid),
                procedimento: obterTexto(corpo, 'procedimento'),
            };

            const reserva = await this.controlador.cadastrar(dados);
            const representacao = ReservasRecurso.criar(reserva);
            const caminho = `/reservas/${encodeURIComponent(reserva.uuid)}`;

            resposta.location(caminho).status(201).json(representacao);
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly listar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const paginacao = obterPaginacao(requisicao.query);
            const resultado = await this.controlador.listar(paginacao.pagina, paginacao.limite);

            const reservas = resultado.itens.map((item) => ReservasRecurso.criar(item));

            const opcoes = {
                urlOriginal: requisicao.originalUrl,
                pagina: paginacao.pagina,
                limite: paginacao.limite,
                totalItens: resultado.totalItens,
            };

            const links = criarLinksPaginacao(opcoes);

            links.cadastrar = {
                href: '/reservas',
                method: 'POST',
            };

            const colecao = new ColecaoRecursos(reservas, criarMetadadosPaginacao(opcoes), links);

            resposta.status(200).json(colecao);
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly consultar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);
            const reserva = await this.controlador.consultar(uuid);

            resposta.status(200).json(ReservasRecurso.criar(reserva));
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly registrarDevolucao: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);
            const reserva = await this.controlador.registrarDevolucao(uuid);

            resposta.status(200).json(ReservasRecurso.criar(reserva));
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly desfazerDevolucao: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);
            const reserva = await this.controlador.desfazerDevolucao(uuid);

            resposta.status(200).json(ReservasRecurso.criar(reserva));
        } catch (erro) {
            proximo(erro);
        }
    };
}
