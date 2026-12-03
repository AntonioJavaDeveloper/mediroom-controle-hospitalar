import 'dotenv/config';

import { app } from './app';
import { iniciarAplicacao } from '@/bootstrap';
import { AppDataSource } from '@/banco-de-dados/fonte-de-dados-typeorm';

const porta = Number(process.env.PORT ?? 3000);

async function inicializar(): Promise<void> {
    try {
        await iniciarAplicacao({
            bancoDeDados: AppDataSource,
            aplicacao: app,
            porta,
        });
    } catch (erro) {
        console.error('Falha ao inicializar a aplicação:', erro);

        process.exitCode = 1;
    }
}

void inicializar();
