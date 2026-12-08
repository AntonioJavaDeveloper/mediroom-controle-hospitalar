/*Os controllers não terão consultas SQL nem regras de negócio.

Eles apenas:
- Recebem os dados da requisição.
- Chamam o service correspondente.
- Devolvem a resposta HTTP. */


import type { Request, Response } from 'express';
import { RecursosService } from '../services/recursos.service';
import type {
    CriarRecurso,
    AtualizarRecurso
} from '../interfaces/recursos.interface';

export const RecursosController = {

    async listar(this: void, _req: Request, res: Response) {
        const recursos = await RecursosService.listar();

        res.status(200).json(recursos);
    },

    async criar(this: void, req: Request, res: Response) {
        const dados = req.body as CriarRecurso;

        const recurso = await RecursosService.criar(dados);

        res.status(201).json(recurso);
    },

    async atualizar(this: void, req: Request, res: Response) {
        const id = Number(req.params.id);
        const dados = req.body as AtualizarRecurso;

        const recurso = await RecursosService.atualizar(id, dados);

        res.status(200).json(recurso);
    },

    async excluir(this: void, req: Request, res: Response) {
        const id = Number(req.params.id);

        await RecursosService.excluir(id);

        res.status(204).send();
    }
};


