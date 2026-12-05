import { Router } from 'express';

import type { TiposHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/tipos.handler';

export function criarRotasTipos(handler: TiposHandler): Router {
    const router = Router();

    router.post('/', handler.cadastrar);

    router.get('/', handler.listar);

    router.get('/:id', handler.consultar);

    router.patch('/:id', handler.atualizar);

    router.delete('/:id', handler.excluir);

    return router;
}
