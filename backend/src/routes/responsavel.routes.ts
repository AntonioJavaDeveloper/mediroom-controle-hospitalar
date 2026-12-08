
import { Router } from 'express';
import { ResponsavelController } from '../controllers/responsavel.controller';

const router = Router();

router.get('/listar', ResponsavelController.listar);

router.post('/criar', ResponsavelController.criar);

export default router;
