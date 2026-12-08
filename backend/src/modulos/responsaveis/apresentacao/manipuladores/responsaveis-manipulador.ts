import type { RequestHandler } from 'express';

import { ColecaoRecursos } from '@/compartilhado/apresentacao/recurso/colecao-recursos';
import {
    criarLinksPaginacao,
    criarMetadadosPaginacao,
} from '@/compartilhado/apresentacao/recurso/paginacao';
import { ErroHttp } from '@/compartilhado/apresentacao/erros/erro-http';

import type { ResponsaveisControlador } from '@/modulos/responsaveis/apresentacao/controladores/responsaveis-controlador';
import { ResponsaveisRecurso } from '@/modulos/responsaveis/apresentacao/recursos/responsaveis-recurso';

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

export class ResponsaveisManipulador {
    constructor(private readonly controlador: ResponsaveisControlador) {}

    readonly cadastrar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const corpo = obterCorpo(requisicao.body);

            const dados = {
                nome: obterTexto(corpo, 'nome'),
                credenciais: obterTexto(corpo, 'credenciais'),
                setor: obterTexto(corpo, 'setor'),
            };

            const responsavel = await this.controlador.cadastrar(dados);
            const representacao = ResponsaveisRecurso.criar(responsavel);
            const caminho = `/responsaveis/${encodeURIComponent(responsavel.uuid)}`;

            resposta.location(caminho).status(201).json(representacao);
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly listar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const paginacao = obterPaginacao(requisicao.query);
            const resultado = await this.controlador.listar(paginacao.pagina, paginacao.limite);

            const responsaveis = resultado.itens.map((item) => ResponsaveisRecurso.criar(item));

            const opcoes = {
                urlOriginal: requisicao.originalUrl,
                pagina: paginacao.pagina,
                limite: paginacao.limite,
                totalItens: resultado.totalItens,
            };

            const links = criarLinksPaginacao(opcoes);

            links.cadastrar = {
                href: '/responsaveis',
                method: 'POST',
            };

            const colecao = new ColecaoRecursos(
                responsaveis,
                criarMetadadosPaginacao(opcoes),
                links,
            );

            resposta.status(200).json(colecao);
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly consultar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);
            const responsavel = await this.controlador.consultar(uuid);

            resposta.status(200).json(ResponsaveisRecurso.criar(responsavel));
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly consultarPorCredenciais: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const credenciais = requisicao.query.credenciais;

            if (typeof credenciais !== 'string' || credenciais.trim() === '') {
                throw new ErroHttp(400, 'O parâmetro "credenciais" deve ser informado.');
            }

            const responsavel = await this.controlador.consultarPorCredenciais(credenciais);

            resposta.status(200).json(ResponsaveisRecurso.criar(responsavel));
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly atualizar: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);
            const corpo = obterCorpo(requisicao.body);

            const dados = {
                nome: obterTexto(corpo, 'nome'),
                credenciais: obterTexto(corpo, 'credenciais'),
                setor: obterTexto(corpo, 'setor'),
            };

            const responsavel = await this.controlador.atualizar(uuid, dados);

            resposta.status(200).json(ResponsaveisRecurso.criar(responsavel));
        } catch (erro) {
            proximo(erro);
        }
    };

    readonly excluir: RequestHandler = async (requisicao, resposta, proximo) => {
        try {
            const uuid = obterUuid(requisicao.params.uuid);

            await this.controlador.excluir(uuid);

            resposta.status(204).send();
        } catch (erro) {
            proximo(erro);
        }
    };
}
