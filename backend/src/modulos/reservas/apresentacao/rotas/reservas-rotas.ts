import { Router } from 'express';

import type { ReservasManipulador } from '@/modulos/reservas/apresentacao/manipuladores/reservas-manipulador';

export class ReservasRotas {
    static criar(manipulador: ReservasManipulador): Router {
        const rotas = Router();

        rotas.post('/', manipulador.cadastrar);
        rotas.get('/', manipulador.listar);
        rotas.get('/:uuid', manipulador.consultar);
        rotas.patch('/:uuid/devolucao', manipulador.registrarDevolucao);
        rotas.delete('/:uuid/devolucao', manipulador.desfazerDevolucao);

        return rotas;
    }
}
