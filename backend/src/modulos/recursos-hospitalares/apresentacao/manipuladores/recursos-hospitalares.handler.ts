import type { Request, Response, NextFunction } from 'express';

import type { RecursosHospitalaresController } from '@/modulos/recursos-hospitalares/apresentacao/controladores/recursos-hospitalares.controller';

import type { CadastrarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/cadastrar-recurso-hospitalar-dados';

import type { AtualizarRecursoHospitalarDados } from '@/modulos/recursos-hospitalares/aplicacao/dtos/atualizar-recurso-hospitalar-dados';

import { RecursoHospitalarRecurso } from '@/modulos/recursos-hospitalares/apresentacao/recursos/recurso-hospitalar-recurso';

import { ColecaoRecursosSemPaginacao } from '@/modulos/recursos-hospitalares/apresentacao/recursos/colecao-recursos-sem-paginacao';

import { obterIdParametro, obterParametroTexto } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/parametros-http';

export class RecursosHospitalaresHandler {
    constructor(private readonly controller: RecursosHospitalaresController) {}

    public cadastrar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const recurso = await this.controller.cadastrar(
                req.body as CadastrarRecursoHospitalarDados,
            );

            res.status(201).json(
                new RecursoHospitalarRecurso(recurso, {
                    self: {
                        href: `/api/recursos-hospitalares/${recurso.id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/recursos-hospitalares',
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

            const recurso = await this.controller.consultar(id);

            res.status(200).json(
                new RecursoHospitalarRecurso(recurso, {
                    self: {
                        href: `/api/recursos-hospitalares/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/recursos-hospitalares',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/recursos-hospitalares/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/recursos-hospitalares/${id}`,
                        method: 'DELETE',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public consultarPorPatrimonio = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const patrimonio = obterParametroTexto(req.params.patrimonio);
            const recurso = await this.controller.consultarPorPatrimonio(patrimonio);

            res.status(200).json(
                new RecursoHospitalarRecurso(recurso, {
                    self: {
                        href: `/api/recursos-hospitalares/${recurso.id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/recursos-hospitalares',
                        method: 'GET',
                    },
                }),
            );
        } catch (erro) {
            next(erro);
        }
    };

    public listar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const recursosHospitalares = await this.controller.listar();

            const recursos = recursosHospitalares.map(
                (recurso) =>
                    new RecursoHospitalarRecurso(recurso, {
                        self: {
                            href: `/api/recursos-hospitalares/${recurso.id}`,
                            method: 'GET',
                        },
                    }),
            );

            res.status(200).json(
                new ColecaoRecursosSemPaginacao(recursos, {
                    self: {
                        href: '/api/recursos-hospitalares',
                        method: 'GET',
                    },
                    create: {
                        href: '/api/recursos-hospitalares',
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

            const recurso = await this.controller.atualizar(
                id,
                req.body as AtualizarRecursoHospitalarDados,
            );

            res.status(200).json(
                new RecursoHospitalarRecurso(recurso, {
                    self: {
                        href: `/api/recursos-hospitalares/${id}`,
                        method: 'GET',
                    },
                    collection: {
                        href: '/api/recursos-hospitalares',
                        method: 'GET',
                    },
                    update: {
                        href: `/api/recursos-hospitalares/${id}`,
                        method: 'PATCH',
                    },
                    delete: {
                        href: `/api/recursos-hospitalares/${id}`,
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

    public contarPorNome = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const nomeRecursoId = obterIdParametro(req.params.nomeRecursoId);

            const quantidade = await this.controller.contarPorNome(nomeRecursoId);

            res.status(200).json({ quantidade });
        } catch (erro) {
            next(erro);
        }
    };
}
