import type { Request, Response, NextFunction } from 'express';

import type { TiposController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/tipos.controller';

import type { CadastrarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-tipo-dados';

import type { AtualizarTipoDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-tipo-dados';

import { TipoRecurso } from '@/modulos/recursos-hospitalares/apresentacao/recursos/tipo-recurso';

import { ColecaoRecursosSemPaginacao } from '@/modulos/recursos-hospitalares/apresentacao/recursos/colecao-recursos-sem-paginacao';

import { obterIdParametro } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/parametros-http';

export class TiposHandler {
    constructor(private readonly controller: TiposController) {}

    public cadastrar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const tipo = await this.controller.cadastrar(req.body as CadastrarTipoDados);

            res.status(201).json(
                new TipoRecurso(tipo, {
                    self: {
                        href: `/api/tipos/${tipo.id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/tipos',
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

            const tipo = await this.controller.consultar(id);

            res.status(200).json(
                new TipoRecurso(tipo, {
                    self: {
                        href: `/api/tipos/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/tipos',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/tipos/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/tipos/${id}`,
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
            const tipos = await this.controller.listar();

            const recursos = tipos.map(
                (tipo) =>
                    new TipoRecurso(tipo, {
                        self: {
                            href: `/api/tipos/${tipo.id}`,
                            method: 'GET',
                        },
                    }),
            );

            res.status(200).json(
                new ColecaoRecursosSemPaginacao(recursos, {
                    self: {
                        href: '/api/tipos',
                        method: 'GET',
                    },
                    create: {
                        href: '/api/tipos',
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

            const tipo = await this.controller.atualizar(id, req.body as AtualizarTipoDados);

            res.status(200).json(
                new TipoRecurso(tipo, {
                    self: {
                        href: `/api/tipos/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/tipos',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/tipos/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/tipos/${id}`,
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
}
