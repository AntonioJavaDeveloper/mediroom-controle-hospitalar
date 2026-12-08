
import { Router } from 'express';
import { ReservasController } from '../controllers/reservas.controller';

const router = Router();

router.get('/listar', ReservasController.listar);

router.post('/checkout', ReservasController.checkout);

router.patch('/:id/checkin', ReservasController.checkin);

export default router;
