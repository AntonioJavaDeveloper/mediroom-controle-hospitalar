
import express from 'express';

import recursosRoutes from './routes/recursos.routes';
import responsavelRoutes from './routes/responsavel.routes';
import reservasRoutes from './routes/reservas.routes';

import { errorMiddleware } from './middlewares/error.middleware';

const app = express();

app.use(express.json());

app.get('/', (_req, res) => {
    res.status(200).json({
        mensagem: 'API MediRoom funcionando!'
    });
});

app.use('/api/recursos', recursosRoutes);
app.use('/api/responsavel', responsavelRoutes);
app.use('/api/reservas', reservasRoutes);

// Middleware centralizado de erros: deve ser registrado depois das rotas.
app.use(errorMiddleware);

export { app };
