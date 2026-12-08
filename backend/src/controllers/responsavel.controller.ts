/*Os controllers não terão consultas SQL nem regras de negócio.

Eles apenas:
- Recebem os dados da requisição.
- Chamam o service correspondente.
- Devolvem a resposta HTTP. */


import type { Request, Response } from 'express';
import { ResponsavelService } from '../services/responsavel.service';
import type { CriarResponsavel } from '../interfaces/responsavel.interface';

export const ResponsavelController = {

    async listar(this: void, _req: Request, res: Response) {
        const responsaveis = await ResponsavelService.listar();

        res.status(200).json(responsaveis);
    },

    async criar(this: void, req: Request, res: Response) {
        const dados = req.body as CriarResponsavel;

        const responsavel = await ResponsavelService.criar(dados);

        res.status(201).json(responsavel);
    }
};
