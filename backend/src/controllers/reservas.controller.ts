/*Os controllers não terão consultas SQL nem regras de negócio.

Eles apenas:
- Recebem os dados da requisição.
- Chamam o service correspondente.
- Devolvem a resposta HTTP. */


import type { Request, Response } from 'express';
import { ReservasService } from '../services/reservas.service';
import type { CriarReserva } from '../interfaces/reservas.interface';

export const ReservasController = {

    async listar(this: void, _req: Request, res: Response) {
        const reservas = await ReservasService.listar();

        res.status(200).json(reservas);
    },

    async checkout(this: void, req: Request, res: Response) {
        const dados = req.body as CriarReserva;

        const resultado = await ReservasService.checkout(dados);

        res.status(201).json(resultado);
    },

    async checkin(this: void, req: Request, res: Response) {
        const id = Number(req.params.id);

        const resultado = await ReservasService.checkin(id);

        res.status(200).json(resultado);
    }
};
