
import { Router } from 'express';
import { RecursosController } from '../controllers/recursos.controller';

const router = Router();

router.get('/', RecursosController.listar);

router.post('/criar', RecursosController.criar);

router.patch('/atualizar/:id', RecursosController.atualizar);

router.delete('/excluir/:id', RecursosController.excluir);

export default router;
