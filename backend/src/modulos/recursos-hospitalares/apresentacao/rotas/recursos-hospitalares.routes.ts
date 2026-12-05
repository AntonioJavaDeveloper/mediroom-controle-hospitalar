import { Router } from 'express';

import type { RecursosHospitalaresHandler } from '@/modulos/recursos-hospitalares/apresentacao/manipuladores/recursos-hospitalares.handler';

export function criarRotasRecursosHospitalares(handler: RecursosHospitalaresHandler): Router {
    const router = Router();

    router.post('/', handler.cadastrar);

    router.get('/', handler.listar);

    // A rota específica deve vir antes de /:id.
    router.get('/patrimonio/:patrimonio', handler.consultarPorPatrimonio);

    router.get('/:nomeRecursoId/quantidade', handler.contarPorNome);

    router.get('/:id', handler.consultar);

    router.patch('/:id', handler.atualizar);

    router.delete('/:id', handler.excluir);

    return router;
}
