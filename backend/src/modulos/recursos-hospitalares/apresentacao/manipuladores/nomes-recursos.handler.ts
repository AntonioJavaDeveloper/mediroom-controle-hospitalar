import type { Request, Response, NextFunction } from 'express';

import type { NomesRecursosController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/nomes-recursos.controller';

import type { CadastrarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-nome-recurso-dados';

import type { AtualizarNomeRecursoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-nome-recurso-dados';

import { NomeRecursoRecurso } from '@/modulos/recursos-hospitalares/apresentacao/recursos/nome-recurso-recurso';

import { ColecaoRecursosSemPaginacao } from '@/modulos/recursos-hospitalares/apresentacao/recursos/colecao-recursos-sem-paginacao';

import { obterIdParametro } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/parametros-http';

export class NomesRecursosHandler {
    constructor(private readonly controller: NomesRecursosController) {}

    public cadastrar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const nomeRecurso = await this.controller.cadastrar(
                req.body as CadastrarNomeRecursoDados,
            );

            res.status(201).json(
                new NomeRecursoRecurso(nomeRecurso, {
                    self: {
                        href: `/api/nomes-recursos/${nomeRecurso.id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/nomes-recursos',
                        method: 'GET',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public consultar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = obterIdParametro(req.params.id);

            const nomeRecurso = await this.controller.consultar(id);

            res.status(200).json(
                new NomeRecursoRecurso(nomeRecurso, {
                    self: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/nomes-recursos',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'DELETE',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public listar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const nomesRecursos = await this.controller.listar();

            const recursos = nomesRecursos.map(
                (nomeRecurso) =>
                    new NomeRecursoRecurso(nomeRecurso, {
                        self: {
                            href: `/api/nomes-recursos/${nomeRecurso.id}`,
                            method: 'GET',
                        },
                    }),
            );

            res.status(200).json(
                new ColecaoRecursosSemPaginacao(recursos, {
                    self: {
                        href: '/api/nomes-recursos',
                        method: 'GET',
                    },
                    create: {
                        href: '/api/nomes-recursos',
                        method: 'POST',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public atualizar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = obterIdParametro(req.params.id);

            const nomeRecurso = await this.controller.atualizar(
                id,
                req.body as AtualizarNomeRecursoDados,
            );

            res.status(200).json(
                new NomeRecursoRecurso(nomeRecurso, {
                    self: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/nomes-recursos',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/nomes-recursos/${id}`,
                        method: 'DELETE',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public excluir = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const id = obterIdParametro(req.params.id);

            await this.controller.excluir(id);

            res.status(204).send();
        } catch (erro) {
            next(erro);
        }
    };

    public contarPorTipo = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const tipoId = obterIdParametro(req.params.tipoId);

            const quantidade = await this.controller.contarPorTipo(tipoId);

            res.status(200).json({ quantidade });
        } catch (erro) {
            next(erro);
        }
    };
}
