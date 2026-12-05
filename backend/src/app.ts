import express from 'express';

import type { DataSource } from 'typeorm';

import { criarRecursosHospitalaresModule } from '@/modulos/recursos-hospitalares/recursos-hospitalares.module';

export function criarApp(dataSource: DataSource) {
    const app = express();

    app.use(express.json());

    app.get('/', (_req, res) => {
        res.status(200).json({
            mensagem: 'API MediRoom funcionando!',
        });
    });

    app.use('/api', criarRecursosHospitalaresModule(dataSource));

    return app;
}
