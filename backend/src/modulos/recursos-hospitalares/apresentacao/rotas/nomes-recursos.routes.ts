import { Router } from 'express';

import type { NomesRecursosHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/nomes-recursos.handler';

export function criarRotasNomesRecursos(handler: NomesRecursosHandler): Router {
    const router = Router();

    router.post('/', handler.cadastrar);

    router.get('/', handler.listar);

    router.get('/:tipoId/quantidade', handler.contarPorTipo);

    router.get('/:id', handler.consultar);

    router.patch('/:id', handler.atualizar);

    router.delete('/:id', handler.excluir);

    return router;
}
